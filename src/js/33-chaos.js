// =====================================================================
// v0.4 GULO SA KALYE: food stealing, knockable props, 5-paw wanted escalation
// (tinderas -> tanods -> askals), hiding in kahon / crowds, pranks, Taglish barks
// =====================================================================
const CH={owners:[],props:[],foods:[],boxes:[],pursuers:[],pranks:{},carry:null,inBox:null,boxSeenT:-9,pose:null,poseT:0,eatT:0,knocks:0,lastLvl:0,busted:0};
const chRand=a=>a[(Math.random()*a.length)|0];
const BARK={
  steal:["Hoy pusa! Akin 'yan!","Bumalik ka dito!","Yung ulam ko!!","Ay ang cute… TEKA, YUNG ULAM KO!","Walanghiya kang pusa ka!","Psst! Shoo! Shoo!"],
  knock:["Ano ba 'yan?!","Hala, nabasag!","Sino'ng may gawa nito?!","Ay naku, pusa na naman!","Bwisit na pusa!","Yung paninda ko!"],
  tanod:["Tanod 'to! Tumigil ka!","Ayun siya! Habulin!","Hindi ka makakatakas!","Sa barangay hall ka, pusa!","Huminto ka sa ngalan ng batas!"],
  dog:["ARF! ARF!","GRRRR…","AWOOO!","ARF ARF ARF!"],
  ped:["Ayun yung pusa!","Grabe, ang bilis!","Uy, viral 'to!","Doon siya pumunta!","Video-han ko 'to!"],
  busted:["Huli ka, balbon!","Ayan, huli ka!","Sa wakas!","Akala mo ha!"],
  lost:["Saan na 'yon?","Nawala…","Hay naku, bahala na.","Ang bilis talaga ng pusang 'yon."],
  kid:["Hoy! Tsinelas ko!","Akin na 'yan!","Mamaaa! Yung tsinelas ko!"]};
// ---------- speech bubbles ----------
function chBubble(parent,text,yOff,col){if(!parent)return;if(parent.userData.bub){parent.remove(parent.userData.bub);parent.userData.bub.material.map.dispose();}
  const c=document.createElement('canvas'),g=c.getContext('2d');g.font='bold 30px "Pixelify Sans",sans-serif';const w=Math.min(620,g.measureText(text).width+36);c.width=w;c.height=64;
  g.font='bold 30px "Pixelify Sans",sans-serif';g.fillStyle='rgba(18,10,28,.9)';g.beginPath();g.roundRect(2,2,w-4,48,14);g.fill();g.strokeStyle=col||'#ffb22e';g.lineWidth=3;g.stroke();
  g.beginPath();g.moveTo(w/2-10,49);g.lineTo(w/2,62);g.lineTo(w/2+10,49);g.fill();g.fillStyle='#fff4e8';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,27);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.renderOrder=9;
  s.scale.set(w/64*.42,.42,1);s.position.y=yOff||2.15;s.userData.life=2.6;parent.add(s);parent.userData.bub=s;voSay(parent,text);}
function chBubbleTick(dt,o){const s=o&&o.userData.bub;if(s){s.userData.life-=dt;if(s.userData.life<.4)s.material.opacity=Math.max(0,s.userData.life/.4);if(s.userData.life<=0){o.remove(s);s.material.map.dispose();o.userData.bub=null;}}}
// ---------- prop builders ----------
const CHG={cyl:(r0,r1,h,s=10)=>new THREE.CylinderGeometry(r0,r1,h,s)};
function chMesh(geo,mat,y){const m=new THREE.Mesh(geo,mat);m.position.y=y||0;m.castShadow=true;m.receiveShadow=true;return m;}
const CHB={
  plate(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.11,.09,.02,14),C(0xf6f3ea),.01));const f=chMesh(new THREE.SphereGeometry(.06,8,6),C(chRand([0xc8862e,0x7a3a1a,0xe8d8a8])),.03);f.scale.y=.45;g.add(f);return [g,.1,.04,'glass'];},
  glass(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.035,.03,.11),M('chglass',{color:0xcfe6ff,transparent:true,opacity:.6,roughness:.1}),.055));g.add(chMesh(CHG.cyl(.03,.026,.07),C(0x7a3a14),.04));return [g,.04,.11,'glass'];},
  bottle(){const g=new THREE.Group();const m=M('chbot'+(Math.random()<.5?1:2),{color:Math.random()<.5?0x1f6b2a:0x5a2a12,roughness:.2});g.add(chMesh(CHG.cyl(.034,.034,.15),m,.075));g.add(chMesh(CHG.cyl(.014,.03,.07),m,.18));return [g,.04,.22,'glass'];},
  can(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.034,.034,.1,12),M('chcan',{color:0xd8282e,metalness:.5,roughness:.35}),.05));return [g,.04,.1,'metal'];},
  oil(){const g=new THREE.Group();g.add(chMesh(new THREE.BoxGeometry(.12,.2,.07),C(0x1f5fd0),.1));g.add(chMesh(CHG.cyl(.015,.015,.04,6),C(0xffd400),.22));return [g,.08,.22,'plastic'];},
  pot(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.13,.09,.2,12),M('chpot',{color:0xb8562e,roughness:.9}),.1));const l=chMesh(new THREE.IcosahedronGeometry(.15,0),M('chleaf',{color:0x3f8a3a,roughness:.8}),.3);l.scale.set(1,.8,1);g.add(l);return [g,.13,.38,'pot'];},
  bucket(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.15,.12,.26,12),M('chbal',{color:0x2a8ad8,roughness:.5}),.13));return [g,.15,.26,'plastic'];},
  kaldero(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.13,.13,.13,14),M('chkal',{color:0xc8ccd2,metalness:.8,roughness:.3}),.065));g.add(chMesh(CHG.cyl(.135,.135,.015,14),M('chkal',{}),.14));return [g,.13,.15,'metal'];},
  thermos(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.055,.055,.26,12),C(0xd8302a),.13));g.add(chMesh(CHG.cyl(.04,.05,.05,10),C(0xf2f2f2),.28));return [g,.06,.3,'metal'];},
  jar(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.07,.07,.16,12),M('chglass',{}),.08));for(let i=0;i<6;i++){const b=chMesh(new THREE.SphereGeometry(.022,6,4),C(chRand([0xff3ea5,0xffd400,0x2ee6ff,0x7dff6a])),.03+Math.random()*.08);b.position.x=(Math.random()-.5)*.08;b.position.z=(Math.random()-.5)*.08;g.add(b);}g.add(chMesh(CHG.cyl(.075,.075,.025,12),C(0xd83a3a),.17));return [g,.07,.18,'glass'];}};
