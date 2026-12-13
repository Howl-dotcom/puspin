// ================= MAP RENDERING (real-map style) =================
const MS=4,MX0=WB.x0,MZ0=WB.z0,MW=Math.ceil((WB.x1-WB.x0)*MS),MH=Math.ceil((WB.z1-WB.z0)*MS);const wx2b=x=>(x-MX0)*MS,wz2b=z=>(z-MZ0)*MS;
const base=document.createElement('canvas');base.width=MW;base.height=MH;
const RW=Math.ceil(WB.x1-WB.x0),RH=Math.ceil(WB.z1-WB.z0);const regIds=new Uint8Array(RW*RH);
for(let j=0;j<RH;j++){const z=WB.z0+j+.5;const c5=xAtZ(HWY_C5,z),ed=xAtZ(HWY_EDSA,z);for(let i=0;i<RW;i++){const x=WB.x0+i+.5;regIds[j*RW+i]=x>c5?0:x>ed?1:2;}}
const regMask=[null,null,null];for(const d of[1,2]){const c=document.createElement('canvas');c.width=RW;c.height=RH;const g=c.getContext('2d');const im=g.createImageData(RW,RH);for(let k=0;k<regIds.length;k++)if(regIds[k]===d)im.data[k*4+3]=255;g.putImageData(im,0,0);regMask[d]=c;}
function strokePoly(g,pts,w,col){g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(wx2b(p[0]),wz2b(p[1])):g.moveTo(wx2b(p[0]),wz2b(p[1])));g.stroke();}
function drawBase(){const g=base.getContext('2d');g.imageSmoothingEnabled=false;
  {const c=document.createElement('canvas');c.width=RW;c.height=RH;const cg=c.getContext('2d');const im=cg.createImageData(RW,RH);const tint=[[239,229,214],[242,239,233],[235,233,238]];
   for(let k=0;k<regIds.length;k++){const t=tint[regIds[k]];im.data[k*4]=t[0];im.data[k*4+1]=t[1];im.data[k*4+2]=t[2];im.data[k*4+3]=255;}cg.putImageData(im,0,0);g.drawImage(c,0,0,MW,MH);}
  for(const gr of GREENS){g.fillStyle='#c4e2ae';g.beginPath();gr.p.forEach((p,i)=>i?g.lineTo(wx2b(p[0]),wz2b(p[1])):g.moveTo(wx2b(p[0]),wz2b(p[1])));g.closePath();g.fill();}
  strokePoly(g,RIVER,15*MS,'#9ccbf2');
  for(const r of ROADS)strokePoly(g,r.p,(r.w+1.6)*MS,r.k==='hwy'?'#d9a63a':'#cfc8bd');
  for(const r of ROADS)strokePoly(g,r.p,r.w*MS,r.k==='hwy'?'#f6cf65':'#ffffff');
  // set-piece ground + streets
  for(const r of[PIECE.T,PIECE.B,PIECE.M]){g.fillStyle='#ebe4d8';g.fillRect(wx2b(r.x0),wz2b(r.z0),(r.x1-r.x0)*MS,(r.z1-r.z0)*MS);}
  g.fillStyle='#ffffff';g.fillRect(wx2b(-40),wz2b(-4),75*MS,8*MS);
  const rectW=(lx0,lz0,lx1,lz1)=>{const a=toW(lx0,0,lz0),b=toW(lx1,0,lz1);g.fillRect(wx2b(Math.min(a.x,b.x)),wz2b(Math.min(a.z,b.z)),Math.abs(b.x-a.x)*MS,Math.abs(b.z-a.z)*MS);};
  rectW(35,-3,104.9,3);rectW(105,-5,180,5);rectW(126,-19,153,-5);
  const rs=[...mapRects].sort((a,b)=>a.h-b.h);
  for(const r of rs){if(r.k==='road')continue;const w=Math.max(2,(r.x1-r.x0)*MS),h=Math.max(2,(r.z1-r.z0)*MS);g.fillStyle=r.c;g.fillRect(wx2b(r.x0),wz2b(r.z0),w,h);
    if(r.h>2.5){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(wx2b(r.x0)+2,wz2b(r.z1),w,2);}}
  g.textAlign='center';g.textBaseline='middle';
  for(const r of ROADS){if(r.k==='minor')continue;let bi=1,bl=0;for(let i=1;i<r.p.length;i++){const l=Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]);if(l>bl){bl=l;bi=i;}}
    const a=r.p[bi-1],b=r.p[bi];let ang=Math.atan2(b[1]-a[1],b[0]-a[0]);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;
    g.save();g.translate(wx2b((a[0]+b[0])/2),wz2b((a[1]+b[1])/2));g.rotate(ang);g.font=`bold ${r.k==='hwy'?15:12}px "Pixelify Sans",monospace`;g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.9)';g.strokeText(r.n,0,0);g.fillStyle=r.k==='hwy'?'#7a5200':'#5d5a66';g.fillText(r.n,0,0);g.restore();}
  g.font='bold 15px "Pixelify Sans",monospace';for(const [n,x,z] of MAPLABELS){g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.85)';g.strokeText(n,wx2b(x),wz2b(z));g.fillStyle=n==='PASIG RIVER'?'#2a6fb0':'#6a6478';g.fillText(n,wx2b(x),wz2b(z));}
  g.font='bold 22px "Press Start 2P",monospace';g.fillStyle='rgba(40,20,60,.45)';DIST.forEach(D=>g.fillText(D.short.toUpperCase(),wx2b(D.cx),wz2b(D.cz)+ (D.short==='Taguig'?-30*MS:0)));}
