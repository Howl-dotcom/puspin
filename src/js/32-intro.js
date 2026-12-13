// ================= INTRO: GTA-STYLE "SWITCH" INTO A RANDOM SCENE =================
// Pressing PLAY drops the camera from the sky onto Puspin in three thumps, then lands on a short
// random scene (napping, pooping, dumpster diving, grooming, knocking a cup off a crate).
// Any movement key skips it. Poses blend on top of the normal animation (see introPose).
const INTRO={on:false,phase:'',t:0,sc:null,w:0,wT:0,pose:null,camW:0,props:[],parts:[],cam:null,ev:{}};
const _iq=new THREE.Quaternion(),_ia=new THREE.Quaternion(),_iv=new V3(),_iv2=new V3(),_iv3=new V3();
// ---- poses (bone: [z,y,x] radians on top of the rest pose; +z = limb forward / head up / tail down)
const POSE_SIT={Butt:[.75],L_Thigh:[1.9],R_Thigh:[1.9],L_Leg:[-2.8],R_Leg:[-2.8],L_BackPaw:[1.5],R_BackPaw:[1.5],Back:[-.35],
  L_Shoulder:[-.4],R_Shoulder:[-.4],L_Arm:[.1],R_Arm:[.1],L__FrontPaw:[.35],R_FrontPaw:[.35],Neck:[-.45],Head:[-.1],Tail:[1.4,.6],Tail1:[.2,.5],Tail2:[.1,.4]};
const POSE_GROOM=Object.assign({},POSE_SIT,{R_Shoulder:[.9],R_Arm:[-1.9],R_FrontPaw:[-1.0],Neck:[-.75,.25],Head:[-.35,.35,.2]});
const POSE_SQUAT={L_Thigh:[1.4],R_Thigh:[1.4],L_Leg:[-2.1],R_Leg:[-2.1],L_BackPaw:[.9],R_BackPaw:[.9],Back:[.3],L_Shoulder:[-.3],R_Shoulder:[-.3],Neck:[-.15],Tail:[-2.6],Tail1:[.3],Tail2:[.3]};
const POSE_STRETCH={L_Shoulder:[1.45],R_Shoulder:[1.45],L_Arm:[.35],R_Arm:[.35],L__FrontPaw:[.3],R_FrontPaw:[.3],Back:[-.4],L_Thigh:[-.15],R_Thigh:[-.15],Neck:[.35],Head:[.45],Mouth:[-.5],Tail:[-1.6],Tail1:[.3],Tail2:[.4]};
const POSE_REAR={Butt:[1.0],L_Thigh:[-1.0],R_Thigh:[-1.0],L_Leg:[.3],R_Leg:[.3],L_BackPaw:[-.3],R_BackPaw:[-.3],Back:[.2],L_Shoulder:[.5],R_Shoulder:[.5],
  L_Arm:[-.3],R_Arm:[-.3],L__FrontPaw:[-.4],R_FrontPaw:[-.4],Neck:[-1.0],Head:[-.5],Tail:[.4],Tail1:[.3],Tail2:[.3]};
const poseAdd=(base,extra)=>{const o=Object.assign({},base);for(const k in extra){const a=o[k]||[0,0,0],b=extra[k];o[k]=[(a[0]||0)+(b[0]||0),(a[1]||0)+(b[1]||0),(a[2]||0)+(b[2]||0)];}return o;};
function introPose(B,R,m){const k=INTRO.w;if(k<.002||!INTRO.pose)return;const p=INTRO.pose;
  for(const n in p.b){const b=B[n];if(!b)continue;const a=p.b[n];_iq.copy(R[n]);
    if(a[0])_iq.multiply(_ia.setFromAxisAngle(_cz,a[0]));if(a[1])_iq.multiply(_ia.setFromAxisAngle(_cy,a[1]));if(a[2])_iq.multiply(_ia.setFromAxisAngle(_cx,a[2]));
    b.quaternion.slerp(_iq,k);}
  m.position.y+=((p.y||0)-m.position.y)*k;}
