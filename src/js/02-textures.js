// ================= TEXTURES =================
function noise(g,w,h,base,amt,n){g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=Math.floor(rr(-amt,amt));g.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/255})`;g.fillRect(Math.floor(rr(0,w)),Math.floor(rr(0,h)),1,1);}}
const T={};
T.asphalt=canvasTex(32,32,(g,w,h)=>{noise(g,w,h,'#4a4550',40,500);g.strokeStyle='#2e2a33';g.beginPath();g.moveTo(3,4);g.lineTo(9,9);g.lineTo(8,15);g.moveTo(22,20);g.lineTo(27,24);g.lineTo(30,30);g.stroke();});
T.concrete=canvasTex(32,32,(g,w,h)=>{noise(g,w,h,'#b9ada2',22,400);g.fillStyle='#9a8f86';g.fillRect(0,0,32,1);g.fillRect(0,0,1,32);g.fillRect(0,16,32,1);g.fillRect(16,0,1,32);});
T.pavers=canvasTex(32,32,(g,w,h)=>{noise(g,w,h,'#d8c7b0',18,300);g.fillStyle='#b8a48c';for(let y=0;y<32;y+=8){g.fillRect(0,y,32,1);for(let x=(y/8%2)*8;x<32;x+=16)g.fillRect(x,y,1,8);}g.fillStyle='#c49a7a';g.fillRect(8,8,8,8);});

T.dirt=canvasTex(32,32,(g,w,h)=>noise(g,w,h,'#8a6e55',30,500));
T.wood=canvasTex(16,16,(g,w,h)=>{noise(g,w,h,'#8b5a33',25,80);g.fillStyle='#5e3a1e';g.fillRect(0,5,16,1);g.fillRect(0,11,16,1);});
function wallTexOld(col,trim){return canvasTex(32,32,(g,w,h)=>{noise(g,w,h,col,26,300);g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<32;y+=8){g.fillRect(0,y,32,1);for(let x=(y/8%2)*8;x<32;x+=16)g.fillRect(x,y,1,8);}
  g.fillStyle='rgba(60,40,30,.25)';g.fillRect(0,28,32,4);if(trim){g.fillStyle=trim;g.fillRect(0,0,32,2);}});}
T.hollow=canvasTex(32,32,(g,w,h)=>{noise(g,w,h,'#8f8a84',30,300);g.fillStyle='#6d6862';for(let y=0;y<32;y+=8){g.fillRect(0,y,32,1);for(let x=(y/8%2)*8;x<32;x+=16)g.fillRect(x,y,1,8);}g.fillStyle='#5a5550';for(let y=2;y<32;y+=8)for(let x=((y-2)/8%2)*8+3;x<32;x+=16){g.fillRect(x,y,3,4);g.fillRect(x+8,y,0,0);}});
function yeroTexOld(base,lite,rust){return canvasTex(32,32,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let x=0;x<32;x+=4){g.fillStyle=lite;g.fillRect(x,0,1,32);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+2,0,1,32);}
  g.fillStyle=rust;for(let i=0;i<26;i++){g.fillRect(rr(0,32)|0,rr(0,32)|0,rr(1,4)|0,rr(1,3)|0);}g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,15,32,1);});}

T.glass=canvasTex(32,64,(g,w,h)=>{g.fillStyle='#2b4f6e';g.fillRect(0,0,w,h);for(let y=0;y<64;y+=8)for(let x=0;x<32;x+=8){const r=rnd();g.fillStyle=r<.18?'#ffd88a':r<.5?'#4f86a8':'#3a6a8c';g.fillRect(x+1,y+1,6,6);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+1,y+1,6,1);}g.fillStyle='#1a2a3a';for(let y=0;y<64;y+=8)g.fillRect(0,y,32,1);});
T.glassE=canvasTex(32,64,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);seed=999;for(let y=0;y<64;y+=8)for(let x=0;x<32;x+=8){if(rnd()<.2){g.fillStyle='#b8823a';g.fillRect(x+1,y+1,6,6);}}});
T.glass2=canvasTex(32,64,(g,w,h)=>{g.fillStyle='#6c7a86';g.fillRect(0,0,w,h);for(let y=0;y<64;y+=6){g.fillStyle='#9fb4c4';g.fillRect(0,y+1,32,3);g.fillStyle='#d8c89a';if(rnd()<.3)g.fillRect(rr(0,28)|0,y+1,4,3);}for(let x=0;x<32;x+=8){g.fillStyle='#4a5560';g.fillRect(x,0,1,64);}});
T.stripes=canvasTex(16,16,(g,w,h)=>{g.fillStyle='#ffcc1a';g.fillRect(0,0,w,h);g.fillStyle='#1a1a1a';for(let i=-16;i<16;i+=8){g.beginPath();g.moveTo(i,16);g.lineTo(i+4,16);g.lineTo(i+20,0);g.lineTo(i+16,0);g.fill();}});
T.barrier=canvasTex(16,16,(g,w,h)=>{g.fillStyle='#ff7a1a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,5,16,3);g.fillRect(0,11,16,2);});
T.crate=canvasTex(16,16,(g,w,h)=>{g.fillStyle='#c4232b';g.fillRect(0,0,w,h);g.fillStyle='#7a1016';for(let y=3;y<14;y+=5)for(let x=2;x<16;x+=4)g.fillRect(x,y,2,3);g.fillStyle='#ff5a5a';g.fillRect(0,0,16,1);});
T.crateB=canvasTex(16,16,(g,w,h)=>{g.fillStyle='#1f5fb5';g.fillRect(0,0,w,h);g.fillStyle='#0d2f66';for(let y=3;y<14;y+=5)for(let x=2;x<16;x+=4)g.fillRect(x,y,2,3);g.fillStyle='#6ea2ff';g.fillRect(0,0,16,1);});
T.jeep=canvasTex(64,32,(g,w,h)=>{g.fillStyle='#d9dde2';g.fillRect(0,0,w,h);for(let x=0;x<64;x+=2){g.fillStyle=x%4?'#eef2f5':'#b8bec4';g.fillRect(x,0,1,32);}
  g.fillStyle='#e8262e';g.fillRect(0,18,64,3);g.fillStyle='#ffd400';g.fillRect(0,21,64,2);g.fillStyle='#1d6ee8';g.fillRect(0,23,64,3);
  g.fillStyle='#1a1a1a';g.fillRect(4,4,56,9);g.fillStyle='#6fb4e8';for(let x=6;x<58;x+=7)g.fillRect(x,5,5,7);
  g.fillStyle='#e8262e';g.font='bold 6px monospace';g.fillText('EMBO-GUADA',8,31);});
T.jeepFront=canvasTex(32,32,(g,w,h)=>{g.fillStyle='#c9ced3';g.fillRect(0,0,w,h);g.fillStyle='#888';for(let y=12;y<26;y+=2)g.fillRect(6,y,20,1);g.fillStyle='#ffe58a';g.fillRect(1,14,5,5);g.fillRect(26,14,5,5);g.fillStyle='#ff3ea5';g.fillRect(0,0,32,3);g.fillStyle='#ffd400';g.fillRect(0,3,32,2);});
T.trike=canvasTex(32,16,(g,w,h)=>{g.fillStyle='#1f8a4a';g.fillRect(0,0,w,h);g.fillStyle='#ffd400';g.fillRect(0,9,32,2);g.fillStyle='#fff';g.font='bold 5px monospace';g.fillText('TODA 07',3,7);});
T.grille=canvasTex(16,16,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#2a2a2a';for(let i=0;i<16;i+=4){g.fillRect(i,0,1,16);g.fillRect(0,i,16,1);}g.fillRect(4,4,1,1);});
T.sign=canvasTex(128,32,(g,w,h)=>{g.fillStyle='#d81e2a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,0,w,2);g.fillRect(0,30,w,2);g.font='bold 13px monospace';g.fillText("ALING NENA'S",22,14);g.font='bold 11px monospace';g.fillStyle='#ffe14a';g.fillText('SARI-SARI STORE',14,27);},false);
T.snacks=canvasTex(32,16,(g,w,h)=>{g.clearRect(0,0,w,h);const cs=['#ff3d3d','#ffd400','#2ec4ff','#ff8a00','#3ddc55','#ff5ad1'];for(let x=0;x<32;x+=3){g.fillStyle=cs[(x/3)%6|0];g.fillRect(x,rr(0,4)|0,2,rr(6,11)|0);}},false);
T.mural=canvasTex(96,24,(g,w,h)=>{g.fillStyle='#ffde3a';g.fillRect(0,0,w,h);const cs=['#ff3ea5','#2ee6ff','#7a1dff','#ff6a2a','#19c27a','#1a1a2e'];
  for(let i=0;i<34;i++){g.fillStyle=cs[i%6];const x=rr(0,96)|0,y=rr(0,24)|0,s=rr(3,10)|0;if(i%3==0){g.beginPath();g.arc(x,y,s/2,0,7);g.fill();}else if(i%3==1)g.fillRect(x,y,s,s/2|0);else{g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y);g.lineTo(x+s/2,y-s);g.fill();}}
  g.fillStyle='#1a1a2e';g.fillRect(40,6,16,13);g.fillStyle='#ff9a3a';g.fillRect(41,8,14,10);g.beginPath();g.moveTo(41,8);g.lineTo(43,3);g.lineTo(46,8);g.moveTo(50,8);g.lineTo(53,3);g.lineTo(55,8);g.fill();g.fillStyle='#000';g.fillRect(44,11,2,2);g.fillRect(50,11,2,2);g.fillStyle='#ff7aa8';g.fillRect(47,14,2,1);
  g.fillStyle='#fff';g.font='bold 6px monospace';g.fillText('BGC',4,22);g.fillText('MEOWNILA',62,22);},false);
T.cafeSign=canvasTex(64,16,(g,w,h)=>{g.fillStyle='#1e3b2f';g.fillRect(0,0,w,h);g.fillStyle='#f3e3c0';g.font='bold 9px monospace';g.fillText('KAPE & CROISSANT',1,11);},false);
T.umb=canvasTex(16,16,(g,w,h)=>{for(let x=0;x<16;x+=4){g.fillStyle=(x/4)%2?'#fff4e0':'#e8452c';g.fillRect(x,0,4,16);}});
T.umbG=canvasTex(16,16,(g,w,h)=>{for(let x=0;x<16;x+=4){g.fillStyle=(x/4)%2?'#fff4e0':'#1f7a5a';g.fillRect(x,0,4,16);}});
T.jj=canvasTex(64,16,(g,w,h)=>{g.fillStyle='#ffd400';g.fillRect(0,0,w,h);g.fillStyle='#c4141d';g.font='bold 10px monospace';g.fillText('JOLLIJEEP',6,12);g.fillStyle='#c4141d';g.fillRect(0,14,64,2);},false);
T.tarp=canvasTex(16,16,(g,w,h)=>{for(let x=0;x<16;x+=4){g.fillStyle=(x/4)%2?'#2a6edb':'#f2f2f2';g.fillRect(x,0,4,16);}});
T.scaff=canvasTex(16,16,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#c9a227';g.fillRect(0,0,16,2);g.fillRect(0,14,16,2);g.fillRect(0,0,2,16);g.fillRect(14,0,2,16);g.fillStyle='#8c6a12';for(let i=0;i<16;i++)g.fillRect(i,i,2,2);});
T.ac=canvasTex(16,16,(g,w,h)=>{g.fillStyle='#d9dbd6';g.fillRect(0,0,w,h);g.fillStyle='#8f938c';for(let y=3;y<14;y+=2)g.fillRect(2,y,8,1);g.fillStyle='#55584f';g.beginPath();g.arc(12,9,3,0,7);g.fill();});
// LED billboards (animated)
const ledBoards=[];
function ledTex(kind){const t=canvasTex(64,32,()=>{},false);t.userData.kind=kind;t.userData.f=0;ledBoards.push(t);drawLED(t,0);return t;}
function drawLED(t,time){const g=t.userData.g,k=t.userData.kind;const f=Math.floor(time*2);
  if(k===0){g.fillStyle=f%2?'#1a0030':'#00122a';g.fillRect(0,0,64,32);g.fillStyle='#ff3ea5';g.font='bold 9px monospace';g.fillText('MABUHAY',8,13);g.fillStyle='#2ee6ff';g.fillText('MAKATI',14,25);if(f%2){g.fillStyle='#ffe14a';g.fillRect(2,2,3,3);g.fillRect(59,27,3,3);}}
  else if(k===1){g.fillStyle='#0a0a14';g.fillRect(0,0,64,32);const s=(f%6)*4;g.fillStyle='#ff8a1a';g.fillRect(14+s/2,6,20,16);g.beginPath();g.moveTo(14+s/2,6);g.lineTo(18+s/2,0);g.lineTo(22+s/2,6);g.moveTo(26+s/2,6);g.lineTo(30+s/2,0);g.lineTo(34+s/2,6);g.fill();g.fillStyle='#000';g.fillRect(19+s/2,11,3,3);g.fillRect(27+s/2,11,3,3);g.fillStyle='#7dff6a';g.font='bold 7px monospace';g.fillText('PUSPIN AIR',4,30);}
  else{g.fillStyle=['#ff3ea5','#2ee6ff','#ffb22e'][f%3];g.fillRect(0,0,64,32);g.fillStyle='#111';g.font='bold 10px monospace';g.fillText('KAPE NI',10,14);g.fillText('JUAN ☕',12,27);}
  t.needsUpdate=true;}
T.billSide=canvasTex(8,8,(g)=>{g.fillStyle='#222';g.fillRect(0,0,8,8);});

// ================= HIGH-DETAIL TEXTURES + GENERATED NORMAL MAPS =================
function mkNormal(tex,str){const c=tex.userData.c,w=c.width,h=c.height;const src=c.getContext('2d').getImageData(0,0,w,h).data;const L=new Float32Array(w*h);for(let i=0;i<w*h;i++)L[i]=(src[i*4]*.3+src[i*4+1]*.59+src[i*4+2]*.11)/255;
  const nc=document.createElement('canvas');nc.width=w;nc.height=h;const ng=nc.getContext('2d');const im=ng.createImageData(w,h);const at=(x,y)=>L[((y+h)%h)*w+((x+w)%w)];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(at(x+1,y)-at(x-1,y))*str,dy=(at(x,y+1)-at(x,y-1))*str;let nx=-dx,ny=dy,nz=1;const l=Math.hypot(nx,ny,nz);const k=(y*w+x)*4;im.data[k]=(nx/l*.5+.5)*255;im.data[k+1]=(ny/l*.5+.5)*255;im.data[k+2]=(nz/l*.5+.5)*255;im.data[k+3]=255;}
  ng.putImageData(im,0,0);const t=new THREE.CanvasTexture(nc);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;tex.userData.nrm=t;tex.userData.ns=1;return tex;}
function speck(g,w,h,n,cols,sz=1){for(let i=0;i<n;i++){g.fillStyle=cols[(rnd()*cols.length)|0];const s=sz*(rnd()<.2?2:1);g.fillRect(rnd()*w|0,rnd()*h|0,s,s);}}
function blotch(g,w,h,n,col,a0,a1){const ga=g.globalAlpha;for(let i=0;i<n;i++){g.fillStyle=col;g.globalAlpha=rr(.05,.2)*ga;const x=rnd()*w,y=rnd()*h,r=rr(a0,a1);for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.beginPath();g.ellipse(x+ox,y+oy,r,r*rr(.4,1),rr(0,3),0,7);g.fill();}}g.globalAlpha=ga;}
function streaks(g,w,h,n,col,a=.35){for(let i=0;i<n;i++){const x=rnd()*w,l=rr(h*.2,h*.95);const gr=g.createLinearGradient(0,0,0,l);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.globalAlpha=rr(.1,a);g.fillRect(x,0,rr(1,4),l);}g.globalAlpha=1;}
function crack(g,w,h,n,col='rgba(12,12,14,.75)'){g.strokeStyle=col;g.lineWidth=1;for(let i=0;i<n;i++){let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){x+=rr(-9,9);y+=rr(-9,9);g.lineTo(x,y);}g.stroke();}}
function grimeB(g,w,h,a){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.72,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(28,22,16,${a})`);g.fillStyle=gr;g.fillRect(0,0,w,h);}
T.asphalt=mkNormal(canvasTex(128,128,(g,w,h)=>{g.fillStyle='#3a393d';g.fillRect(0,0,w,h);blotch(g,w,h,45,'#262528',6,24);blotch(g,w,h,30,'#4b4950',5,18);speck(g,w,h,3400,['#56545b','#2a292d','#68666d','#46444a','#3e3c41']);blotch(g,w,h,7,'#111113',4,13);crack(g,w,h,6);}),.55);
T.concrete=mkNormal(canvasTex(128,128,(g,w,h)=>{g.fillStyle='#a29a8f';g.fillRect(0,0,w,h);blotch(g,w,h,40,'#8a8278',8,26);blotch(g,w,h,25,'#b8b0a4',6,20);speck(g,w,h,2600,['#948c81','#b3ab9f','#7d766c','#c2baae']);blotch(g,w,h,6,'#5a5248',5,14);crack(g,w,h,3,'rgba(60,54,48,.6)');
  g.fillStyle='rgba(60,54,48,.55)';g.fillRect(0,0,w,1);g.fillRect(0,0,1,h);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,1,w,1);g.fillRect(1,0,1,h);}),.6);
