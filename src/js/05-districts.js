// ================= DISTRICTS =================
const DIST=[
 {name:'TAGUIG - EMBO',short:'Taguig',col:'#c98a5a',cx:-2.5,cz:0},
 {name:'BGC - HIGH STREET',short:'BGC',col:'#d8c7b0',cx:PIECE.B.cx,cz:PIECE.B.cz,lx0:35,lx1:105},
 {name:'MAKATI - AYALA',short:'Makati',col:'#a9a3ad',cx:PIECE.M.cx,cz:PIECE.M.cz,lx0:105,lx1:180}];
const distOf=(x,z)=>x>xAtZ(HWY_C5,z)?0:x>xAtZ(HWY_EDSA,z)?1:2;
// BGC / Makati set pieces are authored in a legacy strip frame and rotated 180° into their real spots
const toW=(x,y,z)=>x<105?new V3(-x+70+PIECE.B.cx,y,-z+PIECE.B.cz):new V3(-x+142.5+PIECE.M.cx,y,-z+PIECE.M.cz);
const toL=p=>inRect(p,PIECE.M,8)?new V3(-(p.x-142.5-PIECE.M.cx),p.y,-(p.z-PIECE.M.cz)):new V3(-(p.x-70-PIECE.B.cx),p.y,-(p.z-PIECE.B.cz));
const legacyOf=p=>(inRect(p,PIECE.B,8)||inRect(p,PIECE.M,8))?toL(p):p;

// house helper with yero roof (flat collider, slight slope visual)
const yeroMeshes=[];const HOUSES05=[];
function house(x0,x1,z0,z1,h,wallT,roofI,o={}){
  const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  box(w,h,d,TM('w'+wallT.uuid,wallT),cx,0,cz,{map:'#b9876a',s:2});
  const r=new THREE.Mesh(new THREE.BoxGeometry(w+.5,.14,d+.6),TM('y'+roofI,T.yero[roofI]));boxUV(r.geometry,w+.5,.14,d+.6,1.5);
  r.position.set(cx,h+.07,cz);r.rotation.x=(o.front>0?-1:1)*0.06;r.castShadow=true;r.receiveShadow=true;scene.add(r);
  const c=addCol(x0,h,z0,x1,h+.14,z1,'yero');yeroMeshes.push(c);HOUSES05.push({x0,x1,z0,z1,h,front:o.front||0});
  // windows on front face
  if(o.front){const fz=o.front>0?z1+.02:z0-.02;const n=Math.max(1,Math.floor(w/3.2));
    for(let i=0;i<n;i++){const wx=x0+(i+.5)*w/n;const fl=h>4.5?2:1;for(let f=0;f<fl;f++){
      const wm=plane(1.1,.9,C(0x2a2a35),wx,1.4+f*2.2,fz,o.front>0?0:Math.PI);
      const gm=plane(1.2,1,M('grl',{map:T.grille,transparent:true,alphaTest:.5,side:THREE.DoubleSide}),wx,1.4+f*2.2,fz+(o.front>0?.03:-.03),o.front>0?0:Math.PI);}}
    if(!o.nodoor){plane(.9,1.9,TM('door',T.wood),x0+w*.15+.5,.95,fz,o.front>0?0:Math.PI);}}
}
const wallCols=['#e9c46a','#f4a6a6','#9fd3c7','#f6e7c1','#c7b8ea','#ffd1a1','#b5e48c','#f2b5d4'];
const WT=wallCols.map(c=>wallTex(c));

