// ---------- TRAFFIC MANAGER ----------
const LANES=[];
function mkLane(pts,kind,local){if(pts.length<2)return;const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));if(cum[cum.length-1]<25)return;LANES.push({pts,cum,len:cum[cum.length-1],kind,local,veh:[]});}
function clipRuns(pts){const S=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const k=Math.max(1,Math.ceil(L/2));for(let j=0;j<k;j++){const t=j/k;S.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}S.push(pts[pts.length-1]);
  const runs=[];let r=[];for(const p of S){const q={x:p[0],z:p[1]};const bad=p[0]<WB.x0+3||p[0]>WB.x1-3||p[1]<WB.z0+3||p[1]>WB.z1-3||inRect(q,PIECE.T,3)||inRect(q,PIECE.B,3)||inRect(q,PIECE.M,3);if(bad){if(r.length>1)runs.push(r);r=[];}else r.push(p);}if(r.length>1)runs.push(r);return runs;}
mkLane([[34,.55],[-39,.55]],'main',true);// Taguig barangay street (one-way)
{const a=toW(106,0,0),b=toW(179,0,0);const c=[[a.x,a.z],[b.x,b.z]];mkLane(offs(c,2.5),'main',false);mkLane(offs(c.slice().reverse(),2.5),'main',false);}
for(const rd of ROADS){const mid=rd.p[Math.floor(rd.p.length/2)];const local=rd.k==='minor'||distOf(mid[0],mid[1])===0;
  for(const run of clipRuns(rd.p)){const o=rd.w/4;mkLane(offs(run,o),rd.k,local);mkLane(offs(run.slice().reverse(),o),rd.k,local);}}
function laneAt(L,s){s=((s%L.len)+L.len)%L.len;let i=1;while(i<L.cum.length-1&&L.cum[i]<s)i++;const a=L.pts[i-1],b=L.pts[i];const seg=L.cum[i]-L.cum[i-1]||1;const t=(s-L.cum[i-1])/seg;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])];}
// ---- vehicle models (low-poly, local +z = forward) ----
const VM={win:M('vwin',{color:0x1b2430,roughness:.08,metalness:.5}),tire:C(0x161616),rim:C(0x9a9a9a),head:(()=>{const m=new THREE.MeshBasicMaterial({color:LIN(0xfff2d0).multiplyScalar(4)});m.userData.lin=1;return m;})(),
  tail:(()=>{const m=new THREE.MeshBasicMaterial({color:LIN(0xff2020).multiplyScalar(3)});m.userData.lin=1;return m;})(),brake:(()=>{const m=new THREE.MeshBasicMaterial({color:LIN(0xff2020).multiplyScalar(9)});m.userData.lin=1;return m;})()};