// ---------- shop owners (tinderas) ----------
function chOwner(name,x,z,yawLook,yawBusy,o,leash){if(pointBlocked&&pointBlocked(x,z,.25)){/* keep anyway: they stand at counters */}
  const h=buildHuman(o);h.g.position.set(x,0,z);const broom=new THREE.Group();const st=chMesh(CHG.cyl(.012,.012,.9,5),C(0x8a6a3a),-.45);broom.add(st);
  const br=chMesh(new THREE.ConeGeometry(.09,.28,6),C(0xd8c070),-.95);br.rotation.x=Math.PI;broom.add(br);broom.position.y=-.29;broom.rotation.x=.4;h.elbows[0].add(broom);broom.visible=false;
  const cn=coneMesh(5.5,1.7,0xff7a30);cn.position.set(x,0,z);
  const w={name,h,broom,cone:cn,post:new V3(x,0,z),pos:new V3(x,0,z),yawLook,yawBusy,yaw:yawLook,state:'look',t:rr(2,5),alertT:0,noise:null,chase:false,lost:0,leash:leash||12,phase:0,d:distOf(x,z),kind:'owner'};
  CH.owners.push(w);return w;}
function chOwnerSees(w,range){if(w.inactive)return false;const d=P.pos.clone().sub(w.pos);const dist=Math.hypot(d.x,d.z);if(dist>(range||6))return false;if(CH.inBox||P.napping&&dist>2)return false;
  if(P.pos.y>2.4&&dist>3)return false;return dist<1.6||Math.abs(angDiff(Math.atan2(d.x,d.z),w.yaw))<.95;}
// Kuya Ben (existing fishball vendor) acts as the owner of the fishball snack
const chBen={name:'Kuya Ben',h:vendorFB.h,pos:vendorFB.pos,kind:'ben',get yaw(){return vendorFB.yaw;},state:'look',inactive:false};
function chWitness(owner,heat,lines){let seen=false;
  if(owner){if(owner.kind==='ben')seen=vendorFB.state==='watch'&&seesCat(vendorFB,6.5);else seen=chOwnerSees(owner,6.5);
    if(seen){chBubble(owner.h.g,chRand(lines||BARK.steal),2.15,'#ff3ea5');if(owner.kind==='owner'){owner.chase=true;owner.lost=0;owner.broom.visible=true;}}}
  for(const p of peds){const d=p.pos.distanceTo(P.pos);if(d<7&&Math.abs(angDiff(Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z),p.yaw))<1.3){seen=true;if(Math.random()<.6)chBubble(p.h.g,chRand(BARK.ped),2.1);break;}}
  if(seen)addWanted(heat);return seen;}
function chNoise(pos,radius,owner){for(const w of CH.owners){if(w.inactive)continue;if(w.pos.distanceTo(pos)<radius&&!w.chase){w.state='look';w.t=rr(2.5,4);w.yaw=Math.atan2(pos.x-w.pos.x,pos.z-w.pos.z);w.alertT=1.2;chBubble(w.h.g,chRand(BARK.knock),2.15);}}
  if(vendorFB.pos.distanceTo(pos)<radius){vendorFB.state='watch';vendorFB.t=rr(2.5,4);}}
// ---------- knockable props ----------
const CH_SUP=[];// support surfaces: [x0,z0,x1,z1,top]
function chProp(kind,x,y,z,owner){const [g,r,h,snd]=CHB[kind]();g.position.set(x,y,z);g.rotation.y=Math.random()*6.28;scene.add(g);
  const p={g,kind,r,h,snd,owner,home:new V3(x,y,z),homeRot:g.rotation.y,state:'rest',vel:new V3(),spin:new V3(),t:0,downT:0};CH.props.push(p);return p;}
function chFloor(x,z){let f=0;for(const s of CH_SUP)if(x>s[0]&&x<s[2]&&z>s[1]&&z<s[3])f=Math.max(f,s[4]);return f;}
function chImpact(p,hard){if(!AC||muted)return;const v=Math.min(1,hard/6);if(sndBreak(p.snd,v))return;
  if(p.snd==='glass'){nz(.22,.28*v,3800,.9);nz(.35,.14*v,7000,1.2,.03);osc('triangle',2400,1800,.08,.05*v,.02);}
  else if(p.snd==='metal')sfx.clang();else if(p.snd==='pot'){osc('sine',160,70,.18,.25*v);nz(.25,.2*v,1800,.8,.02);}else sfx.clatter();}
function chKnock(p,dir,pow){if(p.state!=='rest')return;p.state='fly';p.t=0;const k=pow||2.4;p.vel.set(dir.x*k+(Math.random()-.5)*.6,1.6+Math.random()*.8,dir.z*k+(Math.random()-.5)*.6);
  p.spin.set((Math.random()-.5)*14,(Math.random()-.5)*6,(Math.random()-.5)*14);P.swipeT=Math.max(P.swipeT,.3);sfx.swipe();
  chNoise(p.g.position,7.5,p.owner);chWitness(p.owner,1,BARK.knock);chKnocked(p.g.position);}
function chKnocked(pos){CH.knocks++;chJobProg('gulo');}
function chUpdProps(dt){const sprint=P.speed>3.4&&P.onGround;
  for(const p of CH.props){const gp=p.g.position;
    if(p.state==='rest'){if(sprint&&!CH.inBox){const dx=gp.x-P.pos.x,dz=gp.z-P.pos.z,d=Math.hypot(dx,dz);if(d<p.r+.28&&Math.abs(P.pos.y-gp.y)<.35){chKnock(p,new V3(P.vel.x,0,P.vel.z).normalize(),3.2);}}continue;}
    if(p.state==='fly'){p.t+=dt;p.vel.y-=14*dt;gp.addScaledVector(p.vel,dt);p.g.rotation.x+=p.spin.x*dt;p.g.rotation.y+=p.spin.y*dt;p.g.rotation.z+=p.spin.z*dt;
      const fl=chFloor(gp.x,gp.z);if(gp.y<=fl){gp.y=fl;const hard=Math.abs(p.vel.y);if(hard>1.4){chImpact(p,hard);p.vel.y=hard*.28;p.vel.x*=.55;p.vel.z*=.55;p.spin.multiplyScalar(.5);}
        else{p.state='down';p.downT=0;p.g.rotation.set(Math.PI/2*(p.kind==='plate'?0:1),p.g.rotation.y,0);gp.y=fl+(p.kind==='plate'?0:p.r*.9);}}
      if(p.t>4){p.state='down';p.downT=0;}}
    else if(p.state==='down'){p.downT+=dt;if(p.downT>80&&P.pos.distanceTo(p.home)>18){p.state='rest';gp.copy(p.home);p.g.rotation.set(0,p.homeRot,0);}}}}
