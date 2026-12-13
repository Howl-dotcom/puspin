// =====================================================================
// WEATHER MANAGER · ESTEROS & FLOOD · TRAFFIC MANAGER
// =====================================================================
// ---------- sky dome (replaces flat background so clouds can roll in) ----------
const SKYU={uCloud:{value:0},uT:{value:0},uFlash:{value:0},uDusk:{value:0},uNight:{value:0},uDay:{value:0},uSun:{value:new V3(-.72,.54,.47)}};
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(300,48,24),new THREE.ShaderMaterial({uniforms:SKYU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uCloud,uT,uFlash,uDusk,uNight,uDay;uniform vec3 uSun;varying vec3 vD;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
  float fbm(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*8.7)*.08;}
  void main(){float y=vD.y;vec3 top=mix(vec3(.08,.06,.2),vec3(.03,.03,.07),uDusk),mid=mix(vec3(.85,.32,.28),vec3(.35,.12,.25),uDusk),hor=mix(vec3(1.35,.72,.38),vec3(.6,.25,.3),uDusk);
   top=mix(top,vec3(.035,.14,.48),uDay);mid=mix(mid,vec3(.14,.36,.78),uDay);hor=mix(hor,vec3(.42,.6,.86),uDay);
   vec3 c=y>0.?mix(hor,mix(mid,top,smoothstep(.15,.7,y)),smoothstep(0.,.16,y)):hor*.35;
   vec3 sd=normalize(uSun);c+=mix(vec3(3.5,1.8,.7),vec3(2.4,2.2,1.9),uDay)*pow(max(dot(vD,sd),0.),90.)*(1.-uCloud)*(1.-uNight);c=mix(c,vec3(.01,.014,.032)+vec3(.24,.11,.04)*pow(1.-max(y,0.),7.),uNight);
   vec3 storm=mix(vec3(.2,.21,.25),vec3(.07,.075,.09),smoothstep(0.,.6,y));c=mix(c,storm,uCloud*.92);
   vec2 q=vD.xz/(y+.25)*1.6;q=floor(q*24.)/24.;float cl=fbm(q+vec2(uT*.015,uT*.006));float cov=mix(.62,.28,uCloud);
   float m=smoothstep(cov,cov+.08,cl)*smoothstep(-.02,.12,y);vec3 cc=mix(mix(mix(vec3(1.3,.75,.6),vec3(1.05,1.07,1.12),uDay),vec3(.12,.12,.15),uCloud),vec3(.07,.055,.06),uNight)*(.75+.35*cl);
   c=mix(c,cc,m*mix(.75,.97,uCloud));c+=vec3(.9,.95,1.2)*uFlash*(.4+m);c+=vec3(step(.9975,h(floor(vD.xz/(y+.3)*260.))))*uNight*(1.-m)*smoothstep(.1,.4,y)*.9;gl_FragColor=vec4(c,1.);}`}));
skyDome.renderOrder=-10;skyDome.frustumCulled=false;scene.add(skyDome);scene.background=null;
// ---------- rain ----------
const RAINN=2400,rainPos=new Float32Array(RAINN*6),rainSeed=new Float32Array(RAINN);
for(let i=0;i<RAINN;i++){const x=rr(-20,20),y=rr(0,16),z=rr(-20,20);rainPos.set([x,y,z,x,y-.6,z],i*6);rainSeed[i]=rr(.8,1.25);}
const rainG=new THREE.BufferGeometry();rainG.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainM=new THREE.LineBasicMaterial({color:LIN(0xb8c8e0).multiplyScalar(1.3),transparent:true,opacity:0,depthWrite:false});rainM.userData.lin=1;
const rain=new THREE.LineSegments(rainG,rainM);rain.frustumCulled=false;scene.add(rain);
// lightning bolt
const boltM=new THREE.LineBasicMaterial({color:new THREE.Color(6,6.5,8),transparent:true,opacity:0});boltM.userData.lin=1;
const bolt=new THREE.LineSegments(new THREE.BufferGeometry(),boltM);bolt.frustumCulled=false;scene.add(bolt);
// ---------- weather state ----------
const WX={kind:'sunny',auto:true,next:rr(150,240),rain:0,cloud:0,wind:0,storm:0,flash:0,boltT:0,flashCD:rr(5,9),sway:0,
  target:{sunny:{rain:0,cloud:0,wind:.05,storm:0},drizzle:{rain:.45,cloud:.62,wind:.45,storm:0},bagyo:{rain:1,cloud:.95,wind:1,storm:1}}};
const WXNAME={sunny:['MAARAW','#ffb22e'],drizzle:['HABAGAT','#2ee6ff'],bagyo:['BAGYO · SIGNAL 2','#ff3ea5']};
const WXICON={sunny:'<circle cx="12" cy="12" r="5"/><g stroke-width="2" stroke="currentColor"><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M7 17l-3 3"/></g>',
  drizzle:'<path d="M6 13a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 13z"/><g stroke-width="2" stroke="currentColor"><path d="M7 16l-1 3M11 16l-1 3M15 16l-1 3"/></g>',
  bagyo:'<path d="M6 12a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 12z"/><path d="M12 12l-3 6h3l-2 5 6-8h-3l2-3z"/>'};
function setWeather(k,silent){WX.kind=k;WX.next=k==='bagyo'?rr(90,150):rr(150,260);const w=$('wxb');w.innerHTML=`<svg viewBox="0 0 24 24" fill="currentColor">${WXICON[k]}</svg>${WXNAME[k][0]}`;w.style.color=WXNAME[k][1];
  document.querySelectorAll('[data-wx]').forEach(b=>b.classList.toggle('on',b.dataset.wx===(WX.auto?'auto':k)));
  if(!silent){toast(k==='bagyo'?'PAGASA ALERT: Bagyo incoming! Floodwater will rise from the esteros. Head for high ground — parked cars, barriers, yero roofs.':k==='drizzle'?'Habagat drizzle rolling in. Roads are getting slick and shiny.':'The rain clears. Golden light breaks through the clouds.',k==='bagyo');}}
function lerpTo(a,b,r){return a+(b-a)*Math.min(1,r);}
function updWeather(dt){const t=G.time;
  if(WX.auto){WX.next-=dt;if(WX.next<=0){const k=WX.kind;setWeather(k==='sunny'?(rnd()<.75?'drizzle':'sunny'):k==='drizzle'?(rnd()<.45?'bagyo':'sunny'):'drizzle');}}
  const T=WX.target[WX.kind];for(const key of['rain','cloud','wind','storm'])WX[key]=lerpTo(WX[key],T[key],dt*.12);
  // lightning
  if(WX.storm>.6){WX.flashCD-=dt;if(WX.flashCD<=0){WX.flashCD=rr(5,13);lightning();}}
  WX.flash=Math.max(0,WX.flash-dt*5);boltM.opacity=WX.flash>.2?WX.flash:0;
  // lights & fog
  const cl=WX.cloud;SKYU.uCloud.value=cl;SKYU.uT.value=t;SKYU.uFlash.value=WX.flash;SKYU.uDusk.value=TOD.dusk;
  sun.intensity*=(1-.82*cl);hemi.color.lerp(LIN(0x8a96b0),cl*.8);hemi.intensity=hemi.intensity*(1-.2*cl)+.18*cl;
  amb.color.setRGB(.25+WX.flash*3,.27+WX.flash*3,.35+WX.flash*3.4);amb.intensity=.06+cl*.1+WX.flash*.8;
  scene.fog.density=Math.max(TOD.fogD,1.15/camera.far)+cl*.011+WX.rain*.004;scene.fog.color.lerp(LIN(0x4a5262),cl*.85);
  postMat.uniforms.ex.value+=WX.flash*.9-cl*.08;WETU.value=Math.max(WX.rain,WETU.value-dt*.01);
  if(Math.floor(t*2)!==WX._envT){WX._envT=Math.floor(t*2);const ei=(1-.55*cl)*(1-.82*NIGHT.n);for(const k in MC)if(MC[k].isMeshStandardMaterial)MC[k].envMapIntensity=ei;}
  skyDome.position.copy(camera.position);skyDome.scale.setScalar(Math.min(1,camera.far*.85/300));
  // rain streaks (slanted by wind)
  const n=Math.floor(RAINN*Math.min(1,WX.rain*1.05));rainG.setDrawRange(0,n*2);rainM.opacity=Math.min(.6,WX.rain*.7);
  if(n>0){const wx=-WX.wind*.45,wz=WX.wind*.2,sp=20+WX.storm*8,cx=camera.position.x,cz=camera.position.z,cy=P.pos.y;const L=.55+WX.storm*.5;
    for(let i=0;i<n;i++){const o=i*6;let x=rainPos[o],y=rainPos[o+1],z=rainPos[o+2];const s=rainSeed[i]*sp*dt;y-=s;x+=wx*s;z+=wz*s;
      if(y<cy-2||x-cx>20||x-cx<-20||z-cz>20||z-cz<-20){x=cx+rr(-20,20);z=cz+rr(-20,20);y=cy+rr(6,16);}
      rainPos[o]=x;rainPos[o+1]=y;rainPos[o+2]=z;rainPos[o+3]=x-wx*L;rainPos[o+4]=y+L;rainPos[o+5]=z-wz*L;}
    rainG.attributes.position.needsUpdate=true;}
  // swaying Meralco wires
  WX.sway=lerpTo(WX.sway,WX.wind,dt*.5);if(WX.sway>.02)for(const w of WIRES){const pa=w.geometry.attributes.position,b=w.userData.base;const ph=w.userData.ph;
    for(let i=0;i<pa.count;i++){const s=Math.sin(i/(pa.count-1)*Math.PI);const sw=Math.sin(t*(2.2+WX.sway)+ph)*s*WX.sway*.35;pa.setXYZ(i,b[i*3]+sw*.4,b[i*3+1]+Math.abs(sw)*.15,b[i*3+2]+sw);}pa.needsUpdate=true;}
  rainAudio();}
function lightning(){WX.flash=1;const a=rr(0,Math.PI*2),d=rr(70,130);let x=P.pos.x+Math.cos(a)*d,z=P.pos.z+Math.sin(a)*d,y=95;const pts=[];
  while(y>0){const nx=x+rr(-4,4),ny=y-rr(6,12),nz=z+rr(-4,4);pts.push(x,y,z,nx,Math.max(0,ny),nz);if(rnd()<.25)pts.push(nx,ny,nz,nx+rr(-8,8),ny-rr(5,10),nz+rr(-8,8));x=nx;y=ny;z=nz;}
  bolt.geometry.dispose();bolt.geometry=new THREE.BufferGeometry();bolt.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  setTimeout(()=>{WX.flash=Math.max(WX.flash,.7);},120);const delay=d/90;setTimeout(()=>sfx.thunder(1.2-d/200),delay*1000);}
sfx.thunder=(v=1)=>{if(!AC||muted)return;nz(.25,.5*v,3000,.6,0,'highpass');for(let i=0;i<7;i++)nz(rr(.6,1.4),.55*v*(1-i*.1),rr(60,140),.8,i*rr(.12,.3),'lowpass');osc('sine',55,32,2.2,.35*v);};
let rainSrc=null,rainGain=null;
function rainAudio(){if(!AC)return;if(!rainSrc){const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  rainSrc=AC.createBufferSource();rainSrc.buffer=b;rainSrc.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;f.Q.value=.4;rainGain=AC.createGain();rainGain.gain.value=0;rainSrc.connect(f);f.connect(rainGain);rainGain.connect(master);rainSrc.start();}
  rainGain.gain.value=muted?0:WX.rain*.16+WX.storm*.08;}

// ---------- ESTEROS (drainage canals) + metal footbridges ----------
const CANAL_HW=1.15,estMat=M('estero',{color:0x3a4a30,roughness:.06,metalness:.2}),metalMat=M('metalBridge',{color:0x7d8590,roughness:.35,metalness:.8}),rustMat=M('rustRail',{color:0x9a5a32,roughness:.6,metalness:.4});
const CANAL_RUNS=[];
for(const cn of CANALS){const S=[];for(let i=1;i<cn.length;i++){const a=cn[i-1],b=cn[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const k=Math.max(1,Math.ceil(L/2));for(let j=0;j<k;j++){const t=j/k;S.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}S.push(cn[cn.length-1]);
  let run=[];const flush=()=>{if(run.length>3)CANAL_RUNS.push(run);run=[];};
  for(const p of S){let open=p[0]<WB.x0+2||p[0]>WB.x1-2||p[1]<WB.z0+2||p[1]>WB.z1-2;for(const s of ROADSEG){if(segDist(p[0],p[1],s.a,s.b)[0]<s.hw+1.4){open=true;break;}}for(const g of GATEPTS)if(Math.hypot(p[0]-g[0],p[1]-g[1])<9)open=true;
    if(open)flush();else run.push(p);}flush();}
const offs=(pts,d)=>pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [p[0]-dz/l*d,p[1]+dx/l*d];});
for(const run of CANAL_RUNS){ribbon(run,CANAL_HW*2,.3,estMat,'lane');
  for(const sd of[-1,1]){const w=offs(run,sd*CANAL_HW);LINEWALLS.push({pts:w,r:.12,h:.62,gate:-1});
    for(let i=1;i<w.length;i++){const a=w[i-1],b=w[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);bAdd(TM('cc',T.concrete),TPL.box,.22,.62,L+.05,(a[0]+b[0])/2,.31,(a[1]+b[1])/2,1,Math.atan2(b[0]-a[0],b[1]-a[1]));}}
  // footbridges every ~40 m
  let acc=0;for(let i=1;i<run.length;i++){acc+=Math.hypot(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1]);if(acc>40&&i<run.length-3){acc=0;addFootbridge(run[i],run[i+1]);}}}
function addFootbridge(p,q){const ang=Math.atan2(q[0]-p[0],q[1]-p[1]);const x=p[0],z=p[1];
  bAdd(metalMat,TPL.box,3.2,.1,1.3,x,.67,z,1,ang+Math.PI/2);for(const s of[-.62,.62]){bAdd(rustMat,TPL.box,3.2,.06,.06,x+Math.cos(ang+Math.PI/2)*0+Math.sin(ang)*s,1.25,z+Math.cos(ang)*s,1,ang+Math.PI/2);}
  addCol(x-1.05,.62,z-1.05,x+1.05,.72,z+1.05,'bridge');}
addFootbridge([-25.5,-17.7],[-25,-17.7]);addFootbridge([19,-17.7],[19.5,-17.7]);
// pedestrian overpass across C-5 at the checkpoint (opens with the gate) + flood-route props
{const gx=GATEPTS[0][0],z0=5,z1=7,y=4.6;const gm=TM('cc',T.concrete);
  boxA(gx-12,y-.25,z0,gx+12,y,z1,metalMat,{kind:'deck',map:'#9aa0a8'});for(const z of[z0,z1])boxA(gx-12,y,z-.04,gx+12,y+.9,z+.04,M('rail',{color:0x2ee6ff,emissive:0x0a4a55}),{col:false});
  for(const s of[-1,1])for(let i=0;i<13;i++){const xa=gx+s*(12+i*.6);boxA(Math.min(xa,xa+s*.6),0,z0,Math.max(xa,xa+s*.6),y-(i+1)*.35+.05,z1,gm,{cast:i%3===0});}
  for(const x of[gx-11,gx+11])cyl(.18,.18,y-.25,C(0x777777),x,0,(z0+z1)/2,6);
  boxA(gx-12,y+2.1,z0-.2,gx+12,y+2.25,z1+.2,C(0x26323c),{col:false});
  // jersey barriers + stalled vehicles = high-ground route from Embo to the stairs
  for(let x=-41.2;x>gx+19.5;x-=2.1)boxA(x-1,0,8.6,x,.9,9.2,TM('bar',T.barrier),{s:1,kind:'barrier'});
  boxA(gx+15,0,10.4,gx+22,2.9,12.6,C(0x2f5aa0),{kind:'truck',map:'#2f5aa0'});boxA(gx+22,0,10.6,gx+24.2,2.2,12.4,C(0xe0e0e0),{kind:'truck'});}
bFlush();

// ---------- FLOOD ----------
const FLOOD={level:0,max:.55};const WATER={inWater:false,deep:false,depth:0,mul:1,stamina:100};const DP={armed:false};
const floodMats=[];
function floodMat(maxHW,axis){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uHW:{value:0},uMax:{value:maxHW},uAxis:{value:axis},uOp:{value:0},uRain:{value:0}},
  vertexShader:'varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
  fragmentShader:`uniform float uT,uHW,uMax,uAxis,uOp,uRain;varying vec2 vUv;varying vec3 vW;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){float a=uAxis<.5?vUv.x:vUv.y;float lat=abs(a-.5)*2.*uMax;if(lat>uHW)discard;
   float n=sin(vW.x*1.3+uT*1.7)*sin(vW.z*1.1-uT*1.3)*.5+.5;vec3 c=mix(vec3(.07,.05,.025),vec3(.16,.12,.06),n*.7);c+=vec3(.25,.24,.3)*pow(n,10.)*1.6;
   vec2 cell=floor(vW.xz*3.);float r=h(cell+floor(uT*6.));c+=vec3(.3)*step(.985-uRain*.03,r);
   float e=smoothstep(uHW,uHW-.7,lat);gl_FragColor=vec4(c,uOp*(.5+.42*e));}`});floodMats.push(m);return m;}
const FLOOD_HW=12;const floodMeshes=[];
for(const cn of CANALS){const m=ribbon(cn,FLOOD_HW*2,0,floodMat(FLOOD_HW,0),'lane');m.renderOrder=2;m.receiveShadow=false;floodMeshes.push(m);}
{const g=new THREE.PlaneGeometry(75,14);const m=new THREE.Mesh(g,floodMat(7,1));m.rotation.x=-Math.PI/2;m.position.set(-2.5,0,0);m.renderOrder=2;scene.add(m);floodMeshes.push(m);}
const fHW=()=>1.2+(FLOOD_HW-1.2)*clamp(FLOOD.level/FLOOD.max,0,1),tHW=()=>clamp(FLOOD.level/FLOOD.max,0,1)*7;
function inFlood(x,z){if(FLOOD.level<.02)return false;const hw=fHW();for(const cn of CANALS)if(polyDist(x,z,cn)<hw)return true;return x>-40&&x<35&&Math.abs(z)<tHW();}
function inCanal(x,z){for(const r of CANAL_RUNS)if(polyDist(x,z,r)<CANAL_HW-.1)return true;return false;}
const splashTex=canvasTex(8,8,(g)=>{g.fillStyle='#cfe4ff';g.beginPath();g.arc(4,4,3,0,7);g.fill();},false);
function updFlood(dt){const t=G.time;const target=WX.storm>.6?FLOOD.max:0;FLOOD.level=lerpTo(FLOOD.level,target,dt*(target>FLOOD.level?.035:.05));
  const hw=fHW(),th=tHW();for(const m of floodMats){m.uniforms.uT.value=t;m.uniforms.uHW.value=m.uniforms.uMax.value>8?hw:th;m.uniforms.uOp.value=clamp(FLOOD.level/.08,0,1);m.uniforms.uRain.value=WX.rain;}
  for(const m of floodMeshes){m.position.y=FLOOD.level+.02;m.visible=FLOOD.level>.01;}
  // cat in water?
  const p=P.pos;let depth=0;if(inFlood(p.x,p.z)&&p.y<FLOOD.level)depth=FLOOD.level-p.y;if(inCanal(p.x,p.z)&&p.y<.3)depth=Math.max(depth,.32-p.y+(FLOOD.level>.3?FLOOD.level-.3:0));
  WATER.inWater=depth>.04;WATER.deep=depth>.25;WATER.depth=depth;WATER.mul=WATER.deep?.42:WATER.inWater?.75:1;
  if(WATER.deep)WATER.stamina=Math.max(0,WATER.stamina-dt*16);else WATER.stamina=Math.min(100,WATER.stamina+dt*(WATER.inWater?4:14));
  if(WATER.stamina<=0)WATER.mul*=.55;
  if(WATER.inWater&&P.speed>1&&Math.random()<dt*10)emit(splashTex,p.clone().add(v(0,.1,0)),2,.6);
  if(WATER.deep&&!WATER._warn){WATER._warn=true;toast('Deep water! Puspin is slowing down and losing stamina. Find high ground!',true);}if(!WATER.inWater)WATER._warn=false;
  // Dry Paws Crossing
  const dq=QI('t6');if(dq&&!dq.done&&G.unlocked[1]&&FLOOD.level>.3){const reg=distOf(p.x,p.z);
    if(reg===0&&!WATER.inWater&&!DP.armed){DP.armed=true;toast('Flood challenge live: DRY PAWS CROSSING — reach BGC without touching deep water!');}
    if(DP.armed&&WATER.deep){DP.armed=false;toast('Paws got soaked! Climb back to dry ground in Embo to retry Dry Paws Crossing.',true);}
    if(DP.armed&&reg===1){DP.armed=false;addProg('t6');}}
  if(FLOOD.level<.25)DP.armed=false;}