// ---- helpers: cat-local frame, props, tiny particles, sounds
const fwd=()=>_iv.set(Math.sin(P.yaw),0,Math.cos(P.yaw)),rgt=()=>_iv2.set(Math.cos(P.yaw),0,-Math.sin(P.yaw));
function local(x,y,z,yaw){if(yaw===undefined)yaw=P.yaw;const f=_iv.set(Math.sin(yaw),0,Math.cos(yaw)),r=_iv2.set(Math.cos(yaw),0,-Math.sin(yaw));return new V3(P.pos.x+r.x*x+f.x*z,P.pos.y+y,P.pos.z+r.z*x+f.z*z);}
function prop(o,life){scene.add(o);INTRO.props.push({o,life:life||90});return o;}
function bit(pos,vel,col,size,life){const m=new THREE.Mesh(BOXG,C(col));m.scale.setScalar(size||.05);m.position.copy(pos);m.castShadow=true;scene.add(m);
  INTRO.parts.push({m,v:vel.clone(),life:life||1.6,spin:new V3(Math.random()*8,Math.random()*8,Math.random()*8)});}
const STINK=canvasTex(32,64,g=>{g.clearRect(0,0,32,64);g.strokeStyle='#9fe05a';g.lineWidth=4;g.lineCap='round';g.beginPath();for(let y=60;y>4;y-=2)g.lineTo(16+Math.sin(y*.25)*8,y);g.stroke();},false);
function stink(pos){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:STINK,transparent:true,depthWrite:false,opacity:.85}));s.scale.set(.18,.36,1);s.position.copy(pos);scene.add(s);
  INTRO.parts.push({m:s,v:new V3((Math.random()-.5)*.1,.35,(Math.random()-.5)*.1),life:1.8,fade:1});}
function swooshSfx(k){if(!AC||muted)return;nz(.55,.22,500+k*350,.7);osc('sine',110,38,.45,.28,.05);osc('triangle',60,30,.3,.18,.06);}
function rummageSfx(){if(!AC||muted)return;nz(.12,.12,1400+Math.random()*1500,1.2);}
function plopSfx(){if(!AC||muted)return;osc('sine',320,90,.16,.12);}
// ---- the scenes
function mkBin(){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(.22,.18,.6,14,1,true),M('ibin',{color:0x2a6edb,roughness:.6}));body.material.side=THREE.DoubleSide;body.position.y=.3;g.add(body);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.22,.022,6,18),C(0x1d4fa8));rim.rotation.x=Math.PI/2;rim.position.y=.6;g.add(rim);
  const bottom=new THREE.Mesh(new THREE.CircleGeometry(.18,14),C(0x1d4fa8));bottom.rotation.x=-Math.PI/2;bottom.position.y=.02;g.add(bottom);
  const junk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.1,10),C(0x6b5a3a));junk.position.y=.47;g.add(junk);
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;}
function fishBone(){const g=new THREE.Group(),w=C(0xf2ead8);const sp=new THREE.Mesh(BOXG,w);sp.scale.set(.012,.012,.16);g.add(sp);
  for(let i=-2;i<=2;i++){const r=new THREE.Mesh(BOXG,w);r.scale.set(.07,.008,.008);r.position.z=i*.025;g.add(r);}
  const hd=new THREE.Mesh(new THREE.ConeGeometry(.03,.06,6),w);hd.rotation.x=Math.PI/2;hd.position.z=.1;g.add(hd);return g;}