T.pavers=mkNormal(canvasTex(128,128,(g,w,h)=>{g.fillStyle='#8a7a68';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=((y/16)%2)*16;x<w+32;x+=32){const v=rr(-18,18);g.fillStyle=`rgb(${200+v},${180+v},${156+v})`;g.fillRect(x+1,y+1,30,14);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x+1,y+12,30,3);}
  speck(g,w,h,1500,['rgba(0,0,0,.12)','rgba(255,255,255,.1)']);blotch(g,w,h,10,'#3a3028',5,14);}),1.6);
T.hollow=mkNormal(canvasTex(128,128,(g,w,h)=>{g.fillStyle='#8d8882';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=((y/16)%2)*16;x<w+32;x+=32){const v=rr(-14,14);g.fillStyle=`rgb(${146+v},${140+v},${132+v})`;g.fillRect(x+1,y+1,30,14);g.fillStyle='rgba(40,36,32,.45)';g.fillRect(x+7,y+5,6,6);g.fillRect(x+19,y+5,6,6);}
  speck(g,w,h,1800,['rgba(0,0,0,.15)','rgba(255,255,255,.12)']);streaks(g,w,h,10,'rgba(30,26,20,.8)');grimeB(g,w,h,.5);}),1.8);
function wallTex(col,trim){return mkNormal(canvasTex(128,128,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.globalAlpha=.35;blotch(g,w,h,30,'#000',4,14);blotch(g,w,h,24,'#fff',4,12);g.globalAlpha=1;speck(g,w,h,2200,['rgba(0,0,0,.1)','rgba(255,255,255,.12)']);
  for(let y=0;y<h;y+=16){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(0,y,w,1);}
  for(let i=0;i<5;i++){const x=rnd()*w,y=rnd()*h*.8,ww=rr(6,18),hh=rr(4,12);g.fillStyle='#9d968c';g.fillRect(x,y,ww,hh);g.strokeStyle='rgba(0,0,0,.25)';g.strokeRect(x+.5,y+.5,ww,hh);}
  streaks(g,w,h,14,'rgba(40,32,22,.9)');grimeB(g,w,h,.55);if(trim){g.fillStyle=trim;g.fillRect(0,0,w,4);}}),1.2);}