// ---------- stealable food ----------
function chFood(name,x,y,z,owner,heat,build){const g=build();g.position.set(x,y,z);scene.add(g);const f={name,g,owner,heat,home:new V3(x,y,z),build,gone:false,respawn:0};CH.foods.push(f);return f;}
const CHF={
  lechon(){const g=new THREE.Group();g.add(chMesh(new THREE.CylinderGeometry(.22,.22,.025,16),C(0x2e7d32),.012));const b=chMesh(new THREE.SphereGeometry(.12,12,8),M('chlech',{color:0xa8521c,roughness:.35}),.1);b.scale.set(1,.75,1.9);g.add(b);
    const a=chMesh(new THREE.SphereGeometry(.035,8,6),C(0xd82a2a),.11);a.position.z=.24;g.add(a);return g;},
  tuyo(){const g=new THREE.Group();for(let i=0;i<4;i++){const f=chMesh(new THREE.BoxGeometry(.05,.012,.16),C(0xb8955a),.01+i*.012);f.rotation.y=i*.25;g.add(f);}return g;},
  pandesal(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.16,.12,.08,12),M('chbask',{color:0xb08a4a,roughness:.95}),.04));for(let i=0;i<7;i++){const b=chMesh(new THREE.SphereGeometry(.045,8,6),C(0xd89a4a),.1);b.scale.y=.75;b.position.x=Math.cos(i)*.08*(i?1:0);b.position.z=Math.sin(i)*.08*(i?1:0);g.add(b);}return g;},
  fishball(){const g=new THREE.Group();g.add(chMesh(CHG.cyl(.04,.035,.08,10),C(0xf4f1ea),.04));for(let i=0;i<3;i++){const s=chMesh(CHG.cyl(.004,.004,.22,4),C(0xd8c49a),.15);s.position.x=(i-1)*.02;g.add(s);
    for(let j=0;j<3;j++){const b=chMesh(new THREE.SphereGeometry(.022,6,4),C(0xd08a3a),.16+j*.035);b.position.x=(i-1)*.02;g.add(b);}}return g;},
  tsinelas(){const g=new THREE.Group();for(const s of[-1,1]){const t=chMesh(new THREE.BoxGeometry(.09,.015,.24),C(0x2a6edb),.008);t.position.x=s*.07;g.add(t);const st=chMesh(new THREE.TorusGeometry(.03,.007,4,8,Math.PI),C(0xf2f2f2),.015);st.position.set(s*.07,.015,.04);g.add(st);}return g;}};
function chCarryMesh(f){const m=f.build();if(f.name==='Lechon'||f.name==='Pandesal')m.remove(m.children[0]);m.scale.setScalar({Lechon:.42,Pandesal:.5,Fishball:.9,Tuyo:1.1,Tsinelas:.8}[f.name]||1);if(f.name==='Lechon')m.rotation.y=Math.PI/2;return m;}
function chSnatch(f){if(CH.carry||JOBS.some(j=>j.carry&&j.carry.parent))return;P.swipeT=.35;sfx.swipe();sfx.pickup();f.gone=true;f.g.visible=false;f.respawn=45;
  const m=chCarryMesh(f);if(cat.skin){cat.mouthHold.add(m);m.position.set(0,-.02,.03);}else{cat.head.add(m);m.position.set(0,-.06,.16);}CH.carry={f,m};
  const seen=chWitness(f.owner,f.heat,f.name==='Tsinelas'?BARK.kid:BARK.steal);
  toast(f.name==='Tsinelas'?`You snatched Totoy's tsinelas! Lose him to finish the prank. [E] drops it.`:`Got the ${f.name}! ${seen?'They saw you — RUN!':'Clean grab.'} Find a quiet spot and press [E] to eat.`,seen);}
function chDropCarry(eaten){const c=CH.carry;if(!c)return;if(c.m.parent)c.m.parent.remove(c.m);CH.carry=null;
  if(!eaten&&c.f.name==='Tsinelas'){const d=CHF.tsinelas();d.position.set(P.pos.x,P.pos.y,P.pos.z);scene.add(d);setTimeout(()=>scene.remove(d),60000);}}
function chEat(){const c=CH.carry;if(!c)return;CH.eatT=1.3;CH.eating=c;CH.munch=0;CH.pose={b:{Neck:[-.75],Head:[-.45],Back:[-.1]},y:-.02};}
function chEatTick(dt){if(!CH.eating)return;const before=CH.eatT;CH.munch-=dt;if(sndMunch(dt))CH.munch=1;else if(CH.munch<=0){CH.munch=.32;if(AC&&!muted){nz(.08,.14,2200,1.5);osc('square',220,180,.05,.03);}}
  if(CH.eatT<=0){const c=CH.eating;CH.eating=null;chDropCarry(true);G.treats++;G.tansan+=3;emit(ICON.star,P.pos.clone().add(v(0,.6,0)),6);sfx.purr();chJobProg('snack');toast(`Sarap! ${c.f.name} devoured. +1 treat`);}}
// ---------- hide boxes (kahon) ----------
function chBox(x,z,ry){if(pointBlocked(x,z,.3))return;const g=new THREE.Group();const mt=M('kahon',{color:0xb8915a,roughness:.95});
  const add=(w,h,d,px,py,pz)=>{const b=chMesh(new THREE.BoxGeometry(w,h,d),mt);b.position.set(px,py,pz);g.add(b);};
  add(.62,.02,.5,0,.01,0);add(.02,.42,.5,-.3,.21,0);add(.02,.42,.5,.3,.21,0);add(.62,.42,.02,0,.21,-.24);add(.62,.42,.02,0,.21,.24);
  const flap=chMesh(new THREE.BoxGeometry(.62,.02,.25),mt);flap.position.set(0,.42,-.12);g.add(flap);const lbl=chMesh(new THREE.PlaneGeometry(.3,.12),M('kahonlbl',{map:signTex('KAHON')}));lbl.position.set(0,.25,.252);g.add(lbl);
  g.position.set(x,0,z);g.rotation.y=ry||0;scene.add(g);CH.boxes.push({g,flap,pos:new V3(x,0,z),wob:0});}
function chEnterBox(b){CH.inBox=b;cat.g.visible=false;P.napping=false;P.pos.set(b.pos.x,0,b.pos.z);P.vel.set(0,0,0);b.wob=.6;sfx.purr();
  for(const q of CH.pursuers)if(q.sawT>G.time-.8&&q.pos.distanceTo(b.pos)<5)q.boxSuspect=b;
  toast('Hiding in the kahon. Pursuers lose you faster. Move or press [E] to pop out.');}
