// ---------- leap onto stopped vehicles + ride on top ----------
function tryLeap(){let best=null,bd=1e9;for(const ve of VEHS){if(!ve.g.visible||ve.v>1.2)continue;const d=Math.hypot(ve.pos.x-P.pos.x,ve.pos.z-P.pos.z);if(d<ve.T.len/2+1.8&&d<bd&&P.pos.y<ve.T.h-.3){bd=d;best=ve;}}
  if(!best)return false;const h=best.T.h,dy=h-P.pos.y+.45;const vy=Math.sqrt(2*22*dy);const T=vy/22+Math.sqrt(2*.45/22);
  P.vel.set((best.pos.x-P.pos.x)/T,vy,(best.pos.z-P.pos.z)/T);P.leapT=T*.9;P.onGround=false;sfx.jump();sfx.pounce();P.yaw=Math.atan2(best.pos.x-P.pos.x,best.pos.z-P.pos.z);return true;}
function carryCat(ve,ox,oz){const p=P.pos,c=ve.col;if(!P.onGround||Math.abs(p.y-c.max.y)>.12)return;if(p.x<c.min.x-.25||p.x>c.max.x+.25||p.z<c.min.z-.25||p.z>c.max.z+.25)return;
  const dx=ve.pos.x-ox,dz=ve.pos.z-oz;p.x+=dx;p.z+=dz;P.ride=ve;P.rideD=(P.rideD||0)+Math.hypot(dx,dz);CAM.tgt.x+=dx;CAM.tgt.z+=dz;}

// ---------- DYNAMIC STREET JOBS ----------
const JOBS=[];let JOBSEQ=0,jobSpawnT=2.5;const REP=[0,0,0],REP_NEED=3;
const FOODS=[['Taho',0xc9a26a],['Fishball',0xd08a3a],['Kwek-kwek',0xff8a1a],['Isaw',0x7a3a1a],['Banana cue',0xd8a030],['Turon',0xe0b060],['Balut',0xe8dcc8],['Siomai',0xf0e0c0]];
const VENDORS=['Manong Jun','Ate Baby','Kuya Rex','Aling Cora','Mang Tonyo','Ate Joy','Kuya Bong'];
const SIDE_SEGS=[...ROADSEG,{a:[-39,0],b:[34,0],hw:4.2}];{const a=toW(36,0,0),b=toW(104,0,0);SIDE_SEGS.push({a:[a.x,a.z],b:[b.x,b.z],hw:3.5});const c=toW(106,0,0),d=toW(179,0,0);SIDE_SEGS.push({a:[c.x,c.z],b:[d.x,d.z],hw:6.2});}
function pointBlocked(x,z,r){for(const c of colliders){if(!c.on||c.kind==='veh'||c.max.y<.2||c.min.y>1.6)continue;if(x+r>c.min.x&&x-r<c.max.x&&z+r>c.min.z&&z-r<c.max.z)return true;}return false;}
function spotOk(x,z,region,minD,maxD){if(x<WB.x0+4||x>WB.x1-4||z<WB.z0+4||z>WB.z1-4)return null;const d=distOf(x,z);if(region!==undefined&&d!==region)return null;if(!G.unlocked[d])return null;
  const pd=Math.hypot(x-P.pos.x,z-P.pos.z);if(pd<minD||pd>maxD)return null;if(pointBlocked(x,z,1.3)||polyDist(x,z,RIVER)<9||nearCanal(x,z,2))return null;
  for(const lw of LINEWALLS.slice(0,2))if(polyDist(x,z,lw.pts)<6)return null;for(const s of ROADSEG)if(segDist(x,z,s.a,s.b)[0]<s.hw-.2)return null;for(const j of JOBS)if(j.at&&Math.hypot(j.at.x-x,j.at.z-z)<12)return null;return d;}
