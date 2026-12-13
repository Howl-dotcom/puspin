// ================= UPDATE: PLAYER =================
function updatePlayer(dt){
  if(pressed.Space)P.jumpBuf=.15;else P.jumpBuf-=dt;
  let ix=0,iz=0;if(keys.KeyW||keys.ArrowUp)iz+=1;if(keys.KeyS||keys.ArrowDown)iz-=1;if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;if(TOUCH.active&&TOUCH.mag>.12){ix=TOUCH.ix;iz=TOUCH.iz;}
  const moving=(ix||iz)&&P.stun<=0;
  if(moving&&P.napping){P.napping=false;}
  if(moving)P.napHold=0;
  // nap hold
  const napNow=keys.KeyF&&!moving&&P.onGround&&P.stun<=0;
  if(napNow&&!P.napping){P.napHold+=dt;if(P.napHold>=3){P.napping=true;P.napHold=0;sfx.purr();emit(ICON.z,P.pos.clone().add(v(0,.6,0)),3,.3);if(onSunSpot())addProg('t5');}}
  else if(!keys.KeyF)P.napHold=Math.max(0,P.napHold-dt*3);
  P.sprint=keys.ShiftLeft||keys.ShiftRight;
  const fx=-Math.sin(CAM.yaw),fz=-Math.cos(CAM.yaw),rx=Math.cos(CAM.yaw),rz=-Math.sin(CAM.yaw);
  let mx=fx*iz+rx*ix,mz=fz*iz+rz*ix;const ml=Math.hypot(mx,mz);if(ml>0){mx/=ml;mz/=ml;}if(TOUCH.active){const k=Math.min(1,.3+TOUCH.mag*.85);mx*=k;mz*=k;}
  const top=(P.napping||P.napHold>.2?0:(P.sprint?7.5:3.2))*WATER.mul;
  const acc=P.onGround?18:7;
  if(P.stun>0){P.stun-=dt;}else if(P.leapT>0){P.leapT-=dt;}else{
    const tx=moving?mx*top:0,tz=moving?mz*top:0;
    P.vel.x+=clamp(tx-P.vel.x,-acc*dt,acc*dt);P.vel.z+=clamp(tz-P.vel.z,-acc*dt,acc*dt);
    if(moving)P.yaw=lerpAng(P.yaw,Math.atan2(mx,mz),1-Math.pow(.0001,dt));}
  pkPre(dt,mx,mz,moving);
  if(P.jumpBuf>0&&P.coyote>0&&!P.napping&&P.stun<=0){if(!tryLeap()){P.vel.y=WATER.deep?6.6:8.6;sfx.jump();}P.coyote=0;P.jumpBuf=0;P.onGround=false;}
  physics(dt);
  P.speed=Math.hypot(P.vel.x,P.vel.z);
  if(P.pos.y<-5){P.pos.set(-32,0,0);P.vel.set(0,0,0);}
  // actions
  if(pressed.KeyE&&P.stun<=0){const L=interactables();if(L.length)L[0].act();else{P.swipeT=.35;sfx.swipe();}P.napping=false;}
  if(pressed.KeyV)meow();
  animateCat(dt);
}
function animateCat(dt){
  const c=cat,t=G.time;c.g.position.copy(P.pos);c.g.rotation.y=P.yaw;
  P.napK=lerp(P.napK,P.napping||P.napHold>.2?1:0,1-Math.pow(.02,dt));const nk=P.napK;
  const sp=clamp(P.speed/3.2,0,1),run=P.speed>5;
  P.phase+=P.speed*dt*(run?2.5:3.4);
  const off=run?[0,.35,Math.PI,Math.PI+.35]:[0,Math.PI,Math.PI*1.5,Math.PI*.5];
  c.legs.forEach((l,i)=>{const ph=P.phase+off[i],fr=i<2;let r=Math.sin(ph)*(run?.8:.5)*sp,k=Math.max(0,Math.cos(ph))*(run?.95:.7)*sp;
    if(!P.onGround){r=fr?-.75:.7;k=fr?.35:.6;}
    if(i===1&&P.swipeT>0){const s=Math.sin((P.swipeT/.35)*Math.PI);r=-1.5*s;k=-.5*s;}
    l.rotation.x=lerp(r,fr?-1.35:1.2,nk);c.knees[i].rotation.x=lerp(fr?k:-k,fr?2.3:-2.4,nk);});
  c.body.position.y=.22+(P.onGround?Math.abs(Math.sin(P.phase))*.012*sp:0)+Math.sin(t*2.3)*.003*(1-sp)-.12*nk;
  c.body.scale.y=1+Math.sin(t*2.3)*.02*(1-sp);
  c.body.rotation.x=P.onGround?(run?Math.sin(P.phase*2)*.05:0):clamp(-P.vel.y*.045,-.35,.35);c.body.rotation.z=nk*.3;
  const look=Math.sin(t*.45)*.4*(1-sp)*(1-nk);
  c.neck.rotation.x=lerp(run?.15:0,.35,nk);
  c.head.rotation.x=lerp(P.meowT>0?-.45:Math.sin(t*1.1)*.05,.5,nk);c.head.rotation.y=lerp(look,.9,nk);
  c.ears.forEach((e,i)=>{e.rotation.x=(Math.sin(t*.8+i*2.1)>.92?Math.sin(t*30)*.18:0)+nk*.4;});
  c.tail.forEach((s,i)=>{const up=i===0?(run?.5:1.05):(run?.08:-.13);s.rotation.x=lerp(up+Math.sin(t*2+i*.6)*.04,i===0?.15:.04,nk);
    s.rotation.y=lerp(Math.sin(t*1.5-i*.55)*(.08+.04*i)*(1-.6*sp),i===0?1.3:.4,nk);});
  poseCatSkinPlayer(t,sp,run,nk,look,dt);pkAnim(dt);
  if(P.swipeT>0)P.swipeT-=dt;if(P.meowT>0)P.meowT-=dt;
}