function yeroTex(base,lite,rust){return mkNormal(canvasTex(128,128,(g,w,h)=>{const b=new THREE.Color(base),l=new THREE.Color(lite);for(let x=0;x<w;x++){const s=.5+.5*Math.sin(x/w*Math.PI*2*8);const c=b.clone().lerp(l,s);g.fillStyle=c.getStyle();g.fillRect(x,0,1,h);}
  g.fillStyle=rust;for(let i=0;i<40;i++){g.globalAlpha=rr(.2,.7);g.fillRect(rnd()*w|0,rnd()*h|0,rr(2,7)|0,rr(2,6)|0);}g.globalAlpha=1;streaks(g,w,h,20,rust,.5);speck(g,w,h,800,['rgba(0,0,0,.15)','rgba(255,255,255,.15)']);
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,63,w,1);g.fillRect(0,127,w,1);}),3);}
T.yero=[yeroTex('#8f979c','#dde3e6','#9a4f24'),yeroTex('#9a4e2a','#cc8250','#5e2a14'),yeroTex('#355f8c','#7aaad8','#8a5a3a'),yeroTex('#9c3434','#d86a6a','#5e2a20'),yeroTex('#357a50','#70b888','#7a5530')];
function hwyTex(){return mkNormal(canvasTex(128,128,(g,w,h)=>{g.drawImage(T.asphalt.userData.c,0,0);g.fillStyle='#e8e2d0';g.fillRect(3,0,3,h);g.fillRect(w-6,0,3,h);for(let y=0;y<h;y+=64){g.fillRect(41,y,3,34);g.fillRect(84,y,3,34);}speck(g,w,h,500,['rgba(0,0,0,.25)']);}),.55);}
function mainTex(){return mkNormal(canvasTex(128,128,(g,w,h)=>{g.drawImage(T.asphalt.userData.c,0,0);g.fillStyle='#d8d2c0';g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);g.fillStyle='#e8c22a';for(let y=0;y<h;y+=64){g.fillRect(61,y,3,36);g.fillRect(66,y,3,36);}speck(g,w,h,500,['rgba(0,0,0,.25)']);}),.55);}
T.grass=mkNormal(canvasTex(128,128,(g,w,h)=>{g.fillStyle='#4f8a34';g.fillRect(0,0,w,h);blotch(g,w,h,40,'#3a6e26',6,20);blotch(g,w,h,20,'#7aa048',6,16);for(let i=0;i<2500;i++){g.fillStyle=['#5f9a3c','#3d7229','#8ab858','#2f5e20'][(rnd()*4)|0];g.fillRect(rnd()*w|0,rnd()*h|0,1,rr(2,4)|0);}}),1.5);
T.lot=mkNormal(canvasTex(128,128,(g,w,h)=>{g.fillStyle='#8f877c';g.fillRect(0,0,w,h);blotch(g,w,h,50,'#6e665c',8,26);blotch(g,w,h,30,'#a8a094',6,20);speck(g,w,h,3000,['#7c746a','#a19a8e','#5f584f']);crack(g,w,h,4,'rgba(50,44,38,.6)');}),1.2);

