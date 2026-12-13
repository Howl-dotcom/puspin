// ================= NPC HUMANS =================
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const gr=g.createRadialGradient(16,16,2,16,16,16);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})();
const blobMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});blobMat.userData.lin=1;
function blob(parent,w,l,y=.055){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),blobMat);m.rotation.x=-Math.PI/2;m.position.y=y;m.renderOrder=1;parent.add(m);return m;}
// ---- softer, more human NPCs
function buildHuman(o){
  const g=new THREE.Group();const skc=o.skin||0xc68a5a;const sk=M('skin'+skc,{color:skc,roughness:.62}),sh=M('cloth'+o.shirt,{color:o.shirt,roughness:.9}),pa=M('cloth'+(o.pants||0x2a3550),{color:o.pants||0x2a3550,roughness:.9}),hm=M('hair'+(o.hair||0x1a1210),{color:o.hair||0x1a1210,roughness:.55}),shoe=C(0x1c1c1c);
  const cyl=(p,r0,r1,h,m,x,y,z)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,12),m);c.position.set(x,y,z);c.castShadow=true;c.receiveShadow=true;p.add(c);return c;};
  const sph=(p,rx,ry,rz,m,x,y,z)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),m);s.scale.set(rx,ry,rz);s.position.set(x,y,z);s.castShadow=true;s.receiveShadow=true;p.add(s);return s;};
  const legs=[],arms=[],knees=[],elbows=[];
  for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.095,.92,0);g.add(l);cyl(l,.08,.064,.46,pa,0,-.23,0);sph(l,.064,.05,.066,o.shorts?sk:pa,0,-.46,0);
    const k=new THREE.Group();k.position.y=-.46;l.add(k);cyl(k,.058,.044,.42,o.shorts?sk:pa,0,-.21,0);sph(k,.055,.045,.12,shoe,0,-.435,.045);legs.push(l);knees.push(k);}
  const torso=new THREE.Group();g.add(torso);sph(torso,.165,.11,.115,pa,0,.97,0);cyl(torso,.165,.15,.42,sh,0,1.2,0);sph(torso,.19,.1,.12,sh,0,1.42,0);
  if(o.vest)cyl(torso,.18,.165,.36,M('cloth'+o.vest,{color:o.vest,roughness:.85}),0,1.24,0);
  if(o.apron){const a=new THREE.Mesh(new THREE.BoxGeometry(.3,.5,.02),C(0xf4f0e6));a.position.set(0,1.08,.14);torso.add(a);}
  cyl(torso,.045,.052,.1,sk,0,1.53,0);
  for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.205,1.44,0);torso.add(a);sph(a,.062,.062,.062,sh,0,0,0);cyl(a,.052,.044,.28,sh,0,-.15,0);
    const e=new THREE.Group();e.position.y=-.29;a.add(e);cyl(e,.04,.034,.26,sk,0,-.13,0);sph(e,.038,.05,.028,sk,0,-.29,0);arms.push(a);elbows.push(e);}
  const head=new THREE.Group();head.position.y=1.68;torso.add(head);sph(head,.098,.12,.108,sk,0,0,0);sph(head,.104,.07,.112,hm,0,.058,-.012);sph(head,.098,.09,.06,hm,0,.0,-.058);
  if(o.longHair)cyl(head,.085,.1,.28,hm,0,-.12,-.06);for(const s of[-1,1]){sph(head,.013,.009,.006,C(0x111111),s*.034,.01,.1);sph(head,.018,.026,.012,sk,s*.098,0,0);}sph(head,.016,.02,.02,sk,0,-.018,.108);
  if(o.hat){cyl(head,.108,.108,.07,C(o.hat),0,.095,0);const b=new THREE.Mesh(new THREE.BoxGeometry(.2,.015,.12),C(o.hat));b.position.set(0,.065,.12);head.add(b);}
  const icon=new THREE.Sprite(new THREE.SpriteMaterial({map:ICON.q,transparent:true,depthTest:false}));icon.scale.setScalar(.45);icon.position.y=2.3;icon.visible=false;g.add(icon);
  blob(g,.7,.7,.05);scene.add(g);return {g,legs,arms,torso,head,icon,knees,elbows};}
function animHuman(h,phase,amt){const s=Math.sin(phase);h.legs[0].rotation.x=s*.55*amt;h.legs[1].rotation.x=-s*.55*amt;if(h.knees){h.knees[0].rotation.x=Math.max(0,-Math.cos(phase))*.75*amt;h.knees[1].rotation.x=Math.max(0,Math.cos(phase))*.75*amt;}
  h.arms[0].rotation.x=-s*.45*amt;h.arms[1].rotation.x=s*.45*amt;if(h.elbows){h.elbows[0].rotation.x=-.2-Math.max(0,s)*.35*amt;h.elbows[1].rotation.x=-.2-Math.max(0,-s)*.35*amt;}}