// ---------- DISTRICT 0: TAGUIG ----------
ground(-40,-ZB,35,ZB,T.concrete,0,2,'g0');
ground(-40,-4,35,4,T.asphalt,.01,2,'r0');
for(let x=-38;x<34;x+=4)box(2,.02,.15,C(0xf2efe6),x,.045,0,{col:false,cast:false});
// houses south (front faces +z toward street)
house(-38,-27,-16,-7,3.4,WT[0],0,{front:1});
house(-16.6,-12.4,-13,-8,3.6,WT[2],2,{front:1});
house(-2,8,-15,-7,3.4,WT[3],1,{front:1});
house(10,17,-14,-7,4.0,WT[4],3,{front:1});
house(21,33,-16,-7,3.6,WT[5],4,{front:1});
// north
house(-38,-26,7.5,18,3.6,WT[6],1,{front:-1});
house(-24,-12,7.5,17,4.4,WT[7],2,{front:-1});
house(-10,2,7.5,16,3.4,WT[1],0,{front:-1});
house(4,14,8.5,17,3.8,WT[0],3,{front:-1});
house(16,24,7.5,15,3.2,WT[2],4,{front:-1});
house(26,33,7.5,16,4.0,WT[3],1,{front:-1});
// back rows (skyline filler)
for(let x=-38;x<32;x+=rr(6,9)){const w=rr(4.5,7);house(x,Math.min(x+w,33),-28,-19,rr(3,6.5),WT[(rnd()*8)|0],(rnd()*5)|0,{});house(x+1,Math.min(x+w+1,33),20,28.5,rr(3,6.5),WT[(rnd()*8)|0],(rnd()*5)|0,{});}
// House A (two-story) + awning + balcony = Yero Roof King route
house(-12,-4,-14,-7,5.2,T.hollow,0,{front:1,nodoor:false});
const aw=box(4.4,.15,1.6,TM('y3',T.yero[3]),-8,2.85,-5.4,{kind:'yero',map:'#a83a3a'});
for(const px of[-10,-6])cyl(.05,.05,2.85,C(0x555555),px,0,-4.7);
box(2.2,.2,.8,C(0x8a8580),-8,3.9,-6.6,{kind:'solid'});
box(2.2,.5,.06,M('grl',{}),-8,4.1,-6.22,{col:false});
// Sari-sari store
boxA(-24,0,-12,-17,3.0,-6.5,TM('ss',T.hollow),{map:'#d8a0a0',mk:'store'});
{const r=new THREE.Mesh(new THREE.BoxGeometry(7.6,.12,7.2),TM('y1',T.yero[1]));r.position.set(-20.5,3.06,-9.0);r.rotation.x=-.07;r.castShadow=true;scene.add(r);yeroMeshes.push(addCol(-24.3,3.0,-12.6,-16.7,3.12,-5.4,'yero'));}
plane(5.6,1.4,M('sign',{map:T.sign}),-20.5,2.3,-6.47,0);
plane(4.4,1.3,M('grl',{}),-20.8,1.15,-6.47,0);
plane(4.2,.6,M('snk',{map:T.snacks,transparent:true,alphaTest:.5,side:THREE.DoubleSide}),-20.8,1.55,-6.4,0);
box(4.4,.9,.5,TM('wd',T.wood),-20.8,0,-6.25,{col:true});
box(2.2,.45,.45,TM('wd',T.wood),-20.5,0,-5.4,{kind:'bench'});
bulb(-20.5,2.75,-6.0,0xfff0a0,.12);lamp(-20.5,2.6,-5.6,0xffc070,1.4,9);
// softdrink crate stacks (decor near store)
for(let i=0;i<3;i++)box(.5,.4,.5,TM('cr',T.crate),-17.4+(i%2)*.1,i*.4,-6.0,{s:.5});
// Jeepney (x -11..-5)
const jeep=new THREE.Group();scene.add(jeep);
boxA(-9.6,.35,-3.5,-5,2.3,-1.5,M('jp',{map:T.jeep}),{s:5,map:'#d9dde2',mk:'jeep'});
boxA(-11.2,.35,-3.3,-9.6,1.35,-1.7,M('jpf',{map:T.jeepFront}),{s:2,map:'#c9ced3'});
boxA(-9.7,1.35,-3.4,-9.5,2.0,-1.6,M('ws',{color:0x6fb4e8}),{col:false});
box(.3,.5,.2,C(0xffffff),-11.0,1.35,-2.5,{col:false});// hood ornament horse-ish
for(const [wx,wz] of[[-10.3,-3.5],[-10.3,-1.5],[-6,-3.5],[-6,-1.5]]){const wh=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.25,8),C(0x1a1a1a));wh.rotation.x=Math.PI/2;wh.position.set(wx,.38,wz);scene.add(wh);}
box(5.2,.08,2.2,C(0xc0c6cc),-7.3,2.3,-2.5,{col:false});
// sunny spot on hood
const sunSpot=plane(1.1,1.1,new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.45,depthWrite:false}),-10.4,1.37,-2.5);sunSpot.rotation.x=-Math.PI/2;
// crates behind jeep (stairs)
[[-4.6,4],[-4.0,3],[-3.4,2],[-2.8,1]].forEach(([x,n],k)=>{for(let i=0;i<n;i++)box(.55,.4,.55,TM(k%2?'crB':'cr',k%2?T.crateB:T.crate),x,i*.4,-2.5,{s:.55,kind:'crate'});});
// Tricycle (x 18, z 2.8)
boxA(16.8,.3,2.1,18.4,1.6,3.5,M('tk',{map:T.trike}),{s:1.6,map:'#1f8a4a'});
boxA(18.4,.3,2.6,19.8,1.0,3.2,C(0x333333));
boxA(16.6,1.6,2.0,18.6,1.7,3.6,C(0x222222),{kind:'solid'});
// Fishball cart (x 6, z 5)
const cart=new THREE.Group();scene.add(cart);
boxA(5.1,0,4.5,6.9,.95,5.5,TM('wd',T.wood),{map:'#8b5a33',mk:'cart'});
box(.6,.25,.6,C(0x2a2a2a),5.5,.95,5.0,{col:false});
const embers=box(.5,.05,.5,new THREE.MeshBasicMaterial({color:0xff5a1a}),5.5,1.2,5.0,{col:false,cast:false});
const fishballs=new THREE.Group();scene.add(fishballs);
for(let i=0;i<4;i++){const s=cyl(.01,.01,.35,C(0xd8c49a),6.1+i*.15,.95,4.9,4);for(let j=0;j<3;j++){const b=new THREE.Mesh(new THREE.SphereGeometry(.045,5,4),C(0xd08a3a));b.position.set(6.1+i*.15,1.05+j*.09,4.9);fishballs.add(b);}s.userData.fb=1;}
cyl(.03,.03,1.6,C(0x777777),6.6,.95,5.4,4);
{const u=new THREE.Mesh(new THREE.ConeGeometry(1.3,.5,8),TM('umb',T.umb));u.position.set(6.6,2.6,5.4);u.castShadow=true;scene.add(u);}
lamp(5.5,1.4,5.0,0xff6a2a,1.6,5);
// Meralco poles + sagging wires
const poleXs=[[-30,-5.3],[-1,-5.3],[24,-5.3],[-28,6.3],[0,6.6],[22,6.3]];
for(const [x,z] of poleXs){cyl(.13,.17,7,TM('cc',T.concrete),x,0,z,6);addCol(x-.17,0,z-.17,x+.17,7,z+.17);box(1.4,.1,.1,C(0x5a5a5a),x,6.4,z,{col:false});cyl(.12,.12,.4,C(0x777788),x+.4,5.7,z,6);}
const wireMat=new THREE.LineBasicMaterial({color:0x151515});
const WIRES=[];
function wire(a,b,sag){const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new V3(lerp(a.x,b.x,t),lerp(a.y,b.y,t)-Math.sin(t*Math.PI)*sag,lerp(a.z,b.z,t)));}{const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wireMat);ln.userData.base=Float32Array.from(ln.geometry.attributes.position.array);ln.userData.ph=rnd()*6;scene.add(ln);WIRES.push(ln);}}
for(const side of[[0,1,2],[3,4,5]])for(let i=0;i<2;i++)for(const dy of[6.4,6.0,5.6]){const a=poleXs[side[i]],b=poleXs[side[i+1]];wire(new V3(a[0],dy,a[1]),new V3(b[0],dy,b[1]),.9);}
wire(new V3(-1,6.2,-5.3),new V3(0,6.2,6.6),.6);wire(new V3(-30,6.0,-5.3),new V3(-28,6.0,6.3),.7);
// house drop wires
wire(new V3(-1,5.8,-5.3),new V3(-6,4.5,-7),.4);wire(new V3(24,5.8,-5.3),new V3(27,3.4,-7),.3);
// plants & misc
for(const [x,z] of[[-14,-6.2],[2,-6.4],[12,6.9],[-30,6.9],[30,-6.4]]){box(.5,.5,.5,C(0x6e4a2a),x,0,z,{s:.5});const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.45,0),C(0x3d8a3a));p.position.set(x,.85,z);scene.add(p);}
// Gate D0->D1 at x=35
function gateWall(x,h,label){const g=new THREE.Group();scene.add(g);
  const m=new THREE.Mesh(new THREE.BoxGeometry(1,h,ZB*2),TM('str',T.stripes));boxUV(m.geometry,1,h,ZB*2,1.5);m.position.set(x,h/2,0);m.castShadow=true;g.add(m);
  const col=addCol(x-.5,0,-ZB,x+.5,h,ZB,'gate');
  for(const z of[-3.5,3.5]){cyl(.25,.25,h+1.8,C(0x2d2d2d),x,0,z,6);}
  const sg=canvasTex(128,32,(c)=>{c.fillStyle='#0d3b1e';c.fillRect(0,0,128,32);c.fillStyle='#fff';c.font='bold 12px monospace';c.fillText(label,6,20);c.fillStyle='#7dff6a';c.fillRect(0,28,128,4);},false);
  plane(6,1.5,new THREE.MeshBasicMaterial({map:sg,side:THREE.DoubleSide}),x,h+1.3,0,Math.PI/2);
  const gt={x,g,mesh:m,col,h,open:0,opening:false};gates.push(gt);return gt;}
