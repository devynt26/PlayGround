import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9da89e);
scene.fog = new THREE.Fog(0x9da89e, 45, 115);
const camera = new THREE.PerspectiveCamera(48, innerWidth/innerHeight, .1, 300);

scene.add(new THREE.HemisphereLight(0xe5eddf, 0x4b4f48, 2.2));
const sun = new THREE.DirectionalLight(0xfff4dc, 3.5);
sun.position.set(-18,28,-15); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-35; sun.shadow.camera.right=35; sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35;
scene.add(sun);

const mats = { road:new THREE.MeshStandardMaterial({color:0x343936,roughness:.92}), grass:new THREE.MeshStandardMaterial({color:0x69725d,roughness:1}), white:new THREE.MeshStandardMaterial({color:0xebeae4,roughness:.7}), red:new THREE.MeshStandardMaterial({color:0xb91f16,roughness:.55,metalness:.15}), dark:new THREE.MeshStandardMaterial({color:0x151817,roughness:.55,metalness:.3}), tire:new THREE.MeshStandardMaterial({color:0x111313,roughness:.95}), glass:new THREE.MeshStandardMaterial({color:0x263c40,roughness:.15,metalness:.25}), yellow:new THREE.MeshStandardMaterial({color:0xe9f03a,roughness:.75}) };

const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,260),mats.grass); ground.rotation.x=-Math.PI/2; ground.position.z=-55; ground.receiveShadow=true; scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(18,260),mats.road); road.rotation.x=-Math.PI/2; road.position.z=-55; road.position.y=.012; road.receiveShadow=true; scene.add(road);
for(let z=38;z>-145;z-=9){const mark=new THREE.Mesh(new THREE.PlaneGeometry(.16,4),mats.white); mark.rotation.x=-Math.PI/2; mark.position.set(0,z,.025); scene.add(mark);} 

function concrete(x,z,w,d,h=1){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:0x858a83,roughness:.9}));m.position.set(x,h/2,z);m.receiveShadow=true;m.castShadow=true;scene.add(m);return m;}
// landscape details
for(let i=0;i<18;i++){const z=20-i*11; const side=i%2?1:-1; concrete(side*(12+i%4*.6),z,2.5+Math.random(),1.4,.8);}
for(let i=0;i<16;i++){const z=32-i*10; const x=i%2?-14-Math.random()*12:14+Math.random()*12; const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,2.5,6),new THREE.MeshStandardMaterial({color:0x514a3d}));trunk.position.set(x,1.25,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.1,2.8,7),new THREE.MeshStandardMaterial({color:i%3?0x46583c:0x596b48,roughness:1}));crown.position.set(x,3.3,z);crown.castShadow=true;scene.add(crown);}

// ramp
const ramp=new THREE.Group();const rampBase=new THREE.Mesh(new THREE.BoxGeometry(7.5,.9,9),mats.road);rampBase.position.set(0,-.2,-31);rampBase.castShadow=rampBase.receiveShadow=true;ramp.add(rampBase);
const rampShape=new THREE.Shape(); rampShape.moveTo(-4.5,0); rampShape.lineTo(4.5,0); rampShape.lineTo(4.5,3.1); rampShape.lineTo(-4.5,0);const rampGeo=new THREE.ExtrudeGeometry(rampShape,{depth:7.5,bevelEnabled:false});rampGeo.rotateY(Math.PI/2);const rampMesh=new THREE.Mesh(rampGeo,mats.road);rampMesh.position.set(-3.75,.02,-40);rampMesh.castShadow=rampMesh.receiveShadow=true;ramp.add(rampMesh);scene.add(ramp);
// barrier and crash block
function barrier(x,z,rot=0){const g=new THREE.Group();for(let i=-1;i<=1;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.18,1.1,3),mats.white);p.position.set(i*1.15,.55,0);p.castShadow=true;g.add(p);}g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);return g;}
barrier(-7,-47); barrier(7,-47);
const crashWall=new THREE.Mesh(new THREE.BoxGeometry(8,2.5,1),mats.dark);crashWall.position.set(0,1.25,-68);crashWall.castShadow=true;crashWall.receiveShadow=true;scene.add(crashWall);
for(let x=-3;x<=3;x+=1.5){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.7,2.5,.03),mats.yellow);stripe.position.set(x,1.25,-67.48);stripe.rotation.z=.55;scene.add(stripe);} 

// car
const car=new THREE.Group();
function box(w,h,d,x,y,z,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;car.add(m);return m;}
box(3.6,.65,7,0,.82,0,mats.red); box(3.25,.85,3.5,0,1.42,-.35,mats.red); box(2.8,.9,2.6,0,1.95,-.55,mats.glass); box(3.7,.35,.45,0,.95,-3.48,mats.dark);
box(.18,.15,1.3,-1.4,.68,-2.2,mats.yellow); box(.18,.15,1.3,1.4,.68,-2.2,mats.yellow);
const wheelGeo=new THREE.CylinderGeometry(.72,.72,.55,18);const wheels=[];
for(const sx of [-1.85,1.85])for(const sz of [-2.25,2.25]){const w=new THREE.Mesh(wheelGeo,mats.tire);w.rotation.z=Math.PI/2;w.position.set(sx,.72,sz);w.castShadow=true;car.add(w);wheels.push(w);} 
scene.add(car);