drawBase();
// pixel cloud sprite + per-district cloud layers (1 px per metre, masked to the district's real shape)
const cloudC=document.createElement('canvas');cloudC.width=48;cloudC.height=24;{const g=cloudC.getContext('2d');const bl=[[12,15,8],[22,10,9],[33,13,8],[40,16,6],[6,17,5],[26,17,8]];
  for(const [x,y,r] of bl){g.fillStyle='#bdb3d8';g.beginPath();g.arc(x+1,y+2,r,0,7);g.fill();}for(const [x,y,r] of bl){g.fillStyle='#f4f0ff';g.beginPath();g.arc(x,y,r-1,0,7);g.fill();}
  const id=g.getImageData(0,0,48,24);for(let i=3;i<id.data.length;i+=4)id.data[i]=id.data[i]>110?255:0;g.putImageData(id,0,0);}
const cloudLayer=[null,document.createElement('canvas'),document.createElement('canvas')];for(const d of[1,2]){cloudLayer[d].width=RW;cloudLayer[d].height=RH;}
const cloudBits=[[],[],[]];for(const d of[1,2]){seed=d*77;let n=0,tries=0;while(n<90&&tries<20000){tries++;const i=(rnd()*RW)|0,j=(rnd()*RH)|0;if(regIds[j*RW+i]!==d)continue;cloudBits[d].push({x:WB.x0+i,z:WB.z0+j,s:rr(.9,1.8),ph:rr(0,6),sp:rr(.4,1.2)});n++;}}
let cloudT=-1;
function updClouds(t){if(t-cloudT<.1)return;cloudT=t;for(const d of[1,2]){const r=G.reveal[d];if(r>=1)continue;const c=cloudLayer[d],g=c.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,RW,RH);
  g.globalAlpha=1-r;g.fillStyle='#d9d2ee';g.fillRect(0,0,RW,RH);g.globalAlpha=1;const D=DIST[d];
  for(const b of cloudBits[d]){const x=b.x-WB.x0+Math.sin(t*.25*b.sp+b.ph)*3+(b.x-D.cx)*r*1.3,z=b.z-WB.z0+(b.z-D.cz)*r*1.3;const w=26*b.s,h=13*b.s;g.drawImage(cloudC,x-w/2,z-h/2,w,h);}
  g.globalCompositeOperation='destination-in';g.drawImage(regMask[d],0,0);g.globalCompositeOperation='source-over';}}