const SN0=scene.children.length,SC0=colliders.length,SR0=mapRects.length;

// ---------- DISTRICT 1: BGC ----------
ground(35,-ZB,105,ZB,T.pavers,0,2.5,'g1');
ground(35,-3,105,3,T.asphalt,.01,2,'r1');
for(let x=37;x<104;x+=5)box(2.4,.02,.15,C(0xffffff),x,.045,0,{col:false,cast:false});
function tower(x0,x1,z0,z1,h,glass,o={}){const m=boxA(x0,0,z0,x1,h,z1,M('gl'+glass+(o.e?'e':''),{map:glass==1?T.glass:T.glass2,emissive:o.e?0xffffff:0,emissiveMap:o.e?T.glassE:null,emissiveIntensity:.6}),{s:4,map:o.mc||'#5a7b96',mk:'tower'});
  boxA(x0-.3,0,z0-.3,x1+.3,1.2,z1+.3,TM('cc',T.concrete),{col:false});return m;}
tower(38,52,-30,-16,42,1,{e:1});tower(56,68,-30,-18,55,2);tower(96,104,-30,-14,30,1,{e:1});
tower(38,54,16,30,38,2);tower(58,74,18,30,50,1,{e:1});tower(78,104,17,30,34,2);
// podium + elevated ledge
boxA(70,0,-24,94,6,-11,TM('cc',T.concrete),{map:'#9a8f86'});tower(72,92,-24,-16,40,1,{e:1});
for(const [a,b] of[[70,80],[82,92]]){boxA(a,3.45,-11,b,3.6,-8.6,C(0xd0d0d0),{kind:'ledge',map:'#e0e0e0'});box(b-a,.6,.06,M('rail',{color:0x2ee6ff,emissive:0x0a4a55}),(a+b)/2,3.6,-8.65,{col:false});
  for(let x=a+1;x<b;x+=4)cyl(.12,.12,3.45,C(0xaaaaaa),x,0,-9.2,6);}
