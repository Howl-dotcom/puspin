// =====================================================================
// REALISM PASS: night lighting, light pool, storefronts, contact shadows, humans
// =====================================================================
const NIGHT={n:0};
// street lamps on the barangay Meralco poles
{const lm=new THREE.MeshBasicMaterial({color:LIN(0xffd9a0).multiplyScalar(3.4)});lm.userData.lin=1;for(const [x,z] of poleXs){const dz=z<0?.9:-.9;bBox(C(0x3a3a40),x-.04,5.3,Math.min(z,z+dz)-.04,x+.04,5.38,Math.max(z,z+dz)+.04,1);bBox(lm,x-.16,5.12,z+dz-.12,x+.16,5.28,z+dz+.12,1);LAMPPOS.push([x,5,z+dz]);}bFlush();}const MOON=LIN(0x8aa4d8),LAMPC=LIN(0xffaa55);
// ---- light pool: a fixed number of real point lights moved to the nearest sources (no shader recompiles)
const LSRC=[];for(const l of pointLights){LSRC.push({x:l.userData.w.x,y:l.userData.w.y,z:l.userData.w.z,c:l.color.clone(),i:l.intensity*1.3,d:l.distance*1.3,kind:'shop'});if(l.parent)l.parent.remove(l);}pointLights.length=0;
const POOL=[];for(let i=0;i<10;i++){const l=new THREE.PointLight(0xffffff,0,10,2);l.position.set(0,-50,0);scene.add(l);POOL.push(l);}
let poolT=0;
function updLightPool(dt){poolT-=dt;if(poolT>0)return;poolT=.2;const cp=camera.position,lampOn=Math.max(NIGHT.n,WX.cloud*.75);const list=[];
  for(const s of LSRC){const d=(s.x-cp.x)**2+(s.z-cp.z)**2;if(d<4900)list.push([d,s]);}
  if(lampOn>.05)for(const p of LAMPPOS){const d=(p[0]-cp.x)**2+(p[2]-cp.z)**2;if(d<4900)list.push([d+60,{x:p[0],y:p[1],z:p[2],c:LAMPC,i:2.2,d:18,kind:'lamp'}]);}
  list.sort((a,b)=>a[0]-b[0]);POOL.forEach((l,i)=>{const e=list[i];if(!e){l.intensity=0;return;}const s=e[1];l.position.set(s.x,s.y,s.z);l.color.copy(s.c);l.distance=s.d;l.intensity=s.i*(s.kind==='lamp'?lampOn:Math.max(.45,NIGHT.n));});}