function sidewalkSpot(region,minD,maxD){const cand=SIDE_SEGS.filter(s=>segDist(P.pos.x,P.pos.z,s.a,s.b)[0]<maxD+10);if(!cand.length)return null;for(let i=0;i<160;i++){const s=cand[(rnd()*cand.length)|0];const t=rnd();const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],L=Math.hypot(dx,dz)||1;const sd=rnd()<.5?-1:1;
  const nx=-dz/L*sd,nz=dx/L*sd;const off=s.hw+.9+rnd();const x=s.a[0]+dx*t+nx*off,z=s.a[1]+dz*t+nz*off;const d=spotOk(x,z,region,minD,maxD);if(d!==null)return {x,z,nx,nz,d};}return null;}
const placeOf=(x,z)=>inRect({x,z},PIECE.T)?'Embo':inRect({x,z},PIECE.B)?'High Street':inRect({x,z},PIECE.M)?'Ayala Ave':NAMED.reduce((b,n)=>{const q=Math.hypot(x-n[1],z-n[2]);return q<b[0]?[q,n[0]]:b;},[1e9,''])[1];
function newJob(o){const j=Object.assign({id:'job'+(++JOBSEQ),cat:'job',prog:0,goal:1,done:false,timeLeft:0,objs:[],cols:[],watch:null,update(){},interact:null},o);JOBS.push(j);
  const cur=QI(G.pinned);if(!cur||cur.done||cur.cat!=='job')G.pinned=j.id;toast(`NEW STREET JOB · ${j.name}: ${j.hint}`);sfx.chime();refreshDrawer();return j;}
function removeJob(j){for(const o of j.objs)if(o.parent)o.parent.remove(o);for(const c of j.cols)c.on=false;if(j.watch){j.watch.dead=true;scene.remove(j.watch.h.g);scene.remove(j.watch.cone);}
  if(j.carry&&j.carry.parent)j.carry.parent.remove(j.carry);const i=JOBS.indexOf(j);if(i>=0)JOBS.splice(i,1);if(G.pinned===j.id)autoPin();refreshDrawer();}
function failJob(j,why){toast(`JOB FAILED · ${j.name}: ${why}`,true);sfx.alert();removeJob(j);}
function jobDone(j){REP[j.d]++;const D=DIST[j.d];setTimeout(()=>removeJob(j),1800);
  setTimeout(()=>toast(`STREET REP · ${D.short}: ${'★'.repeat(Math.min(REP[j.d],REP_NEED))}${'☆'.repeat(Math.max(0,REP_NEED-REP[j.d]))}${REP[j.d]>=REP_NEED&&j.d<2&&!G.unlocked[j.d+1]?' — the next checkpoint is opening!':''}`),2800);
  if(REP[j.d]>=REP_NEED&&j.d<2&&!G.unlocked[j.d+1])setTimeout(()=>unlockDistrict(j.d+1),3200);if(j.d===2&&REP[2]>=REP_NEED&&!G.finished)setTimeout(finale,3200);}