function chExitBox(){const b=CH.inBox;if(!b)return;CH.inBox=null;cat.g.visible=true;b.wob=.4;P.pos.x+=Math.sin(P.yaw)*.45;P.pos.z+=Math.cos(P.yaw)*.45;}
const _chHidden=hidden;
hidden=function(){if(CH.inBox)return true;if(_chHidden())return true;if(G.wanted<=2){let n=0;for(const p of peds)if(p.pos.distanceTo(P.pos)<2.6)n++;if(n>=2)return true;}return false;};
// ---------- pursuers: tinderas, tanods, askals ----------
function chDogMesh(){const g=new THREE.Group(),col=chRand([0x8a5a2a,0x2a2220,0xc8a070,0x5a3a1a]),m=M('dog'+col,{color:col,roughness:.85}),wm=C(0xf2efe6);
  const body=chMesh(new THREE.BoxGeometry(.22,.24,.6),m,.44);g.add(body);const chest=chMesh(new THREE.BoxGeometry(.18,.16,.2),wm,.4);chest.position.z=.22;g.add(chest);
  const head=new THREE.Group();head.position.set(0,.62,.34);g.add(head);head.add(chMesh(new THREE.BoxGeometry(.18,.17,.2),m,0));const sn=chMesh(new THREE.BoxGeometry(.1,.08,.12),m,-.04);sn.position.z=.14;head.add(sn);
  const nose=chMesh(new THREE.BoxGeometry(.04,.03,.02),C(0x111111),-.01);nose.position.z=.2;head.add(nose);for(const s of[-1,1]){const e=chMesh(new THREE.ConeGeometry(.04,.1,4),m,.12);e.position.x=s*.06;e.rotation.z=-s*.3;head.add(e);}
  const legs=[];for(const [x,z] of[[-.07,.22],[.07,.22],[-.07,-.22],[.07,-.22]]){const l=new THREE.Group();l.position.set(x,.34,z);l.add(chMesh(new THREE.BoxGeometry(.06,.34,.06),m,-.17));g.add(l);legs.push(l);}
  const tail=new THREE.Group();tail.position.set(0,.52,-.3);tail.add(chMesh(new THREE.BoxGeometry(.04,.04,.22),m,0));tail.children[0].position.z=-.1;tail.rotation.x=-.6;g.add(tail);
  blob(g,.5,.8,.04);scene.add(g);return {g,head,legs,tail};}
function chSpawnPursuer(kind){const s=sidewalkSpot(distOf(P.pos.x,P.pos.z),14,26)||{x:P.pos.x+rr(-18,18),z:P.pos.z+rr(-18,18)};
  let q;if(kind==='dog'){const d=chDogMesh();q={kind,d,g:d.g,speed:6.4,catchY:.85,see:11};}
  else{const h=buildHuman({shirt:0xf2f2f2,vest:0x8a1a28,pants:0x2a2a2a,hat:0x8a1a28});const bt=chMesh(CHG.cyl(.018,.018,.6,6),C(0x3a2a1a),-.35);h.elbows[0].add(bt);q={kind,h,g:h.g,speed:4.1,catchY:1.25,see:10};}
  q.pos=new V3(s.x,0,s.z);q.g.position.copy(q.pos);q.yaw=Math.atan2(P.pos.x-s.x,P.pos.z-s.z);q.last=P.pos.clone();q.lost=0;q.sawT=G.time;q.state='chase';q.phase=0;q.leaveT=0;q.barkT=rr(1,3);
  CH.pursuers.push(q);if(kind==='dog')sfx.bark(q.pos);chBubble(q.g,kind==='dog'?chRand(BARK.dog):chRand(BARK.tanod),kind==='dog'?1.1:2.15,kind==='dog'?'#ff5a3a':'#2ee6ff');return q;}
function chSees(q){if(CH.inBox)return false;const dx=P.pos.x-q.pos.x,dz=P.pos.z-q.pos.z,d=Math.hypot(dx,dz);if(d>q.see)return false;if(P.pos.y>2.2&&d>3)return false;if(P.napping&&d>2)return false;
  return d<2.6||Math.abs(angDiff(Math.atan2(dx,dz),q.yaw))<1.1;}
function chBusted(by){if(CH.busted>0)return;CH.busted=2.5;const lost=Math.min(G.tansan,15);G.tansan-=lost;chDropCarry(false);if(CH.inBox)chExitBox();
  const d=P.pos.clone().sub(by.pos);d.y=0;d.normalize();P.vel.set(d.x*5,5,d.z*5);P.onGround=false;P.stun=.9;sfx.shoo();chBubble(by.g||by.h.g,chRand(BARK.busted),by.kind==='dog'?1.1:2.15,'#ff3ea5');
  banner('HULI KA!',lost?`BUSTED · −${lost} TANSAN`:'BUSTED · NAHULI NG TANOD');G.wanted=0;G.wantedPeak=0;for(const q of CH.pursuers){q.state='leave';q.leaveT=0;}for(const w of CH.owners){w.chase=false;}}
function chMoveTo(o,tx,tz,spd,dt){const dx=tx-o.pos.x,dz=tz-o.pos.z,l=Math.hypot(dx,dz);if(l<.05)return 0;const s=Math.min(l,spd*dt);o.pos.x+=dx/l*s;o.pos.z+=dz/l*s;o.yaw=lerpAng(o.yaw,Math.atan2(dx,dz),1-Math.pow(.0008,dt));
  pushOut2D(o.pos,.28);lineWallPush(o.pos,.28);return l;}