// mural wall
boxA(38,0,-13.6,54,5,-13,C(0xe0d6c8),{map:'#ffde3a',mk:'mural'});
plane(16,5,M('mur',{map:T.mural}),46,2.5,-12.98,0);
// cafe storefront + patio
boxA(42,0,14,55,4.2,16,M('cafeW',{color:0x2a3a34}),{map:'#2a3a34'});
plane(7,1.4,M('cs',{map:T.cafeSign}),48.5,3.4,13.98,0);
plane(10,2.2,M('cafegl',{color:0xffd59a,emissive:0x6a3a10}),48.5,1.3,13.97,0);
boxA(42,3.3,12.6,55,3.45,14,TM('umbG',T.umbG),{col:false});
const cafeTables=[[45,7],[48.5,9.2],[52,7]];
for(const [x,z] of cafeTables){boxA(x-.5,0,z-.5,x+.5,.75,z+.5,C(0xf2ede4),{kind:'table',s:1});cyl(.04,.04,1.5,C(0x555555),x,.75,z,4);
  boxA(x-1.15,2.1,z-1.15,x+1.15,2.25,z+1.15,TM('umb',T.umb),{kind:'umbrella',s:1,map:'#e8452c'});
  for(const dx of[-.9,.9])box(.4,.45,.4,C(0x3a3a3a),x+dx,0,z,{s:.5});}