function jobGroup(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;scene.add(g);return g;}
const signTex=txt=>canvasTex(64,16,(g)=>{g.fillStyle='#fff4d6';g.fillRect(0,0,64,16);g.fillStyle='#c4141d';g.font='bold 9px monospace';g.textAlign='center';g.fillText(txt.toUpperCase(),32,11);},false);
// --- template 1: merienda heist (dynamic street-food vendor)
function jobHeist(region){const s=sidewalkSpot(region,25,100);if(!s)return null;const f=FOODS[(rnd()*FOODS.length)|0],name=VENDORS[(rnd()*VENDORS.length)|0];
  const yaw=Math.atan2(-s.nx,-s.nz);const g=jobGroup(s.x,s.z,yaw);vb(g,1.6,.95,.8,TM('wd',T.wood),0,.475,0);vb(g,1.5,.05,.7,C(0xdddddd),0,.97,0);
  const food=[];for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.07,6,4),C(f[1]));b.position.set(-.5+i*.25,1.04,0);g.add(b);food.push(b);}
  const u=new THREE.Mesh(new THREE.ConeGeometry(1.25,.45,8),TM(rnd()<.5?'umb':'umbG',rnd()<.5?T.umb:T.umbG));u.position.set(0,2.35,.2);g.add(u);const pole=vb(g,.05,1.4,.05,C(0x777777),.6,1.65,.25);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshBasicMaterial({map:signTex(f[0])}));sg.position.set(0,.6,.41);g.add(sg);
  const col=addCol(s.x-.85,0,s.z-.85,s.x+.85,.95,s.z+.85,'cart');
  const w=watcher(name,s.x+s.nx*1.25,s.z+s.nz*1.25,yaw,yaw+Math.PI,[s.x,1,s.z],{shirt:[0xe8e0c8,0xffd400,0x5ab0ff,0xff7a59][(rnd()*4)|0],pants:0x3a3a4a,apron:1,hat:rnd()<.5?0xffffff:undefined});
  const place=placeOf(s.x,s.z);const j=newJob({kind:'heist',d:s.d,at:{x:s.x,z:s.z},name:`${f[0]} Heist · ${place}`,unit:f[0].toUpperCase()+' SWIPED',
    hint:`${name} is selling ${f[0].toLowerCase()} near ${place}. Wait until they look away, hop on the cart and press [E]. A meow from afar distracts them.`,tgt:()=>v(s.x,1,s.z),objs:[g],cols:[col],watch:w});
  j.interact={x:s.x,z:s.z,r:1.15,minY:.8,label:'SWIPE '+f[0].toUpperCase(),act(){P.swipeT=.35;sfx.swipe();if(w.state==='watch'&&seesCat(w,5)){shoo(w.pos,`${name}: "Hoy, pusa! Shoo!" Wait for them to turn away.`);return;}
    food.forEach(b=>b.visible=false);G.treats++;emit(ICON.star,P.pos.clone().add(v(0,.6,0)),5);addWanted(1);addProg(j.id);}};return j;}
// --- template 2: sakay! ride a jeepney/bus roof
function jobRide(){const ok=VEHS.filter(ve=>['jeepney','minibus','bus'].includes(ve.type)&&G.unlocked[distOf(ve.pos.x,ve.pos.z)]&&Math.hypot(ve.pos.x-P.pos.x,ve.pos.z-P.pos.z)<120);if(!ok.length)return null;
  const goal=[40,60,80][(rnd()*3)|0];const near=()=>ok.slice().sort((a,b)=>Math.hypot(a.pos.x-P.pos.x,a.pos.z-P.pos.z)-Math.hypot(b.pos.x-P.pos.x,b.pos.z-P.pos.z))[0];let tv=near();
  const j=newJob({kind:'ride',d:distOf(tv.pos.x,tv.pos.z),name:`Sakay! Roof Ride · ${placeOf(tv.pos.x,tv.pos.z)}`,goal,unit:'M ON A JEEPNEY/BUS ROOF',
    hint:`Wait for a jeepney or bus to stop for passengers, stand beside it and press [SPACE] to leap onto the roof, then ride ${goal} m.`,tgt:()=>{if(P.ride&&ok.includes(P.ride))return null;tv=near();return v(tv.pos.x,tv.T.h,tv.pos.z);},
    update(dt){if(P.ride&&ok.includes(P.ride)&&P.onGround&&Math.abs(P.pos.y-P.ride.col.max.y)<.15){j.acc=(j.acc||0)+(P.rideD||0);const np=Math.min(goal,Math.floor(j.acc));if(np>j.prog){j.prog=np;G.lastProg=G.time;if(np>=goal)complete(j);}}P.rideD=0;}});return j;}
