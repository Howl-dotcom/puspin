// ================= AUDIO SAMPLES (ElevenLabs) =================
// Real recorded sounds layered on top of the procedural synth in 07-audio.
// Samples are inlined base64 (CSP-safe), decoded in memory after the first user gesture.
// Anything not decoded yet (or failing to decode) falls back to the old synth sound.
const SND={buf:{},loading:false,ready:false,bus:{},loops:{},vo:{},voN:0,mus:null,
  vol:{music:.55,sfx:1,voice:1}};
try{Object.assign(SND.vol,JSON.parse(localStorage.getItem('puspin-vol')||'{}'));}catch(e){}
function sndSaveVol(){try{localStorage.setItem('puspin-vol',JSON.stringify(SND.vol));}catch(e){}}
function b64ToBuf(s){const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer;}
function sndInit(){if(SND.loading||!AC)return;SND.loading=true;
  for(const k of['sfx','music','voice','amb']){const g=AC.createGain();g.gain.value=0;g.connect(master);SND.bus[k]=g;}
  const names=Object.keys(SND_DATA);let left=names.length;
  // title + ambience first so the menu gets music quickly, voices last
  names.sort((a,b)=>(/^mus_title|^street|^rain/.test(b)?1:0)-(/^mus_title|^street|^rain/.test(a)?1:0));
  const next=()=>{const n=names.shift();if(!n){SND.ready=true;return;}
    let p;try{p=AC.decodeAudioData(b64ToBuf(SND_DATA[n]),b=>{SND.buf[n]=b;},()=>{});}catch(e){}
    Promise.resolve(p).catch(()=>{}).then(()=>setTimeout(next,0));};
  next();next();}
const sndHas=n=>!!SND.buf[n];
function sndPlay(n,o={}){if(!AC||muted||!SND.buf[n])return null;const s=AC.createBufferSource();s.buffer=SND.buf[n];
  s.playbackRate.value=o.rate||1;const g=AC.createGain();g.gain.value=o.vol==null?1:o.vol;s.connect(g);
  let out=g;if(o.pan!=null&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(p);out=p;}
  out.connect(SND.bus[o.bus||'sfx']);s.start(AC.currentTime+(o.when||0));return s;}
// distance + left/right relative to the camera, for world sounds
function sndSpatial(pos,range){const d=pos.distanceTo(P.pos);const v=Math.max(0,1-d/(range||25));
  const r=new V3(Math.cos(CAM.yaw),0,-Math.sin(CAM.yaw)),dx=pos.clone().sub(camera.position);dx.y=0;
  const pan=dx.lengthSq()>.01?dx.normalize().dot(r)*.7:0;return{vol:v,pan};}
function sndLoop(n,bus){if(!SND.buf[n])return null;let L=SND.loops[n];if(L)return L;
  const s=AC.createBufferSource();s.buffer=SND.buf[n];s.loop=true;const g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(SND.bus[bus]);
  s.start();L=SND.loops[n]={s,g,v:0};return L;}
function sndLoopVol(n,bus,target,tc){const L=target>0.001?sndLoop(n,bus):SND.loops[n];if(!L)return;
  if(Math.abs(L.v-target)>.002){L.g.gain.setTargetAtTime(target,AC.currentTime,tc||.4);L.v=target;}}

// ---------- replace synth sfx where we have a real sample ----------
const SYN=Object.assign({},sfx);
sfx.meow=(p=1)=>{if(!sndHas('meow'))return SYN.meow(p);const loud=p<.85||(p>1.35&&Math.random()<.5);
  sndPlay(loud&&sndHas('meow_loud')?'meow_loud':'meow',{rate:Math.max(.75,Math.min(1.6,p)),vol:.9});};
