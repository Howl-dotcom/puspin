// ===== Real jeepney & tricycle models (user-supplied), swapped onto traffic + parked set pieces =====
const VEHGLB={jeepney:ASSET("models/jeepney.glb"),tricycle:ASSET("models/tricycle.glb")};const VMODEL={};
function prepVModel(type,g){const m=g.scene,w=new THREE.Group();if(type==='tricycle')m.rotation.y=-Math.PI/2;w.add(m);w.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());
  m.position.set(-c.x,-bb.min.y,-c.z);const k=type==='jeepney'?5.6/sz.z:1.8/sz.y;w.scale.setScalar(k);
  m.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;(Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{const nm=(mt.name||'').toLowerCase();
    mt.metalness=/silver|chrome|metal|rim/.test(nm)?.55:Math.min(mt.metalness||0,.12);mt.roughness=Math.max(mt.roughness===undefined?1:mt.roughness,.38);
    if(type==='tricycle')mt.side=THREE.DoubleSide;if(mt.transparent){if(/wheel/.test(nm)){mt.transparent=false;mt.alphaTest=.5;}else mt.depthWrite=false;}});});
  const D={w,len:sz.z*k,wid:sz.x*k,h:sz.y*k};VMODEL[type]=D;VTYPES[type].h=Math.max(1.5,D.h-.05);return D;}
function applyVModel(ve){const D=VMODEL[ve.type];if(!D||ve.vm)return;ve.vm=1;
  for(const ch of [...ve.g.children])if(![VM.head,VM.tail,VM.brake].includes(ch.material))ve.g.remove(ch);
  const heads=ve.g.children.filter(ch=>ch.material===VM.head);
  heads.forEach((h,i)=>{h.position.z=D.len/2+.02;if(ve.type==='tricycle'){if(i)h.visible=false;else h.position.x=-.35;}});
  ve.tails.forEach(t=>{t.position.z=-D.len/2-.02;if(ve.type==='tricycle')t.position.x=t.position.x>0?.75:-.35;});
  ve.g.add(D.w.clone());}
function hideRegion(x0,x1,z0,z1,ymax){scene.children.forEach(o=>{if(!o.isMesh||o.isInstancedMesh)return;const p=o.position;
  if(p.x<x0||p.x>x1||p.z<z0||p.z>z1||p.y>ymax)return;const mt=o.material;if(mt&&mt.transparent&&mt.opacity<.6)return;o.visible=false;});}
function placeParked(type){const D=VMODEL[type];if(!D)return;const m=D.w.clone();m.rotation.y=-Math.PI/2;
  if(type==='jeepney'){hideRegion(-11.4,-4.85,-3.7,-1.3,2.45);m.scale.multiplyScalar(6.2/D.len);m.position.set(-8.1,0,-2.5);}
  else{hideRegion(16.4,20.0,1.85,3.75,1.8);m.position.set(18.25,0,2.8);}
  scene.add(m);}
Object.keys(VEHGLB).forEach(type=>glbParse(b64buf(VEHGLB[type]),g=>{prepVModel(type,g);placeParked(type);VEHS.forEach(applyVModel);},e=>console.warn('vehicle model',type,e)));
setInterval(()=>{for(const ve of VEHS)if(!ve.vm&&VMODEL[ve.type])applyVModel(ve);},1500);