// --- template 3: kuting rescue (normal / baha variant during floods)
function jobRescue(region){const flood=FLOOD.level>.25;let s=null;
  if(flood){for(let i=0;i<80&&!s;i++){const c=sidewalkSpot(region,20,90);if(c&&inFlood(c.x,c.z))s=c;}}if(!s)s=sidewalkSpot(region,25,100);if(!s)return null;
  const kit=buildCat();kit.g.scale.setScalar(.55);skinify(kit);kit.g.position.set(s.x,0,s.z);scene.add(kit.g);const objs=[kit.g];let col=null;
  if(flood){const dr=jobGroup(s.x,s.z,0);const m=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.9,10),C(0x2a6edb));m.position.y=.45;m.castShadow=true;dr.add(m);objs.push(dr);col=addCol(s.x-.45,0,s.z-.45,s.x+.45,.9,s.z+.45,'drum');kit.g.position.y=.9;}
  const place=placeOf(s.x,s.z);let dest=null;
  const j=newJob({kind:'rescue',d:s.d,at:{x:s.x,z:s.z},name:`${flood?'Baha':'Kuting'} Rescue · ${place}`,goal:2,unit:'STEPS (FIND → ESCORT)',timeLeft:200,
    hint:flood?`A kuting is stranded on a drum in the floodwater near ${place}. Reach it, press [V] to meow, then lead it to dry ground at the landmark marker.`:`A lost kuting is crying near ${place}. Find it, press [V] to meow so it follows you, then lead it to safety at the landmark marker.`,
    tgt:()=>j.prog===0?v(kit.g.position.x,kit.g.position.y,kit.g.position.z):dest?v(dest[1],0,dest[2]):null,objs,cols:col?[col]:[],kit,
    meow(){if(j.prog===0&&kit.g.position.distanceTo(P.pos)<3){j.prog=1;G.lastProg=G.time;sfx.meow(1.5);emit(ICON.heart,kit.g.position.clone().add(v(0,.5,0)),4);
      const cands=NAMED.filter(n=>{const d=distOf(n[1],n[2]);const dd=Math.hypot(n[1]-P.pos.x,n[2]-P.pos.z);return G.unlocked[d]&&dd>30&&dd<130&&!(flood&&inFlood(n[1],n[2]));});
      dest=cands.length?cands[(rnd()*cands.length)|0]:['Sari-Sari Store',-20.5,-4.2];j.hint=`The kuting is following you! Lead it to ${dest[0]} (marker).`;toast(`Kuting follows you! Bring it to ${dest[0]}.`);refreshDrawer();}},
    update(dt){const k=kit.g.position;const t=G.time;kit.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*12+i*Math.PI)*.5*(j.prog===1?1:.1));if(kit.skin){const s=kit.st,dd=Math.hypot(P.pos.x-k.x,P.pos.z-k.z),mv=j.prog===1&&dd>1.6&&dd<30;s.t=t;s.sp=lerp(s.sp,mv?1:0,Math.min(1,dt*6));s.run=mv&&dd>4;s.phase+=dt*(s.run?16:11)*s.sp;s.look=j.prog===0?Math.sin(t*2):0;s.meow=j.prog===0&&Math.sin(t*2.6)>.75;s.yaw=kit.g.rotation.y;s.sp=mv?1:0;poseSkinCat(kit.skin.B,kit.skin.R,s,dt);kit.skin.m.position.y=s.yOff;}
      if(j.prog===0){kit.head.rotation.y=Math.sin(t*2)*.5;if(Math.random()<dt*.6)sfx.meow(1.7);}
      else{const dx=P.pos.x-k.x,dz=P.pos.z-k.z,d=Math.hypot(dx,dz);if(d>1.6&&d<30){const sp=Math.min(7,d*2)*dt;k.x+=dx/d*sp;k.z+=dz/d*sp;kit.g.rotation.y=Math.atan2(dx,dz);}k.y=lerp(k.y,0,dt*4);pushOut2D(k,.2);lineWallPush(k,.2);
        if(dest&&Math.hypot(k.x-dest[1],k.z-dest[2])<5&&!(flood&&inFlood(k.x,k.z))){j.prog=2;complete(j);}}}});return j;}