sfx.purr=()=>sndHas('purr')?sndPlay('purr',{vol:.8}):SYN.purr();
sfx.pounce=()=>sndHas('pounce')?sndPlay('pounce',{vol:.8}):SYN.pounce();
sfx.shoo=()=>{SYN.swipe();sndHas('hiss')?sndPlay('hiss',{vol:.85,rate:rr(.95,1.1)}):SYN.shoo();};
sfx.jingle=()=>sndHas('jingle')?sndPlay('jingle',{vol:.7}):SYN.jingle();
sfx.clatter=()=>{const n=Math.random()<.5?'plastic':'cans';sndHas(n)?sndPlay(n,{vol:.75,rate:rr(.92,1.1)}):SYN.clatter();};
const SYN_THUNDER=sfx.thunder,SYN_HORN=sfx.horn;
sfx.thunder=(v=1)=>sndHas('thunder')?sndPlay('thunder',{vol:Math.min(1,.55+.45*v),rate:rr(.9,1.05),bus:'amb'}):SYN_THUNDER(v);
sfx.horn=(type,vol)=>{if(type==='jeep'&&sndHas('jeep_horn')){if(vol<.03)return;sndPlay('jeep_horn',{vol:Math.min(.9,vol*.9),rate:rr(.96,1.04)});}else SYN_HORN(type,vol);};
sfx.whoosh=()=>sndHas('whoosh')?sndPlay('whoosh',{vol:.8}):SYN.swipe();
sfx.whistle=(v=1)=>sndHas('whistle')&&sndPlay('whistle',{vol:.7*v});
sfx.bark=(pos)=>{const n=Math.random()<.7?'dog_bark':'dog_growl';if(!sndHas(n))return false;const s=sndSpatial(pos,30);if(s.vol>.02)sndPlay(n,{vol:.85*s.vol,pan:s.pan,rate:rr(.92,1.08)});return true;};
// breakable props from 33-chaos (glass/metal/pot/plastic)
function sndBreak(kind,v){const n={glass:'plate_smash',metal:'cans',pot:'pot_break'}[kind]||'plastic';
  if(!sndHas(n))return false;sndPlay(n,{vol:Math.min(1,.55+.45*v),rate:rr(.93,1.07)});return true;}
// eating: one munch clip per ~0.9s instead of synth crunches
let sndMunchT=0;function sndMunch(dt){if(!sndHas('munch'))return false;if((sndMunchT-=dt)<=0){sndMunchT=.9;sndPlay('munch',{vol:.8,rate:rr(.95,1.08)});}return true;}

// ---------- NPC voices ----------
const VO_IDX={};for(const pk in VO_LINES)VO_LINES[pk].forEach((t,i)=>{(VO_IDX[t]=VO_IDX[t]||{})[pk]=i;});
const VO_OWNER={'Aling Nena':'nena','Aling Tess':'tess','Kuya Jun':'jun','Kuya Dodong':'dodong','Kuya Ben':'ben'};
// speakers without their own recording borrow one (rate shifts the timbre a little)
const VO_BORROW={tess:['nena',1.1]};
function voSpeaker(parent){
  for(const w of CH.owners)if(w.h&&w.h.g===parent)return VO_OWNER[w.name];
  if(typeof chBen!=='undefined'&&chBen.h&&chBen.h.g===parent)return'ben';
  for(const q of CH.pursuers)if(q.g===parent)return q.kind==='tanod'?'tanod':'dog';
  if(chKid&&chKid.h.g===parent)return'totoy';if(chWorker&&chWorker.g===parent)return'paolo';
  if(chJogger&&chJogger.h.g===parent)return'jogger';if(chSelfie&&chSelfie.h.g===parent)return'bea';
  for(const p of peds)if(p.h&&p.h.g===parent)return'ped';return null;}