const SCENES=[
 {id:'nap',title:'SIESTA INTERRUPTED',dur:5.2,cam:[1.35,.5,.95],look:.18,
  setup(){P.napping=true;P.napK=1;},
  tick(u,dt,e){if(u<2&&(e.z=(e.z||0)+dt)>.8){e.z=0;emit(ICON.z,P.pos.clone().add(v(0,.5,0)),1,.25);}
    if(u>2&&!e.horn){e.horn=1;sfx.horn('jeep',.9);P.napping=false;P.vel.y=2.4;P.onGround=false;setTimeout(()=>sfx.meow(1.5),120);}
    if(u>2.7&&u<4.1){INTRO.pose={b:poseAdd(POSE_STRETCH,{Back:[Math.sin(u*3)*.05]}),y:-.04};INTRO.wT=1;if(!e.yawn){e.yawn=1;sfx.meow(.7);}}
    else if(u>=4.1&&u<4.8){INTRO.pose={b:{Back:[0,Math.sin(u*38)*.28,Math.sin(u*38)*.15],Neck:[0,-Math.sin(u*38)*.35],Head:[0,0,Math.sin(u*38)*.3]},y:0};INTRO.wT=1;}
    else INTRO.wT=0;}},
 {id:'poop',title:'NATURE CALLS',dur:5,cam:[1.5,.55,-.35],look:.15,
  setup(){},
  tick(u,dt,e){const yaw0=e.yaw0===undefined?(e.yaw0=P.yaw):e.yaw0;
    if(u<2.4){INTRO.pose={b:poseAdd(POSE_SQUAT,{Neck:[0,Math.sin(u*1.7)*.5],Tail1:[Math.sin(u*9)*.06]}),y:-.09};INTRO.wT=1;}
    if(u>1.1&&!e.poo){e.poo=1;plopSfx();const g=new THREE.Group(),mt=M('poo',{color:0x5a3818,roughness:.35});
      [[0,.035,.07],[.012,.075,.05],[-.006,.105,.032]].forEach(([x,y,r])=>{const s=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),mt);s.position.set(x,y-.03,0);s.scale.y=.8;s.castShadow=true;g.add(s);});
      g.position.copy(local(0,0,-.42));g.position.y=P.pos.y;prop(g,120);e.pooPos=g.position.clone();}
    if(u>2.4&&u<2.9){const k=(u-2.4)/.5;P.yaw=yaw0+Math.PI*(k*k*(3-2*k));INTRO.wT=0;}
    if(u>2.9&&u<4.4){const s=Math.sin((u-2.9)*15);INTRO.pose={b:{L_Shoulder:[.3+Math.max(0,s)*.9],L_Arm:[-.6*Math.max(0,s)],R_Shoulder:[.3+Math.max(0,-s)*.9],R_Arm:[-.6*Math.max(0,-s)],Back:[-.15],Neck:[-.35],Head:[-.3],Tail:[-1.2]},y:-.02};INTRO.wT=1;
      if((e.d=(e.d||0)+dt)>.12){e.d=0;rummageSfx();bit(local((Math.random()-.5)*.15,.02,.32),new V3((Math.random()-.5)*.8,1.2+Math.random(),(Math.random()-.5)*.8),0x7a6a55,.025,.8);}}
    if(e.pooPos&&u>2.6&&(e.s=(e.s||0)+dt)>.35){e.s=0;stink(e.pooPos.clone().add(v((Math.random()-.5)*.08,.18,(Math.random()-.5)*.08)));}
    if(u>4.4)INTRO.wT=0;}},
 {id:'trash',title:'DUMPSTER DIVING',dur:4.6,cam:[1.45,.85,-.1],look:.45,
  setup(){const b=prop(mkBin(),120);b.position.copy(local(0,0,.5));b.position.y=P.pos.y;b.rotation.y=P.yaw;INTRO.ev.bin=b;
    const p=b.position;INTRO.ev.binCol=addCol(p.x-.2,p.y,p.z-.2,p.x+.2,p.y+.6,p.z+.2);},
  tick(u,dt,e){const bin=INTRO.ev.bin;
    if(u<2.7){INTRO.pose={b:poseAdd(POSE_REAR,{Neck:[Math.sin(u*11)*.18,Math.sin(u*6)*.2],Head:[Math.sin(u*13)*.12]}),y:.02};INTRO.wT=1;
      bin.rotation.z=Math.sin(u*17)*.04;bin.rotation.x=Math.sin(u*13)*.03;
      if((e.r=(e.r||0)+dt)>.3){e.r=0;rummageSfx();const top=bin.position.clone().add(v(0,.62,0));
        bit(top,new V3((Math.random()-.5)*2.2,2.2+Math.random()*1.5,(Math.random()-.5)*2.2),[0xd9d2c0,0xc94a3a,0x3b7d3b,0xe8c040][(Math.random()*4)|0],.04+Math.random()*.04,2.2);}}
    else{INTRO.wT=0;bin.rotation.set(0,P.yaw,0);
      if(!e.bone){e.bone=1;const fb=fishBone();cat.mouthHold.add(fb);fb.position.set(0,-.012,.03);fb.rotation.y=Math.PI/2;e.fb=fb;sfx.pickup();setTimeout(()=>sfx.meow(1.2),350);}}},
  cleanup(e){if(e.fb){const fb=e.fb;setTimeout(()=>{if(fb.parent)fb.parent.remove(fb);},6000);}}},
 {id:'groom',title:'SELF-CARE MUNA',dur:4.4,cam:[.55,.42,1.45],look:.25,
  setup(){},
  tick(u,dt,e){if(u<2.8){const l=Math.sin(u*9);INTRO.pose={b:poseAdd(POSE_GROOM,{Head:[l*.12,0,0],R_Arm:[l*.25],R_FrontPaw:[l*.2],Mouth:[-.15-Math.max(0,l)*.2]}),y:-.17};INTRO.wT=1;}
    else{INTRO.pose={b:poseAdd(POSE_SIT,{Neck:[.1,.5],Head:[.15,.45]}),y:-.17};INTRO.wT=1;if(!e.m){e.m=1;sfx.meow(1.25);}}
    if(u>4)INTRO.wT=0;}},
 {id:'cup',title:'PASAWAY',dur:4.9,cam:[-1.55,.85,1.05],look:.38,
  setup(){const cr=prop(new THREE.Mesh(BOXG,M('icrate',{color:0x8a5a2b,roughness:.9})),300);cr.scale.set(.62,.42,.62);cr.position.copy(P.pos);cr.position.y=P.pos.y+.21;cr.castShadow=cr.receiveShadow=true;
    const p=cr.position;addCol(p.x-.31,P.pos.y,p.z-.31,p.x+.31,P.pos.y+.42,p.z+.31);P.pos.y+=.42;P.vel.set(0,0,0);
    const cup=prop(new THREE.Group(),300);const body=new THREE.Mesh(new THREE.CylinderGeometry(.045,.035,.12,12),M('icup',{color:0xf4f1ea,roughness:.4}));body.position.y=.06;cup.add(body);
    const lid=new THREE.Mesh(new THREE.CylinderGeometry(.046,.046,.012,12),C(0x6b3d1e));lid.position.y=.12;cup.add(lid);cup.traverse(o=>o.castShadow=true);
    cup.position.copy(local(.1,0,.22));INTRO.ev.cup=cup;INTRO.ev.cv=null;},
  tick(u,dt,e){const cup=INTRO.ev.cup;INTRO.pose={b:poseAdd(POSE_SIT,{Neck:[-.25],Head:[-.2]}),y:-.17};INTRO.wT=u<4.4?1:0;
    for(const [t0,n] of[[.7,1],[1.7,2],[2.7,3]])if(u>t0&&e.sw!==n&&(e.sw||0)<n){e.sw=n;P.swipeT=.35;sfx.swipe();
      const f=fwd().clone(),r=rgt().clone();const d=new V3(r.x*.56+f.x*.83,0,r.z*.56+f.z*.83);if(n<3){cup.position.addScaledVector(d,.04);e.wob=1;}else INTRO.ev.cv=new V3(d.x*1.25,1.0,d.z*1.25);}
    if(e.wob){e.wob=Math.max(0,e.wob-dt*2.5);cup.rotation.z=Math.sin(u*30)*.25*e.wob;}
    const cv=INTRO.ev.cv;if(cv){cv.y-=9.8*dt;cup.position.addScaledVector(cv,dt);cup.rotation.x+=dt*9;cup.rotation.z+=dt*5;
      if(cup.position.y<=0){cup.position.y=0;if(Math.abs(cv.y)>1.2){sfx.clatter();cv.y*=-.35;cv.x*=.5;cv.z*=.5;}else{INTRO.ev.cv=null;cup.rotation.set(Math.PI/2,P.yaw,0);}}}
    if(u>3.4&&!e.look){e.look=1;setTimeout(()=>sfx.meow(1.05),150);}
    if(e.look)INTRO.pose.b=poseAdd(INTRO.pose.b,{Neck:[.25,-.55],Head:[.2,-.4]});}},
];
// ---- flow
function startIntro(){let last='';try{last=localStorage.getItem('puspin-intro')||'';}catch(e){}
  const pool=SCENES.filter(s=>s.id!==last),sc=(window.__introForce&&SCENES.find(s=>s.id===window.__introForce))||pool[(Math.random()*pool.length)|0];try{localStorage.setItem('puspin-intro',sc.id);}catch(e){}
  Object.assign(INTRO,{on:true,phase:'sky',t:0,sc,w:0,wT:0,pose:null,camW:1,ev:{},cam:null,yaw0:P.yaw});
  document.body.classList.add('intro');$('swfx').classList.add('on');if(sfx.whoosh)sfx.whoosh();sc.setup();introCap(sc);
  CAM.yaw=P.yaw+Math.PI;CAM.pitch=.2;CAM.tgt.set(P.pos.x,P.pos.y+.48,P.pos.z);}