// --- template 4: daga chase
function jobRat(region){let s=null;for(let i=0;i<60&&!s;i++){const c=sidewalkSpot(region,25,95);if(c&&(nearCanal(c.x,c.z,9)||rnd()<.35))s=c;}if(!s)return null;
  const g=jobGroup(s.x,s.z,0);const body=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),C(0x6a6a72));body.scale.set(.09,.07,.16);body.position.y=.08;g.add(body);
  const hd=new THREE.Mesh(new THREE.ConeGeometry(.06,.14,6),C(0x6a6a72));hd.rotation.x=Math.PI/2;hd.position.set(0,.09,.19);g.add(hd);const tl=vb(g,.015,.015,.3,M('catPink',{}),0,.05,-.3);
  const home={x:s.x,z:s.z},tgtp={x:s.x,z:s.z};const place=placeOf(s.x,s.z);
  const j=newJob({kind:'rat',d:s.d,at:home,name:`Daga Hunt · ${place}`,unit:'DAGA CAUGHT',timeLeft:120,hint:`A fat daga is raiding the trash near ${place}. Sprint after it and pounce before it escapes.`,tgt:()=>v(g.position.x,0,g.position.z),objs:[g],
    update(dt){const p=g.position,d=Math.hypot(P.pos.x-p.x,P.pos.z-p.z);if(d<4.5){const ax=p.x-P.pos.x,az=p.z-P.pos.z,l=Math.hypot(ax,az)||1;tgtp.x=p.x+ax/l*4+rr(-1,1);tgtp.z=p.z+az/l*4+rr(-1,1);}
      else if(Math.hypot(tgtp.x-p.x,tgtp.z-p.z)<.4){tgtp.x=home.x+rr(-7,7);tgtp.z=home.z+rr(-7,7);}if(Math.hypot(tgtp.x-home.x,tgtp.z-home.z)>14){tgtp.x=home.x;tgtp.z=home.z;}
      const dx=tgtp.x-p.x,dz=tgtp.z-p.z,l=Math.hypot(dx,dz);const sp=(d<4.5?5.6:1.6)*dt;if(l>.05){p.x+=dx/l*Math.min(sp,l);p.z+=dz/l*Math.min(sp,l);g.rotation.y=Math.atan2(dx,dz);}pushOut2D(p,.15);lineWallPush(p,.15);
      tl.rotation.y=Math.sin(G.time*20)*.4;if(d<.6&&P.pos.y<.7){sfx.pounce();emit(ICON.star,p.clone().add(v(0,.3,0)),8);G.treats++;complete(j);g.visible=false;}}});return j;}