// ---- volumetric-looking lamp cones (additive, fade in at night / in storms)
const coneMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});coneMat.userData.lin=1;
{const base=new THREE.ConeGeometry(2.4,4.8,14,1,true).toNonIndexed();const P_=base.attributes.position;const pos=[],col=[];
  for(const [x,y,z] of LAMPPOS)for(let i=0;i<P_.count;i++){const yy=P_.getY(i);pos.push(P_.getX(i)+x,yy+y-2.4,P_.getZ(i)+z);const k=yy>0?.55:0;col.push(k,k*.62,k*.3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=new THREE.Mesh(g,coneMat);m.frustumCulled=false;m.renderOrder=3;scene.add(m);}
// ---- contact shadows (ambient-occlusion skirts) around building bases
const aoTex=(()=>{const c=document.createElement('canvas');c.width=4;c.height=32;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,32);gr.addColorStop(0,'rgba(0,0,0,.62)');gr.addColorStop(.45,'rgba(0,0,0,.2)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,4,32);return new THREE.CanvasTexture(c);})();
{const pos=[],uv=[];const W=1.4,Y=.047;
  for(const c of colliders){if(!c.on)continue;const h=c.max.y-c.min.y;if(c.min.y>.2||h<2.4)continue;if(!['bld','solid','yero','truck'].includes(c.kind))continue;const x0=c.min.x,x1=c.max.x,z0=c.min.z,z1=c.max.z;if((x1-x0)*(z1-z0)<3||(x1-x0)>60||(z1-z0)>60)continue;
    const q=(ax,az,bx,bz,ox,oz)=>{pos.push(ax,Y,az,bx,Y,bz,bx+ox,Y,bz+oz, ax,Y,az,bx+ox,Y,bz+oz,ax+ox,Y,az+oz);uv.push(0,1,1,1,1,0,0,1,1,0,0,0);};
    q(x0,z1,x1,z1,0,W);q(x1,z0,x0,z0,0,-W);q(x1,z1,x1,z0,W,0);q(x0,z0,x0,z1,-W,0);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.material.userData.lin=1;m.frustumCulled=false;m.renderOrder=1;scene.add(m);}
for(const ve of VEHS)blob(ve.g,ve.T.w*1.5,ve.T.len*1.25);blob(cat.g,.55,.85,.04);
// ---- fake lit interiors for storefronts (painted, unlit) — like a real Manila street at night
function interiorTex(kind){return canvasTex(256,128,(g,w,h)=>{
  const wall={motor:['#a9c2d2','#7f97a8'],kari:['#e2c08e','#b89060'],sari:['#e8e2c8','#c2b890'],parlor:['#f2c8d8','#c898b0'],vulc:['#c8ccc0','#9a9e92']}[kind];
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,wall[0]);gr.addColorStop(1,wall[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#3a3836';g.fillRect(0,h*.78,w,h*.22);
  g.fillStyle='#fffef6';g.fillRect(w*.15,4,w*.3,4);g.fillRect(w*.58,4,w*.3,4);g.fillStyle='rgba(255,255,240,.35)';g.fillRect(0,0,w,16);
  if(kind==='motor'||kind==='vulc'){for(let s=0;s<3;s++){g.fillStyle='#4a4038';g.fillRect(10,30+s*24,110,3);for(let i=0;i<9;i++){g.fillStyle=['#c0392b','#2e86c1','#f1c40f','#555','#e67e22'][(i+s)%5];g.fillRect(14+i*12,18+s*24,9,12);}}
    for(let k=0;k<3;k++)for(let i=0;i<4;i++){g.fillStyle='#141414';g.beginPath();g.ellipse(160+k*30,92-i*11,13,6,0,0,7);g.fill();g.fillStyle='#2c2c2c';g.beginPath();g.ellipse(160+k*30,92-i*11,6,3,0,0,7);g.fill();}
    g.fillStyle='#2a2a2a';g.fillRect(70,78,60,8);g.fillStyle='#1d4a8a';g.fillRect(100,70,22,10);}
  else if(kind==='kari'){g.fillStyle='#d0d0d0';g.fillRect(20,74,216,10);for(let i=0;i<6;i++){g.fillStyle='#aab0b6';g.beginPath();g.ellipse(40+i*34,72,14,6,0,0,7);g.fill();g.fillStyle=['#7a3a12','#c06020','#3a6a2a','#a02818','#d0a040','#5a3020'][i];g.beginPath();g.ellipse(40+i*34,70,11,4,0,0,7);g.fill();}
    g.fillStyle='#2a1a10';g.fillRect(150,22,80,36);g.fillStyle='#ffe9a8';g.font='bold 9px monospace';g.fillText('ULAM  ₱60',158,36);g.fillText('KANIN ₱15',158,50);}
  else if(kind==='sari'){for(let s=0;s<4;s++){g.fillStyle='#6a4a2a';g.fillRect(8,24+s*18,240,2);for(let i=0;i<30;i++){g.fillStyle=['#e74c3c','#f1c40f','#3498db','#2ecc71','#e67e22','#9b59b6'][(i*7+s)%6];g.fillRect(10+i*8,12+s*18,6,11);}}}
  else{g.fillStyle='#222';for(let i=0;i<3;i++){g.fillRect(30+i*70,40,40,30);g.fillStyle='#cfe6f2';g.fillRect(34+i*70,44,32,22);g.fillStyle='#222';}g.fillStyle='#8a2a4a';for(let i=0;i<3;i++)g.fillRect(36+i*70,74,28,20);}
  const vg=g.createRadialGradient(w/2,h*.3,10,w/2,h/2,w*.6);vg.addColorStop(0,'rgba(255,255,255,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=vg;g.fillRect(0,0,w,h);});}
const INT={};for(const k of['motor','kari','sari','parlor','vulc'])INT[k]=interiorTex(k);
const INTNAME={motor:['MOTOR PARTS & SUPPLY','#1d4a8a'],kari:['KARINDERYA','#8a2a1a'],sari:['SARI-SARI STORE','#c4141d'],parlor:['BEAUTY PARLOR','#a0205a'],vulc:['VULCANIZING 24H','#1a1a1a']};
function signTex2(txt,bg){return canvasTex(256,32,(g)=>{g.fillStyle=bg;g.fillRect(0,0,256,32);g.fillStyle='#fff';g.font='bold 18px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,128,17);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,0,256,3);},false);}
const SIGNS={};function shopSign(k){return SIGNS[k]||(SIGNS[k]=signTex2(...INTNAME[k]));}
function storefront(cx,cz,ang,wd,kind,o={}){ // ang = facing direction (yaw) of the shop front
  const g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=ang;scene.add(g);const ht=o.h||2.7;
  const im=new THREE.MeshBasicMaterial({map:INT[kind],color:new THREE.Color(1.35,1.35,1.3)});im.userData.lin=1;const ip=new THREE.Mesh(new THREE.PlaneGeometry(wd,ht),im);ip.position.set(0,ht/2,.015);g.add(ip);
  const sm=new THREE.MeshBasicMaterial({map:shopSign(kind),color:new THREE.Color(1.5,1.5,1.5)});sm.userData.lin=1;const sp=new THREE.Mesh(new THREE.PlaneGeometry(wd,.55),sm);sp.position.set(0,ht+.42,.2);g.add(sp);
  const box=new THREE.Mesh(new THREE.BoxGeometry(wd+.2,.62,.34),C(0x2a2a2e));box.position.set(0,ht+.42,.02);box.castShadow=true;g.add(box);
  const sh=new THREE.Mesh(new THREE.BoxGeometry(wd,.55,.06),TM('ty0',T.yero[0]));sh.position.set(0,ht-.25,.08);g.add(sh);
  for(const s of[-1,1]){const pl=new THREE.Mesh(new THREE.BoxGeometry(.25,ht+.7,.3),TM('cc',T.concrete));pl.position.set(s*(wd/2+.12),(ht+.7)/2,.1);pl.castShadow=true;g.add(pl);}
  const f=new V3(Math.sin(ang),0,Math.cos(ang));LSRC.push({x:cx+f.x*1.3,y:ht-.2,z:cz+f.z*1.3,c:kind==='kari'||kind==='sari'?LIN(0xffd9a0):LIN(0xe4f2ff),i:2.4,d:9,kind:'shop'});return g;}
function tireStack(x,z,n){const m=M('rubber',{color:0x161616,roughness:.92});for(let i=0;i<n;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.3,.12,8,16),m);t.rotation.x=Math.PI/2;t.position.set(x+rr(-.03,.03),.12+i*.24,z+rr(-.03,.03));t.castShadow=true;t.receiveShadow=true;scene.add(t);}addCol(x-.42,0,z-.42,x+.42,n*.24,z+.42,'tires');}
// Embo street: motor parts shop (like the reference), karinderya, vulcanizing
storefront(9,8.5,Math.PI,6,'motor');tireStack(5.4,8.05,5);tireStack(12.4,8.1,4);tireStack(12.9,7.4,3);
storefront(-19,7.5,Math.PI,5.6,'kari');storefront(26.5,-7,0,4.6,'vulc');tireStack(24,-6.6,4);storefront(13.5,-7,0,3.6,'sari',{h:2.4});
for(const [x,z] of[[-20.2,6.4],[-17.6,6.5]]){boxA(x-.45,0,z-.45,x+.45,.75,z+.45,C(0xd83a3a),{kind:'table',s:1});}
const KPARK=[[9.6,7.5,Math.PI*.5],[11,7.3,Math.PI*.45],[-21.5,6.2,-Math.PI*.5],[3.5,-6.2,Math.PI*.55]];
function kExtra(){if(!KM.moto)return;for(const [x,z,r] of KPARK){const m=KM.moto.clone();m.scale.setScalar(.82);m.position.set(x,0,z);m.rotation.y=r;scene.add(m);blob(m,1.3,2.2,.06);addCol(x-.5,0,z-.5,x+.5,1.1,z+.5,'moto');}}
// city: roll-up shutters and small lit shops on road-facing walls
{seed=9911;const kinds=['sari','sari','kari','motor','parlor','vulc'];let shops=0;
  for(const c of colliders){if(c.kind!=='bld')continue;const h=c.max.y-c.min.y;if(h>9||h<2.8)continue;const cx=(c.min.x+c.max.x)/2,cz=(c.min.z+c.max.z)/2;const zn=zoneAt(cx,cz);if(zn==='cbd'||zn==='bgc')continue;
    const faces=[[c.max.x,cz,Math.PI/2,c.max.z-c.min.z],[c.min.x,cz,-Math.PI/2,c.max.z-c.min.z],[cx,c.max.z,0,c.max.x-c.min.x],[cx,c.min.z,Math.PI,c.max.x-c.min.x]];
    let best=null,bd=1e9;for(const f of faces){const ox=f[0]+Math.sin(f[2])*2,oz=f[1]+Math.cos(f[2])*2;for(const s of ROADSEG){const d=segDist(ox,oz,s.a,s.b)[0]-s.hw;if(d<bd){bd=d;best=f;}}}
    if(!best||bd>7)continue;const r=rnd();const fx=Math.sin(best[2]),fz=Math.cos(best[2]);
    if(r<.13&&shops<70&&best[3]>3.4){shops++;storefront(best[0]+fx*.02,best[1]+fz*.02,best[2],Math.min(3.6,best[3]-.8),kinds[(rnd()*kinds.length)|0],{h:2.4});}
    else if(r<.45&&best[3]>3){const wd=Math.min(3.2,best[3]-.8);bAdd(TM('ty0',T.yero[0]),TPL.box,wd,2.3,.08,best[0]+fx*.05,1.15,best[1]+fz*.05,2,best[2]);bAdd(C(0x2a2a2e),TPL.box,wd+.2,.35,.3,best[0]+fx*.14,2.45,best[1]+fz*.14,2,best[2]);}
    // windows with grilles on the upper floor
    if(h>4.6){const gm=M('winDark',{color:0x10161c,roughness:.12,metalness:.5});for(const f of faces){const fx2=Math.sin(f[2]),fz2=Math.cos(f[2]);if(f[3]<3)continue;for(const o of[-.25,.25]){const px=f[0]+fx2*.03+(Math.abs(fz2)>.5?o*f[3]:0),pz=f[1]+fz2*.03+(Math.abs(fx2)>.5?o*f[3]:0);
      bAdd(gm,TPL.box,1,.9,.06,px,h*.68,pz,1,f[2]);bAdd(C(0x2a2a2a),TPL.box,1.15,.08,.12,px,h*.68-.48,pz,1,f[2]);}}}}
  bFlush();}
// ---- night/day controller (runs after weather each frame)
function applyNight(dt){const n=clamp((G.clock-(18*60+40))/55,0,1);NIGHT.n=n;SKYU.uNight.value=n;
  sun.intensity=lerp(sun.intensity,.2,n);sun.color.lerp(MOON,n);hemi.intensity=lerp(hemi.intensity,.06,n);hemi.color.lerp(LIN(0x34406a),n);
  amb.intensity+=n*.03;scene.fog.color.lerp(LIN(0x161c2a),n*.9);scene.fog.density+=n*.003;postMat.uniforms.ex.value=lerp(postMat.uniforms.ex.value,1.4,n);for(const w of watchers)w.cone.children[0].material.opacity*=1-.5*n;
  coneMat.opacity=Math.max(n,WX.cloud*.6)*(.05+WX.rain*.07);updLightPool(dt);}
document.querySelectorAll('[data-tod]').forEach(b=>b.addEventListener('click',()=>{G.clock=b.dataset.tod==='night'?20*60:17*60+20;closeOverlay();}));
linearizeBasics();