lamp(48.5,3,12.5,0xffb060,1.2,10);
for(let x=43;x<55;x+=1.5)bulb(x,3.25,12.5,0xffe8a0,.06);
// sculpture (parkour)
boxA(60.8,0,4.8,63.2,1.0,7.2,C(0xff3ea5),{map:'#ff3ea5',mk:'sculpt'});
boxA(61.8,1.0,5.6,63.4,2.0,7.2,C(0x2ee6ff));
boxA(61.7,2.0,5.4,62.7,3.1,6.4,C(0xffb22e));
{const d=new THREE.Mesh(new THREE.OctahedronGeometry(.4,0),C(0x7a1dff));d.position.set(62.2,3.6,5.9);scene.add(d);d.userData.spin=1;var sculptGem=d;}
// planter + kiosk
boxA(66.5,0,-5.6,68,.7,-4.4,C(0x7a6a5a),{map:'#7a6a5a'});
{const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.6,0),C(0x2f8a3a));p.position.set(67.25,1.1,-5);scene.add(p);}
boxA(69,0,-7.5,71,2.2,-5.5,M('kio',{color:0x1e6b8c}),{map:'#1e6b8c',mk:'kiosk'});
plane(1.8,.5,M('kios',{color:0xffd400,emissive:0x443300}),70,1.8,-5.49,0);
// SUVs
function suv(x,z,col){boxA(x-2.2,.35,z-.9,x+2.2,1.3,z+.9,C(col),{map:'#'+col.toString(16).padStart(6,'0')});boxA(x-1.4,1.3,z-.85,x+1.2,1.95,z+.85,C(0x223344));
  for(const dx of[-1.4,1.4])for(const dz of[-.9,.9]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.2,8),C(0x111111));w.rotation.x=Math.PI/2;w.position.set(x+dx,.35,z+dz);scene.add(w);}}
suv(58,2.0,0xf2f2f2);suv(68,-2.0,0x1a1a1a);suv(78,2.0,0x7a1d2a);
// pocket park
ground(82,4,102,14,T.grass,.015,2,'park');mapRects.push({x0:82,z0:4,x1:102,z1:14,c:'#5f9a3c',h:.02,k:'park'});
function tree(x,z,s=1){cyl(.15*s,.2*s,1.6*s,TM('wd',T.wood),x,0,z,5);addCol(x-.2,0,z-.2,x+.2,1.6*s,z+.2);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(1.1*s,0),C(0x3f9a46));c.position.set(x,2.3*s,z);c.castShadow=true;scene.add(c);}
for(const [x,z] of[[84,5],[100,5.5],[84,13],[100,13],[92,13.5]])tree(x,z);
for(const [x,z] of[[88,12.8],[96,12.8]])boxA(x-1,0,z-.25,x+1,.45,z+.25,TM('wd',T.wood),{kind:'bench'});
for(const [x,z] of[[60,-12],[64,12],[76,12],[40,-10]])tree(x,z,.9);
// footbridge stairs + deck
for(let i=0;i<13;i++){const x0=87.6+i*.65;boxA(x0,0,-1.6,96,.35*(i+1),1.6,C(0x9a9a9a),{col:true,cast:i%3==0});}
boxA(96,4.3,-1.6,105,4.55,1.6,C(0xb0b0b0),{kind:'deck',map:'#b0b0b0',mk:'bridge'});
for(const z of[-1.6,1.6]){boxA(87.6,4.55,z-.05,105,5.4,z+.05,M('rail',{color:0x2ee6ff,emissive:0x0a4a55}),{col:false});addCol(96,4.55,z-.06,105,5.45,z+.06);}
boxA(96,6.9,-1.9,105,7.1,1.9,M('bridgeRoof',{color:0x26323c}),{col:false});
for(const x of[97,104])for(const z of[-1.5,1.5])cyl(.15,.15,4.3,C(0x777777),x,0,z,6);
lamp(60,4,-11.5,0xff3ea5,1.3,12);