// --- template 5: pasabuy delivery (tuyo from a palengke stall to an alley cat colony)
function jobDeliver(region){const a=sidewalkSpot(region,20,80);if(!a)return null;let b=null;for(let i=0;i<40&&!b;i++){const c=sidewalkSpot(undefined,45,140);if(c&&Math.hypot(c.x-a.x,c.z-a.z)>40)b=c;}if(!b)return null;
  const ga=jobGroup(a.x,a.z,Math.atan2(-a.nx,-a.nz));vb(ga,1.4,.8,.7,TM('wd',T.wood),0,.4,0);const fish=[];for(let i=0;i<4;i++)fish.push(vb(ga,.3,.04,.1,C(0xb8a060),-.45+i*.3,.84,0));
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:signTex('Tuyo · Daing')}));sg.position.set(0,.55,.36);ga.add(sg);const ca=addCol(a.x-.75,0,a.z-.75,a.x+.75,.8,a.z+.75,'stall');
  const gb=jobGroup(b.x,b.z,0);const colony=[];for(let i=0;i<3;i++){const c=buildCat();c.g.scale.setScalar(.85);c.g.position.set(Math.cos(i*2.1)*1.1,0,Math.sin(i*2.1)*1.1);c.g.rotation.y=i*2.1+Math.PI;c.legs.forEach((l,k)=>l.rotation.x=k<2?-.2:1.25);c.knees.forEach((k,n)=>k.rotation.x=n<2?.2:-2);gb.add(c.g);colony.push(c);skinify(c,{nap:1});}
  const pa=placeOf(a.x,a.z),pb=placeOf(b.x,b.z);
  const j=newJob({kind:'deliver',d:b.d,at:{x:a.x,z:a.z},name:`Pasabuy Tuyo · ${pa} → ${pb}`,goal:2,unit:'STEPS (PICK UP → DELIVER)',hint:`Grab a dried fish from the tuyo stall at ${pa} with [E], then deliver it to the alley cat colony near ${pb} before it gets stolen back.`,
    tgt:()=>j.prog===0?v(a.x,.8,a.z):v(b.x,0,b.z),objs:[ga,gb],cols:[ca],
    update(dt){colony.forEach((c,i)=>{c.head.rotation.y=Math.sin(G.time*.8+i)*.5;if(c.skin){c.st.t=G.time+i*3;c.st.headY=Math.sin(G.time*.8+i)*.5;poseSkinCat(c.skin.B,c.skin.R,c.st,dt);c.skin.m.position.y=c.st.yOff;}c.tail.forEach((s,k)=>s.rotation.y=Math.sin(G.time*1.5+k*.5+i)*.2);});
      if(j.prog===0)j.interact={x:a.x,z:a.z,r:1.4,minY:-1,label:'GRAB TUYO',act(){fish.forEach(f=>f.visible=false);j.prog=1;j.timeLeft=120;G.lastProg=G.time;sfx.pickup();
        j.carry=new THREE.Mesh(new THREE.BoxGeometry(.06,.03,.24),C(0xb8a060));if(cat.skin){cat.mouthHold.add(j.carry);j.carry.position.set(0,-.012,.01);j.carry.rotation.y=Math.PI/2;}else{j.carry.position.set(0,-.06,.16);cat.head.add(j.carry);}j.hint=`Carry the tuyo to the cat colony near ${pb} — don't get caught by guards!`;addWanted(1);refreshDrawer();}};
      else j.interact={x:b.x,z:b.z,r:2.4,minY:-1,label:'DROP TUYO',act(){if(j.carry&&j.carry.parent)j.carry.parent.remove(j.carry);emit(ICON.heart,v(b.x,1,b.z),8);colony.forEach(()=>sfx.meow(rr(1.1,1.5)));complete(j);}};}});return j;}
// --- template 6: weather jobs (silong in rain / hood nap in sun)
function jobWeather(region){if(WX.rain>.3){const s=sidewalkSpot(region,18,70);if(!s)return null;const yaw=Math.atan2(-s.nx,-s.nz);const g=jobGroup(s.x,s.z,yaw);
    vb(g,3.2,.12,1.8,TM('y2',T.yero[2]),0,2.5,0);for(const x of[-1.5,1.5])for(const z of[-.8,.8])vb(g,.08,2.5,.08,C(0x555555),x,1.25,z);vb(g,2.8,.08,.5,TM('wd',T.wood),0,.45,-.5);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.4),new THREE.MeshBasicMaterial({map:signTex('Waiting Shed')}));sg.position.set(0,2.2,.92);g.add(sg);const roof=addCol(s.x-1.6,2.44,s.z-1.6,s.x+1.6,2.56,s.z+1.6,'yero');
    const place=placeOf(s.x,s.z);const j=newJob({kind:'shelter',d:s.d,at:{x:s.x,z:s.z},name:`Silong Muna! · ${place}`,unit:'SHELTER REACHED',timeLeft:60,hint:`The rain is soaking Puspin! Get under the waiting shed near ${place} before your fur is drenched.`,tgt:()=>v(s.x,0,s.z),objs:[g],cols:[roof],
      update(){if(Math.hypot(P.pos.x-s.x,P.pos.z-s.z)<1.4&&P.pos.y<1.5){complete(j);}if(WX.rain<.1&&!j.done)failJob(j,'The rain stopped before you made it.');}});return j;}
  if(WX.rain<.08&&WX.cloud<.3){const j=newJob({kind:'hoodnap',d:distOf(P.pos.x,P.pos.z),name:'Init ng Hood · Sunbathe',unit:'WARM NAP',hint:'The sun is out! Leap onto a stopped vehicle ([SPACE] beside it) and hold [F] to nap on the warm roof.',
      tgt:()=>{const ve=VEHS.filter(x=>x.g.visible).sort((a,b)=>Math.hypot(a.pos.x-P.pos.x,a.pos.z-P.pos.z)-Math.hypot(b.pos.x-P.pos.x,b.pos.z-P.pos.z))[0];return ve?v(ve.pos.x,ve.T.h,ve.pos.z):null;},
      update(){if(P.napping&&P.gKind==='veh')complete(j);if(WX.rain>.3&&!j.done)failJob(j,'Clouds rolled in — no more warm roofs.');}});return j;}
  return null;}