function introCap(sc){const el=$('introCap');el.querySelector('b').textContent=sc.title;
  const h=Math.floor(G.clock/60)%24,mn=Math.floor(G.clock%60);el.querySelector('small').textContent=`EMBO, TAGUIG · ${String(h).padStart(2,'0')}:${String(mn).padStart(2,'0')}`;}
function endIntro(skip){if(!INTRO.on||INTRO.phase==='out')return;INTRO.phase='out';INTRO.t=0;INTRO.wT=0;if(skip)INTRO.w=Math.min(INTRO.w,.6);
  $('swfx').classList.remove('on','hit');$('introCap').classList.remove('on');document.body.classList.remove('intro');
  CAM.yaw=P.yaw+Math.PI;CAM.pitch=.2;if(INTRO.sc.cleanup)INTRO.sc.cleanup(INTRO.ev);}
const SKY=[150,52,13];
function introCam(dt){
  // particles + props live past the intro
  for(let i=INTRO.parts.length-1;i>=0;i--){const p=INTRO.parts[i];p.life-=dt;p.v.y-=p.fade?0:9.8*dt;p.m.position.addScaledVector(p.v,dt);
    if(!p.fade){if(p.m.position.y<.02){p.m.position.y=.02;p.v.multiplyScalar(.4);p.v.y=Math.abs(p.v.y)*.3;}p.m.rotation.x+=p.spin.x*dt;p.m.rotation.y+=p.spin.y*dt;}
    else p.m.material.opacity=Math.max(0,p.life/1.8)*.85;
    if(p.life<=0){scene.remove(p.m);INTRO.parts.splice(i,1);}}
  for(let i=INTRO.props.length-1;i>=0;i--){const p=INTRO.props[i];p.life-=dt;if(p.life<=0){scene.remove(p.o);INTRO.props.splice(i,1);}}
  if(!INTRO.on)return;const sc=INTRO.sc;INTRO.t+=dt;
  const skip=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight'].some(k=>keys[k]);
  if(skip&&INTRO.phase!=='out')endIntro(true);
  INTRO.w+=(INTRO.wT-INTRO.w)*(1-Math.exp(-dt*(INTRO.phase==='out'?6:7)));
  // scene-local camera
  const c=sc.cam;let pos=local(c[0],c[1],c[2],INTRO.yaw0);const look=_iv3.set(P.pos.x,P.pos.y+sc.look,P.pos.z);
  if(INTRO.phase==='sky'){
    const T=INTRO.t,step=Math.min(2,Math.floor(T/.75)),u=T-step*.75,k=Math.min(1,u/.28),e=1-Math.pow(1-k,3);
    const hPrev=step?SKY[step-1]:SKY[0]*1.25,h=hPrev+(SKY[step]-hPrev)*e;
    if(INTRO.ev.step!==step){INTRO.ev.step=step;swooshSfx(step);const fx=$('swfx');fx.classList.remove('hit');void fx.offsetWidth;fx.classList.add('hit');}
    pos=new V3(P.pos.x-Math.sin(INTRO.yaw0)*h*.12+Math.sin(T*.6)*h*.03,P.pos.y+h,P.pos.z-Math.cos(INTRO.yaw0)*h*.12);look.set(P.pos.x,P.pos.y,P.pos.z);
    if(T>2.25){const k2=Math.min(1,(T-2.25)/.55),e2=k2*k2*(3-2*k2);const sp=local(c[0],c[1],c[2],INTRO.yaw0);pos.lerp(sp,e2);
      if(k2>=1){INTRO.phase='act';INTRO.t=0;$('swfx').classList.remove('on');$('introCap').classList.add('on');swooshSfx(3);}}}
  else if(INTRO.phase==='act'){const u=INTRO.t;pos.lerp(look,Math.min(.18,u*.03));
    sc.tick(u,dt,INTRO.ev);if(u>sc.dur-1.6)$('introCap').classList.remove('on');if(u>=sc.dur)endIntro(false);}
  else if(INTRO.phase==='out'){if(sc.tick&&INTRO.t<.3)sc.tick(sc.dur,dt,INTRO.ev);INTRO.camW=Math.max(0,1-INTRO.t/1.1);
    if(INTRO.camW<=0&&INTRO.w<.01){INTRO.on=false;INTRO.pose=null;return;}}
  const w=INTRO.phase==='out'?INTRO.camW*INTRO.camW*(3-2*INTRO.camW):1;
  camera.position.lerp(pos,w);_iv.copy(CAM.tgt).lerp(look,w);camera.lookAt(_iv);
}
$('go').addEventListener('click',()=>setTimeout(startIntro,0));