function chUpdPursuers(dt){const lvl=G.wanted;
  // escalate: 3+ paws -> tanods, 4 -> more tanods, 5 -> askals
  const want={tanod:lvl>=4?3:lvl>=3?2:0,dog:lvl>=5?2:0};
  for(const k of['tanod','dog']){const have=CH.pursuers.filter(q=>q.kind===k&&q.state!=='leave').length;if(have<want[k]&&CH.busted<=0&&(CH.spawnCd=(CH.spawnCd||0)-dt)<=0){chSpawnPursuer(k);CH.spawnCd=1.4;}
    if(have>want[k])for(const q of CH.pursuers)if(q.kind===k&&q.state!=='leave'){q.state='leave';q.leaveT=0;chBubble(q.g,chRand(BARK.lost),k==='dog'?1.1:2.15);break;}}
  if(lvl!==CH.lastLvl){if(lvl>=3&&CH.lastLvl<3)toast('3 PAWS — the barangay tanods are coming! Hide in a kahon, on a roof, or in an alley.',true);
    if(lvl>=5&&CH.lastLvl<5)toast('5 PAWS — they let the ASKALS loose! Dogs can\'t climb: get up high!',true);CH.lastLvl=lvl;}
  for(let i=CH.pursuers.length-1;i>=0;i--){const q=CH.pursuers[i];let spd=0,seen=false;chBubbleTick(dt,q.g);
    if(q.state==='chase'){seen=chSees(q);if(seen){q.last.copy(P.pos);q.lost=0;q.sawT=G.time;G.lastSeen=G.time;}else q.lost+=dt;
      const tgt=q.boxSuspect&&CH.inBox===q.boxSuspect?q.boxSuspect.pos:q.last;const l=Math.hypot(tgt.x-q.pos.x,tgt.z-q.pos.z);
      if(q.kind==='dog'&&P.pos.y>.9&&l<3){spd=0;q.yaw=lerpAng(q.yaw,Math.atan2(P.pos.x-q.pos.x,P.pos.z-q.pos.z),dt*8);if((q.barkT-=dt)<0){q.barkT=rr(.6,1.2);chBubble(q.g,chRand(BARK.dog),1.1,'#ff5a3a');if(AC&&!muted&&!sfx.bark(q.pos)){osc('sawtooth',320,180,.12,.06);nz(.1,.08,900,1);}}}
      else{spd=q.lost>0&&l<.6?0:q.speed*(seen?1:.75);if(spd)chMoveTo(q,tgt.x,tgt.z,spd,dt);}
      if(CH.inBox&&q.boxSuspect===CH.inBox&&l<.9){chBubble(q.g,'Ayan ka pala sa kahon!',2.15,'#ff3ea5');chBusted(q);}
      else if(!CH.inBox&&Math.hypot(P.pos.x-q.pos.x,P.pos.z-q.pos.z)<.75&&P.pos.y<q.catchY&&P.stun<=0)chBusted(q);
      if(q.lost>7||G.wanted===0){q.state='leave';q.leaveT=0;chBubble(q.g,chRand(BARK.lost),q.kind==='dog'?1.1:2.15);}
      if((q.barkT-=dt)<0&&seen){q.barkT=rr(2.5,4.5);if(q.kind==='dog')sfx.bark(q.pos);chBubble(q.g,q.kind==='dog'?chRand(BARK.dog):chRand(BARK.tanod),q.kind==='dog'?1.1:2.15,q.kind==='dog'?'#ff5a3a':'#2ee6ff');}}
    else{q.leaveT+=dt;spd=q.kind==='dog'?3:1.4;const ax=q.pos.x-P.pos.x,az=q.pos.z-P.pos.z,l=Math.hypot(ax,az)||1;chMoveTo(q,q.pos.x+ax/l*3,q.pos.z+az/l*3,spd,dt);
      if(q.leaveT>9){scene.remove(q.g);CH.pursuers.splice(i,1);continue;}}
    q.phase+=spd*dt*(q.kind==='dog'?4.2:3.2);q.g.position.copy(q.pos);q.g.rotation.y=q.yaw;
    if(q.kind==='dog'){const a=Math.min(1,spd/3);q.d.legs.forEach((l,k)=>l.rotation.x=Math.sin(q.phase+(k%2?Math.PI:0)+(k>1?Math.PI/2:0))*.8*a);q.d.tail.rotation.y=Math.sin(G.time*14)*.5;q.d.head.rotation.x=Math.sin(q.phase*2)*.08;}
    else{animHuman(q.h,q.phase,spd?Math.min(1,spd/2.2):0);if(q.state==='chase'&&spd)q.h.arms[0].rotation.x=-2.2+Math.sin(G.time*9)*.5;}}}
function chUpdOwners(dt){for(const w of CH.owners){chBubbleTick(dt,w.h.g);if(!G.unlocked[w.d]){w.h.g.visible=w.cone.visible=false;continue;}
  let spd=0;if(w.chase){const sees=chOwnerSees(w,9);if(sees){w.lost=0;G.lastSeen=G.time;}else w.lost+=dt;
      const far=w.pos.distanceTo(w.post)>w.leash;if(w.lost>4||G.wanted===0||far||CH.busted>0){w.chase=false;w.broom.visible=false;if(far||w.lost>4)chBubble(w.h.g,chRand(BARK.lost),2.15);}
      else{spd=3.3;chMoveTo(w,P.pos.x,P.pos.z,spd,dt);if(!CH.inBox&&Math.hypot(P.pos.x-w.pos.x,P.pos.z-w.pos.z)<.7&&P.pos.y<1.2&&P.stun<=0){if(G.wanted>=2)chBusted(w);else{shoo(w.pos,`${w.name}: "${chRand(BARK.steal)}"`);w.chase=false;w.broom.visible=false;}}}}
    else if(w.pos.distanceTo(w.post)>.15){spd=1.6;chMoveTo(w,w.post.x,w.post.z,spd,dt);}
    else{w.t-=dt;w.alertT=Math.max(0,w.alertT-dt);if(w.t<=0&&w.alertT<=0){w.state=w.state==='look'?'busy':'look';w.t=w.state==='look'?rr(3,6):rr(2.5,4.5);}
      if(w.alertT<=0)w.yaw=lerpAng(w.yaw,w.state==='look'?w.yawLook:w.yawBusy,1-Math.pow(.01,dt));
      w.h.arms[1].rotation.x=w.state==='busy'?-.9+Math.sin(G.time*5)*.25:lerp(w.h.arms[1].rotation.x,0,dt*4);}
    if(spd){w.phase+=spd*dt*3.2;animHuman(w.h,w.phase,Math.min(1,spd/2));if(w.chase)w.h.arms[0].rotation.x=-2.4+Math.sin(G.time*10)*.6;}else animHuman(w.h,0,0);
    w.h.g.position.copy(w.pos);w.h.g.rotation.y=w.yaw;w.cone.position.copy(w.pos);w.cone.rotation.y=w.yaw;w.cone.children[0].material.opacity=w.chase?.28:w.state==='look'?.16:.04;
    w.h.icon.visible=w.chase;w.h.icon.material.map=ICON.ex;}}
// ---------- pranks ----------
function chPrankDone(id,label,heatOwner,heat){if(CH.pranks[id]&&G.time-CH.pranks[id]<20)return;CH.pranks[id]=G.time;G.tansan+=5;chJobProg('prank');
  banner('PASAWAY!',label);emit(ICON.star,P.pos.clone().add(v(0,.7,0)),8);sfx.jingle&&sfx.jingle();}
