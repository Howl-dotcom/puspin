// ================= PARKOUR (v0.5) =================
// Ledge grab + mantle, wall/pole/gate climbing with stamina, wall jump, landing polish,
// the Embo rooftop route (yero roofs, planks, sampayan line, water tank) and rooftop races vs Kidlat.
const PK={hit:null,climb:false,climbE:1.1,mantle:null,wjCD:0,pitch:0,squash:0,roll:0,hinted:false,
  scale:null,cling:0};
const PK_NOCLIMB={wall:1,veh:1,chair:1};
// called from physics() whenever the cat is pushed out of a collider sideways
function pkHit(c,nx,nz){PK.hit={c,nx,nz,t:G.time};}
function pkClimbable(c){return c&&c.on&&!PK_NOCLIMB[c.kind]&&c.max.y-c.min.y>.35;}
// highest standable surface at (x,z) not higher than ymax (used to pick the mantle target)
function pkTopAt(x,z,ymax){let top=-1;for(const c of colliders){if(!c.on||c.kind==='veh')continue;
  if(x>c.min.x-.05&&x<c.max.x+.05&&z>c.min.z-.05&&z<c.max.z+.05&&c.max.y<=ymax&&c.max.y>top)top=c.max.y;}return top;}
function pkStartMantle(c,nx,nz){const p=P.pos,top=c.max.y;const to=new V3(p.x-nx*.42,top,p.z-nz*.42);
  to.x=clamp(to.x,c.min.x+.06,c.max.x-.06);to.z=clamp(to.z,c.min.z+.06,c.max.z-.06);if(c.min.x+.06>c.max.x-.06)to.x=(c.min.x+c.max.x)/2;if(c.min.z+.06>c.max.z-.06)to.z=(c.min.z+c.max.z)/2;
  const t2=pkTopAt(to.x,to.z,top+.2);if(t2>top-.05)to.y=t2;
  PK.mantle={from:p.clone(),to,t:0,dur:.26+Math.min(.18,(top-p.y)*.12)};PK.climb=false;P.vel.set(0,0,0);P.yaw=Math.atan2(-nx,-nz);
  setTimeout(()=>sfx.land(),160);}
// physics() calls this first; while mantling the cat is moved along a little arc and physics is skipped
function pkMantleStep(dt){const m=PK.mantle;if(!m)return false;m.t+=dt;const k=Math.min(1,m.t/m.dur);
  const up=Math.min(1,k/.6),fw=k<.45?0:(k-.45)/.55;const e=x=>x*x*(3-2*x);
  P.pos.set(lerp(m.from.x,m.to.x,e(fw)),lerp(m.from.y,m.to.y+.06,e(up)),lerp(m.from.z,m.to.z,e(fw)));P.vel.set(0,0,0);P.onGround=false;
  if(k>=1){PK.mantle=null;P.pos.y=m.to.y;P.onGround=true;P.coyote=.12;P.gKind='ground';}return true;}

// per-frame, from updatePlayer before the jump check: climb, ledge grab, wall jump
function pkPre(dt,mx,mz,moving){if(PK.wjCD>0)PK.wjCD-=dt;
  if(P.onGround){PK.climbE=1.1;PK.climb=false;return;}
  if(PK.mantle||P.stun>0||P.napping)return;
  const h=PK.hit;const touching=h&&G.time-h.t<.12&&pkClimbable(h.c);
  if(!touching){PK.climb=false;return;}
  const into=moving&&(mx*-h.nx+mz*-h.nz)>.4;const rel=h.c.max.y-P.pos.y;
  // wall jump: jump while clinging / touching a wall in the air
  if(P.jumpBuf>0&&PK.wjCD<=0&&(PK.climb||into)){P.vel.set(h.nx*5.4,8.2,h.nz*5.4);P.yaw=Math.atan2(h.nx,h.nz);P.leapT=.22;
    PK.climb=false;PK.wjCD=.22;PK.climbE=Math.max(PK.climbE,.55);P.jumpBuf=0;sfx.jump();PK.hit=null;return;}
  if(!into){PK.climb=false;return;}
  if(rel>.12&&rel<=1.35&&P.vel.y<5){pkStartMantle(h.c,h.nx,h.nz);return;}      // ledge grab
  if(rel>1.35&&rel<=5.6){                                                              // climb / scramble
    if(!PK.hinted){PK.hinted=true;toast('Parkour! Hold toward a wall to climb · SPACE on a wall = wall jump · ledges pull you up automatically.');}
    P.yaw=Math.atan2(-h.nx,-h.nz);P.vel.x=-h.nx*.6;P.vel.z=-h.nz*.6;
    if(PK.climbE>0){PK.climbE-=dt;P.vel.y=3.5;PK.climb=true;}else{P.vel.y=Math.max(P.vel.y,-1.6);PK.climb=true;}}
  else PK.climb=false;}

