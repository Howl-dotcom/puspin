// ================= GAME STATE / QUESTS =================
const G={tansan:0,treats:0,unlocked:[true,false,false],reveal:[1,0,0],revealAnim:[0,0,0],capsFound:0,wanted:0,wantedPeak:0,lastSeen:-99,decay:0,chased:false,
  pinned:null,lastProg:0,lastToast:-99,time:0,clock:20*60,zoomAcc:0,zoomLastA:null,zoomIdle:0,paused:true,overlay:null,dist:0,subzone:'',finished:false};
const v=(x,y,z)=>new V3(x,y,z);
const Q=[
 {id:'t1',d:0,cat:'side',name:'Fishball Heist',goal:1,unit:'FISHBALL SKEWER',hint:'Wait for Kuya Ben to turn away, hop onto the fishball cart counter and press [E] to swipe a skewer.',tgt:()=>v(6,1,4.9)},
 {id:'t2',d:0,cat:'side',name:'Yero Roof King',goal:1,unit:'HIGHEST ROOFTOP',hint:'Climb the softdrink crates behind the jeepney, onto its roof, then the red awning, the balcony, and the tall yero roof.',tgt:()=>P.pos.y<1.5?v(-3.4,1,-2.5):v(-8,5.2,-10.5)},
 {id:'t3',d:0,cat:'side',name:'Checkpoint Hustle',goal:3,unit:'SHINY TANSAN',hint:'Find 3 shiny bottle caps hidden in the alleys and on the tricycle, then follow the street west and deliver them to the C-5 checkpoint into BGC.',tgt:()=>{if(G.capsFound>=3)return v(-60,0,0);return nearest(caps.filter(c=>!c.got).map(c=>c.pos));}},
 {id:'t4',d:0,cat:'side',name:'Monobloc Menace',goal:3,unit:'MONOBLOC CHAIRS',hint:'Knock over 3 plastic monobloc chairs outside the sari-sari store with [E].',tgt:()=>nearest(chairs.filter(c=>!c.down).map(c=>c.pos))},
 {id:'t5',d:0,cat:'side',name:'Hapon Nap',goal:1,unit:'SUNNY NAP',hint:'Find the warm sunny spot on the jeepney hood and hold [F] for 3 seconds.',tgt:()=>v(-10.4,1.35,-2.5)},
 {id:'t6',d:0,cat:'side',name:'Dry Paws Crossing',goal:1,unit:'DRY CROSSING',hint:'During a Bagyo flood, get from Embo into BGC without touching deep water: hop the jersey barriers and stalled truck to the C-5 overpass. (Needs BGC unlocked; Esc → Weather → Bagyo.)',tgt:()=>v(GATEPTS[0][0]+16,0,6)},
 {id:'b1',d:1,cat:'side',name:'High Street Acrobat',goal:4,unit:'PARKOUR RINGS',hint:'Hit the glowing rings in order: café umbrella, art sculpture, then both skywalk ledges.',tgt:()=>{const r=rings.find(r=>!r.got);return r?r.pos:null;}},
 {id:'b2',d:1,cat:'side',name:'Croissant Caper',goal:1,unit:'CROISSANT',hint:'Sneak onto the café table while Waiter Migs is busy and press [E] to swipe the croissant.',tgt:()=>toW(52,.75,7)},
 {id:'b3',d:1,cat:'side',name:'Overpass Crossing',goal:1,unit:'FOOTBRIDGE GATE',hint:'Climb the footbridge stairs and reach the Makati gate on the elevated deck.',tgt:()=>toW(103,4.55,0)},
 {id:'b4',d:1,cat:'side',name:'Friendly Stray',goal:3,unit:'PEDESTRIANS CHARMED',hint:'Walk up to strolling pedestrians in BGC and press [V] to meow for pets and bonus tansan.',tgt:()=>nearest(peds.filter(p=>p.d==1&&!p.charmed).map(p=>p.pos))},
 {id:'b5',d:1,cat:'side',name:'Laser Chase',goal:3,unit:'LASER POUNCES',hint:'Chase the red laser dot in the BGC pocket park and pounce on it.',tgt:()=>laser.position},
 {id:'m1',d:2,cat:'side',name:'Jollijeep Raid',goal:1,unit:'FRIED CHICKEN',hint:'Hop on the Jollijeep counter while Ate Lorna looks away and press [E] to swipe fried chicken.',tgt:()=>toW(116,1,8)},
 {id:'m2',d:2,cat:'side',name:'Billboard Ascent',goal:1,unit:'BILLBOARD PLATFORM',hint:'Climb the stacked AC units and yellow scaffolding, cross the roof, and reach the LED billboard catwalk.',tgt:()=>P.pos.y<5.5?toW(153.2,0,-14.9):toW(166,8.3,-22.3)},
 {id:'m3',d:2,cat:'side',name:'Hari ng Metro',goal:1,unit:'VICTORY MEOW',hint:'From the billboard catwalk, hop up the skyscraper ledges to the pink flag and press [V].',tgt:()=>toW(170.6,14.2,-11.2)},
 {id:'m4',d:2,cat:'side',name:'Caffeine Chaos',goal:4,unit:'ICED COFFEES',hint:'Knock 4 iced coffee cups off the outdoor office tables with [E].',tgt:()=>{const c=cups.find(c=>!c.down);return c?c.g.position:null;}},
 {id:'m5',d:2,cat:'side',name:'Rush Hour Zoomies',goal:100,unit:'% ZOOMIES',hint:'Hold [SHIFT] and sprint a full continuous lap around the Paseo office block.',tgt:()=>toW(139,0,-2.5)},
 {id:'x1',d:-1,cat:'daily',name:'Vocal Warm-up',goal:5,unit:'MEOWS',hint:'Meow [V] 5 times anywhere. Practice makes purr-fect.',tgt:()=>null},
 
 {id:'x3',d:-1,cat:'daily',name:'Great Escape',goal:1,unit:'2-PAW CHASE ESCAPED',hint:'Get to 2+ wanted paws, then shake them off by hiding on rooftops or in alleys.',tgt:()=>null},
];
Q.forEach(q=>{q.prog=0;q.done=false;});
const QI=id=>Q.find(q=>q.id===id)||JOBS.find(j=>j.id===id);
function nearest(list){let b=null,bd=1e9;for(const p of list){const d=p.distanceTo(P.pos);if(d<bd){bd=d;b=p;}}return b;}
const REWARD={main:50,side:30,daily:15,job:40};
function addProg(id,n=1){const q=QI(id);if(!q||q.done)return;if(q.d>=0&&!G.unlocked[q.d])return;q.prog=Math.min(q.goal,q.prog+n);G.lastProg=G.time;
  if(q.prog>=q.goal&&id!=='t3')complete(q);else{if(id!=='m5')sfx.tick();}refreshDrawer();}
