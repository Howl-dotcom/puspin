// ================= OVERLAYS =================
function openOverlay(name){closeOverlay(true);G.overlay=name;$(name).classList.add('open');if(name==='map'){mapSize();MV.cx=(WB.x0+WB.x1)/2;MV.cz=(WB.z0+WB.z1)/2;MV.z=clamp(Math.min((innerHeight-160)/(WB.z1-WB.z0),(innerWidth-40)/(WB.x1-WB.x0)),1.2,9);}if(name==='drawer')refreshDrawer();}
function closeOverlay(silent){if(G.overlay){$(G.overlay).classList.remove('open');}G.overlay=null;$('mtip').style.display='none';for(const k in keys)keys[k]=false;}
function refreshDrawer(){if(G.overlay!=='drawer')return;const cats=[['job','STREET JOBS · LIVE',`Street Rep — ${DIST.map((D,i)=>D.short+' '+'★'.repeat(Math.min(REP[i],REP_NEED))+'☆'.repeat(Math.max(0,REP_NEED-REP[i]))).join(' · ')}. Finish ${REP_NEED} jobs in a district to open its next checkpoint.`],['side','LANDMARK CHALLENGES','Hand-built set pieces — optional, bonus tansan'],['daily','DAILY CAT TASKS','Resets every sunrise']];
  let h='';for(const [c,lab,sub] of cats){h+=`<div class="cat ${c} px"><i>${lab}</i><span style="font-family:Pixelify Sans;font-size:12px;opacity:.6">${sub}</span></div>`;
    for(const d of[-1,0,1,2]){const qs=[...JOBS,...Q].filter(q=>q.cat===c&&q.d===d&&!(q.cat==='job'&&q.done));if(!qs.length)continue;if(d>=0)h+=`<div style="font-size:12px;opacity:.6;margin:8px 0 4px">${DIST[d].name}${G.unlocked[d]?'':' · 🔒 LOCKED'}</div>`;
      for(const q of qs){const lock=q.d>=0&&!G.unlocked[q.d];const pr=(q.id==='m5'?q.prog+'%':`${q.prog}/${q.goal}`)+(q.timeLeft>0?` · ${Math.ceil(q.timeLeft)}s`:'');
        h+=`<button class="qi${q.done?' done':''}${lock?' lock':''}${q.id===G.pinned?' pin':''}" data-q="${q.id}"><span class="ck">${q.done?'✓':''}</span><span><div class="t">${q.name}</div><div class="ds">${lock?'Clear the previous district to unlock.':q.hint}</div></span><span class="pr">${q.id===G.pinned?'📌 ':''}${pr}</span></button>`;}}}
  $('qlist').innerHTML=h;}
$('qlist').addEventListener('click',e=>{const b=e.target.closest('.qi');if(!b)return;const q=QI(b.dataset.q);if(!q||q.done||(q.d>=0&&!G.unlocked[q.d]))return;G.pinned=q.id;sfx.tick();refreshDrawer();toast(`PINNED: ${q.name} — ${q.hint}`);});
$('obj').addEventListener('click',()=>openOverlay('drawer'));$('qbJ').addEventListener('click',()=>openOverlay('drawer'));
$('qbM').addEventListener('click',()=>openOverlay('map'));mmc.addEventListener('click',()=>openOverlay('map'));$('mapx').addEventListener('click',()=>closeOverlay());
$('drawer').addEventListener('click',e=>{if(e.target.id==='drawer')closeOverlay();});
$('resume').addEventListener('click',()=>closeOverlay());
$('bloomb').addEventListener('click',()=>{bloomOn=!bloomOn;$('bloomb').textContent='Bloom: '+(bloomOn?'on':'off');});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');});
const pxBtns=[...document.querySelectorAll('[data-px]')];
function setPx(v){RT_H=v;resize();postMat.uniforms.uPix.value=v?1:0;pxBtns.forEach(b=>b.classList.toggle('on',+b.dataset.px===v));try{localStorage.setItem('puspin-px2',v)}catch(e){}}
pxBtns.forEach(b=>b.addEventListener('click',()=>setPx(+b.dataset.px)));
{let s=null;try{s=localStorage.getItem('puspin-px2')}catch(e){}setPx(s!==null&&!isNaN(+s)?+s:0);}
document.querySelectorAll('[data-dbg]').forEach(b=>b.addEventListener('click',()=>debug(b.dataset.dbg)));
function tp(x,y,z){P.pos.set(x,y,z);P.vel.set(0,0,0);CAM.tgt.set(x,y+.55,z);G.subzone='';}
function debug(k){
  if(k==='u1')unlockDistrict(1);if(k==='u2'){unlockDistrict(1);unlockDistrict(2);}
  if(k==='t0')tp(-30,0,0);if(k==='t1'){unlockDistrict(1);const b=toW(38,0,0);tp(b.x,0,b.z);}if(k==='t2'){unlockDistrict(1);unlockDistrict(2);const m=toW(108,0,0);tp(m.x,0,m.z);}
  if(k==='t3'){unlockDistrict(1);unlockDistrict(2);const h=toW(170.6,14.2,-11.2);tp(h.x,h.y,h.z);}
  if(k==='cl'){const d=G.unlocked[2]?2:G.unlocked[1]?1:1;G.reveal[d]=0;G.revealAnim[d]=.0001;closeOverlay();setTimeout(()=>openOverlay('map'),50);return;}
  if(k==='wa')addWanted(1);if(k==='wc'){G.wanted=0;G.wantedPeak=0;}
  if(k==='cm'){const q=QI(G.pinned);if(q&&!q.done){if(q.d>=0&&!G.unlocked[q.d])unlockDistrict(q.d);complete(q);}}
  if(k==='nj'){jobSpawnT=0;const live=JOBS.filter(j=>!j.done);if(live.length>=3)removeJob(live[0]);}if(k==='rs'){location.reload();return;}
  closeOverlay();}
addEventListener('keydown',e=>{if(G.paused&&!G.started)return;
  if(e.code==='Escape'){if(G.overlay)closeOverlay();else openOverlay('pause');}
  else if(e.code==='KeyM'){G.overlay==='map'?closeOverlay():openOverlay('map');}
  else if(e.code==='Tab'||e.code==='KeyJ'){G.overlay==='drawer'?closeOverlay():openOverlay('drawer');}});
addEventListener('resize',()=>{if(G.overlay==='map')mapSize();});