// landing polish: squash, dust, a roll when landing at a sprint, a short stumble after big drops
const pkDustTex=canvasTex(16,16,g=>{const r=g.createRadialGradient(8,8,0,8,8,8);r.addColorStop(0,'rgba(230,220,200,.9)');r.addColorStop(1,'rgba(230,220,200,0)');g.fillStyle=r;g.fillRect(0,0,16,16);},false);
function pkLand(vy){if(vy>-7.5)return;const k=Math.min(1,(-vy-7)/9);PK.squash=Math.max(PK.squash,.35+k*.65);
  emit(pkDustTex,P.pos.clone().add(v(0,.05,0)),Math.round(3+k*6),.8);
  if(P.speed>5.2&&vy>-17){PK.roll=.42;}else if(vy<-14){P.stun=Math.max(P.stun,.35);sfx.land();}}

// after animateCat: whole-body pitch while climbing/mantling, squash & roll
const POSE_CLIMB=poseAdd(POSE_REAR,{L_Shoulder:[1.0],R_Shoulder:[1.0],Neck:[.6],Head:[.3]});
function pkAnim(dt){const g=cat.g;if(!PK.scale)PK.scale=g.scale.x;g.rotation.order='YXZ';
  let tp=0;if(PK.climb)tp=-1.15;else if(PK.mantle){const k=PK.mantle.t/PK.mantle.dur;tp=-1.0*(1-k);}
  PK.pitch+=(tp-PK.pitch)*(1-Math.exp(-dt*14));let rx=PK.pitch;
  if(PK.roll>0){PK.roll-=dt;rx+=(1-PK.roll/.42)*Math.PI*2;}
  g.rotation.x=rx;
  PK.squash=Math.max(0,PK.squash-dt*4.5);const s=PK.squash;g.scale.set(PK.scale*(1+.22*s),PK.scale*(1-.3*s),PK.scale*(1+.22*s));
  if(PK.climb||PK.mantle){const t=G.time*14;CH.pose={b:poseAdd(POSE_CLIMB,{L_Shoulder:[Math.sin(t)*.5],R_Shoulder:[-Math.sin(t)*.5]}),y:0};CH.poseT=.08;}}

