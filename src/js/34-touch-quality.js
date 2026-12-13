// =====================================================================
// v0.4.1 PLAYS EVERYWHERE: touch controls for phones/tablets + quality presets
// with automatic downgrade for low-end laptops. Settings persist in localStorage.
// =====================================================================
const TOUCH={active:false,ix:0,iz:0,mag:0,pref:'auto',zoom:false};
const QUAL={pref:'auto',level:'high',frames:0,acc:0,win:0,downgraded:false,showFps:false};
const QPRE={low:{scale:.5,shadow:0,bloom:false,lights:3,far:180},medium:{scale:.72,shadow:1024,bloom:true,lights:6,far:300},high:{scale:1,shadow:2048,bloom:true,lights:10,far:420}};
const isTouchDevice=()=>matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}};
// ---------- quality ----------
function guessLevel(){const mem=navigator.deviceMemory||8,cores=navigator.hardwareConcurrency||8;
  if(isTouchDevice())return mem<=4||cores<=4?'low':'medium';return mem<=4||cores<=2?'medium':'high';}
function recompileAll(){scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);});}
function applyQuality(level,silent){const q=QPRE[level];if(!q)return;const prev=QUAL.level;QUAL.level=level;window.__qscale=q.scale;
  const wantShadow=q.shadow>0;let recompile=false;
  if(renderer.shadowMap.enabled!==wantShadow){renderer.shadowMap.enabled=wantShadow;recompile=true;}
  if(wantShadow&&sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  POOL.forEach((l,i)=>{const vis=i<q.lights;if(l.visible!==vis){l.visible=vis;recompile=true;}});
  bloomOn=q.bloom;const bb=$('bloomb');if(bb)bb.textContent='Bloom: '+(bloomOn?'on':'off');
  camera.far=q.far;camera.updateProjectionMatrix();resize();if(recompile)recompileAll();
  syncQualityUI();if(!silent&&prev!==level)toast(`Quality: ${level.toUpperCase()}`);}
function setQualityPref(p){QUAL.pref=p;ls('puspin-quality',p);QUAL.downgraded=false;applyQuality(p==='auto'?guessLevel():p);}
function qualityTick(dt){if(!G.started||G.paused)return;QUAL.frames++;QUAL.acc+=dt;
  if(QUAL.acc>=4){const fps=QUAL.frames/QUAL.acc;QUAL.frames=0;QUAL.acc=0;QUAL.fps=fps;if(QUAL.showFps)$('fpsc').textContent=Math.round(fps)+' FPS · '+QUAL.level.toUpperCase();
    if(QUAL.pref==='auto'&&fps<26&&QUAL.level!=='low'){QUAL.win++;if(QUAL.win>=2){QUAL.win=0;const nl=QUAL.level==='high'?'medium':'low';applyQuality(nl,true);
      toast(`Switched to ${nl.toUpperCase()} quality for smoother play. Change it any time in Options.`);}}else QUAL.win=0;}}
// ---------- touch controls ----------
function buildTouchUI(){const root=document.createElement('div');root.id='tc';root.innerHTML=`
  <div id="tcZone"><div id="tcBase"><div id="tcKnob"></div></div></div>
  <div id="tcBtns">
    <button class="tcb big" id="tcJump" data-k="Space">JUMP</button>
    <button class="tcb big act" id="tcAct" data-k="KeyE"><span>SWIPE</span></button>
    <button class="tcb" id="tcMeow" data-k="KeyV">MEOW</button>
    <button class="tcb" id="tcZoom" data-toggle="1">ZOOMIES</button>
    <button class="tcb" id="tcNap" data-k="KeyF">NAP</button>
  </div>
  <div id="tcTop"><button class="tcs" data-k="KeyJ">JOBS</button><button class="tcs" data-k="KeyM">MAP</button><button class="tcs" data-k="Escape">II</button><button class="tcs" id="tcFull">⛶</button></div>`;
  document.body.appendChild(root);
  const zone=$('tcZone'),base=$('tcBase'),knob=$('tcKnob');let sid=null,ox=0,oy=0;const R=58;
  const setKeys=()=>{keys.KeyW=TOUCH.iz>.35;keys.KeyS=TOUCH.iz<-.35;keys.KeyD=TOUCH.ix>.35;keys.KeyA=TOUCH.ix<-.35;};
  zone.addEventListener('pointerdown',e=>{if(sid!==null)return;sid=e.pointerId;try{zone.setPointerCapture(sid);}catch(_){}ox=e.clientX;oy=e.clientY;base.style.left=ox+'px';base.style.top=oy+'px';base.classList.add('on');knob.style.transform='translate(-50%,-50%)';TOUCH.active=true;e.preventDefault();});
  zone.addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;let dx=e.clientX-ox,dy=e.clientY-oy;const l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l;}
    knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;TOUCH.ix=dx/R;TOUCH.iz=-dy/R;TOUCH.mag=Math.min(1,l/R);setKeys();e.preventDefault();});
  const end=e=>{if(e.pointerId!==sid)return;sid=null;base.classList.remove('on');TOUCH.ix=TOUCH.iz=TOUCH.mag=0;TOUCH.active=false;setKeys();
    if(TOUCH.zoom){TOUCH.zoom=false;keys.ShiftLeft=false;$('tcZoom').classList.remove('on');}};
  zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
  root.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('on');
      if(k==='Escape'){window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));return;}
      if(k==='KeyJ'||k==='KeyM'){window.dispatchEvent(new KeyboardEvent('keydown',{code:k,key:k.slice(3).toLowerCase()}));setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:k})),60);return;}
      if(!keys[k])pressed[k]=true;keys[k]=true;});
    const up=e=>{b.classList.remove('on');if(k!=='Escape'&&k!=='KeyJ'&&k!=='KeyM')keys[k]=false;};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);});
  $('tcZoom').addEventListener('pointerdown',e=>{e.preventDefault();TOUCH.zoom=!TOUCH.zoom;keys.ShiftLeft=TOUCH.zoom;$('tcZoom').classList.toggle('on',TOUCH.zoom);});
  $('tcFull').addEventListener('click',goFullscreen);
  // pinch to zoom the camera (two fingers on the 3D view)
  const pts=new Map();let pinch=0;
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')pts.set(e.pointerId,[e.clientX,e.clientY]);});
  canvas.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [a,b]=[...pts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(pinch)CAM.dist=clamp(CAM.dist-(d-pinch)*.012,1.3,8);pinch=d;drag=null;}});
  const pend=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=0;};canvas.addEventListener('pointerup',pend);canvas.addEventListener('pointercancel',pend);}