let chLaptop=null,chWorker=null,chSelfie=null,chJogger=null,chKid=null;
function chSetupPranks(){
  // Makati (Ayala) cafe: sit on a laptop
  const lt=toW(163.85,.75,8.6);chLaptop=new THREE.Group();const base=chMesh(new THREE.BoxGeometry(.32,.015,.22),C(0x3a3d44),.008);chLaptop.add(base);
  const scr=document.createElement('canvas');scr.width=128;scr.height=80;const sg=scr.getContext('2d');const drawScr=(txt,bg)=>{sg.fillStyle=bg;sg.fillRect(0,0,128,80);sg.fillStyle='#fff';sg.font='bold 12px monospace';sg.fillText('Q4 DECK.pptx',8,16);sg.font='11px monospace';sg.fillText(txt,8,42);};drawScr('Synergy ✔','#2a5bd7');
  const stx=new THREE.CanvasTexture(scr);stx.encoding=THREE.sRGBEncoding;const sm=new THREE.MeshBasicMaterial({map:stx});sm.userData.lin=1;
  const lid=new THREE.Group();lid.position.set(0,.015,-.11);lid.rotation.x=-.25;const sc=new THREE.Mesh(new THREE.PlaneGeometry(.3,.19),sm);sc.position.set(0,.1,.004);lid.add(chMesh(new THREE.BoxGeometry(.32,.21,.01),C(0x3a3d44),.105));lid.add(sc);chLaptop.add(lid);
  chLaptop.position.copy(lt);chLaptop.userData={drawScr,stx};scene.add(chLaptop);
  const wp=toW(164.2,0,9.9);chWorker=buildHuman({shirt:0xf2f2f2,pants:0x2a2f3a,hair:0x111111});chWorker.g.position.copy(wp);chWorker.g.rotation.y=Math.atan2(lt.x-wp.x,lt.z-wp.z);chWorker.d=2;
  // BGC: selfie girl (photobomb from behind)
  const sp=toW(47,0,-7.2);chSelfie={h:buildHuman({shirt:0xff8ad0,pants:0x2a3550,longHair:1,hair:0x3a1a10}),pos:sp,yaw:0,d:1};chSelfie.h.g.position.copy(sp);
  const ph=chMesh(new THREE.BoxGeometry(.07,.14,.01),C(0x111111),-.3);chSelfie.h.elbows[1].add(ph);chSelfie.h.arms[1].rotation.x=-2.3;chSelfie.h.elbows[1].rotation.x=-.4;chSelfie.yaw=Math.PI*.5;chSelfie.h.g.rotation.y=chSelfie.yaw;
  // BGC: jogger running back and forth (swipe to trip)
  const a=toW(56,0,11),b=toW(80,0,11);chJogger={h:buildHuman({shirt:0x2ee6ff,pants:0x111111,shorts:1,hair:0x1a1210}),a,b,t:0,dir:1,pos:a.clone(),yaw:0,phase:0,trip:0,d:1};
  // Embo: Totoy and his tsinelas
  chKid={h:buildHuman({shirt:0xffd166,pants:0x2a6edb,shorts:1,skin:0xa86a3a}),post:new V3(-14.2,0,-4.9),pos:new V3(-14.2,0,-4.9),yaw:2.6,chase:false,lost:0,phase:0,d:0};chKid.h.g.scale.setScalar(.68);
}
function chUpdPranks(dt){const lt=chLaptop;
  // jogger
  const J=chJogger;if(J){chBubbleTick(dt,J.h.g);if(J.trip>0){J.trip-=dt;const k=J.trip>1.6?1:Math.max(0,(J.trip-.3)/1.3);J.h.torso.rotation.x=lerp(J.h.torso.rotation.x,1.35*k,dt*10);J.h.g.position.y=0;animHuman(J.h,0,0);}
    else{J.h.torso.rotation.x=lerp(J.h.torso.rotation.x,0,dt*6);const len=J.a.distanceTo(J.b);J.t+=J.dir*3.1*dt/len;if(J.t>1){J.t=1;J.dir=-1;}if(J.t<0){J.t=0;J.dir=1;}J.pos.lerpVectors(J.a,J.b,J.t);
      J.yaw=lerpAng(J.yaw,Math.atan2((J.b.x-J.a.x)*J.dir,(J.b.z-J.a.z)*J.dir),dt*6);J.phase+=dt*11;animHuman(J.h,J.phase,1.2);}
    J.h.g.position.copy(J.pos);J.h.g.rotation.y=J.yaw;J.h.g.visible=G.unlocked[1];}
  // kid with tsinelas
  const K=chKid;if(K){chBubbleTick(dt,K.h.g);let spd=0;const carrying=CH.carry&&CH.carry.f.name==='Tsinelas';
    if(carrying){const d=Math.hypot(P.pos.x-K.pos.x,P.pos.z-K.pos.z);const sees=d<8&&!CH.inBox&&P.pos.y<2;if(sees)K.lost=0;else K.lost+=dt;
      if(K.lost>5){chDropCarry(true);chPrankDone('tsinelas','TOTOY LOST HIS TSINELAS');chBubble(K.h.g,'Mamaaa… nawala yung tsinelas ko…',1.6);K.chase=false;}
      else if(sees){spd=2.9;chMoveTo(K,P.pos.x,P.pos.z,spd,dt);if(d<.6&&P.pos.y<1){chDropCarry(true);chBubble(K.h.g,'Akin na! Bleh!',1.6);CH.foods.find(f=>f.name==='Tsinelas').respawn=5;}}
      if((K.barkT=(K.barkT||0)-dt)<0&&sees){K.barkT=3;chBubble(K.h.g,chRand(BARK.kid),1.6,'#ffd166');}}
    else if(K.pos.distanceTo(K.post)>.2){spd=1.5;chMoveTo(K,K.post.x,K.post.z,spd,dt);}else{K.yaw=lerpAng(K.yaw,2.6+Math.sin(G.time*.7)*.8,dt*2);}
    K.phase+=spd*dt*4;animHuman(K.h,K.phase,spd?1:0);if(!spd)K.h.arms[0].rotation.x=-1+Math.sin(G.time*3)*.6;K.h.g.position.copy(K.pos);K.h.g.rotation.y=K.yaw;}
  if(chWorker){chBubbleTick(dt,chWorker.g);chWorker.g.visible=G.unlocked[2];}if(chSelfie){chBubbleTick(dt,chSelfie.h.g);chSelfie.h.g.visible=G.unlocked[1];}
  if(lt)lt.visible=G.unlocked[2];}
function chPrankInteract(L){const p=P.pos,hd=(o)=>Math.hypot(p.x-o.x,p.z-o.z);
  if(G.unlocked[2]&&chLaptop&&hd(chLaptop.position)<.85&&p.y>.55&&p.y<1.2)L.push({k:'E',label:'SIT ON LAPTOP',d:hd(chLaptop.position),act:()=>{
    P.pos.x=chLaptop.position.x;P.pos.z=chLaptop.position.z;CH.pose={b:{Butt:[.75],L_Thigh:[1.9],R_Thigh:[1.9],L_Leg:[-2.8],R_Leg:[-2.8],L_BackPaw:[1.5],R_BackPaw:[1.5],Back:[-.35],L_Shoulder:[-.4],R_Shoulder:[-.4],L__FrontPaw:[.35],R_FrontPaw:[.35],Neck:[-.3],Head:[.1,.5],Tail:[1.4,.6]},y:-.17};CH.poseT=2.6;
    chLaptop.userData.drawScr('asdfghjkl;;;;;;;;;;;;','#c4141d');chLaptop.userData.stx.needsUpdate=true;sfx.purr();
    setTimeout(()=>{chBubble(chWorker.g,"HALA! Yung deck ko for 9AM!",2.15,'#ff3ea5');addWanted(1);chPrankDone('laptop','SAT ON A Q4 DECK');},700);
    setTimeout(()=>{chLaptop.userData.drawScr('Synergy ✔','#2a5bd7');chLaptop.userData.stx.needsUpdate=true;},20000);}});
  if(G.unlocked[1]&&chJogger&&chJogger.trip<=0&&chJogger.pos.distanceTo(p)<1.4&&p.y<.6)L.push({k:'E',label:'TRIP JOGGER',d:chJogger.pos.distanceTo(p),act:()=>{
    P.swipeT=.35;sfx.swipe();chJogger.trip=3;setTimeout(()=>sfx.clatter(),150);chBubble(chJogger.h.g,'ARAY KO! Yung PR ko!',2.15,'#ff3ea5');addWanted(1);chPrankDone('jogger','TRIPPED A BGC JOGGER');}});
  if(CH.carry&&CH.carry.f.name==='Tsinelas')L.push({k:'E',label:'DROP TSINELAS',d:.01,act:()=>chDropCarry(false)});}