function voSay(parent,text){if(!AC||muted||!parent)return;let who=voSpeaker(parent);if(!who||who==='dog')return;
  let rate=1;const idx=VO_IDX[text]||{};
  if(idx[who]==null&&VO_BORROW[who]){[who,rate]=VO_BORROW[who];}
  const i=idx[who];if(i==null)return;const n='vo_'+who+'_'+i;if(!sndHas(n))return;
  const now=AC.currentTime,prev=SND.vo[parent.uuid];if(prev&&prev.end>now)return; // don't talk over yourself
  if(SND.voN>=2)return;                                                             // max 2 voices at once
  const wp=new V3();parent.getWorldPosition(wp);const s=sndSpatial(wp,24);if(s.vol<.04)return;
  const src=sndPlay(n,{bus:'voice',vol:Math.min(1,.25+s.vol),pan:s.pan,rate:rate*rr(.97,1.03)});if(!src)return;
  SND.voN++;src.onended=()=>{SND.voN=Math.max(0,SND.voN-1);};SND.vo[parent.uuid]={end:now+src.buffer.duration/rate};}

// ---------- per-frame: buses, music state machine, ambience, engines ----------
let sndWhistleWanted=0;
function sndTick(dt){if(!AC)return;if(!SND.loading)sndInit();if(!SND.bus.sfx)return;const t=AC.currentTime,m=muted?0:1;
  SND.bus.sfx.gain.setTargetAtTime(SND.vol.sfx*m,t,.05);SND.bus.voice.gain.setTargetAtTime(SND.vol.voice*m,t,.05);
  SND.bus.amb.gain.setTargetAtTime(SND.vol.sfx*m,t,.05);
  const duck=(G.paused||G.overlay)?.45:1;SND.bus.music.gain.setTargetAtTime(SND.vol.music*m*duck,t,.15);
  // music: title on the menu, roam while playing, chase at 3+ paws
  const menu=document.body.classList.contains('menu');const intro=document.body.classList.contains('intro');
  const want=menu?'mus_title':(G.wanted>=3?'mus_chase':'mus_roam');
  for(const n of['mus_title','mus_roam','mus_chase'])sndLoopVol(n,'music',n===want?(intro?.35:1):0,n===want?.6:.5);
  // ambience: street bed fades under rain; rain loop follows WX.rain
  const live=!menu;const rain=Math.min(1,WX.rain||0);
  sndLoopVol('street','amb',live?.32*(1-rain*.6):0,1.2);sndLoopVol('rain','amb',live?.75*rain:0,1);
  // engines: nearest jeepney / tricycle idle loops
  if(live){let dj=1e9,dt_=1e9;for(const ve of VEHS){const d=ve.g.position.distanceTo(P.pos);if(ve.type==='jeepney'){if(d<dj)dj=d;}else if(ve.type==='tricycle'){if(d<dt_)dt_=d;}}
    sndLoopVol('jeep_idle','amb',Math.max(0,1-dj/16)*.45,.3);sndLoopVol('trike_idle','amb',Math.max(0,1-dt_/12)*.4,.3);}
  else{sndLoopVol('jeep_idle','amb',0);sndLoopVol('trike_idle','amb',0);}
  // tanod whistle when the wanted level climbs to 2+ paws
  if(G.wanted>=2&&G.wanted>sndWhistleWanted)sfx.whistle();sndWhistleWanted=G.wanted;}

// ---------- volume sliders (Options + pause menu) ----------
function sndSliders(host){if(!host)return;host.innerHTML='';
  for(const[k,label]of[['music','Music'],['sfx','Sound effects'],['voice','Voices']]){
    const row=document.createElement('label');row.className='vol-row';row.innerHTML=`<span>${label}</span><input type="range" min="0" max="100" step="5" data-vol="${k}"><b></b>`;
    const inp=row.querySelector('input'),out=row.querySelector('b');inp.value=Math.round(SND.vol[k]*100);out.textContent=inp.value;
    inp.addEventListener('input',()=>{SND.vol[k]=inp.value/100;out.textContent=inp.value;sndSaveVol();
      document.querySelectorAll(`input[data-vol="${k}"]`).forEach(o=>{if(o!==inp){o.value=inp.value;o.nextElementSibling.textContent=inp.value;}});
      if(k==='voice'&&AC&&sndHas('vo_nena_0'))sndPlay('vo_nena_0',{bus:'voice',vol:.7});});
    host.appendChild(row);}}
sndSliders($('opVol'));sndSliders($('pzVol'));