const BOXG=new THREE.BoxGeometry(1,1,1),WHG=new THREE.CylinderGeometry(1,1,1,10);
function vb(g,w,h,d,m,x,y,z){const b=new THREE.Mesh(BOXG,m);b.scale.set(w,h,d);b.position.set(x,y,z);b.castShadow=true;g.add(b);return b;}
function wheels(g,w,r,zs){for(const z of zs)for(const s of[-1,1]){const t=new THREE.Mesh(WHG,VM.tire);t.scale.set(r,.22,r);t.rotation.z=Math.PI/2;t.position.set(s*w/2,r,z);g.add(t);}}
const VTYPES={
 jeepney:{len:5.6,w:1.9,h:2.2,sp:[4.5,6.5],horn:'jeep',make(g,col){vb(g,1.9,1.45,4.2,M('jp',{map:T.jeep}),0,1.1,-.6);vb(g,1.75,.6,1.3,M('jpf',{map:T.jeepFront}),0,.85,2.15);vb(g,2.05,.12,4.7,C(0xc0c6cc),0,1.9,-.4);vb(g,1.7,.55,.1,VM.win,0,1.45,1.52);
   const hood=vb(g,.25,.35,.25,C(0xf0f0f0),0,1.3,2.55);wheels(g,1.85,.38,[1.8,-2.0]);return 2.83;}},
 tricycle:{len:2.4,w:1.5,h:1.7,sp:[3.5,5],horn:'trike',make(g,col){vb(g,.35,.5,1.6,C(col),-.4,.6,0);vb(g,.95,1.1,1.5,TM('tk',T.trike),.35,.95,-.05);vb(g,1.1,.08,1.7,C(0x222222),.3,1.55,0);
   vb(g,.4,.55,.3,C(0x3a3a7a),-.4,1.15,-.2);vb(g,.25,.25,.25,C(0xc68a5a),-.4,1.55,-.2);wheels(g,.0,.3,[.75,-.7]);const t=new THREE.Mesh(WHG,VM.tire);t.scale.set(.3,.2,.3);t.rotation.z=Math.PI/2;t.position.set(.85,.3,-.4);g.add(t);return 1.2;}},
 moto:{len:1.9,w:.7,h:1.5,sp:[5,8],horn:'moto',make(g,col){vb(g,.32,.45,1.5,C(col),0,.6,0);vb(g,.3,.12,.7,C(0x111111),0,.9,-.2);vb(g,.42,.55,.3,C([0xd04040,0x2a6edb,0xf0c030][(rnd()*3)|0]),0,1.2,-.15);
   const hm=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),C(0x111111));hm.position.set(0,1.62,-.1);g.add(hm);wheels(g,0,.3,[.62,-.62]);return .95;}},
 minibus:{len:6.4,w:2.2,h:2.8,sp:[6,9],horn:'mini',make(g,col){vb(g,2.2,2.3,6.4,C(col),0,1.45,0);vb(g,2.22,.75,5.6,VM.win,0,1.95,-.2);vb(g,2.1,.08,1.2,C(0x2ecc71),0,2.62,0);vb(g,1.6,.25,.06,VM.head,0,2.45,3.21);wheels(g,2.1,.42,[2.2,-2.2]);return 3.2;}},
 bus:{len:10,w:2.5,h:3.2,sp:[6,9],horn:'bus',make(g,col){vb(g,2.5,2.8,10,C(col),0,1.7,0);vb(g,2.52,.9,9,VM.win,0,2.25,-.3);vb(g,2.52,.25,10,C(0xffffff),0,1.0,0);vb(g,1.8,.3,.06,VM.head,0,2.85,5.01);wheels(g,2.4,.5,[3.4,-3.2]);return 5;}},
 truck:{len:7.4,w:2.4,h:3.1,sp:[5,8],horn:'truck',make(g,col){vb(g,2.3,2.1,2,C(col),0,1.45,2.6);vb(g,2.2,.7,.08,VM.win,0,2,3.61);vb(g,2.4,2.8,5,C(0xe6e2d8),0,1.9,-1);wheels(g,2.3,.48,[2.6,-1.4,-2.8]);return 3.7;}},
 pickup:{len:3.4,w:2.3,h:2.25,sp:[6,9],horn:'car2',make(g,col){vb(g,2.1,1.1,3.2,C(col),0,.9,0);vb(g,1.9,.7,1.5,VM.win,0,1.75,.3);wheels(g,2.1,.38,[1.1,-1.1]);return 1.62;}},
 sedan:{len:4.3,w:1.8,h:1.5,sp:[7,11],horn:'car',make(g,col){vb(g,1.8,.7,4.3,C(col),0,.65,0);vb(g,1.6,.6,2.2,VM.win,0,1.28,-.2);vb(g,1.62,.06,1.9,C(col),0,1.6,-.25);wheels(g,1.8,.33,[1.35,-1.35]);return 2.15;}},
 suv:{len:4.7,w:1.95,h:1.9,sp:[7,10],horn:'car2',make(g,col){vb(g,1.95,.95,4.7,C(col),0,.85,0);vb(g,1.8,.72,3.1,VM.win,0,1.65,-.3);vb(g,1.82,.08,3,C(col),0,2.04,-.3);wheels(g,1.95,.38,[1.5,-1.5]);return 2.35;}}};