function chPhotobomb(){const S=chSelfie;if(!S||!G.unlocked[1])return;const d=S.pos.distanceTo(P.pos);if(d>2)return;
  const behind=Math.abs(angDiff(Math.atan2(P.pos.x-S.pos.x,P.pos.z-S.pos.z),S.yaw))>2.1;if(!behind)return;
  const fl=$('fade');fl.style.background='#fff';fl.style.opacity=.8;setTimeout(()=>{fl.style.opacity=0;setTimeout(()=>fl.style.background='#000',700);},120);
  if(AC&&!muted)nz(.12,.2,5000,2);chBubble(S.h.g,'AYYY! May pusa sa selfie ko! Ang cute!',2.15,'#7dff6a');emit(ICON.heart,S.pos.clone().add(v(0,2,0)),6);chPrankDone('selfie','PHOTOBOMBED A SELFIE');}
// ---------- interactables ----------
function chaosInteractables(L){const p=P.pos;if(CH.inBox){L.push({k:'E',label:'POP OUT OF KAHON',d:.01,act:chExitBox});return;}
  if(CH.carry&&CH.carry.f.name!=='Tsinelas'){const near=CH.pursuers.some(q=>q.state==='chase'&&q.pos.distanceTo(p)<8)||CH.owners.some(w=>w.chase&&w.pos.distanceTo(p)<8);
    if(!near&&CH.eatT<=0)L.push({k:'E',label:`EAT ${CH.carry.f.name.toUpperCase()}`,d:.02,act:chEat});}
  if(!CH.carry)for(const f of CH.foods){if(f.gone||!G.unlocked[distOf(f.home.x,f.home.z)])continue;const d=Math.hypot(p.x-f.home.x,p.z-f.home.z);
    if(d<.9&&p.y>f.home.y-.45&&p.y<f.home.y+.6)L.push({k:'E',label:f.name==='Tsinelas'?'GRAB TSINELAS':`SNATCH ${f.name.toUpperCase()}`,d,act:()=>chSnatch(f)});}
  for(const pr of CH.props){if(pr.state!=='rest')continue;const g=pr.g.position,d=Math.hypot(p.x-g.x,p.z-g.z);if(d<.75&&p.y>g.y-.55&&p.y<g.y+.5)L.push({k:'E',label:'SWAT IT',d:d+.05,act:()=>{const dir=new V3(g.x-p.x,0,g.z-p.z);if(dir.lengthSq()<1e-4)dir.set(Math.sin(P.yaw),0,Math.cos(P.yaw));chKnock(pr,dir.normalize(),2.6);}});}
  for(const b of CH.boxes){const d=Math.hypot(p.x-b.pos.x,p.z-b.pos.z);if(d<.8&&p.y<.5)L.push({k:'E',label:'HIDE IN KAHON',d:d+.1,act:()=>chEnterBox(b)});}
  chPrankInteract(L);}
// wrap existing knock actions so they count as chaos and make noise
{const _kc=knockChair,_kcup=knockCup;knockChair=function(c){_kc(c);chNoise(c.pos,7,null);chKnocked(c.pos);};knockCup=function(c){_kcup(c);chNoise(c.g.position,7,null);chKnocked(c.g.position);};
 const _meow=meow;meow=function(){_meow();chPhotobomb();};}
// ---------- per-frame ----------
function updChaos(dt){if(CH.busted>0)CH.busted-=dt;chUpdProps(dt);chUpdOwners(dt);chUpdPursuers(dt);chUpdPranks(dt);
  for(const f of CH.foods)if(f.gone&&!(CH.carry&&CH.carry.f===f)){f.respawn-=dt;if(f.respawn<=0&&P.pos.distanceTo(f.home)>6){f.gone=false;f.g.visible=true;}}
  if(CH.inBox){const b=CH.inBox;P.pos.set(b.pos.x,0,b.pos.z);P.vel.set(0,0,0);cat.g.visible=false;
    if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].some(k=>keys[k]))chExitBox();}
  for(const b of CH.boxes){if(b.wob>0){b.wob-=dt;b.g.rotation.z=Math.sin(G.time*40)*.05*b.wob;}else if(CH.inBox===b&&CH.pursuers.some(q=>q.pos.distanceTo(b.pos)<3))b.g.rotation.z=Math.sin(G.time*30)*.02;}
  if(CH.eatT>0)CH.eatT-=dt;chEatTick(dt);if(CH.poseT>0)CH.poseT-=dt;if(CH.eatT<=0&&CH.poseT<=0)CH.pose=null;
  if(!INTRO.on){const tw=CH.pose?1:0;INTRO.w+=(tw-INTRO.w)*(1-Math.exp(-dt*9));if(CH.pose)INTRO.pose=CH.pose;else if(INTRO.w<.01)INTRO.pose=null;}
  if(G.wanted>=2&&Math.random()<dt*.5)for(const p of peds){if(p.pos.distanceTo(P.pos)<6&&!hidden()){G.lastSeen=G.time;if(Math.random()<.5)chBubble(p.h.g,chRand(BARK.ped),2.1);break;}}
  for(const p of peds)chBubbleTick(dt,p.h.g);chBubbleTick(dt,vendorFB.h.g);}
// ---------- chaos street jobs ----------
function chJobProg(kind){for(const j of JOBS)if(!j.done&&j.kind===kind){j.prog=Math.min(j.goal,j.prog+1);G.lastProg=G.time;if(j.prog>=j.goal)complete(j);refreshDrawer();}}
function chNearest(list){let b=null,bd=1e9;for(const o of list){const d=Math.hypot(o.x-P.pos.x,o.z-P.pos.z);if(d<bd){bd=d;b=o;}}return b;}
function jobSnack(){if(!G.unlocked[0])return null;const j=newJob({kind:'snack',d:0,at:{x:-10,z:0},name:'Merienda Raid · Embo',unit:'SNACKS EATEN',goal:2,timeLeft:200,
  hint:'Snatch food from the tinderas (lechon, tuyo, pandesal, fishball) and eat it somewhere quiet. Wait for them to look away!',
  tgt:()=>{const f=chNearest(CH.foods.filter(f=>!f.gone&&f.name!=='Tsinelas').map(f=>f.home));return CH.carry?null:f?v(f.x,f.y,f.z):null;}});return j;}
