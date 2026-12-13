// ================= TITLE MENU =================
// Main menu shown after the loading screen: PLAY / HOW TO PLAY / STORY / OPTIONS / CREDITS.
// Keyboard (arrows/WASD + Enter, Esc to go back) and mouse. The live city renders behind it.
LOAD.syncDone=true;
function uiSound(kind){if(!AC||muted)return;const f={move:660,ok:880,back:440,start:523}[kind]||660;
  if(kind==='start'){osc('triangle',523,523,.12,.05,0,3200,1);osc('triangle',784,784,.18,.05,.1,3200,1);osc('triangle',1046,1046,.3,.04,.2,3200,1);return;}
  osc('square',f,f*(kind==='back'?.8:1.25),.06,.025,0,2600,1);}
const MENU={i:0,items:[...document.querySelectorAll('#tmMenu .tm-item')],panel:null,active:false};
function menuSel(i,snd){i=(i+MENU.items.length)%MENU.items.length;if(snd&&i!==MENU.i)uiSound('move');MENU.i=i;
  MENU.items.forEach((b,k)=>b.classList.toggle('sel',k===i));MENU.items[i].focus({preventScroll:true});}
function menuOpen(name){document.querySelectorAll('.tm-panel').forEach(p=>p.classList.toggle('open',p.id==='pn-'+name));MENU.panel=name;uiSound('ok');if(name==='opts')syncOpts();}
function menuClose(){if(!MENU.panel)return false;document.querySelectorAll('.tm-panel').forEach(p=>p.classList.remove('open'));MENU.panel=null;uiSound('back');menuSel(MENU.i);return true;}
function showTitle(){const s=$('start');MENU.cam=[CAM.yaw,CAM.pitch,CAM.dist];s.classList.remove('hidden');MENU.active=true;G.paused=true;setTimeout(()=>menuSel(0),60);}
MENU.items.forEach((b,k)=>{b.addEventListener('mouseenter',()=>menuSel(k,true));
  if(b.dataset.panel)b.addEventListener('click',()=>{menuSel(k);MENU.panel===b.dataset.panel?menuClose():menuOpen(b.dataset.panel);});});
$('go').addEventListener('click',()=>{MENU.active=false;menuClose();document.body.classList.remove('menu');if(MENU.cam)[CAM.yaw,CAM.pitch,CAM.dist]=MENU.cam;},true);
addEventListener('keydown',e=>{if(!MENU.active||G.started)return;const c=e.code;
  if(c==='ArrowUp'||c==='KeyW'){e.preventDefault();if(!MENU.panel)menuSel(MENU.i-1,true);}
  else if(c==='ArrowDown'||c==='KeyS'){e.preventDefault();if(!MENU.panel)menuSel(MENU.i+1,true);}
  else if(c==='Enter'||c==='Space'){if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.tm-panel'))return;e.preventDefault();if(!e.repeat)MENU.items[MENU.i].click();}
  else if(c==='Escape'||c==='Backspace'){e.preventDefault();menuClose();}});
// ---- options panel mirrors the pause-menu settings
const opPx=$('opPx');pxBtns.forEach(b=>{const o=document.createElement('button');o.textContent=b.textContent;o.dataset.pxp=b.dataset.px;
  o.addEventListener('click',()=>{setPx(+b.dataset.px);uiSound('ok');syncOpts();});opPx.appendChild(o);});
document.querySelectorAll('.op-btn[data-proxy]').forEach(o=>o.addEventListener('click',()=>{$(o.dataset.proxy).click();uiSound('ok');syncOpts();}));
function syncOpts(){document.querySelectorAll('.op-btn[data-proxy]').forEach(o=>{o.textContent=$(o.dataset.proxy).textContent.split(':').pop().trim().toUpperCase();});
  opPx.querySelectorAll('button').forEach(o=>o.classList.toggle('on',+o.dataset.pxp===RT_H));}
// ---- slow cinematic orbit of the street behind the menu
(function menuCam(){let last=performance.now();(function f(now){requestAnimationFrame(f);const dt=Math.min(.1,(now-last)/1000);last=now;
  if(MENU.active&&!G.started){CAM.yaw+=dt*.045;CAM.pitch+=(.12-CAM.pitch)*dt;CAM.dist+=(4.2-CAM.dist)*dt*.8;}})(last);})();
