#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR for screenshot evidence}"
export CAPTURE_URL CAPTURE_DIR

/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
/usr/bin/time -p node --input-type=module - <<'NODE'
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const started = Date.now();
const timed = async (label, fn) => {
  const before = Date.now();
  try { return await fn(); }
  finally { console.log(`${label}: real ${((Date.now() - before) / 1000).toFixed(2)}`); }
};
const runtime = join(process.env.HOME, '.local/share/omgithub-playwright');
const require = createRequire(join(runtime, 'package.json'));
const config = JSON.parse(readFileSync(join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json'), 'utf8'));
if (process.platform === 'linux') process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim();
const { chromium } = require('playwright');
const url = process.env.CAPTURE_URL;
const output = process.env.CAPTURE_DIR;
const temporary = error => Object.assign(error instanceof Error ? error : new Error(String(error)), { exitCode: 75 });
let browser;
let exitCode = 0;
try {
  browser = await timed('browser launch', () => chromium.launch({ ...config.browser.launchOptions, timeout: 30000 }).catch(temporary));
  for (const [name, width, height, mobile] of [['desktop', 1440, 900, false], ['mobile', 390, 844, true]]) {
    const page = await timed(`${name} page setup`, () => browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1
    }).catch(temporary));
    page.setDefaultTimeout(30000);
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    const response = await timed(`${name} navigation`, () => page.goto(url, { waitUntil: 'load', timeout: 45000 }).catch(temporary));
    if (!response?.ok()) {
      const status = response?.status();
      const transientStatus = !response || [408, 429, 500, 502, 503, 504].includes(status);
      throw Object.assign(new Error(`HTTP ${status ?? 'navigation failure'} loading ${url}`), { exitCode: transientStatus ? 75 : 1 });
    }
    await timed(`${name} render wait`, async () => {
      const readySelector = process.env.CAPTURE_READY_SELECTOR || '#stage';
      await page.locator(readySelector).waitFor({ state: 'visible', timeout: 30000 });
      await page.waitForFunction(selector => {
        const stage = document.querySelector(selector);
        if (!stage) return false;
        const stageRect = stage.getBoundingClientRect();
        if (stageRect.width < 2 || stageRect.height < 2) return false;
        const canvas = Array.from(stage.querySelectorAll('canvas')).find(candidate => {
          const rect = candidate.getBoundingClientRect();
          return candidate.id !== 'mapCanvas' && candidate.width > 2 && candidate.height > 2 && rect.width > 2 && rect.height > 2;
        });
        if (!canvas) return false;
        const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
        return Boolean(context && document.querySelector('#speedNum')?.textContent.trim());
      }, readySelector, { timeout: 30000 });
      await page.waitForTimeout(1500);
      if (pageErrors.length) throw new Error(`${name} page error: ${pageErrors.join('; ')}`);
    });
    await timed(`${name} screenshot`, () => page.screenshot({ path: join(output, `final-${name}.png`), timeout: 30000 }).catch(error => {
      if (error.name === 'TimeoutError' || !browser?.isConnected()) throw temporary(error);
      throw error;
    }));
    await timed(`${name} page close`, () => page.close());
  }
} catch (error) {
  console.error(error);
  exitCode = error.exitCode || 1;
} finally {
  if (browser) await timed('browser close', () => browser.close().catch(error => { console.error(error); exitCode ||= 75; }));
  console.log(`capture total: real ${((Date.now() - started) / 1000).toFixed(2)}`);
}
process.exitCode = exitCode;
NODE