const SN1=scene.children.length,SC1=colliders.length,SR1=mapRects.length;
// ---------- DISTRICT 2: MAKATI ----------
ground(105,-ZB,180,ZB,T.concrete,0,2,'g2');
ground(105,-5,180,5,T.asphalt,.01,2,'r2');
for(let x=107;x<179;x+=4)for(const z of[-1.7,1.7])box(2,.02,.12,C(0xffffff),x,.045,z,{col:false,cast:false});
box(70,.02,.15,C(0xffcc1a),142,.045,0,{col:false,cast:false});
// loop road around block B
ground(126,-19,153,-5,T.asphalt,.012,2,'loop');
tower(108,124,12,30,70,1,{e:1});tower(128,146,12,30,90,2);tower(150,166,12,30,60,1,{e:1});tower(168,180,12,30,75,2);
tower(108,124,-30,-20,65,2);tower(126,152,-30,-22,80,1,{e:1});
// block B (zoomies loop center)
boxA(132,0,-13,146,12,-5,TM('hb',T.hollow),{map:'#8f8a84',mk:'office'});
for(const [x,z] of[[134,-11],[138,-8],[143,-10]])boxA(x-.6,12,z-.5,x+.6,12.9,z+.5,TM('ac',T.ac),{s:1});
// neon/LED billboards on towers
const led=[ledTex(0),ledTex(1),ledTex(2)];
plane(12,6,new THREE.MeshBasicMaterial({map:led[0]}),116,16,11.95,Math.PI);
plane(14,7,new THREE.MeshBasicMaterial({map:led[1]}),137,20,11.95,Math.PI);
plane(10,5,new THREE.MeshBasicMaterial({map:led[2]}),158,14,11.95,Math.PI);
plane(10,5,new THREE.MeshBasicMaterial({map:led[2]}),116,14,-19.95,0);
// M1 building + scaffolding + AC stacks (Billboard Ascent)
boxA(156,0,-24,172,5.8,-16,M('m1',{map:T.glass2}),{map:'#6c7a86',mk:'m1'});
boxA(152.6,0,-15.4,153.8,.9,-14.4,TM('ac',T.ac),{s:1,kind:'ac'});
boxA(153.85,0,-15.6,154.95,1.8,-14.6,TM('ac',T.ac),{s:1,kind:'ac'});
[[155.3,2.8],[157.2,3.8],[159.1,4.8]].forEach(([x,h])=>{boxA(x,h-.15,-16,x+1.6,h,-14.6,TM('scf',T.scaff),{kind:'scaffold',s:1,map:'#c9a227'});for(const px of[x+.1,x+1.5])for(const z of[-15.9,-14.7])cyl(.04,.04,h-.15,C(0xc9a227),px,0,z,4);});
boxA(160,5.8,-22.2,161.4,7.0,-20.8,TM('ac',T.ac),{s:1,kind:'ac'});
boxA(162,8.15,-23,170,8.3,-21.6,TM('scf',T.scaff),{kind:'catwalk',map:'#c9a227'});
for(const x of[162.2,166,169.8])cyl(.08,.08,2.35,C(0x777777),x,5.8,-22.3,4);
const bbPanel=plane(8,4.6,new THREE.MeshBasicMaterial({map:led[1]}),166,10.6,-23.05,0);
boxA(162,8.3,-23.4,170,12.9,-23.1,C(0x222222),{col:true});
lamp(166,10.5,-20,0x2ee6ff,1.6,14);
// Skyscraper S + side ledges to Hari ng Metro
boxA(172,0,-30,180,60,-10,M('gl1e',{}),{map:'#5a7b96',mk:'tower'});
const hariLedges=[[-21.2,-19.6,9.5],[-19.0,-17.4,10.7],[-16.8,-15.2,11.9],[-14.6,-13.0,13.1],[-12.4,-10.0,14.2]];
for(const [z0,z1,top] of hariLedges)boxA(169.3,top-.2,z0,172,top,z1,C(0xd8d8d8),{kind:'ledge',map:'#d8d8d8'});
{cyl(.04,.04,2,C(0xdddddd),170.8,14.2,-10.4,4);const fl=plane(1,.6,new THREE.MeshBasicMaterial({color:0xff3ea5,side:THREE.DoubleSide}),170.8,15.7,-10.9,Math.PI/2);fl.userData.flag=1;var hariFlag=fl;}
// Jollijeep stall (x 116, z 8)
boxA(113,.3,9.6,119,2.3,11.6,C(0xffd400),{s:5,map:'#ffd400',mk:'jolli'});
plane(5,1.2,M('jj',{map:T.jj}),116,2.9,9.55,Math.PI);
boxA(112.6,2.5,7.2,119.4,2.62,11.8,TM('tarp',T.tarp),{col:false});
for(const x of[112.8,119.2])cyl(.04,.04,2.5,C(0x888888),x,0,7.3,4);
boxA(113.5,0,7.6,118.5,.95,8.4,C(0xe8e0d0),{map:'#e8e0d0'});
const chickenTray=box(.6,.08,.4,C(0xc0c0c0),116,.95,8,{col:false});
const chicken=[];for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.DodecahedronGeometry(.09,0),C(0xb8641e));c.position.set(115.8+i*.18,1.07,8);scene.add(c);chicken.push(c);}
lamp(116,2.2,8,0xffc070,1.3,8);for(let x=113.5;x<119;x+=1)bulb(x,2.45,7.3,0xfff0a0,.06);
for(const [x,z] of[[114,5.6],[117.5,5.6]]){boxA(x-.5,0,z-.4,x+.5,.72,z+.4,C(0xf0f0f0),{kind:'table',s:1});}
// office tables with iced coffee
const coffeeTables=[[160,7.2],[164,8.6],[168,7.2],[172,8.6]];
for(const [x,z] of coffeeTables){boxA(x-.5,0,z-.5,x+.5,.75,z+.5,C(0x2a2a2a),{kind:'table',s:1});cyl(.04,.04,1.6,C(0x555555),x,.75,z,4);
  const u=new THREE.Mesh(new THREE.ConeGeometry(1.2,.4,6),TM('umbG',T.umbG));u.position.set(x,2.5,z);scene.add(u);}
