// Skinned calico cat: procedural bone animation v2 (smoothed blends, duty-factor gait, spine/tail springs)
const _cq=new THREE.Quaternion(),_cz=new THREE.Vector3(0,0,1),_cy=new THREE.Vector3(0,1,0),_cx=new THREE.Vector3(1,0,0);
function catBone(B,R,n,z,y,x){const b=B[n];if(!b)return;b.quaternion.copy(R[n]);if(z)b.quaternion.multiply(_cq.setFromAxisAngle(_cz,z));if(y)b.quaternion.multiply(_cq.setFromAxisAngle(_cy,y));if(x)b.quaternion.multiply(_cq.setFromAxisAngle(_cx,x));}
const _cdamp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
function _cspring(s,key,target,dt,k,c){const v=key+'v';s[key]=s[key]===undefined?target:s[key];s[v]=s[v]||0;
  const h=Math.min(dt,.05);s[v]+=((target-s[key])*k-s[v]*c)*h;s[key]+=s[v]*h;return s[key];}
// gait curve: u in [0,1); D = stance fraction. returns [swingAngle(-1..1), lift(0..1), stance(bool)]
function _cgait(u,D){u=u-Math.floor(u);if(u<D){const t=u/D;return [Math.cos(Math.PI*t),0,1];}
  const t=(u-D)/(1-D),e=t*t*(3-2*t);return [-Math.cos(Math.PI*e),Math.sin(Math.PI*t),0];}