const CARCOL=[0xf2f2f2,0x1a1a1a,0x7a1d2a,0x2f5aa0,0x9aa0a8,0xc9a227,0x2e7d4f,0xd0d0c8];
const VEHS=[];
function spawnVeh(L,s){const pool=L.local?['jeepney','jeepney','tricycle','tricycle','moto','pickup']:L.kind==='hwy'?['bus','truck','minibus','sedan','pickup','suv']:['minibus','sedan','pickup','suv','jeepney','bus','moto'];
  const type=pool[(rnd()*pool.length)|0],T_=VTYPES[type];const g=new THREE.Group();const col=CARCOL[(rnd()*CARCOL.length)|0];const fz=T_.make(g,col);
  const hl=[];for(const s of[-1,1]){const x=type==='moto'?0:s*(T_.w/2-.3);if(type==='moto'&&s>0)continue;vb(g,.28,.16,.06,VM.head,x,type==='moto'?.85:.8,fz+.02);hl.push(vb(g,.26,.14,.06,VM.tail,x,type==='moto'?.8:.85,-T_.len/2-.02));}
  scene.add(g);const ve={L,s,v:0,vmax:rr(...T_.sp)*(L.kind==='hwy'?1.35:1),type,T:T_,g,tails:hl,col:addCol(0,-99,0,0,-98,0,'veh'),honk:0,stopT:0,brk:false,pos:new V3()};L.veh.push(ve);VEHS.push(ve);return ve;}
{seed=1212;let total=0;for(const L of LANES){const want=Math.min(L.kind==='hwy'?4:L.local?3:2,Math.floor(L.len/38));for(let i=0;i<want&&total<64;i++){spawnVeh(L,L.len*(i+rr(0,.6))/want);total++;}}}
sfx.horn=(type,vol)=>{if(!AC||muted||vol<.03)return;const v=Math.min(.12,vol*.12);
  ({jeep:()=>{osc('square',440,0,.16,v,0,1400,1);osc('square',554,0,.16,v,0,1400,1);osc('square',440,0,.2,v,.2,1400,1);osc('square',554,0,.2,v,.2,1400,1);},
    trike:()=>{osc('square',880,830,.12,v*.8,0,2400,2);osc('square',880,830,.12,v*.8,.16,2400,2);},moto:()=>{osc('sawtooth',1250,1180,.22,v*.6,0,2800,3);},
    mini:()=>{[523,659,784].forEach((f,i)=>osc('triangle',f,0,.18,v,i*.12));},bus:()=>{osc('sawtooth',196,0,.7,v,0,700,1);osc('sawtooth',247,0,.7,v,0,700,1);},
    truck:()=>{osc('sawtooth',150,140,.9,v*1.2,0,500,1);osc('sawtooth',185,175,.9,v,0,500,1);},car:()=>{osc('square',410,0,.12,v,0,1500,1);osc('square',410,0,.18,v,.17,1500,1);},
    car2:()=>{osc('square',350,0,.35,v,0,1200,1);osc('square',440,0,.35,v,0,1200,1);}})[type]();};