const TEMPLATES={heist:jobHeist,ride:jobRide,rescue:jobRescue,rat:jobRat,deliver:jobDeliver,weather:jobWeather};
function spawnJob(){const live=JOBS.filter(j=>!j.done);if(live.length>=3)return;const kinds=new Set(live.map(j=>j.kind));
  const reg=distOf(P.pos.x,P.pos.z);const region=G.unlocked[reg]&&rnd()<.8?reg:undefined;
  const W=[['heist',3],['snack',G.unlocked[0]&&distOf(P.pos.x,P.pos.z)===0?2.2:0],['gulo',distOf(P.pos.x,P.pos.z)===0?2:0],['prank',1.6],['escape',G.wanted<2?1.1:0],['ride',VEHS.some(v=>['jeepney','minibus','bus'].includes(v.type)&&Math.hypot(v.pos.x-P.pos.x,v.pos.z-P.pos.z)<100)?2:0],['rescue',FLOOD.level>.25?5:2],['rat',2],['deliver',2],['weather',WX.rain>.3?5:(WX.rain<.08&&WX.cloud<.3?1.2:0)]]
    .filter(([k,w])=>w>0&&!kinds.has(k)&&!(k==='weather'&&(kinds.has('shelter')||kinds.has('hoodnap')))&&!(k==='rescue'&&kinds.has('rescue')));
  let tot=W.reduce((a,b)=>a+b[1],0),r=rnd()*tot;for(const [k,w] of W){r-=w;if(r<=0){TEMPLATES[k](region);return;}}}
function updJobs(dt){jobSpawnT-=dt;if(jobSpawnT<=0){jobSpawnT=rr(6,11);spawnJob();}
  for(const j of [...JOBS]){if(j.done)continue;if(j.timeLeft>0){j.timeLeft-=dt;if(j.timeLeft<=0){failJob(j,'Out of time.');continue;}}j.update(dt);
    if(j.at&&Math.hypot(j.at.x-P.pos.x,j.at.z-P.pos.z)>220&&j.prog===0)removeJob(j);}
  const reg=distOf(P.pos.x,P.pos.z);const t=`STREET REP ${'★'.repeat(Math.min(REP[reg],REP_NEED))}${'☆'.repeat(Math.max(0,REP_NEED-REP[reg]))}`;if(hudCache.repb!==t){hudCache.repb=t;$('repb').textContent=t;}}
function jobMeow(){for(const j of JOBS)if(!j.done&&j.meow)j.meow();}
function jobInteractables(L){for(const j of JOBS){if(j.done||!j.interact)continue;const I=j.interact;const d=Math.hypot(P.pos.x-I.x,P.pos.z-I.z);if(d<I.r&&P.pos.y>I.minY)L.push({k:'E',label:I.label,d,act:I.act});}}
// boot: load models, then open PLAY
$('go').disabled=true;$('load').textContent='Loading Kenney 3D assets…';
loadKenney(()=>{placeKenney();linearizeBasics();$('go').disabled=false;$('load').textContent=KREADY?'Ready. Press PLAY (sound on).':'Ready (assets unavailable, using built-in models).';});


