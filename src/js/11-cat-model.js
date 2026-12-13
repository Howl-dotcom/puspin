// ===== Skinned calico puspin (user-supplied "cat by sumpitueslag" glTF, rigged, animated procedurally) =====
const CATGLB=ASSET("models/cat.glb");
const CATBIN=(()=>{try{return Uint8Array.from(atob(CATGLB),c=>c.charCodeAt(0)).buffer;}catch(e){return null;}})();
let CATMATS=null;
function loadSkinCat(cb){if(!CATBIN||!THREE.GLTFLoader)return;try{glbParse(CATBIN.slice(0),g=>{const m=g.scene,B={},R={};
  m.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
  if(!CATMATS){CATMATS={};m.traverse(o=>{if(o.isMesh){const mt=o.material;mt.metalness=0;mt.roughness=mt.transparent?.95:.82;if(mt.map)mt.map.anisotropy=4;if(mt.transparent){mt.alphaTest=.28;mt.depthWrite=false;}CATMATS[mt.name]=mt;}});}
  else m.traverse(o=>{if(o.isMesh&&CATMATS[o.material.name]){o.material.dispose();o.material=CATMATS[o.material.name];}});
  for(const k in B)R[k]=B[k].quaternion.clone();cb({m,B,R});},e=>console.warn('cat model',e));}catch(e){console.warn('cat model',e);}}
function skinify(c,st){c.st=Object.assign({t:0,phase:0,sp:0,run:false,air:false,vy:0,nap:0,swipe:0,meow:false,look:0,headY:0},st||{});
  loadSkinCat(s=>{c.root.visible=false;c.g.add(s.m);c.skin=s;});}
skinify(cat);cat.mouthHold=new THREE.Group();cat.g.add(cat.mouthHold);
const _mh=new THREE.Vector3();
function poseCatSkinPlayer(t,sp,run,nk,look,dt){const c=cat;if(!c.skin)return;const s=c.st;
  s.t=t;s.phase=P.phase;s.sp=sp;s.run=run;s.air=!P.onGround;s.vy=P.vel.y;s.nap=nk;s.swipe=P.swipeT>0?1-P.swipeT/.35:0;s.meow=P.meowT>0;s.look=look/.4;s.yaw=P.yaw;
  poseSkinCat(c.skin.B,c.skin.R,s,dt);c.skin.m.position.y=s.yOff;introPose(c.skin.B,c.skin.R,c.skin.m);
  const mo=c.skin.B.Mouth;if(mo){mo.getWorldPosition(_mh);c.g.worldToLocal(_mh);c.mouthHold.position.copy(_mh);}}


const P={pos:new V3(-32,0,0),vel:new V3(),yaw:Math.PI/2,onGround:true,gKind:'ground',coyote:0,jumpBuf:0,phase:0,swipeT:0,meowT:0,napHold:0,napping:false,napK:0,stun:0,speed:0,sprint:false,lastY:0,airT:0};
const HW=.2,HH=.5;
function ovl(c,p){return c.on&&p.x+HW>c.min.x&&p.x-HW<c.max.x&&p.z+HW>c.min.z&&p.z-HW<c.max.z&&p.y+HH>c.min.y&&p.y<c.max.y;}
function physics(dt){
  if(pkMantleStep(dt))return;
  const p=P.pos;
  // X
  p.x+=P.vel.x*dt;
  for(const c of colliders)if(ovl(c,p)){if(c.max.y-p.y<.3&&P.onGround){p.y=c.max.y;}else if(P.vel.x>0||(p.x<(c.min.x+c.max.x)/2&&P.vel.x===0)){p.x=c.min.x-HW-1e-4;pkHit(c,-1,0);}else{p.x=c.max.x+HW+1e-4;pkHit(c,1,0);}}
  p.z+=P.vel.z*dt;
  for(const c of colliders)if(ovl(c,p)){if(c.max.y-p.y<.3&&P.onGround){p.y=c.max.y;}else if(P.vel.z>0||(p.z<(c.min.z+c.max.z)/2&&P.vel.z===0)){p.z=c.min.z-HW-1e-4;pkHit(c,0,-1);}else{p.z=c.max.z+HW+1e-4;pkHit(c,0,1);}}
  lineWallPush(p,HW);
  const py=p.y;P.vel.y-=22*dt;if(P.vel.y<-24)P.vel.y=-24;p.y+=P.vel.y*dt;
  const wasGround=P.onGround;P.onGround=false;
  if(p.y<=0){p.y=0;land(P.vel.y,'ground');}
  for(const c of colliders)if(ovl(c,p)){if(P.vel.y<=0&&py>=c.max.y-.06){p.y=c.max.y;land(P.vel.y,c.kind);}else if(P.vel.y>0){p.y=c.min.y-HH-1e-3;P.vel.y=0;}else{p.y=c.max.y;land(P.vel.y,c.kind);}}
  if(P.onGround){P.coyote=.12;}else P.coyote-=dt;
}
function land(vy,kind){if(!P.onGround)pkLand(vy);if(!P.onGround&&vy<-5){if(kind==='yero'||kind==='gate')sfx.clang();else if(vy<-7)sfx.land();}P.onGround=true;P.gKind=kind;P.vel.y=0;}