function coneMesh(r,fov,col){const m=new THREE.Mesh(new THREE.CircleGeometry(r,14,-Math.PI/2-fov/2,fov),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.04;const g=new THREE.Group();g.add(m);scene.add(g);return g;}
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
const lerpAng=(a,b,t)=>a+angDiff(b,a)*t;

// watchers (vendors/waiter)
const watchers=[];
function watcherL(name,lx,lz,yawW,yawA,look,o){const w=toW(lx,0,lz),l=toW(...look);return watcher(name,w.x,w.z,yawW+Math.PI,yawA+Math.PI,[l.x,l.y,l.z],o);}
function watcher(name,x,z,yawW,yawA,look,o){const h=buildHuman(o);h.g.position.set(x,0,z);const cn=coneMesh(4.2,1.75,0xff3030);cn.position.set(x,0,z);
  const w={name,h,pos:new V3(x,0,z),yawW,yawA,yaw:yawW,state:'watch',t:rr(3,5),susp:0,cone:cn,look:new V3(...look),d:distOf(x,z)};watchers.push(w);return w;}
const vendorFB=watcher('Kuya Ben',6,6.25,Math.PI,0,[6,1,4.9],{shirt:0xe8e0c8,pants:0x4a3a2a,apron:1,hat:0xffffff});
const waiter=watcherL('Waiter Migs',52,12.4,Math.PI,0.6,[52,.8,7],{shirt:0x1e3b2f,pants:0x111111,apron:1});
const vendorJJ=watcherL('Ate Lorna',116,9.0,Math.PI,0,[116,1,8],{shirt:0xffd400,pants:0x2a2a6a,apron:1,hair:0x2a1410});

// guards
const guards=[];
function guard(path,o,dist){if(dist>0)path=path.map(([x,z])=>{const w=toW(x,0,z);return [w.x,w.z];});const h=buildHuman(o);const g={h,path:path.map(p=>new V3(p[0],0,p[1])),pi:1,pos:new V3(path[0][0],0,path[0][1]),yaw:0,state:'patrol',lost:0,rest:0,phase:0,d:dist,cone:coneMesh(9,1.3,0xff2a2a)};guards.push(g);return g;}
guard([[-34,-.95],[30,-.95]],{shirt:0x6a1420,vest:0x8a1a28,pants:0x2a2a2a,hat:0x111111},0);
guard([[38,0],[86,0],[86,-4],[38,-4]],{shirt:0x1a2a5a,pants:0x111a33,hat:0x1a2a5a},1);
guard([[108,3.8],[178,3.8]],{shirt:0x1a2a5a,pants:0x111a33,hat:0x1a2a5a},2);
guard([[127,-3],[151,-3],[151,-18.5],[127,-18.5]],{shirt:0x2a2a2a,vest:0x2a2a2a,pants:0x111111,hat:0x222222},2);

// pedestrians
const peds=[];
const shirts=[0xff7a59,0x5ab0ff,0xf2f2f2,0x8ad46a,0xd46ad4,0xffd166,0x3a3a3a,0x2ec4b6];
function ped(a,b,d){if(d>0){const A=toW(a[0],0,a[1]),B=toW(b[0],0,b[1]);a=[A.x,A.z];b=[B.x,B.z];}const h=buildHuman({longHair:rnd()<.45,shorts:rnd()<.35,shirt:shirts[peds.length%8],pants:[0x2a3550,0x5a4632,0x1a1a1a][peds.length%3],skin:[0xc68a5a,0xe0b08a,0xa86a3a][peds.length%3],hair:[0x1a1210,0x4a2a10,0x111111][peds.length%3]});
  const p={h,a:new V3(a[0],0,a[1]),b:new V3(b[0],0,b[1]),t:rnd(),dir:1,spd:rr(1,1.4),state:'walk',petT:0,charmed:false,d,pos:new V3(),phase:0,yaw:0};peds.push(p);return p;}
ped([40,-6],[64,-6],1);ped([56,11],[80,11],1);ped([70,3.6],[82,3.6],1);ped([88,-5],[101,-5],1);
ped([108,-6.5],[124,-6.5],2);ped([122,7.4],[156,7.4],2);ped([128,-20],[150,-20],2);

