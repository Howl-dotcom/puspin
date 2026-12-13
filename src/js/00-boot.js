// ================= BOOT / LOADING SCREEN =================
// Tracks real loading work (world build + every .glb parsed through glbParse) and drives the
// progress bar on #boot. When everything is in, shows PRESS ANY KEY, then hands off to the title menu.
document.body.classList.add('menu');
const LOAD={pending:0,total:0,done:0,syncDone:false,ready:false,shown:.04,t0:performance.now(),
  begin(){this.pending++;this.total++;},end(){this.pending=Math.max(0,this.pending-1);this.done++;}};
const BOOT_TIPS=[
  'Wait for a jeepney to stop for passengers, then press SPACE beside it to leap onto the roof and ride.',
  'When the habagat rolls in, the esteros rise. Stay on benches, roofs and footbridges to keep your paws dry.',
  'Tinderas love a polite meow. Press V near people. Some of them have tuyo.',
  'Street jobs change with the weather, the traffic and who is around. Check the job board with J.',
  'Hold F in a warm sunny spot for a hapon nap. Napping restores your zoomies.',
  'Finish three street jobs in a district to earn the Street Rep that opens the next checkpoint.',
  'Shift for zoomies. Daga are fast, but a sprinting puspin is faster.',
  'Lost? Press M for the world map. Locked districts stay hidden under the clouds.'];
const BOOT_STATUS=[[.0,'Building Metro Manila…'],[.5,'Waking up the jeepney drivers…'],[.65,'Frying fishballs…'],[.8,'Checking the PAGASA forecast…'],[.92,'Herding the stray cats…']];
(function bootUI(){
  const $b=id=>document.getElementById(id),boot=$b('boot');let tip=(Math.random()*BOOT_TIPS.length)|0,tipT=0,last=performance.now();
  $b('btTip').textContent=BOOT_TIPS[tip];
  function tick(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(!boot.isConnected)return;requestAnimationFrame(tick);
    const go=$b('go'),assets=LOAD.total?LOAD.done/LOAD.total:0;
    let target=LOAD.syncDone?.45+.5*assets:.3;if(LOAD.syncDone&&!LOAD.pending&&go&&!go.disabled)target=1;
    LOAD.shown+=(target-LOAD.shown)*(1-Math.exp(-dt*(target>=1?7:3)));if(target>=1&&LOAD.shown>.995)LOAD.shown=1;
    $b('btFill').style.transform=`scaleX(${Math.max(.04,LOAD.shown).toFixed(3)})`;$b('btPct').textContent=Math.round(LOAD.shown*100)+'%';
    if(!LOAD.ready){let st=BOOT_STATUS[0][1];for(const [p,s] of BOOT_STATUS)if(LOAD.shown>=p)st=s;$b('btStatus').textContent=st;}
    if(!LOAD.ready&&LOAD.shown>=1&&now-LOAD.t0>1800){LOAD.ready=true;window.__bootReady=true;boot.classList.add('ready');$b('btStatus').textContent='Ready';}
    tipT+=dt;if(tipT>5.5){tipT=0;const el=$b('btTip');el.style.opacity=0;setTimeout(()=>{tip=(tip+1)%BOOT_TIPS.length;el.textContent=BOOT_TIPS[tip];el.style.opacity=1;},400);}}
  requestAnimationFrame(tick);
  function dismiss(e){if(!LOAD.ready||boot.classList.contains('out'))return;if(e&&e.preventDefault)e.preventDefault();
    try{initAudio();if(AC&&AC.state==='suspended')AC.resume();uiSound('start');}catch(err){}
    boot.classList.add('out');setTimeout(()=>{boot.remove();},750);
    setTimeout(()=>{if(typeof showTitle==='function')showTitle();},250);
    removeEventListener('keydown',dismiss,true);removeEventListener('pointerdown',dismiss,true);}
  addEventListener('keydown',dismiss,true);addEventListener('pointerdown',dismiss,true);
})();