function drawClouds(g,toS,scl,t){updClouds(t);const a=toS(WB.x0,WB.z0),b=toS(WB.x1,WB.z1);for(const d of[1,2]){const r=G.reveal[d];if(r>=1)continue;g.imageSmoothingEnabled=false;g.globalAlpha=Math.min(1,(1-r)*1.4);g.drawImage(cloudLayer[d],a[0],a[1],b[0]-a[0],b[1]-a[1]);g.globalAlpha=1;}}
function drawLock(g,x,y,s,t){g.save();g.translate(x,y);g.globalAlpha=.9;g.fillStyle='rgba(40,20,70,.85)';g.beginPath();g.arc(0,0,s,0,7);g.fill();g.strokeStyle='#ffb22e';g.lineWidth=2;g.stroke();
  g.fillStyle='#ffb22e';g.fillRect(-s*.4,-s*.05,s*.8,s*.55);g.strokeStyle='#ffb22e';g.lineWidth=s*.14;g.beginPath();g.arc(0,-s*.1,s*.28,Math.PI,0);g.stroke();g.restore();}
function questIcons(){const out=[];for(const q of [...Q,...JOBS]){if(q.done||q.d<0)continue;const p=q.tgt();if(!p)continue;out.push({x:p.x,z:p.z,cat:q.cat,pin:q.id===G.pinned,d:q.d});}
  const pq=QI(G.pinned);if(pq&&!pq.done&&pq.d<0){const p=pq.tgt();if(p)out.push({x:p.x,z:p.z,cat:'daily',pin:true,d:distOf(p.x,p.z)});}return out;}