// ---------- the Embo rooftop route ----------
const ROOF={tanks:[],line:null};
(function buildRoofRoute(){
  const wood=TM('wd',T.wood),rope=C(0xe8e0cc),metal=M('tankBlue',{color:0x2a6edb,roughness:.45,metalness:.2}),leg=C(0x555a60);
  // plank bridges between roofs
  boxA(-27.3,3.3,-11.45,-24.1,3.44,-10.55,wood,{kind:'solid'});
  boxA(-4.3,3.9,-10.95,-1.7,4.02,-10.05,wood,{kind:'solid'});
  // crates & a drum to help small cats up the first house
  boxA(-29.2,0,-7.9,-28.2,.9,-7.1,wood,{kind:'solid'});boxA(-29,0.9,-8.9,-28.2,1.9,-8.1,wood,{kind:'solid'});
  // sampayan (clothesline) from Kuya Jun's roof to the next one: a rope you can tightrope
  // the rope sags from 4.22 (Kuya Jun's roof) to 3.84 (next roof): stepped colliders follow the slope
  const ry0=4.22,ry1=3.84,N=8;cyl(.04,.05,1.1,leg,17.2,4.14,-11,6);cyl(.04,.05,1.4,leg,20.8,3.74,-11,6);
  const r=box(3.62,.05,.06,rope,19,0,-11,{col:false});r.position.y=(ry0+ry1)/2;r.rotation.z=-Math.atan2(ry0-ry1,3.6);
  ROOF.line=[];for(let i=0;i<N;i++){const x0=17.2+i*3.6/N,x1=x0+3.6/N,y=ry0+(ry1-ry0)*(i+.5)/N;ROOF.line.push(addCol(x0,y-.06,-11.07,x1,y,-10.93,'solid'));}
  const shirts=[0xff3ea5,0x2ee6ff,0xffd400,0xffffff,0x7dff6a];for(let i=0;i<5;i++){const m=plane(.42,.5,M('shirt'+i,{color:shirts[i],side:THREE.DoubleSide}),17.7+i*.7,(ry0+ry1)/2-.32,-11,0);m.castShadow=true;}
  // water tanks on stilts (the last one is the race finish)
  // poly water tanks (ribbed, domed, lid, PVC pipes) on a hollow-block base with a steel angle-bar frame
  const prof=[[0,0],[.56,0],[.6,.04]];for(let i=0;i<4;i++){const y=.08+i*.27;prof.push([.6,y],[.585,y+.12],[.6,y+.135]);}
  prof.push([.6,1.18],[.54,1.27],[.38,1.33],[.16,1.36],[0,1.36]);const tankGeo=new THREE.LatheGeometry(prof.map(q=>new THREE.Vector2(q[0],q[1])),20);
  const pvc=M('pvc',{color:0xd8d8d0,roughness:.55}),steel=M('angleBar',{color:0x4a4d52,roughness:.6,metalness:.4});
  const tank=(x,z,base,col)=>{boxA(x-1,base,z-1,x+1,base+1.6,z+1,TM('hb',T.hollow),{kind:'solid'});
    for(const[dx,dz]of[[-.92,-.92],[.92,-.92],[-.92,.92],[.92,.92]])boxA(x+dx-.04,base+1.6,z+dz-.04,x+dx+.04,base+1.98,z+dz+.04,steel,{col:false});
    boxA(x-1.15,base+1.6,z-1.15,x+1.15,base+1.68,z+1.15,steel,{kind:'solid'});
    const m=new THREE.Mesh(tankGeo,M('polyTank'+col,{color:col,roughness:.78}));m.position.set(x,base+1.68,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);
    cyl(.15,.16,.07,M('polyLid'+col,{color:col===0x1c1d20?0x2a2b30:0x1f4fb0,roughness:.7}),x,base+1.68+1.35,z,12);
    const pi=cyl(.03,.03,1.9,pvc,x+.62,base-.05,z+.35,6);cyl(.03,.03,.5,pvc,x+.62,base+1.82,z+.35,6).rotation.z=Math.PI/2;
    addCol(x-.5,base+1.68,z-.5,x+.5,base+1.68+1.38,z+.5,'solid');ROOF.tanks.push(m);return base+1.68+1.38;};
  ROOF.finishY=tank(30,-11,3.74,0x1c1d20);tank(-6,-12.5,5.34,0x2a5fc8);})();

// ---------- rival cat: Kidlat (tuxedo) ----------
const RIVAL=(function(){const r=buildCat();const black=M('furTux',{color:0x16161a,roughness:.8});
  r.g.traverse(o=>{if(o.isMesh&&o.material&&o.material.name!=='furWhite'&&o.material===M('furCat'))o.material=black;});
  scene.add(r.g);r.g.position.set(-31,0,-5.4);r.g.rotation.y=0;return{m:r,pos:new V3(-31,0,-5.4),yaw:0,phase:0,state:'wait',seg:0,u:0,air:false,climb:false};})();
// rival path: [x,y,z,how] — how = run | hop | climb (into this point)
const RACE_PATH=[[-31,0,-5.4,'run'],[-31,0,-6.8,'run'],[-31,3.54,-7.2,'climb'],[-31,3.54,-11,'run'],[-27.3,3.54,-11,'run'],[-24.1,3.44,-11,'run'],
  [-17,3.12,-10.5,'run'],[-16.1,3.74,-10.5,'hop'],[-12.7,3.74,-10.5,'run'],[-11.5,5.34,-10.5,'hop'],[-4.3,5.34,-10.5,'run'],[-1.7,4.02,-10.5,'run'],
  [-.8,3.54,-10.8,'hop'],[7.7,3.54,-11,'run'],[10.4,4.14,-11,'hop'],[17.2,4.22,-11,'run'],[20.8,3.84,-11,'run'],[21.6,3.74,-11,'run'],
  [28.9,3.74,-11,'run'],[29.6,5.46,-10.6,'hop'],[30,ROOF.finishY,-11,'hop']].map(a=>({p:new V3(a[0],a[1],a[2]),how:a[3]}));
