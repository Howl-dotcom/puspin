// ================= INTERACTIONS =================
function interactables(){const L=[];const p=P.pos;const hd=(x,z)=>Math.hypot(p.x-x,p.z-z);
  if(!QI('t1').done&&p.y>.8&&hd(6.1,4.9)<1.1)L.push({k:'E',label:'SWIPE FISHBALL',d:hd(6.1,4.9),act:()=>stealFrom(vendorFB,'t1','fishball')});
  for(const c of chairs)if(!c.down&&hd(c.pos.x,c.pos.z)<.95&&p.y<1.2)L.push({k:'E',label:'KNOCK MONOBLOC',d:hd(c.pos.x,c.pos.z),act:()=>knockChair(c)});
  if(G.capsFound>=3&&!QI('t3').done&&hd(-60,0)<3.5)L.push({k:'E',label:'DELIVER TANSAN',d:hd(-60,0),act:deliverCaps});
  if(G.unlocked[1]&&!QI('b2').done&&p.y>.6&&hd(croissant.position.x,croissant.position.z)<.9)L.push({k:'E',label:'SWIPE CROISSANT',d:hd(croissant.position.x,croissant.position.z),act:()=>stealFrom(waiter,'b2','croissant')});
  if(G.unlocked[2]&&!QI('m1').done&&p.y>.8&&hd(vendorJJ.look.x,vendorJJ.look.z)<1.1)L.push({k:'E',label:'SWIPE CHICKEN',d:hd(vendorJJ.look.x,vendorJJ.look.z),act:()=>stealFrom(vendorJJ,'m1','chicken')});
  for(const c of cups)if(!c.down&&hd(c.g.position.x,c.g.position.z)<1.1&&p.y>.2&&p.y<1.6)L.push({k:'E',label:'SWAT ICED COFFEE',d:hd(c.g.position.x,c.g.position.z),act:()=>knockCup(c)});
  jobInteractables(L);chaosInteractables(L);raceInteractables(L);L.sort((a,b)=>a.d-b.d);return L;}
function onSunSpot(){return Math.hypot(P.pos.x+10.4,P.pos.z+2.5)<.8&&P.pos.y>1.2&&P.pos.y<1.6;}
function onHari(){const p=legacyOf(P.pos);return p.x>169.2&&p.x<172.1&&p.z>-12.6&&p.z<-9.9&&p.y>14.1;}
function nearPed(){return peds.some(p=>p.pos.distanceTo(P.pos)<3.5);}
function stealFrom(w,qid,what){P.swipeT=.35;sfx.swipe();
  if(w.state==='watch'&&seesCat(w,5)){shoo(w.pos,`${w.name} caught you red-pawed! Wait until they turn away.`);return;}
  if(what==='fishball'){const kids=fishballs.children;for(let i=0;i<3&&kids.length;i++)fishballs.remove(kids[kids.length-1]);}
  if(what==='croissant')croissant.visible=false;if(what==='chicken')chicken.forEach(c=>c.visible=false);
  G.treats++;emit(ICON.star,P.pos.clone().add(v(0,.6,0)),5);addWanted(1);addProg(qid);}
function knockChair(c){P.swipeT=.35;sfx.swipe();c.down=true;c.t=0;c.col.on=false;sfx.clatter();addWanted(1);addProg('t4');}
function knockCup(c){P.swipeT=.35;sfx.swipe();c.down=true;c.t=0;const d=c.g.position.clone().sub(P.pos);d.y=0;d.normalize();c.vx=d.x*2;c.vz=d.z*2;c.vy=2;setTimeout(()=>sfx.clatter(),350);addWanted(1);addProg('m4');}
function deliverCaps(){sfx.pickup();G.tansan+=15;complete(QI('t3'));}
function seesCat(w,range){const d=P.pos.clone().sub(w.pos);const dist=Math.hypot(d.x,d.z);if(dist>range)return false;const a=Math.atan2(d.x,d.z);return Math.abs(angDiff(a,w.yaw))<.9;}
function meow(){jobMeow();P.meowT=.5;sfx.meow(rr(.92,1.1));emit(ICON.heart,P.pos.clone().add(v(0,.7,0)),1,.3);addProg('x1');
  for(const p of peds)if(p.pos.distanceTo(P.pos)<3.5){p.state='pet';p.petT=3.5;emit(ICON.heart,p.pos.clone().add(v(0,1.9,0)),4);if(!p.charmed){p.charmed=true;G.tansan+=5;if(p.d===1)addProg('b4');if(rnd()<.5)G.treats++;}}
  // a meow from a distance lures a watching vendor to glance the other way
  for(const w of watchers){const d=w.pos.distanceTo(P.pos);if(d>4.5&&d<9&&w.state==='watch'&&w.susp<.3){w.state='away';w.t=rr(2.5,3.2);}}
  if(onHari()&&G.unlocked[2])addProg('m3');}

linearizeBasics();