// traffic barriers
for(let x=108;x<178;x+=7)for(const z of[-5.4,5.4]){if(x>124&&x<154&&z<0)continue;boxA(x-.9,0,z-.2,x+.9,.8,z+.2,TM('bar',T.barrier),{s:1});}
// street lamps Makati/BGC
for(let x=110;x<178;x+=14){cyl(.06,.08,5,C(0x333333),x,0,6.2,5);bulb(x,5.05,6.2,0xfff4c0,.18);}
for(let x=40;x<100;x+=15){cyl(.06,.08,4.5,C(0x333333),x,0,-3.6,5);bulb(x,4.55,-3.6,0xfff4c0,.16);}

// ---------- 3D pixel clouds over locked districts ----------
const cloudTex=canvasTex(64,32,(g)=>{g.clearRect(0,0,64,32);const blobs=[[18,20,10],[30,14,12],[44,18,10],[52,22,7],[10,24,6],[34,24,10]];
  for(const [x,y,r] of blobs){g.fillStyle='#e9e4f5';g.beginPath();g.arc(x,y+2,r,0,7);g.fill();}for(const [x,y,r] of blobs){g.fillStyle='#ffffff';g.beginPath();g.arc(x-1,y,r-2,0,7);g.fill();}
  const id=g.getImageData(0,0,64,32);for(let i=3;i<id.data.length;i+=4)id.data[i]=id.data[i]>100?255:0;g.putImageData(id,0,0);},false);

// ---------- place BGC + Makati set pieces at their real spots ----------
const farB=new THREE.Group(),farM=new THREE.Group();const OB=[70+PIECE.B.cx,PIECE.B.cz],OM=[142.5+PIECE.M.cx,PIECE.M.cz];
farB.rotation.y=Math.PI;farB.position.set(OB[0],0,OB[1]);farM.rotation.y=Math.PI;farM.position.set(OM[0],0,OM[1]);
scene.children.slice(SN0).forEach((o,i)=>(SN0+i<SN1?farB:farM).add(o));scene.add(farB);scene.add(farM);farB.updateMatrixWorld(true);farM.updateMatrixWorld(true);
colliders.slice(SC0).forEach((c,i)=>{const O=SC0+i<SC1?OB:OM;const a=c.min,b=c.max;const x0=-b.x+O[0],x1=-a.x+O[0],z0=-b.z+O[1],z1=-a.z+O[1];a.x=x0;b.x=x1;a.z=z0;b.z=z1;});
mapRects.slice(SR0).forEach((r,i)=>{const O=SR0+i<SR1?OB:OM;const x0=-r.x1+O[0],x1=-r.x0+O[0],z0=-r.z1+O[1],z1=-r.z0+O[1];r.x0=x0;r.x1=x1;r.z0=z0;r.z1=z1;});