function drawIcon(g,x,y,cat,s=1){if(cat==='main'){g.fillStyle='#ffb22e';g.strokeStyle='#000';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y-6*s);g.lineTo(x+5*s,y);g.lineTo(x,y+6*s);g.lineTo(x-5*s,y);g.closePath();g.fill();g.stroke();}
  else{g.fillStyle=cat==='side'?'#3a8eff':cat==='job'?'#ff8a1a':'#ff3ea5';g.beginPath();g.arc(x,y,5.5*s,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();g.fillStyle='#fff';g.font=`bold ${9*s}px monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText(cat==='side'?'!':cat==='job'?'J':'★',x,y+.5);}}
function drawPlayer(g,x,y,s){g.save();g.translate(x,y);g.rotate(-P.yaw+Math.PI);g.fillStyle='#fff';g.strokeStyle='#ff3ea5';g.lineWidth=2;g.beginPath();g.moveTo(0,-8*s);g.lineTo(6*s,6*s);g.lineTo(0,3*s);g.lineTo(-6*s,6*s);g.closePath();g.fill();g.stroke();g.restore();}
function drawGate(g,x,y,i,s){g.fillStyle='#3ddc55';g.fillRect(x-6*s,y-6*s,12*s,12*s);g.strokeStyle='#0d3b1e';g.lineWidth=1.5;g.strokeRect(x-6*s,y-6*s,12*s,12*s);g.fillStyle='#0d3b1e';g.font=`bold ${9*s}px monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText(G.unlocked[i+1]?'✓':'×',x,y+1);}
// minimap
const mmc=$('mmc'),mg=mmc.getContext('2d');
function drawMinimap(t){const R=95,k=2.6;const g=mg;g.clearRect(0,0,190,190);g.save();g.beginPath();g.arc(R,R,R-4,0,7);g.clip();g.fillStyle='#e8e4dd';g.fillRect(0,0,190,190);
  g.imageSmoothingEnabled=false;g.save();g.translate(R,R);g.scale(k/MS,k/MS);g.drawImage(base,-wx2b(P.pos.x),-wz2b(P.pos.z));g.restore();
  const toS=(x,z)=>[R+(x-P.pos.x)*k,R+(z-P.pos.z)*k];
  drawClouds(g,toS,k,t);
  for(const d of[1,2])if(G.reveal[d]<1){const p=toS(DIST[d].cx,DIST[d].cz);const dx=p[0]-R,dy=p[1]-R,l=Math.hypot(dx,dy);if(l<R-10)drawLock(g,p[0],p[1],10*(1-G.reveal[d])+.1,t);}
  const fx=-Math.sin(CAM.yaw),fz=-Math.cos(CAM.yaw);const a=Math.atan2(fz,fx);const gr=g.createRadialGradient(R,R,0,R,R,70);gr.addColorStop(0,'rgba(255,62,165,.35)');gr.addColorStop(1,'rgba(255,62,165,0)');
  g.fillStyle=gr;g.beginPath();g.moveTo(R,R);g.arc(R,R,70,a-.6,a+.6);g.closePath();g.fill();
  gates.forEach((gt,i)=>{let [x,y]=toS(gt.wx,gt.wz);const dx=x-R,dy=y-R,l=Math.hypot(dx,dy);if(l>R-12){x=R+dx/l*(R-12);y=R+dy/l*(R-12);}drawGate(g,x,y,i,1);});
  for(const w of watchers)if(!w.dead&&G.unlocked[w.d]){const p=toS(w.pos.x,w.pos.z);g.fillStyle=w.susp>.05?'#ff2a2a':'rgba(230,60,60,.75)';g.beginPath();g.arc(p[0],p[1],3,0,7);g.fill();}
  for(const gd of guards)if(G.unlocked[gd.d]){const p=toS(gd.pos.x,gd.pos.z);g.fillStyle=gd.state==='chase'?'#ff2a2a':'rgba(230,60,60,.8)';g.beginPath();g.arc(p[0],p[1],gd.state==='chase'?4.5:3.2,0,7);g.fill();}
  for(const ic of questIcons()){if(!G.unlocked[ic.d])continue;let [x,y]=toS(ic.x,ic.z);const dx=x-R,dy=y-R,l=Math.hypot(dx,dy);if(l>R-14){x=R+dx/l*(R-14);y=R+dy/l*(R-14);}
    if(ic.pin){g.strokeStyle='#ff3ea5';g.lineWidth=2;g.beginPath();g.arc(x,y,9+Math.sin(t*5)*2.5,0,7);g.stroke();}drawIcon(g,x,y,ic.cat,.9);}
  drawPlayer(g,R,R,1);g.restore();
  g.strokeStyle='#0a0612';g.lineWidth=7;g.beginPath();g.arc(R,R,R-4,0,7);g.stroke();g.strokeStyle='rgba(255,178,46,.85)';g.lineWidth=2;g.beginPath();g.arc(R,R,R-8,0,7);g.stroke();
  g.fillStyle='#ffb22e';g.font='bold 11px monospace';g.textAlign='center';g.fillText('N',R,16);}
// world map
const LANDMARKS=[{n:'Sari-Sari Store',d:0,x:-20.5,z:-4.2},{n:'Jeepney Stop',d:0,x:-8,z:.6},{n:'Fishball Corner',d:0,x:3,z:2.6},{n:'C-5 Checkpoint',d:0,x:-60,z:2},
  {n:'High Street Café',d:1,x:48.5,z:3.6,L:1},{n:'Art Walk Sculpture',d:1,x:60,z:2.5,L:1},{n:'High Street Park',d:1,x:92,z:6,L:1},{n:'Footbridge',d:1,x:85.5,z:0,L:1},
  {n:'Jollijeep Row',d:2,x:116,z:4,L:1},{n:'Paseo Block',d:2,x:139,z:-2,L:1},{n:'Ayala Skybridge',d:2,x:151.5,z:-11,L:1}];
LANDMARKS.forEach(L=>{if(L.L){const w=toW(L.x,0,L.z);L.x=w.x;L.z=w.z;}});
for(const n of NAMED){if(['Pembo','Rizal','High Street','Ayala Triangle','Greenbelt','Manila Golf'].includes(n[0]))continue;LANDMARKS.push({n:n[0],d:distOf(n[1],n[2]),x:n[1],z:n[2],real:1});}
const mapc=$('mapc'),wg=mapc.getContext('2d');const MV={cx:0,cz:0,z:3};let mapHover=null,mapDrag=null;
function mapSize(){mapc.width=innerWidth;mapc.height=innerHeight;}
function w2m(x,z){return [mapc.width/2+(x-MV.cx)*MV.z,mapc.height/2+(z-MV.cz)*MV.z];}
const ROUTE=[[-35,0],GATEPTS[0],P2W([790,545]),P2W([785,480]),[PIECE.B.x1,PIECE.B.cz],[PIECE.B.x0,PIECE.B.cz],P2W([620,515]),P2W([560,500]),P2W([500,490]),P2W([440,462]),P2W([380,432]),GATEPTS[1],P2W([300,345])];
function drawWorldMap(t){if(G.overlay!=='map')return;const g=wg,W=mapc.width,H=mapc.height;g.fillStyle='#0b0716';g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.03)';for(let x=0;x<W;x+=24)g.fillRect(x,0,1,H);for(let y=0;y<H;y+=24)g.fillRect(0,y,W,1);
  g.imageSmoothingEnabled=false;const a=w2m(WB.x0,WB.z0);g.drawImage(base,a[0],a[1],(WB.x1-WB.x0)*MV.z,(WB.z1-WB.z0)*MV.z);
  g.strokeStyle='#ffb22e';g.lineWidth=3;g.strokeRect(a[0],a[1],(WB.x1-WB.x0)*MV.z,(WB.z1-WB.z0)*MV.z);
  g.setLineDash([8,6]);g.strokeStyle='rgba(255,62,165,.85)';g.lineWidth=3;g.beginPath();ROUTE.forEach((p,i)=>{const q=w2m(p[0],p[1]);i?g.lineTo(...q):g.moveTo(...q);});g.stroke();g.setLineDash([]);
  drawClouds(g,w2m,MV.z,t);
  for(const d of[1,2])if(G.reveal[d]<1){const D=DIST[d];const c=w2m(D.cx,D.cz);const s=Math.max(14,MV.z*6)*(1-G.reveal[d]*.9);drawLock(g,c[0],c[1],s,t);
    g.globalAlpha=1-G.reveal[d];g.fillStyle='#2a1a44';g.font=`bold ${Math.max(10,MV.z*3)|0}px "Press Start 2P",monospace`;g.textAlign='center';g.fillText(D.short.toUpperCase()+' · LOCKED',c[0],c[1]+s+Math.max(16,MV.z*4));g.globalAlpha=1;}
  mapHover=null;for(const L of LANDMARKS){const q=w2m(L.x,L.z);const un=G.unlocked[L.d]&&G.reveal[L.d]>.6;if(!un)continue;
    g.fillStyle=L.real?'#8a5cff':'#ff3ea5';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(q[0],q[1]-10,6,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(q[0]-4,q[1]-7);g.lineTo(q[0],q[1]+1);g.lineTo(q[0]+4,q[1]-7);g.fill();
    if(MV.z>2.4||!L.real){g.font='bold 12px "Pixelify Sans",monospace';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(L.n,q[0],q[1]-21);g.fillStyle='#fff';g.fillText(L.n,q[0],q[1]-21);}
    if(MV.mx!==undefined&&Math.hypot(MV.mx-q[0],MV.my-(q[1]-8))<12)mapHover=L;}
  for(const ic of questIcons()){if(!G.unlocked[ic.d]||G.reveal[ic.d]<.6)continue;const q=w2m(ic.x,ic.z);if(ic.pin){g.strokeStyle='#ff3ea5';g.lineWidth=2.5;g.beginPath();g.arc(q[0],q[1],13+Math.sin(t*5)*3,0,7);g.stroke();}drawIcon(g,q[0],q[1],ic.cat,1.3);}
  gates.forEach((gt,i)=>{const q=w2m(gt.wx,gt.wz);drawGate(g,q[0],q[1],i,1.4);});
  const pp=w2m(P.pos.x,P.pos.z);drawPlayer(g,pp[0],pp[1],1.6);
  const tip=$('mtip');let txt=null;if(mapHover)txt=`<b>${mapHover.n}</b><br>Click to curl up and nap-travel here.`;
  else if(MV.mx!==undefined){const x=MV.cx+(MV.mx-W/2)/MV.z,z=MV.cz+(MV.my-H/2)/MV.z;if(x>WB.x0&&x<WB.x1&&z>WB.z0&&z<WB.z1){const d=distOf(x,z);if(d>0&&G.reveal[d]<1)txt=`<b>${DIST[d].short} · locked</b><br>Earn ${REP_NEED} Street Rep in ${DIST[d-1].short} to disperse the clouds and open the ${d===1?'C-5':'EDSA'} checkpoint.`;}}
  if(txt){tip.innerHTML=txt;tip.style.display='block';tip.style.left=Math.min(innerWidth-300,MV.mx+16)+'px';tip.style.top=(MV.my+16)+'px';}else tip.style.display='none';
  mapc.style.cursor=mapHover?'pointer':(mapDrag?'grabbing':'grab');}

mapc.addEventListener('pointerdown',e=>{mapDrag={x:e.clientX,y:e.clientY,m:0};mapc.setPointerCapture(e.pointerId);});
mapc.addEventListener('pointermove',e=>{MV.mx=e.clientX;MV.my=e.clientY;if(mapDrag){const dx=e.clientX-mapDrag.x,dy=e.clientY-mapDrag.y;mapDrag.m+=Math.abs(dx)+Math.abs(dy);MV.cx-=dx/MV.z;MV.cz-=dy/MV.z;mapDrag.x=e.clientX;mapDrag.y=e.clientY;}});
mapc.addEventListener('pointerup',e=>{if(mapDrag&&mapDrag.m<6&&mapHover)fastTravel(mapHover);mapDrag=null;});
mapc.addEventListener('wheel',e=>{e.preventDefault();const f=e.deltaY<0?1.15:1/1.15;const before=[(e.clientX-mapc.width/2)/MV.z+MV.cx,(e.clientY-mapc.height/2)/MV.z+MV.cz];MV.z=clamp(MV.z*f,1,22);MV.cx=before[0]-(e.clientX-mapc.width/2)/MV.z;MV.cz=before[1]-(e.clientY-mapc.height/2)/MV.z;},{passive:false});
function fastTravel(L){closeOverlay();P.napping=true;P.napHold=0;sfx.purr();const f=$('fade');setTimeout(()=>{f.style.opacity=1;},500);
  setTimeout(()=>{P.pos.set(L.x,0,L.z);P.vel.set(0,0,0);let top=0;for(const c of colliders)if(c.on&&L.x>c.min.x-HW&&L.x<c.max.x+HW&&L.z>c.min.z-HW&&L.z<c.max.z+HW)top=Math.max(top,c.max.y);P.pos.y=top;
    CAM.tgt.set(P.pos.x,P.pos.y+.55,P.pos.z);G.subzone='';f.style.opacity=0;toast(`Woke up at ${L.n}, refreshed and ready for mischief.`);},1200);
  setTimeout(()=>{P.napping=false;},2200);}