// s: {t, phase, sp(0..1), run(bool), air(bool), vy, nap(0..1), swipe(0..1), meow(bool), look, headY, yaw}
function poseSkinCat(B,R,s,dt){
  dt=Math.min(dt||1/60,.1);const L=(a,b,k)=>a+(b-a)*k,t=s.t;
  // ---- smoothed state
  s._sp=_cdamp(s._sp===undefined?s.sp:s._sp,s.sp,9,dt);
  s._run=_cdamp(s._run||0,s.run?1:0,5,dt);
  s._air=_cdamp(s._air||0,s.air?1:0,14,dt);
  const wasAir=s._wasAir;s._wasAir=s.air;if(wasAir&&!s.air)s._land=Math.min(1,.45+Math.abs(s._lastVy||0)*.12);
  if(s.air)s._lastVy=s.vy;s._land=Math.max(0,(s._land||0)-dt*3.2);
  const yaw=s.yaw||0;if(s._yaw===undefined)s._yaw=yaw;let dy=yaw-s._yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));s._yaw=yaw;
  s._turn=_cdamp(s._turn||0,Math.max(-6,Math.min(6,dy/dt)),8,dt);
  s._swipe=_cdamp(s._swipe||0,s.swipe>0?Math.sin(s.swipe*Math.PI):0,22,dt);
  s._meow=_cdamp(s._meow||0,s.meow?1:0,14,dt);
  s._look=_cdamp(s._look||0,s.look||0,4,dt);
  const sp=s._sp,rk=s._run,ak=s._air,nk=s.nap,ld=s._land*(1-ak),gk=sp*(1-ak)*(1-nk),turn=s._turn*(1-nk);
  const ph=s.phase,P2=Math.PI*2;
  // ---- legs: FL FR HL HR. walk = lateral sequence, run = rotary gallop
  const offW=[0,.5,.75,.25],offR=[0,.12,.55,.67],D=L(.64,.38,rk);
  const names=[['L_Shoulder','L_Arm','L__FrontPaw',1],['R_Shoulder','R_Arm','R_FrontPaw',1],['L_Thigh','L_Leg','L_BackPaw',0],['R_Thigh','R_Leg','R_BackPaw',0]];
  const ampF=L(.36,.82,rk),ampH=L(.34,.78,rk);
  names.forEach(([a,b,c,fr],i)=>{
    const [sw,lift]=_cgait(ph/P2+L(offW[i],offR[i],rk),D);
    let A,Bk,C;
    if(fr){A=sw*ampF*gk;Bk=-lift*L(.95,1.4,rk)*gk;C=-lift*L(.8,1.1,rk)*gk-(1-lift)*sw*.35*gk;}
    else{A=sw*ampH*gk;Bk=lift*L(.75,1.1,rk)*gk+(1-lift)*Math.max(0,-sw)*.25*gk;C=-lift*.7*gk+(1-lift)*sw*.3*gk;}
    // idle weight shift
    const ws=Math.sin(t*.37+i*1.7)*.03*(1-sp)*(1-nk);A+=ws;
    // air: front reach / hind trail, tuck while falling
    const up=s.vy>0?1:0,ak2=ak*(1-nk);
    A=L(A,fr?L(.35,.95,up):L(.15,-.75,up),ak2);Bk=L(Bk,fr?L(-.9,-.2,up):L(.9,.35,up),ak2);C=L(C,fr?L(-.6,.25,up):L(-.4,-.3,up),ak2);
    // landing squash
    if(fr){A-=.25*ld;Bk+=.55*ld;C-=.3*ld;}else{A+=.35*ld;Bk-=.7*ld;C+=.35*ld;}
    // swipe (right front paw)
    if(i===1){const w=s._swipe;A=L(A,1.6,w);Bk=L(Bk,.75,w);C=L(C,-.8,w);}
    if(i===0){A-=.15*s._swipe;}
    // loaf / nap
    A=L(A,fr?1.0:2.0,nk);Bk=L(Bk,fr?-.6:-2.8,nk);C=L(C,fr?.6:1.2,nk);
    catBone(B,R,a,A);catBone(B,R,b,Bk);catBone(B,R,c,C);
  });
  // ---- body: bob, roll, gallop spine flex, turn bend, breathing
  const breath=Math.sin(t*2.1)*(1-sp*.8);
  const walkBob=(.5+.5*Math.cos(ph*2))*(1-rk),runBob=(.5+.5*Math.sin(ph*P2/P2+.6))*rk;
  s.yOff=(-.012*walkBob-.035*runBob)*gk-.035*ld-.14*nk;
  const flex=Math.sin(ph+.9)*.2*rk*gk;// spine flex/extend in gallop
  const roll=Math.sin(ph)*.05*(1-rk)*gk-turn*.035*sp;
  const pitch=L((flex*.4)+(s.air?Math.max(-.3,Math.min(.3,s.vy*.06)):0)*ak,0,nk);
  catBone(B,R,'Butt',0,0,0);// root left at rest (keeps mesh anchored)
  const backZ=pitch+flex+breath*.012-.12*ld+s._swipe*.2;
  catBone(B,R,'Back',L(backZ,-.05,nk),L(Math.max(-.4,Math.min(.4,turn*.1))+Math.sin(ph)*.04*gk,0,nk),L(roll,0,nk));
  // ---- head stabilised against the spine, looks into turns
  const look=s._look*(1-sp*.8)*(1-nk),comp=-(backZ*.85);
  catBone(B,R,'Neck',L(comp+L(Math.sin(t*1.1)*.03,-.18,rk)+Math.sin(ph*2)*.03*gk*(1-rk)-ak*.1*(s.vy>0?-1:1),-.35,nk),L(look*.45+turn*.08,0,nk));
  catBone(B,R,'Head',L(s._meow*.5+rk*.12*sp+ld*.15,-.1,nk),L(look*.55+turn*.06,.25,nk)+(s.headY||0),L(-roll*.6,.35,nk));
  catBone(B,R,'Mouth',-s._meow*.38);
  // ---- tail: spring-driven secondary motion
  const tUpT=L(L(-2.1,-1.0,rk),.9,nk)+ak*(s.vy>0?.4:-.3)+ld*.3;
  const tSideT=-turn*.16*(1-nk)+Math.sin(t*1.4)*.14*(1-sp*.6)*(1-nk)+L(0,.9,nk);
  const tu=_cspring(s,'_tu',tUpT,dt,60,9),ts=_cspring(s,'_ts',tSideT,dt,40,7);
  const flick=Math.pow(Math.max(0,Math.sin(t*1.3)),12)*.5;
  const base=[[tu,ts],[L(L(.5,.1,rk),.1,nk),ts*.6],[L(L(.7,.15,rk),.1,nk),ts*.4+flick]];
  const lagU=_cspring(s,'_tl',tu,dt,30,6),lagS=_cspring(s,'_tls',ts,dt,22,5);
  ['Tail','Tail1','Tail2'].forEach((n,i)=>{const z=base[i][0]+(i?(tu-lagU)*-.35*i:0)+Math.sin(t*2-i*.8)*.03,y=base[i][1]+(i?(ts-lagS)*.6*i:0);catBone(B,R,n,z,y);});
}

