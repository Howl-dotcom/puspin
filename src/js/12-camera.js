// ================= CAMERA =================
const CAM={yaw:-Math.PI/2,pitch:.2,dist:2.5,tgt:new V3(),pos:new V3()};
function rayBox(o,d,c,maxT){let tmin=0,tmax=maxT;for(const a of['x','y','z']){if(Math.abs(d[a])<1e-6){if(o[a]<c.min[a]||o[a]>c.max[a])return null;}else{let t1=(c.min[a]-o[a])/d[a],t2=(c.max[a]-o[a])/d[a];if(t1>t2)[t1,t2]=[t2,t1];tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);if(tmin>tmax)return null;}}return tmin;}
const _d=new V3();
function updateCamera(dt){
  if(keys.KeyQ)CAM.yaw+=dt*2.2;if(keys.KeyR)CAM.yaw-=dt*2.2;
  CAM.tgt.lerp(new V3(P.pos.x,P.pos.y+.48,P.pos.z),1-Math.pow(.0005,dt));
  const cp=Math.cos(CAM.pitch);_d.set(Math.sin(CAM.yaw)*cp,Math.sin(CAM.pitch),Math.cos(CAM.yaw)*cp);
  let dist=CAM.dist;for(const c of colliders){if(!c.on||c.kind==='wall')continue;const t=rayBox(CAM.tgt,_d,c,dist);if(t!==null&&t>.05)dist=Math.max(.6,t-.15);}
  camera.position.copy(CAM.tgt).addScaledVector(_d,dist);camera.lookAt(CAM.tgt);
}
let drag=null;
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;CAM.yaw-=dx*.006;CAM.pitch=clamp(CAM.pitch+dy*.004,-.15,1.2);});
canvas.addEventListener('pointerup',e=>{if(drag&&drag.m<6&&e.button===0&&!(e.pointerType==='touch'&&document.body.classList.contains('touch')))pressed.KeyE=true;drag=null;});
canvas.addEventListener('wheel',e=>{CAM.dist=clamp(CAM.dist+e.deltaY*.004,1.3,8);e.preventDefault();},{passive:false});