function jobGulo(region){const d=region===undefined?distOf(P.pos.x,P.pos.z):region;if(d!==0)return null;CH.gStart=CH.knocks;
  return newJob({kind:'gulo',d:0,at:{x:-5,z:0},name:'Gulo Time · Embo',unit:'THINGS KNOCKED OVER',goal:6,timeLeft:100,
  hint:'Cause chaos! Swat [E] or sprint through plates, cans, bottles, pots and chairs around Embo. Don\'t get caught.',
  tgt:()=>{const p=chNearest(CH.props.filter(p=>p.state==='rest').map(p=>p.g.position));return p?v(p.x,p.y,p.z):null;}});}
function jobPrank(){const opts=[];if(chKid)opts.push(['tsinelas',0,'Tsinelas Thief · Embo','Grab Totoy\'s tsinelas near Aling Nena\'s store and lose him for 5 seconds.',()=>CH.foods.find(f=>f.name==='Tsinelas').home]);
  if(G.unlocked[2])opts.push(['laptop',2,'Upo sa Laptop · Ayala','Jump onto the café table on Ayala Ave and sit on the office guy\'s laptop.',()=>chLaptop.position]);
  if(G.unlocked[1]){
    opts.push(['selfie',1,'Photobomb · High Street','Sneak behind the girl taking a selfie and [V] meow into her shot.',()=>chSelfie.pos]);
    opts.push(['jogger',1,'Trip the Jogger · High Street','Wait for the jogger to run past and [E] swipe at the right moment.',()=>chJogger.pos]);}
  const o=chRand(opts.filter(o=>!CH.pranks[o[0]]||G.time-CH.pranks[o[0]]>120));if(!o)return null;
  return newJob({kind:'prank',d:o[1],at:{x:o[4]().x,z:o[4]().z},name:o[2],unit:'PRANK PULLED',goal:1,timeLeft:180,hint:o[3],tgt:()=>{const p=o[4]();return v(p.x,0,p.z);}});}
function jobEscape(){const reg=distOf(P.pos.x,P.pos.z);let peak=false;return newJob({kind:'escape',d:reg,at:{x:P.pos.x,z:P.pos.z},name:'Great Escape',unit:'3-PAW CHASE SURVIVED',goal:1,timeLeft:240,
  hint:'Cause enough trouble to reach 3 paws, then shake off the tanods. Kahon, rooftops and alleys are your friends.',tgt:()=>null,
  update(){if(G.wanted>=3)peak=true;if(peak&&G.wanted===0&&CH.busted<=0)complete(this);}});}
Object.assign(TEMPLATES,{snack:jobSnack,gulo:jobGulo,prank:jobPrank,escape:jobEscape});
// ---------- place everything in the world ----------
{// owners
  const nena=chOwner('Aling Nena',-23.5,-5.55,.25,-1.4,{shirt:0xd84a8a,pants:0x3a2a5a,apron:1,hair:0x2a2a2a,skin:0xc68a5a},11);
  const tess=chOwner('Aling Tess',-18.9,7.15,Math.PI,Math.PI/2,{shirt:0xf0e0a0,pants:0x2a2a2a,apron:1,hair:0x1a1210},10);
  const jun=chOwner('Kuya Jun',16.2,-6.45,0,-Math.PI/2,{shirt:0xffffff,pants:0x3a3a3a,apron:1,hat:0xffffff},10);
  const dodong=chOwner('Kuya Dodong',8.2,7.6,Math.PI,Math.PI*.4,{shirt:0x2a4a7a,pants:0x2a2a2a,hair:0x111111},9);
  // supports + props
  CH_SUP.push([-23.05,-6.55,-18.55,-5.95,.9],[-20.7,5.9,-19.7,6.9,.75],[-18.1,6.0,-17.1,7.0,.75],[15.35,-6.05,17.05,-5.25,.8],[5.05,4.45,6.95,5.55,.95],[4.95,7.6,5.85,8.5,1.2],[11.95,7.65,12.85,8.55,.96],[12.45,6.95,13.35,7.85,.72],[-21.6,-5.65,-19.4,-5.15,.45]);
  boxA(15.4,0,-6.0,17.0,.8,-5.3,C(0x7a5232),{kind:'table',s:1});
  const nC=[-22.5,-22.4,-22.3];for(let i=0;i<3;i++)chProp('can',-22.6+i*.08,.9,-6.25,nena);for(let i=0;i<2;i++)chProp('can',-22.56+i*.08,1.0,-6.25,nena);chProp('can',-22.52,1.1,-6.25,nena);
  chProp('jar',-21.7,.9,-6.2,nena);chProp('bottle',-19.4,.9,-6.2,nena);chProp('bottle',-19.15,.9,-6.25,nena);chProp('jar',-19.8,.45,-5.4,nena);
  chProp('plate',-17.85,.75,6.3,tess);chProp('plate',-17.35,.75,6.65,tess);chProp('glass',-17.4,.75,6.25,tess);chProp('bottle',-17.9,.75,6.75,tess);chProp('kaldero',-20.45,.75,6.7,tess);chProp('glass',-19.95,.75,6.15,tess);
  chProp('thermos',16.75,.8,-5.6,jun);chProp('glass',15.6,.8,-5.5,jun);
  chProp('oil',5.3,1.2,8.05,dodong);chProp('oil',5.55,1.2,8.0,dodong);chProp('oil',12.4,.96,8.1,dodong);chProp('can',12.9,.72,7.4,dodong);
  for(const [x,z] of[[-14.2,-6.6],[-13.55,-6.6],[1.4,7.1],[2.05,7.1],[-28.4,6.2],[20.6,-6.6]])if(!pointBlocked(x,z,.15))chProp('pot',x,0,z,null);
  for(const [x,z] of[[-26.3,-5.8],[22.3,6.3]])if(!pointBlocked(x,z,.18))chProp('bucket',x,0,z,null);
  // food
  chFood('Lechon',-20.2,.75,6.4,tess,2,CHF.lechon);chFood('Tuyo',-20.6,.9,-6.2,nena,1,CHF.tuyo);chFood('Pandesal',15.9,.8,-5.65,jun,1,CHF.pandesal);
  chFood('Fishball',6.75,.95,4.75,chBen,1,CHF.fishball);chFood('Tsinelas',-15.6,0,-6.0,null,0,CHF.tsinelas);
  // hiding boxes
  for(const [x,z,r] of[[-12.6,-6.3,.2],[3.3,-6.2,-.3],[21.4,6.7,.4],[-6.4,6.8,0],[30.4,-6.0,.6],[-31.2,6.2,-.2],[-1.5,-6.4,.1]])chBox(x,z,r);
  chSetupPranks();}