const RACE_CP_=0;const RACE_CP=[[-32,3.54,-11],[-20.5,3.12,-9.5],[-8,5.34,-10.5],[3,3.54,-11],[19,4.05,-11],[30,ROOF.finishY,-11]].map(a=>new V3(...a));
const RACE={on:false,phase:'',t:0,cd:0,cp:0,wins:0,best:0,rings:[],hud:null};
const RIVAL_MARK=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex('!','#1a1a1a','#ffd400'),depthTest:false,transparent:true}));RIVAL_MARK.scale.setScalar(.38);RIVAL_MARK.renderOrder=8;scene.add(RIVAL_MARK);
(function buildRings(){const mat=new THREE.MeshBasicMaterial({color:0xffd400,transparent:true,opacity:.75,depthWrite:false});
  for(const [i,c] of RACE_CP.entries()){const ring=new THREE.Mesh(new THREE.TorusGeometry(.75,.06,8,28),i===RACE_CP.length-1?new THREE.MeshBasicMaterial({color:0x7dff6a,transparent:true,opacity:.85,depthWrite:false}):mat);
    ring.position.copy(c).add(v(0,.85,0));ring.visible=false;scene.add(ring);RACE.rings.push(ring);}
  const d=document.createElement('div');d.id='raceHud';document.body.appendChild(d);RACE.hud=d;})();
function raceSpeed(){return RACE.wins?6.1:5.4;}
function raceInteractables(L){if(RACE.on)return;const d=Math.hypot(P.pos.x-RIVAL.pos.x,P.pos.z-RIVAL.pos.z);
  if(d<1.8&&P.pos.y<1)L.push({k:'E',label:RACE.wins?'REMATCH KIDLAT':'RACE KIDLAT',d,act:raceStart});}
function raceStart(){Object.assign(RACE,{on:true,phase:'cd',t:0,cd:3.2,cp:0});RIVAL.seg=0;RIVAL.u=0;RIVAL.pos.copy(RACE_PATH[0].p);
  P.pos.set(-30.2,0,-5.4);P.vel.set(0,0,0);P.yaw=Math.PI;P.stun=3.2;
  RACE.rings.forEach((r,i)=>r.visible=i===0);chBubble(RIVAL.m.g,RACE.wins?'Swerte lang \'yon kanina!':'Bubong hanggang tangke. Kaya mo?',1.1,'#ffd166');sfx.meow&&sfx.meow(.8);}
function raceEnd(win){RACE.on=false;RACE.phase='';RACE.rings.forEach(r=>r.visible=false);P.stun=0;
  if(win){const t=RACE.t;if(!RACE.best||t<RACE.best)RACE.best=t;const first=!RACE.wins;RACE.wins++;G.tansan+=first?15:5;sfx.jingle();
    chBubble(RIVAL.m.g,first?'Sige na nga… ikaw na ang Hari ng Bubong.':'Hmp. Next time!',1.1,'#7dff6a');
    banner('HARI NG BUBONG',`Beat Kidlat in ${t.toFixed(1)}s · +${first?15:5} tansan${first?' · +1 Street Rep':''}`,0);
    if(first){REP[0]++;toast(`STREET REP · Taguig: ${'★'.repeat(Math.min(REP[0],REP_NEED))}${'☆'.repeat(Math.max(0,REP_NEED-REP[0]))}`);if(REP[0]>=REP_NEED&&!G.unlocked[1])setTimeout(()=>unlockDistrict(1),3200);}}
  else{chBubble(RIVAL.m.g,'Bagal mo, puspin! Hehe.',1.1,'#ff3ea5');toast('Kidlat reached the water tank first. Talk to him on the street to try again.');}
  RACE.hud.classList.remove('on');setTimeout(()=>{if(!RACE.on){RIVAL.seg=0;RIVAL.u=0;RIVAL.pos.copy(RACE_PATH[0].p);RIVAL.state='wait';}},4000);}