let pos=new THREE.Vector3(0,.05,25), vel=new THREE.Vector3(), heading=0, steering=0, damage=0, airborne=false, cameraMode=0, impactCooldown=0;
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLower]=true;if(e.key==='r'||e.key==='R')reset();if(e.key==='c'||e.key==='C')cameraMode=(cameraMode+1)%2;});
addEventListener('keyup',e=>keys[e.key.toLower]=false);

function reset(){pos.set(0,.05,25);vel.set(0,0,0);heading=0;steering=0;damage=0;airborne=false;updateHUD();}
document.querySelector('#restart').onclick=reset;
document.querySelector('#cameraMode').onclick=()=>cameraMode=(cameraMode+1)%2;

document.querySelectorAll('.control').forEach(el=>{const k=el.dataset.key;const on=e=>{e.prevent?e.preventDefault():0;keys[k]=true;el.classList.add('active')};const off=e=>{keys[k]=false;el.classList.remove('active')};el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('pointerleave',off);});

const clock=new THREE.Clock();
function updateHUD(){document.querySelector('#speed').textContent=Math.round(vel.length()*8);document.querySelector('#damage').textContent=Math.round(damage);} 
function resetImpact(){document.querySelector('#impactFlash').style.opacity='0';}
function crash(strength){damage=Math.min(100,damage+strength);impactCooldown=.7;document.querySelector('#impactFlash').style.opacity='1';setTimeout(resetImpact,90);updateHUD();}

function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035);
 const throttle=keys.w||keys.arrowup; const brake=keys.s||keys.arrowdown; steering=0;if(keys.a||keys.arrowleft)steering=1;if(keys.d||keys.arrowright)steering=-1;
 const forward=new THREE.Vector3(-Math.sin(heading),0,-Math.cos(heading));
 if(throttle)vel.addScaledVector(forward,18*dt); if(brake)vel.addScaledVector(forward,-10*dt);
 vel.multiplyScalar(Math.pow(.986,dt*60));
 const speed=vel.length(); if(speed>.05&&Math.abs(steering)){heading+=steering*1.15*dt*Math.min(speed/8,1)*(vel.dot(forward)>-.5?1:-1);}
 pos.addScaledVector(vel,dt);
 // ramp / height
 let height=.05;
 if(pos.z>-40&&pos.z<-31&&Math.abs(pos.x)<3.75){const t=(pos.z+31)/-9;height=3.1*(1-Math.max(0,Math.min(1,t)));}
 if(pos.z<-31&&pos.z>-40){height=.05+3.1*(1-Math.abs(pos.z+35.5)/4.5);}
 // ground launch approximation
 if(pos.z<-31&&pos.z>-40&&Math.abs(pos.x)<3.75&&speed>5){height=Math.max(height,.05+(speed-5)*.035);airborne=true;}else{height=.05;airborne=false;}
 pos.y+=((height)-pos.y)*Math.min(1,dt*8);
 if(pos.z<-67&&pos.z>-72&&Math.abs(pos.x)<4.5){pos.z=-67-Math.abs(vel.z)*.1;pos.x=Math.max(-4,Math.min(4,pos.x));const v=vel.length();vel.multiplyScalar(-.18);crash(Math.min(35,12+v*1.5));}
 if(pos.x>8||pos.x<-8){pos.x=Math.max(-8,Math.min(8,pos.x));vel.x*=-.3;crash(4);}
 if(pos.z< -95)pos.z=-95; if(pos.z>40)pos.z=40;
 car.position.copy(pos);car.rotation.y=heading;car.rotation.z=THREE.MathUtils.lerp(car.rotation.z,steering*.08,dt*5); car.rotation.x=THREE.MathUtils.lerp(car.rotation.x,airborne?-.18:0,dt*4);
 wheels.forEach(w=>w.rotation.x-=speed*dt/0.72);
 if(impactCooldown>0)impactCooldown-=dt;
 updateHUD();
 let targetCam;
 if(cameraMode===0){const behind=new THREE.Vector3(-Math.sin(heading)*12,6.5,-Math.cos(heading)*12);targetCam=pos.clone().add(behind);}else{targetCam=pos.clone().add(new THREE.Vector3(-10,7,-14));}
 camera.position.lerp(targetCam,1-Math.pow(.002,dt));camera.lookAt(pos.clone().add(forward.clone().multiplyScalar(cameraMode===0?7:2)).add(new THREE.Vector3(0,1,0)));
 renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
