// ================= QUIET HUD (v0.5.1) =================
// Panels show only while they matter: paws with heat, tansan after it changes, weather/rep after a change,
// and the objective card dims while nothing is happening.
const QH={cash:'',cashT:0,wx:'',wxT:6,obj:'',objT:0};
function hudQuiet(dt){if(!G.started)return;
  const over=G.paused||!!G.overlay;
  $('paws').classList.toggle('show',G.wanted>0);
  const c=G.tansan+'/'+G.treats;if(c!==QH.cash){if(QH.cash)QH.cashT=4.5;QH.cash=c;}QH.cashT-=dt;
  $('cash').classList.toggle('show',QH.cashT>0||over);
  const w=$('wxb').textContent+'|'+$('repb').textContent+'|'+$('dname').textContent;if(w!==QH.wx){QH.wx=w;QH.wxT=5;}QH.wxT-=dt;
  $('badge').classList.toggle('show',QH.wxT>0||over);
  const o=$('oname').textContent+'|'+$('oprog').textContent;if(o!==QH.obj){QH.obj=o;QH.objT=8;}QH.objT-=dt;
  const near=parseFloat($('dist').textContent)<15;
  $('obj').classList.toggle('idle',QH.objT<=0&&!near&&!over);}
