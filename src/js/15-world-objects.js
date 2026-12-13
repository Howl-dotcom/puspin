// ================= WORLD OBJECTS =================
// monobloc chairs
const chairs=[];
function chair(x,z,ry,col){const g=new THREE.Group();const m=C(col);const add=(w,h,d,px,py,pz)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(px,py,pz);b.castShadow=true;g.add(b);};
  add(.46,.05,.44,0,.42,0);add(.46,.48,.05,0,.68,-.2);for(const sx of[-.2,.2])for(const sz of[-.18,.18])add(.05,.42,.05,sx,.21,sz);add(.05,.2,.4,-.23,.58,0);add(.05,.2,.4,.23,.58,0);
  g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const col_=addCol(x-.25,0,z-.25,x+.25,.9,z+.25,'chair');chairs.push({g,col:col_,down:false,t:0,pos:new V3(x,0,z)});}
chair(-23.2,-5.0,.2,0xf4f4f0);chair(-18.3,-5.3,-.3,0xd83a3a);chair(-16.0,-4.9,.5,0xf4f4f0);chair(-25.2,-4.7,-.1,0x2a6edb);
// iced coffee cups
const cups=[];for(const [x,z] of coffeeTables){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.07,.055,.2,6),M('cup',{color:0xe8f2ff,transparent:true,opacity:.85}));c.position.y=.1;g.add(c);
  const cf=new THREE.Mesh(new THREE.CylinderGeometry(.06,.05,.14,6),C(0x6a3a1a));cf.position.y=.08;g.add(cf);const st=new THREE.Mesh(new THREE.BoxGeometry(.015,.18,.015),C(0x2ec46a));st.position.set(.02,.24,0);g.add(st);
  g.position.copy(toW(x+.2,.75,z));scene.add(g);cups.push({g,down:false,t:0,vx:0,vz:0,vy:0});}
// croissant
const croissant=new THREE.Group();{for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.07-Math.abs(i-1)*.02,6,4),C(0xd89a3a));b.position.set((i-1)*.08,.05,Math.abs(i-1)*-.03);b.scale.y=.7;croissant.add(b);}
  const pl=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.02,8),C(0xffffff));croissant.add(pl);croissant.position.copy(toW(52,.76,7));scene.add(croissant);}
// shiny tansan (quest caps) + loose coins
function capMesh(col,em){const m=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.04,10),M('cap'+col,{color:col,emissive:em}));m.rotation.x=Math.PI/2;const g=new THREE.Group();g.add(m);scene.add(g);return g;}
const caps=[[19.5,0,-15],[17.6,1.7,2.8],[-25.5,0,-13]].map(([x,y,z])=>{const g=capMesh(0xe8e8f0,0x5555aa);g.position.set(x,y+.35,z);return {g,got:false,pos:new V3(x,y,z)};});
const coinSpots=[];
const coins=coinSpots.map(([x,y,z])=>{const p=x>=35?toW(x,y,z):new V3(x,y,z);const g=capMesh(0xffc21a,0x664400);g.scale.setScalar(.8);g.position.set(p.x,p.y+.35,p.z);return {g,got:false,pos:p};});
// parkour rings
const rings=[[45,2.25,7],[62.2,3.1,5.9],[75,3.6,-9.8],[90,3.6,-9.8]].map(([lx,y,lz],i)=>{const {x,z}=toW(lx,y,lz);const m=new THREE.Mesh(new THREE.TorusGeometry(.55,.06,4,12),new THREE.MeshBasicMaterial({color:0x2ee6ff,transparent:true,opacity:.9}));m.position.set(x,y+.6,z);scene.add(m);return {m,pos:new V3(x,y,z),got:false};});
// laser dot
const laser=new THREE.Group();{const d=new THREE.Mesh(new THREE.CircleGeometry(.12,8),new THREE.MeshBasicMaterial({color:0xff1a1a}));d.rotation.x=-Math.PI/2;laser.add(d);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(16,16,(g)=>{const gr=g.createRadialGradient(8,8,0,8,8,8);gr.addColorStop(0,'rgba(255,60,60,1)');gr.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,16,16);},false),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.setScalar(.8);laser.add(gl);
  laser.position.copy(toW(92,.03,9));scene.add(laser);}
const LZ={tgt:new V3(92,0,9),lp:new V3(92,.03,9),cool:0};
// beacon for pinned target
const beacon=new THREE.Group();{const c=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,40,8,1,true),new THREE.MeshBasicMaterial({color:0xff3ea5,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));c.position.y=20;beacon.add(c);
  const dm=new THREE.Mesh(new THREE.OctahedronGeometry(.3,0),new THREE.MeshBasicMaterial({color:0xffb22e,fog:false}));dm.position.y=1.8;beacon.add(dm);beacon.userData.dm=dm;scene.add(beacon);}