function goFullscreen(){const d=document.documentElement;const f=d.requestFullscreen||d.webkitRequestFullscreen;if(!document.fullscreenElement&&f){Promise.resolve(f.call(d)).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>{});}
  else if(document.exitFullscreen&&document.fullscreenElement)document.exitFullscreen();}
function setTouchPref(p){TOUCH.pref=p;ls('puspin-touch',p);applyTouch();}
function applyTouch(){const on=TOUCH.pref==='on'||(TOUCH.pref==='auto'&&isTouchDevice());document.body.classList.toggle('touch',on);if(on&&!$('tc'))buildTouchUI();syncQualityUI();checkRotate();}
function checkRotate(){const el=$('tcRotate');if(!el)return;const show=document.body.classList.contains('touch')&&innerHeight>innerWidth*1.05&&!ls('puspin-rot-ok');el.classList.toggle('on',show);}
let tcT=0;function touchTick(dt){document.body.classList.toggle('ovl',!!G.overlay);if(!document.body.classList.contains('touch')||!$('tc'))return;tcT-=dt;if(tcT>0)return;tcT=.2;
  const L=G.started?interactables():[];const lbl=L.length?L[0].label:'SWIPE';const sp=$('tcAct').firstElementChild;if(sp.textContent!==lbl)sp.textContent=lbl;$('tcAct').classList.toggle('hot',!!L.length);
  $('tcNap').classList.toggle('hot',onSunSpot()&&!P.napping);$('tcJump').classList.toggle('hot',nearStoppedVeh()&&P.onGround);$('tcJump').textContent=nearStoppedVeh()&&P.onGround?'LEAP ON':'JUMP';}
// ---------- settings UI (title Options + pause menu) ----------
function segButtons(el,opts,cur,cls,onPick){if(!el)return;if(!el.children.length)opts.forEach(([v,l])=>{const b=document.createElement('button');b.className=cls;b.textContent=l;b.dataset.v=v;b.addEventListener('click',()=>{onPick(v);try{uiSound('ok');}catch(e){}});el.appendChild(b);});
  [...el.children].forEach(b=>b.classList.toggle('on',b.dataset.v===cur));}
function syncQualityUI(){const qo=[['auto','AUTO'],['low','LOW'],['medium','MEDIUM'],['high','HIGH']],to=[['auto','AUTO'],['on','ON'],['off','OFF']];
  segButtons($('opQ'),qo,QUAL.pref,'',setQualityPref);segButtons($('pzQ'),qo,QUAL.pref,'btn',setQualityPref);
  segButtons($('opT'),to,TOUCH.pref,'',setTouchPref);segButtons($('pzT'),to,TOUCH.pref,'btn',setTouchPref);
  const n=$('opQnow');if(n)n.textContent=QUAL.pref==='auto'?`Auto picked ${QUAL.level.toUpperCase()} for this device.`:'';const f=$('opF');if(f)f.textContent=QUAL.showFps?'ON':'OFF';$('fpsc').style.display=QUAL.showFps?'block':'none';}
$('opF').addEventListener('click',()=>{QUAL.showFps=!QUAL.showFps;ls('puspin-fps',QUAL.showFps?'1':'0');syncQualityUI();});
$('tcRotOk').addEventListener('click',()=>{ls('puspin-rot-ok','1');checkRotate();});
addEventListener('resize',checkRotate);
// ---------- boot ----------
QUAL.pref=ls('puspin-quality')||'auto';QUAL.showFps=ls('puspin-fps')==='1';TOUCH.pref=ls('puspin-touch')||'auto';
applyQuality(QUAL.pref==='auto'?guessLevel():QUAL.pref,true);applyTouch();
(function perfLoop(){let last=performance.now();(function f(now){requestAnimationFrame(f);const dt=Math.min(.25,(now-last)/1000);last=now;qualityTick(dt);touchTick(dt);})(last);})();
