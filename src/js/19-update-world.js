// ================= UPDATE: WORLD =================
function pushOut2D(p,r){for(const c of colliders){if(!c.on||c.min.y>1.5||c.max.y<.2)continue;if(p.x+r>c.min.x&&p.x-r<c.max.x&&p.z+r>c.min.z&&p.z-r<c.max.z){
  const dl=p.x+r-c.min.x,dr=c.max.x-(p.x-r),dn=p.z+r-c.min.z,ds=c.max.z-(p.z-r);const m=Math.min(dl,dr,dn,ds);if(m===dl)p.x-=dl;else if(m===dr)p.x+=dr;else if(m===dn)p.z-=dn;else p.z+=ds;}}}
function updateNPCs(dt){
  const t=G.time;let anyChase=false;
  for(const w of watchers){if(w.dead)continue;const active=G.unlocked[w.d];w.t-=dt;if(w.t<=0){w.state=w.state==='watch'?'away':'watch';w.t=w.state==='watch'?rr(3.5,6):rr(2.8,4.2);}
    const ty=w.state==='watch'?w.yawW:w.yawA;w.yaw=lerpAng(w.yaw,ty,1-Math.pow(.004,dt));w.h.g.rotation.y=w.yaw;w.cone.rotation.y=w.yaw;
    w.cone.children[0].material.opacity=w.state==='watch'?.22+w.susp*.25:.05;
    w.h.arms[1].rotation.x=w.state==='away'?-.8+Math.sin(t*6)*.2:Math.sin(t*2)*.05;
    if(active&&w.state==='watch'&&seesCat(w,4.2)&&Math.hypot(P.pos.x-w.look.x,P.pos.z-w.look.z)<2.6){w.susp+=dt*(P.pos.y>.6?2.2:1.1);}else w.susp=Math.max(0,w.susp-dt*.7);
    w.h.icon.visible=w.susp>.05;w.h.icon.material.map=w.susp>.7?ICON.ex:ICON.q;
    if(w.susp>=1){w.susp=0;w.h.arms[0].rotation.x=-2.5;shoo(w.pos,`${w.name}: "Shoo! Psst psst!" — wait for them to look away, or meow from afar to distract.`);}
    else w.h.arms[0].rotation.x=lerp(w.h.arms[0].rotation.x,0,dt*3);}
  for(const g of guards){const h=g.h;const dvec=P.pos.clone().sub(g.pos);const dist=Math.hypot(dvec.x,dvec.z);const ang=Math.atan2(dvec.x,dvec.z);
    const visible=G.wanted>=1&&distOf(P.pos.x,P.pos.z)===g.d&&dist<10&&(Math.abs(angDiff(ang,g.yaw))<.65||dist<2.2)&&(P.pos.y<2.2||dist<2.5)&&!P.napping&&!CH.inBox;
    let spd=0,tgt=null;
    if(g.rest>0){g.rest-=dt;}
    else if(g.state==='chase'){if(visible){g.lost=0;G.lastSeen=t;}else g.lost+=dt;
      if(g.lost>3||G.wanted===0){g.state='patrol';}else{tgt=P.pos;spd=Math.min(5.4,3.3+.4*G.wanted);anyChase=true;
        if(dist<.9&&P.pos.y<1.2&&P.stun<=0&&!CH.inBox){shoo(g.pos,`Caught by the ${g.d==0?'tanod':'security guard'}! −10 TANSAN. Hide on rooftops or in alleys to lose the heat.`,10);g.rest=3;g.state='patrol';}}}
    else{if(visible){g.state='chase';sfx.alert();}tgt=g.path[g.pi];spd=1.5;if(Math.hypot(tgt.x-g.pos.x,tgt.z-g.pos.z)<.4)g.pi=(g.pi+1)%g.path.length;}
    if(tgt&&spd){const dx=tgt.x-g.pos.x,dz=tgt.z-g.pos.z,l=Math.hypot(dx,dz);if(l>.05){g.pos.x+=dx/l*spd*dt;g.pos.z+=dz/l*spd*dt;g.yaw=lerpAng(g.yaw,Math.atan2(dx,dz),1-Math.pow(.001,dt));}
      pushOut2D(g.pos,.3);lineWallPush(g.pos,.3);if(distOf(g.pos.x,g.pos.z)!==g.d){g.pos.x-=dx/l*spd*dt*1.2;g.pos.z-=dz/l*spd*dt*1.2;}g.phase+=spd*dt*3.2;}
    animHuman(h,g.phase,spd?Math.min(1,spd/2):0);h.g.position.copy(g.pos);h.g.rotation.y=g.yaw;g.cone.position.copy(g.pos);g.cone.rotation.y=g.yaw;
    g.cone.children[0].material.opacity=G.wanted>0?(g.state==='chase'?.3:.16):.06;
    h.icon.visible=g.state==='chase';h.icon.material.map=ICON.ex;}
  G.chased=anyChase;
  for(const p of peds){const h=p.h;if(p.state==='pet'){p.petT-=dt;const d=P.pos.clone().sub(p.pos);p.yaw=lerpAng(p.yaw,Math.atan2(d.x,d.z),dt*6);h.torso.rotation.x=lerp(h.torso.rotation.x,.45,dt*5);h.arms[1].rotation.x=-1.2+Math.sin(G.time*8)*.25;animHuman(h,0,0);
      if(Math.random()<dt*2)emit(ICON.heart,p.pos.clone().add(v(0,1.8,0)));if(p.petT<=0)p.state='walk';}
    else{h.torso.rotation.x=lerp(h.torso.rotation.x,0,dt*5);const len=p.a.distanceTo(p.b);p.t+=p.dir*p.spd*dt/len;if(p.t>1){p.t=1;p.dir=-1;}if(p.t<0){p.t=0;p.dir=1;}
      const dx=(p.b.x-p.a.x)*p.dir,dz=(p.b.z-p.a.z)*p.dir;p.yaw=lerpAng(p.yaw,Math.atan2(dx,dz),dt*5);p.phase+=p.spd*dt*3.4;animHuman(h,p.phase,.8);}
    p.pos.lerpVectors(p.a,p.b,p.t);h.g.position.copy(p.pos);h.g.rotation.y=p.yaw;}
}
function updateObjects(dt){
  const t=G.time;
  for(const c of chairs)if(c.down&&c.t<1){c.t=Math.min(1,c.t+dt*2.5);c.g.rotation.z=c.t*Math.PI/2*.98;c.g.position.y=Math.sin(c.t*Math.PI)*.15;}
  for(const c of cups)if(c.down&&c.t<2){c.t+=dt;c.g.position.x+=c.vx*dt;c.g.position.z+=c.vz*dt;c.vy-=12*dt;c.g.position.y=Math.max(.05,c.g.position.y+c.vy*dt);c.g.rotation.z=Math.min(Math.PI/2,c.t*5);}
  for(const c of caps)if(!c.got){c.g.rotation.y+=dt*3;c.g.position.y=c.pos.y+.35+Math.sin(t*3)*.08;if(c.g.position.distanceTo(P.pos.clone().add(v(0,.3,0)))<.7&&G.unlocked[0]){c.got=true;c.g.visible=false;G.capsFound++;sfx.pickup();emit(ICON.star,c.g.position,5);
    const q=QI('t3');q.prog=G.capsFound;G.lastProg=t;if(G.capsFound>=3)toast('All 3 shiny tansan found! Deliver them to the BGC street gate at the east end of the street.');refreshDrawer();}}
  for(const c of coins)if(!c.got){c.g.rotation.y+=dt*4;c.g.position.y=c.pos.y+.35+Math.sin(t*3+c.pos.x)*.06;if(G.unlocked[distOf(c.pos.x,c.pos.z)]&&c.g.position.distanceTo(P.pos.clone().add(v(0,.3,0)))<.7){c.got=true;c.g.visible=false;G.tansan+=5;sfx.coin();addProg('x2');}}
  rings.forEach((r,i)=>{const next=rings.findIndex(x=>!x.got)===i;r.m.visible=!r.got&&G.unlocked[1];r.m.rotation.y+=dt*2;r.m.material.color.setHex(next?0xff3ea5:0x2ee6ff);r.m.scale.setScalar(next?1+Math.sin(t*5)*.08:.8);
    if(next&&G.unlocked[1]&&P.pos.distanceTo(r.pos)<1.0){r.got=true;sfx.pickup();emit(ICON.star,r.m.position,6);addProg('b1');}});
  if(sculptGem)sculptGem.rotation.y+=dt;
  // laser dot
  if(G.unlocked[1]){const lp=LZ.lp,PL=toL(P.pos);LZ.cool-=dt;const d=Math.hypot(PL.x-lp.x,PL.z-lp.z);
    if(LZ.cool>0){laser.visible=false;}else{laser.visible=true;
      if(d<2.6){const ax=lp.x-PL.x,az=lp.z-PL.z,l=Math.hypot(ax,az)||1;LZ.tgt.set(clamp(lp.x+ax/l*3+rr(-1.5,1.5),83,101),0,clamp(lp.z+az/l*3+rr(-1.5,1.5),4.5,13.5));}
      else if(Math.hypot(LZ.tgt.x-lp.x,LZ.tgt.z-lp.z)<.3)LZ.tgt.set(rr(83,101),0,rr(4.5,13.5));
      const dx=LZ.tgt.x-lp.x,dz=LZ.tgt.z-lp.z,l=Math.hypot(dx,dz);const s=(d<2.6?4.6:2)*dt;if(l>.01){lp.x+=dx/l*Math.min(s,l);lp.z+=dz/l*Math.min(s,l);}lp.x+=Math.sin(t*23)*.01;
      laser.position.copy(toW(lp.x,.03,lp.z));if(d<.5&&P.pos.y<.5){sfx.pounce();emit(ICON.star,laser.position.clone().add(v(0,.3,0)),6);addProg('b5');LZ.cool=1.2;lp.set(rr(83,101),.03,rr(4.5,13.5));}}}
  else laser.visible=false;
  // zones
  if(!QI('t2').done&&P.onGround&&P.pos.y>5.1&&P.pos.x>-12.3&&P.pos.x<-3.7&&P.pos.z>-14.3&&P.pos.z<-6.7)addProg('t2');
  const Lp=legacyOf(P.pos);
  if(G.unlocked[1]&&!QI('b3').done&&Lp.y>4.4&&Lp.x>101&&Lp.x<105.5&&Math.abs(Lp.z)<1.7)addProg('b3');
  if(G.unlocked[2]&&!QI('m2').done&&P.onGround&&Lp.y>8.2&&Lp.x>161.8&&Lp.x<170.2&&Lp.z>-23.1&&Lp.z<-21.3)addProg('m2');
  // zoomies
  const zq=QI('m5');const inRing=Lp.x>125&&Lp.x<153&&Lp.z>-20&&Lp.z<1&&!(Lp.x>131.5&&Lp.x<146.5&&Lp.z>-13.5&&Lp.z<-4.5)&&inRect(P.pos,PIECE.M,2);
  if(G.unlocked[2]&&!zq.done){const a=Math.atan2(Lp.z+9,Lp.x-139);
    if(inRing&&P.sprint&&P.speed>5&&P.pos.y<1){if(G.zoomLastA!==null)G.zoomAcc+=angDiff(a,G.zoomLastA);G.zoomIdle=0;}else{G.zoomIdle+=dt;if(G.zoomIdle>1.3)G.zoomAcc*=Math.pow(.25,dt);}
    G.zoomLastA=a;const pct=Math.min(100,Math.abs(G.zoomAcc)/(Math.PI*2)*100);const np=Math.floor(pct);if(np!==zq.prog){zq.prog=np;if(np>=100)complete(zq);}}
  // gates
  for(const g of gates)if(g.opening&&g.open<1){g.open=Math.min(1,g.open+dt*.4);g.mesh.position.y=g.h/2-g.open*(g.h+.2);if(Math.random()<dt*8)emit(ICON.star,v(g.wx+rr(-5,5),rr(0,3),g.wz+rr(-5,5)),1,2);}
  // clouds
  for(let d=1;d<3;d++){if(G.revealAnim[d]>0&&G.reveal[d]<1){G.reveal[d]=Math.min(1,G.reveal[d]+dt/3);}
    const r=G.reveal[d];for(const s of cloudSprites[d]){const b=s.userData.base;s.position.set(b.x+Math.sin(t*.1+s.userData.ph)*3+(b.x-DIST[d].cx)*r*1.2,b.y+r*30,b.z+(b.z-DIST[d].cz)*r*1.2);s.material.opacity=.96*(1-r);s.visible=r<1;}}
  if(hariFlag)hariFlag.rotation.y=Math.PI/2+Math.sin(t*4)*.3;
  embers.material.color.setHSL(.05,1,.45+Math.sin(t*9)*.08);
  for(const l of ledBoards){if(Math.floor(t*2)!==l.userData.f){l.userData.f=Math.floor(t*2);drawLED(l,t);}}
  // beacon
  const tq=QI(G.pinned);const tp=tq&&!tq.done?tq.tgt():null;const okD=tp&&G.unlocked[distOf(tp.x,tp.z)];
  beacon.visible=!!okD;if(okD){beacon.position.set(tp.x,tp.y||0,tp.z);beacon.userData.dm.rotation.y+=dt*3;beacon.userData.dm.position.y=1.8+Math.sin(t*3)*.2;}
}
function updateWanted(dt){
  const t=G.time;if(G.chased)G.lastSeen=t;
  if(G.wanted>0){const hid=hidden();const delay=hid?1.5:5;if(t-G.lastSeen>delay){G.decay+=dt;if(G.decay>(hid?1.4:3.2)){G.decay=0;G.wanted--;if(G.wanted===0){if(G.wantedPeak>=2)addProg('x3');G.wantedPeak=0;toast('Heat is off. The streets forgot about you… for now.');}}}}
}

