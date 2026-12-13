// ================= HUD =================
const pawsEl=$('paws');pawsEl.innerHTML=Array(5).fill('<svg viewBox="0 0 24 24"><use href="#paw"/></svg>').join('');
const pawSv=[...pawsEl.children];
let toastT=0;const toastQ=[];
function toast(msg,urgent){toastQ.push({msg,urgent});G.lastToast=G.time;}
function pumpToast(dt){const el=$('toast');if(toastT>0){toastT-=dt;if(toastT<=0)el.classList.remove('show');return;}if(toastQ.length&&!el.classList.contains('show')){const q=toastQ.shift();$('toastt').textContent=q.msg;el.style.borderLeftColor=q.urgent?'var(--amber)':'var(--pink)';el.classList.add('show');toastT=q.urgent?4:6;sfx.chime();}}
let bannerT=0;const bannerQ=[];
function banner(a,b,district){bannerQ.push({a,b,district});}
function pumpBanner(dt){const el=$('banner');if(bannerT>0){bannerT-=dt;if(bannerT<=0)el.classList.remove('show');return;}if(bannerQ.length){const q=bannerQ.shift();$('b1').textContent=q.a;$('b2').textContent=q.b;el.classList.toggle('district',!!q.district);el.classList.add('show');bannerT=q.district?3.6:2.6;}}
const SUBZ=[[-40,-14,'Sari-Sari Row'],[-14,0,'Jeepney Stop'],[0,20,'Fishball Corner'],[20,35,'Gate Alley'],[35,58,'High Street Café Strip'],[58,82,'Art Walk'],[82,105,'Pocket Park & Footbridge'],[105,126,'Jollijeep Row'],[126,153,'Paseo Block'],[153,180,'Ayala Towers']];
const hudCache={};
function setT(id,txt){if(hudCache[id]!==txt){hudCache[id]=txt;$(id).textContent=txt;}}
function updHUD(dt){
  const d=distOf(P.pos.x,P.pos.z);const Lp=legacyOf(P.pos);
  if(d!==G.dist){G.dist=d;}
  setT('dname',DIST[d].name);
  const hh=Math.floor(G.clock/60)%24,mm=Math.floor(G.clock%60);setT('clock',`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`);
  {const c=G.clock%1440;setT('clockl',c<5*60?'HATINGGABI':c<11*60?'UMAGA':c<13*60?'TANGHALI':c<17*60?'HAPON':c<18*60+15?'GOLDEN HOUR':c<19*60?'TAKIPSILIM':'GABI');}
  setT('tansan',String(G.tansan));setT('treats',String(G.treats));
  pawSv.forEach((s,i)=>s.classList.toggle('on',i<G.wanted));pawsEl.classList.toggle('chase',G.chased);
  // subzone toast
  let szn=inRect(P.pos,PIECE.T)?'Embo Barangay Street':inRect(P.pos,PIECE.B)?'Bonifacio High Street':inRect(P.pos,PIECE.M)?'Ayala Avenue':NAMED.reduce((b,n)=>{const q=Math.hypot(P.pos.x-n[1],P.pos.z-n[2]);return q<b[0]?[q,n[0]]:b;},[1e9,''])[1];const sz=[0,0,szn];if(sz&&sz[2]!==G.subzone){const first=!G.subzone;G.subzone=sz[2];
    if(!first&&G.time-G.lastToast>6){const q=QI(G.pinned);toast(`NOW ENTERING ${sz[2].toUpperCase()}${q&&!q.done?' — REMINDER: '+q.hint:''}`);}}
  // pinned card
  const q=QI(G.pinned);
  if(q&&!q.done){const kind=q.cat==='job'?'STREET JOB':q.cat==='side'?'LANDMARK CHALLENGE':'DAILY CAT TASK';const ke=$('okind');if(hudCache.okc!==q.cat){hudCache.okc=q.cat;ke.className='k px '+q.cat;$('obj').style.borderLeftColor=q.cat==='main'?'var(--amber)':q.cat==='side'?'var(--cyan)':'var(--pink)';}
    setT('okind',kind+(q.d>=0?' · '+DIST[q.d].short.toUpperCase():''));setT('oname',q.name);
    let pr=`${q.prog}/${q.goal} ${q.unit}`+(q.timeLeft>0?` · ${Math.floor(q.timeLeft/60)}:${String(Math.floor(q.timeLeft%60)).padStart(2,'0')}`:'');if(q.id==='m5')pr=`${q.prog}% ZOOMIES METER`;if(q.id==='t3'&&G.capsFound>=3)pr='3/3 SHINY TANSAN · DELIVER TO BGC GATE';if(q.d>=0&&!G.unlocked[q.d])pr='LOCKED · clear the previous district';setT('oprog',pr);
    const tp=q.tgt();if(tp){const dx=tp.x-P.pos.x,dz=tp.z-P.pos.z,dy=(tp.y||0)-P.pos.y;setT('dist',Math.round(Math.hypot(dx,dz,dy))+'m');
      const fx=-Math.sin(CAM.yaw),fz=-Math.cos(CAM.yaw),rx=Math.cos(CAM.yaw),rz=-Math.sin(CAM.yaw);const a=Math.atan2(dx*rx+dz*rz,dx*fx+dz*fz);$('arrow').style.transform=`rotate(${a}rad)`;$('arrow').style.opacity=1;}
    else{setT('dist','ANYWHERE');$('arrow').style.opacity=.25;}}
  else{setT('okind','FREE ROAM');setT('oname',G.finished?'Hari ng Metro':'All caught up');setT('oprog','Press [J] to pin a task');setT('dist','--');}
  // zoom meter
  const zq=QI('m5');const showZ=d===2&&G.unlocked[2]&&!zq.done;$('zoom').style.display=showZ?'block':'none';if(showZ){setT('zoomv',zq.prog+'%');$('zoomb').style.width=zq.prog+'%';}
  // idle reminder
  if(q&&!q.done&&G.time-G.lastProg>75&&G.time-G.lastToast>40){toast(`REMINDER: ${q.hint} — Press [J] for all tasks`);G.lastProg=G.time;}
  // nap bar
  const nb=$('napbar');if(P.napHold>.05&&!P.napping){nb.style.display='block';$('napi').style.width=(P.napHold/3*100)+'%';}else nb.style.display='none';
  // context pill
  const L=interactables();const pills=[];
  if(L.length)pills.push(['E',L[0].label,1]);
  if(onSunSpot()&&!P.napping)pills.push(['F','HAPON NAP',1]);else if(P.napping)pills.push(['WASD','WAKE UP',1]);
  if(nearPed()||onHari())pills.push(['V',onHari()?'VICTORY MEOW':'MEOW',1]);
  const zoomZone=d===2&&inRect(P.pos,PIECE.M)&&Lp.x>125&&Lp.x<153&&Lp.z<1&&Lp.z>-20&&!zq.done;if(zoomZone)pills.push(['SHIFT','ZOOMIES',1]);
  if(nearStoppedVeh()&&P.onGround)pills.push(['SPACE','LEAP ON',1]);if(WATER.deep)pills.push(['!','DEEP WATER',1]);
  {const st=$('stam');if(WATER.stamina<99.5||WATER.inWater){st.style.display='block';$('stami').style.width=WATER.stamina+'%';}else st.style.display='none';}
  if(!pills.length&&G.time<90){pills.push(['E','SWIPE',0],['V','MEOW',0],['SHIFT','ZOOMIES',0]);}
  const html=pills.map(([k,l,h])=>`<div class="pl${h?' hot':''}"><b>[${k}]</b>${l}</div>`).join('');if(hudCache.pill!==html){hudCache.pill=html;$('pill').innerHTML=html;}
}