function updTraffic(dt){const p=P.pos;const lastRide=P.ride;P.ride=null;
  for(const L of LANES)L.veh.sort((a,b)=>a.s-b.s);
  for(const ve of VEHS){const L=ve.L,T_=ve.T;const ox=ve.pos.x,oz=ve.pos.z;let [x,z,a]=laneAt(L,ve.s);const fx=Math.sin(a),fz=Math.cos(a);let target=ve.vmax*(WX.rain>.5?.75:1);ve.brk=false;
    // passenger stops (jeepneys, buses) -> temporary platforms
    if(ve.stopT>0){ve.stopT-=dt;target=0;}else if((ve.type==='jeepney'||ve.type==='minibus'||ve.type==='bus')&&Math.random()<dt*.03)ve.stopT=rr(3,7);
    // cat on the road ahead
    const rx=p.x-x,rz=p.z-z,ah=rx*fx+rz*fz,lat=Math.abs(rx*fz-rz*fx);
    if(P.pos.y<T_.h-.3&&ah>-T_.len/2&&ah<T_.len/2+5+ve.v*1.1&&lat<T_.w/2+1.1&&p.y<1.8){target=0;ve.brk=true;if(ve.honk<=0&&ve.v>.5){const d=Math.hypot(rx,rz);sfx.horn(T_.horn,1-d/40);ve.honk=2.8;}}
    for(const pd of peds){const qx=pd.pos.x-x,qz=pd.pos.z-z,qa=qx*fx+qz*fz,ql=Math.abs(qx*fz-qz*fx);if(qa>0&&qa<T_.len/2+4&&ql<1.1){target=0;break;}}
    // vehicle ahead in lane
    const i=L.veh.indexOf(ve);const nx=L.veh[(i+1)%L.veh.length];if(nx&&nx!==ve){let gap=nx.s-ve.s;if(gap<0)gap+=L.len;gap-=(nx.T.len+T_.len)/2;if(gap<2.5+ve.v*.9)target=Math.min(target,Math.max(0,nx.v-1));}
    if(lastRide===ve&&L.len-ve.s<9){target=0;if(!ve.para){ve.para=1;toast('PARA! Last stop — hop onto another jeepney or bus to keep riding.');}}else if(ve.s<5)ve.para=0;
    ve.honk-=dt;ve.v+=clamp(target-ve.v,-14*dt,3*dt);ve.s+=ve.v*dt;if(ve.s>L.len){if(lastRide===ve)ve.s=L.len-.01;else ve.s-=L.len;}
    [x,z,a]=laneAt(L,ve.s);ve.pos.set(x,0,z);ve.g.position.set(x,0,z);ve.g.rotation.y=a;
    const near=Math.hypot(x-p.x,z-p.z)<110;ve.g.visible=near;
    for(const t of ve.tails)t.material=ve.brk||ve.v<.5?VM.brake:VM.tail;
    // collider (shrunk AABB of the rotated footprint)
    const ex=(Math.abs(Math.sin(a))*T_.len/2+Math.abs(Math.cos(a))*T_.w/2)*.86,ez=(Math.abs(Math.cos(a))*T_.len/2+Math.abs(Math.sin(a))*T_.w/2)*.86;
    if(near){ve.col.min.set(x-ex,0,z-ez);ve.col.max.set(x+ex,T_.h,z+ez);carryCat(ve,ox,oz);}else{ve.col.min.set(0,-99,0);ve.col.max.set(0,-98,0);}
    if(near&&FLOOD.level>.12&&ve.v>2&&inFlood(x,z)&&Math.random()<dt*6)emit(splashTex,v(x+rr(-1,1),FLOOD.level,z+rr(-1,1)),3,1.5);}}
function nearStoppedVeh(){for(const ve of VEHS)if(ve.v<.4&&ve.g.visible&&Math.hypot(ve.pos.x-P.pos.x,ve.pos.z-P.pos.z)<ve.T.len/2+1.6&&P.pos.y<ve.T.h)return true;return false;}
// HUD hooks
setWeather('sunny',true);
document.querySelectorAll('[data-wx]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.wx;if(k==='auto'){WX.auto=true;setWeather(WX.kind,true);}else{WX.auto=false;setWeather(k);}closeOverlay();}));
linearizeBasics();

// Kenney Starter Kits (Racing, City Builder) — MIT License (c) 2023-2025 Kenney (kenney.nl). Embedded glTF models.
const KASSET={truckRed:ASSET("models/kenney/truckRed.glb"),
truckYellow:ASSET("models/kenney/truckYellow.glb"),
truckGreen:ASSET("models/kenney/truckGreen.glb"),
truckPurple:ASSET("models/kenney/truckPurple.glb"),
moto:ASSET("models/kenney/moto.glb"),
bldA:ASSET("models/kenney/bldA.glb"),
bldB:ASSET("models/kenney/bldB.glb"),
bldC:ASSET("models/kenney/bldC.glb"),
bldD:ASSET("models/kenney/bldD.glb"),
garage:ASSET("models/kenney/garage.glb"),
trees:ASSET("models/kenney/trees.glb")};