function complete(q){if(q.done)return;q.done=true;q.prog=q.goal;const r=REWARD[q.cat];G.tansan+=r;
  banner(q.cat==='job'?'STREET JOB DONE!':q.cat==='side'?'CHALLENGE COMPLETE!':'TASK COMPLETE!',`${q.name.toUpperCase()}  +${r} TANSAN`);sfx.jingle();
  emit(ICON.star,P.pos.clone().add(v(0,.8,0)),8,2);
  if(G.pinned===q.id)autoPin();
  if(q.cat==='job')jobDone(q);
  if(q.d>=0&&q.cat==='main'){const all=Q.filter(x=>x.d===q.d&&x.cat==='main').every(x=>x.done);if(all){if(q.d<2)setTimeout(()=>unlockDistrict(q.d+1),2600);else setTimeout(finale,2600);}}
  refreshDrawer();}
function autoPin(){{const js=JOBS.filter(x=>!x.done);if(js.length){const dd=j=>{const p=j.tgt();return p?Math.hypot(p.x-P.pos.x,p.z-P.pos.z):1e9;};G.pinned=js.sort((a,b)=>dd(a)-dd(b))[0].id;return;}}const order=[...Q.filter(q=>q.cat==='main'),...Q.filter(q=>q.cat==='side'),...Q.filter(q=>q.cat==='daily')];
  const nq=order.find(q=>!q.done&&(q.d<0||G.unlocked[q.d])&&(q.cat!=='main'||true));G.pinned=nq?nq.id:null;}
function unlockDistrict(d){if(G.unlocked[d])return;G.unlocked[d]=true;G.revealAnim[d]=.0001;G.reveal[d]=0;const gt=gates[d-1];gt.opening=true;
  banner('NEW DISTRICT UNLOCKED',DIST[d].name+' · CLOUDS DISPERSING',true);sfx.unlock();
  const q=QI(G.pinned);if(!q||q.done||q.cat!=='main')autoPin();
  setTimeout(()=>toast(`The clouds over ${DIST[d].short} have parted! The ${d==1?'C-5 checkpoint west of the street':'EDSA checkpoint at McKinley Rd'} is open — press [M] to see the new zone.`),3600);refreshDrawer();}
function finale(){G.finished=true;banner('HARI NG METRO!','TAGUIG · BGC · MAKATI CLEARED',true);sfx.unlock();setTimeout(()=>toast('All three districts are yours, Your Majesty. Side quests and daily tasks are still open — press [J].'),4200);}

// wanted
function addWanted(n,why){const before=G.wanted;G.wanted=Math.min(5,G.wanted+n);G.wantedPeak=Math.max(G.wantedPeak,G.wanted);G.lastSeen=G.time;G.decay=0;if(G.wanted>before)sfx.alert();}
const ALLEYS=[[-27,-24,-17,-6.5],[17,21,-17,-7],[-40,35,-30,-17]];
function hidden(){if(P.pos.y>2.2||P.napping)return true;for(const [a,b,c,d] of ALLEYS)if(P.pos.x>a&&P.pos.x<b&&P.pos.z>c&&P.pos.z<d)return true;return false;}
function shoo(from,msg,penalty=0){const d=P.pos.clone().sub(from);d.y=0;d.normalize();P.vel.set(d.x*6,5,d.z*6);P.onGround=false;P.stun=.6;P.napping=false;P.napHold=0;sfx.shoo();
  if(penalty){G.tansan=Math.max(0,G.tansan-penalty);}addWanted(1);toast(msg,true);}