function rivalStep(dt){const R=RIVAL;if(RACE.phase!=='go'){R.air=false;R.climb=false;return 0;}
  const a=RACE_PATH[R.seg],b=RACE_PATH[R.seg+1];if(!b)return 1;const d=a.p.distanceTo(b.p);
  const dur=b.how==='hop'?.42+d*.07:b.how==='climb'?Math.abs(b.p.y-a.p.y)/3.1+.1:Math.hypot(b.p.x-a.p.x,b.p.z-a.p.z)/raceSpeed();
  R.u+=dt/Math.max(.05,dur);const k=Math.min(1,R.u);R.pos.lerpVectors(a.p,b.p,k);
  R.air=b.how==='hop';R.climb=b.how==='climb';if(R.air)R.pos.y+=Math.sin(k*Math.PI)*(.5+d*.08);
  const dx=b.p.x-a.p.x,dz=b.p.z-a.p.z;if(Math.hypot(dx,dz)>.05)R.yaw=lerpAng(R.yaw,Math.atan2(dx,dz),1-Math.pow(.0001,dt));
  if(k>=1){R.seg++;R.u=0;if(R.seg>=RACE_PATH.length-1)return 1;}return 0;}
function rivalAnim(dt){const R=RIVAL,c=R.m;c.g.position.copy(R.pos);c.g.rotation.order='YXZ';c.g.rotation.y=R.yaw;
  c.g.rotation.x+=((R.climb?-1.15:0)-c.g.rotation.x)*(1-Math.exp(-dt*12));
  const moving=RACE.phase==='go';const sp=moving?1:0;R.phase+=dt*(moving?15:0);const off=[0,.35,Math.PI,Math.PI+.35];
  c.legs.forEach((l,i)=>{const fr=i<2;let r=Math.sin(R.phase+off[i])*.8*sp,k=Math.max(0,Math.cos(R.phase+off[i]))*.95*sp;if(R.air){r=fr?-.75:.7;k=fr?.35:.6;}
    l.rotation.x=r;c.knees[i].rotation.x=fr?k:-k;});
  c.tail.forEach((s,i)=>{s.rotation.x=i===0?(moving?.5:1.05):(moving?.08:-.13);s.rotation.y=Math.sin(G.time*1.5-i*.55)*(.08+.04*i);});
  if(!moving){const look=Math.atan2(P.pos.x-R.pos.x,P.pos.z-R.pos.z);if(R.pos.distanceTo(P.pos)<6)R.yaw=lerpAng(R.yaw,look,1-Math.pow(.05,dt));}
  RIVAL_MARK.visible=!RACE.on&&R.seg===0;RIVAL_MARK.position.set(R.pos.x,R.pos.y+1.05+Math.sin(G.time*3)*.06,R.pos.z);
  chBubbleTick(dt,c.g);}
function updParkour(dt){
  // race state
  if(RACE.on){RACE.rings.forEach((r,i)=>{r.rotation.y+=dt*2;});
    if(RACE.phase==='cd'){RACE.cd-=dt;const n=Math.ceil(RACE.cd);RACE.hud.classList.add('on');RACE.hud.innerHTML=`<b class="cd">${RACE.cd>.2?n:'TAKBO!'}</b>`;
      if(n!==RACE.lastN){RACE.lastN=n;if(RACE.cd>.2)sfx.tick();}
      if(RACE.cd<=0){RACE.phase='go';RACE.t=0;sfx.whistle?sfx.whistle(.6):sfx.alert();}}
    else{RACE.t+=dt;const c=RACE_CP[RACE.cp];
      if(Math.hypot(P.pos.x-c.x,P.pos.z-c.z)<1.5&&Math.abs(P.pos.y-c.y)<1.3){RACE.rings[RACE.cp].visible=false;RACE.cp++;sfx.coin();
        if(RACE.cp>=RACE_CP.length){raceEnd(true);}else RACE.rings[RACE.cp].visible=true;}
      if(RACE.on){if(rivalStep(dt))raceEnd(false);
        else RACE.hud.innerHTML=`<span>VS KIDLAT</span><b>${RACE.t.toFixed(1)}s</b><span>CHECKPOINT ${Math.min(RACE.cp+1,RACE_CP.length)}/${RACE_CP.length}</span>`;}}}
  rivalAnim(dt);}
