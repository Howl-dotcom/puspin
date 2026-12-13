// ================= REAL CITY BUILD (roads, river, highways, MRT, districts' surroundings) =================
GATEPTS[0]=[xAtZ(HWY_C5,0),0];{const z=P2W([0,415])[1];GATEPTS[1]=[xAtZ(HWY_EDSA,z),z];}

T.hwy=hwyTex();
T.main=mainTex();
T.water=canvasTex(32,32,(g,w,h)=>{g.fillStyle='#2f7fbf';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=rnd()<.5?'#5aa6dc':'#25689e';g.fillRect(rr(0,32)|0,rr(0,32)|0,rr(2,6)|0,1);}},true);
// terrain
{const w=WB.x1-WB.x0,d=WB.z1-WB.z0;const g=new THREE.PlaneGeometry(w,d);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/3,uv.getY(i)*d/3);
  const m=new THREE.Mesh(g,TM('lot',T.lot));m.rotation.x=-Math.PI/2;m.position.set((WB.x0+WB.x1)/2,0,(WB.z0+WB.z1)/2);m.receiveShadow=true;scene.add(m);}
// ribbon builder
function ribbon(pts,w,y,mat,mode){const pos=[],uv=[],idx=[];let L=0;
  for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const nx=-dz,nz=dx;
    if(i>0)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    pos.push(pts[i][0]+nx*w/2,y,pts[i][1]+nz*w/2, pts[i][0]-nx*w/2,y,pts[i][1]-nz*w/2);
    const v=mode==='lane'?L/8:L/2.5;const u1=mode==='lane'?1:w/2.5;uv.push(0,v,u1,v);
    if(i>0){const k=i*2;idx.push(k-2,k,k-1,k-1,k,k+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m;}
// river
const waterMat=M('water',{map:T.water,emissive:0x0a2238});
ribbon(RIVER,13,.02,waterMat,'lane');
ribbon(RIVER,17,.012,C(0x6f8a6a),'lane');
// roads
ROADS.forEach((r,i)=>{const y=r.k==='hwy'?.028:r.k==='main'?.022+i*.0004:.018+i*.0003;ribbon(r.p,r.w,y,r.k==='hwy'?TM('hwy',T.hwy):r.k==='main'?TM('main',T.main):TM('asph2',T.asphalt),r.k==='minor'?'flat':'lane');
  if(r.k!=='minor')ribbon(r.p,r.w+2.4,.014,TM('cc',T.concrete),'flat');});
// greens
for(const gr of GREENS){const sh=new THREE.Shape(gr.p.map(([x,z])=>new THREE.Vector2(x,-z)));const g=new THREE.ShapeGeometry(sh);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2,uv.getY(i)/2);
  const m=new THREE.Mesh(g,TM('grassR',T.grass));m.rotation.x=-Math.PI/2;m.position.y=.016;m.receiveShadow=true;scene.add(m);}
// ---------- merged batches (buildings, trees) ----------
const BT={};const TPL={box:new THREE.BoxGeometry(1,1,1).toNonIndexed(),ico:new THREE.IcosahedronGeometry(1,0),cone:new THREE.ConeGeometry(1,1,6).toNonIndexed(),cyl:new THREE.CylinderGeometry(1,1,1,10).toNonIndexed(),torus:new THREE.TorusGeometry(1,.42,6,12).rotateX(Math.PI/2).toNonIndexed()};const HOUSESB=[];
function bAdd(mat,tpl,sx,sy,sz,x,y,z,s=2,ry=0){const ck=Math.floor(x/48)+'_'+Math.floor(z/48);const key=mat.uuid+'|'+ck;let b=BT[key];if(!b)b=BT[key]={mat,p:[],n:[],u:[]};
  const P=tpl.attributes.position,N=tpl.attributes.normal,U=tpl.attributes.uv;const isBox=tpl===TPL.box;const dims=[[sz,sy],[sz,sy],[sx,sz],[sx,sz],[sx,sy],[sx,sy]];const c=Math.cos(ry),sn=Math.sin(ry);
  for(let i=0;i<P.count;i++){let px=P.getX(i)*sx,pz=P.getZ(i)*sz;const rx=px*c+pz*sn,rz=-px*sn+pz*c;b.p.push(rx+x,P.getY(i)*sy+y,rz+z);const nx=N.getX(i),nz=N.getZ(i);b.n.push(nx*c+nz*sn,N.getY(i),-nx*sn+nz*c);
    if(U){const f=Math.floor(i/6);const dm=isBox?dims[f]:[1,1];b.u.push(U.getX(i)*dm[0]/s,U.getY(i)*dm[1]/s);}else b.u.push(0,0);}}
function bFlush(){for(const k in BT){const b=BT[k];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));
  g.computeBoundingSphere();const m=new THREE.Mesh(g,b.mat);m.castShadow=true;m.receiveShadow=true;scene.add(m);delete BT[k];}}
function bBox(mat,x0,y0,z0,x1,y1,z1,s=2){bAdd(mat,TPL.box,x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,s);}
function treeAt(x,z,s=1,col=true){bBox(TM('wd',T.wood),x-.15*s,0,z-.15*s,x+.15*s,1.5*s,z+.15*s,1);bAdd(C(0x3f9a46),TPL.ico,1.1*s,1.1*s,1.1*s,x,2.2*s,z,1);if(col)addCol(x-.2,0,z-.2,x+.2,1.6*s,z+.2,'tree');}
// ---------- MRT-3 viaduct along EDSA ----------
{const pts=HWY_EDSA;const gx=GATEPTS[1];let acc=0;
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const ang=Math.atan2(b[0]-a[0],b[1]-a[1]);
    const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(mx<WB.x0-20||mz<WB.z0-20||mz>WB.z1+20)continue;
    bAdd(TM('cc',T.concrete),TPL.box,3.6,.9,L+.4,mx,7.6,mz,3,ang);bAdd(C(0x6a7280),TPL.box,.25,.5,L,mx+Math.cos(ang)*1.7,8.3,mz-Math.sin(ang)*1.7,2,ang);bAdd(C(0x6a7280),TPL.box,.25,.5,L,mx-Math.cos(ang)*1.7,8.3,mz+Math.sin(ang)*1.7,2,ang);
    for(let t=(18-acc%18);t<L;t+=18){const x=a[0]+(b[0]-a[0])*t/L,z=a[1]+(b[1]-a[1])*t/L;if(x<WB.x0||z<WB.z0||z>WB.z1)continue;if(Math.hypot(x-gx[0],z-gx[1])<9)continue;
      bBox(TM('cc',T.concrete),x-.5,0,z-.5,x+.5,7.2,z+.5,2);bBox(TM('cc',T.concrete),x-1.6,6.8,z-.6,x+1.6,7.2,z+.6,2);addCol(x-.55,0,z-.55,x+.55,7.2,z+.55,'pillar');}
    acc+=L;}}
// ---------- highway median fences (district borders) + checkpoint gates ----------
const LINEWALLS=[{pts:HWY_C5,r:.7,h:99,gate:0},{pts:HWY_EDSA,r:.7,h:99,gate:1},{pts:RIVER,r:6.5,h:99,gate:-1}];
const fenceMat=M('fence',{map:T.grille,transparent:true,alphaTest:.5,side:THREE.DoubleSide,color:0xb8c0c8});
for(const Lw of LINEWALLS.slice(0,2)){const pts=Lw.pts;const gp=GATEPTS[Lw.gate];
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const ang=Math.atan2(b[0]-a[0],b[1]-a[1]);
    const steps=Math.ceil(L/6);for(let s=0;s<steps;s++){const t0=s/steps,t1=(s+1)/steps;const x=a[0]+(b[0]-a[0])*(t0+t1)/2,z=a[1]+(b[1]-a[1])*(t0+t1)/2;
      if(x<WB.x0-5||x>WB.x1+5||z<WB.z0-5||z>WB.z1+5)continue;if(Math.hypot(x-gp[0],z-gp[1])<6)continue;const sl=L/steps;
      bAdd(TM('cc',T.concrete),TPL.box,.5,.8,sl,x,.4,z,1,ang);
      const pm=new THREE.Mesh(new THREE.PlaneGeometry(sl,2.6),fenceMat);const uv=pm.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*sl/1.2,uv.getY(k)*2.6/1.2);
      pm.position.set(x,2.1,z);pm.rotation.y=ang+Math.PI/2;scene.add(pm);}}}
const gates=[];
GATEPTS.forEach(([gx,gz],i)=>{const pts=i===0?HWY_C5:HWY_EDSA;let ang=0;{let best=1e9;for(let k=1;k<pts.length;k++){const d=segDist(gx,gz,pts[k-1],pts[k])[0];if(d<best){best=d;ang=Math.atan2(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);}}}
  const g=new THREE.Group();g.position.set(gx,0,gz);g.rotation.y=ang;scene.add(g);const h=4.2;
  const m=new THREE.Mesh(new THREE.BoxGeometry(.6,h,12),TM('str',T.stripes));boxUV(m.geometry,.6,h,12,1.5);m.position.y=h/2;m.castShadow=true;g.add(m);
  for(const z of[-6.3,6.3]){const p=new THREE.Mesh(new THREE.BoxGeometry(.7,h+2,.7),C(0x2d2d2d));p.position.set(0,(h+2)/2,z);g.add(p);}
  const label=i===0?'C-5 CHECKPOINT · BGC':'EDSA CHECKPOINT · MAKATI';
  const sg=canvasTex(128,32,(c)=>{c.fillStyle='#0d3b1e';c.fillRect(0,0,128,32);c.fillStyle='#fff';c.font='bold 10px monospace';c.fillText(label,4,19);c.fillStyle='#7dff6a';c.fillRect(0,28,128,4);},false);
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(12,3),new THREE.MeshBasicMaterial({map:sg,side:THREE.DoubleSide}));sm.position.set(0,h+3.2,0);sm.rotation.y=Math.PI/2;g.add(sm);
  gates.push({g,mesh:m,h,open:0,opening:false,wx:gx,wz:gz,gap:i===0?8.5:6.2,ang});});
// ---------- procedural city blocks ----------
const ROADSEG=[];for(const r of ROADS)for(let i=1;i<r.p.length;i++)ROADSEG.push({a:r.p[i-1],b:r.p[i],hw:r.w/2+(r.k==='hwy'?1.5:1.2)});
const KEEP=[...NAMED.map(n=>[n[1],n[2]]),...GATEPTS];
function clearOf(x,z,m){if(x<WB.x0+2+m*.5||x>WB.x1-2-m*.5||z<WB.z0+2+m*.5||z>WB.z1-2-m*.5)return false;
  for(const s of ROADSEG){if(Math.abs(x-s.a[0])>60&&Math.abs(x-s.b[0])>60&&Math.sign(x-s.a[0])===Math.sign(x-s.b[0]))continue;if(segDist(x,z,s.a,s.b)[0]<s.hw+m)return false;}
  if(polyDist(x,z,RIVER)<10+m||nearCanal(x,z,2.6+m))return false;for(const g of GREENS)if(inPoly(x,z,g.p)||polyDist(x,z,g.p)<m)return false;
  const p={x,z};if(inRect(p,PIECE.T,m+2)||inRect(p,PIECE.B,m+2)||inRect(p,PIECE.M,m+2))return false;
  for(const [kx,kz] of KEEP)if(Math.hypot(x-kx,z-kz)<m+7)return false;return true;}
function zoneAt(x,z){const [px,py]=W2P(x,z);const north=z<zAtX(RIVER,x)-6;
  if(!north&&((px-220)/175)**2+((py-290)/150)**2<1)return 'cbd';
  if(!north&&distOf(x,z)===1&&((px-760)/165)**2+((py-360)/135)**2<1)return 'bgc';
  if(px>300&&px<640&&py>430&&!north)return 'villa';
  if(north)return 'mid';if(px>400&&px<690&&py<250)return 'mid';
  if(distOf(x,z)===0)return 'embo';return 'low';}
// Kenney City Builder houses (MIT, kenney.nl) placed as instanced meshes once the models load
const KPLACE=[];const KH={bldA:2,bldB:2.63,bldC:2.75,bldD:2,garage:2};
function kHouse(cx,cz){if(!clearOf(cx,cz,4.6))return false;const ks=['bldA','bldB','bldC','bldD','bldA','bldC','garage'];const k=ks[(rnd()*ks.length)|0];const s=3,h=KH[k]*s;
  KPLACE.push({k,x:cx,z:cz,r:((rnd()*4)|0)*Math.PI/2,s});addCol(cx-3,0,cz-3,cx+3,h*.92,cz+3,'bld');mapRects.push({x0:cx-3,z0:cz-3,x1:cx+3,z1:cz+3,c:'#e2d3c0',h});return true;}
const used=new Set();seed=4242;
const glassMats=[M('gl1e',{map:T.glass,emissive:0xffffff,emissiveMap:T.glassE,emissiveIntensity:.6}),M('gl2',{map:T.glass2})];
function cityTower(cx,cz,hw,hd,h){const gm=glassMats[(rnd()*2)|0];bBox(TM('cc',T.concrete),cx-hw-.4,0,cz-hd-.4,cx+hw+.4,3,cz+hd+.4,3);bBox(gm,cx-hw,3,cz-hd,cx+hw,h,cz+hd,4);
  if(rnd()<.5)bBox(C(0xd0d0d0),cx-hw*.6,h,cz-hd*.6,cx+hw*.6,h+2.5,cz+hd*.6,2);addCol(cx-hw-.4,0,cz-hd-.4,cx+hw+.4,h,cz+hd+.4,'bld');mapRects.push({x0:cx-hw,z0:cz-hd,x1:cx+hw,z1:cz+hd,c:'#c3cad6',h});}
function houseB(cx,cz,hw,hd,h,wt,ri){const flat=hRand(cz,cx)()<.32;bBox(TM('w'+wt.uuid,wt),cx-hw,0,cz-hd,cx+hw,h,cz+hd,2);
  if(flat)bBox(HD.slab,cx-hw-.05,h,cz-hd-.05,cx+hw+.05,h+.14,cz+hd+.05,2);else bBox(TM('y'+ri,T.yero[ri]),cx-hw-.25,h,cz-hd-.25,cx+hw+.25,h+.14,cz+hd+.25,1.5);
  houseDeco(cx-hw,cx+hw,cz-hd,cz+hd,h,{flat,door:true});HOUSESB.push({x0:cx-hw,x1:cx+hw,z0:cz-hd,z1:cz+hd,h,flat});
  addCol(cx-hw,0,cz-hd,cx+hw,h,cz+hd,'bld');addCol(cx-hw,h,cz-hd,cx+hw,h+.14,cz+hd,flat?'solid':'yero');mapRects.push({x0:cx-hw,z0:cz-hd,x1:cx+hw,z1:cz+hd,c:['#e4d9c8','#ddd0bd','#e8dccb','#d8cbb8'][ri%4],h});}
function midB(cx,cz,hw,hd,h){const ms=[TM('hb',T.hollow),TM('cc',T.concrete),glassMats[1]];const mm=ms[(rnd()*3)|0];bBox(mm,cx-hw,0,cz-hd,cx+hw,h,cz+hd,3);
  if(rnd()<.6)bBox(TM('ac',T.ac),cx-1,h,cz-.6,cx+.2,h+.9,cz+.6,1);addCol(cx-hw,0,cz-hd,cx+hw,h,cz+hd,'bld');mapRects.push({x0:cx-hw,z0:cz-hd,x1:cx+hw,z1:cz+hd,c:'#d8d4ce',h});}
// ---------- house detailing (v0.5.1): columns, beam band, plinth, framed windows, awnings, flat roofs with rebar ----------
// uses its own position-seeded random so the rest of the city layout stays exactly the same
function hRand(x,z){let s=(Math.floor(x*73.1)*374761393+Math.floor(z*91.7)*668265263)>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const HD={col:M('hTrim',{color:0xd6cfc2,roughness:.9}),plinth:M('hPlinth',{color:0x5e544a,roughness:.95}),frame:M('hFrame',{color:0x2c2a2a,roughness:.6}),
  glass:M('hGlass',{color:0x1b2530,roughness:.22,metalness:.35}),jal:M('hJal',{color:0x8fa3ad,roughness:.35,metalness:.3}),grille:M('hGrille',{color:0x1a1a1a,roughness:.5}),
  slab:TM('cc',T.concrete),rebar:M('hRebar',{color:0x4a3626,roughness:.7,metalness:.3}),
  awn:[TM('y0',T.yero[0]),TM('y2',T.yero[2]),TM('y4',T.yero[4])],paint:[0x2a6edb,0x2a9a5a,0xc8402a,0xe0a020,0x7a3aa0].map((c,i)=>M('hDoor'+i,{color:c,roughness:.7}))};
function hWindow(R,ax,face,u,y,sgn,awn){// ax: 'x' = window on a z-face (spans x), 'z' = on an x-face
  const w=rr2(R,.8,1.25),h=rr2(R,.75,1.05),o=sgn*.035,f=face;
  const B=(u0,y0,d0,u1,y1,d1,m)=>ax==='x'?bBox(m,u0,y0,Math.min(f+d0,f+d1),u1,y1,Math.max(f+d0,f+d1),1):bBox(m,Math.min(f+d0,f+d1),y0,u0,Math.max(f+d0,f+d1),y1,u1,1);
  B(u-w/2-.07,y-.07,0,u+w/2+.07,y+h+.07,o,HD.frame);
  const jal=R()<.5;B(u-w/2,y,0,u+w/2,y+h,o*1.6,jal?HD.jal:HD.glass);
  if(jal)for(let k=1;k<6;k++)B(u-w/2,y+h*k/6-.01,0,u+w/2,y+h*k/6+.01,o*2.2,HD.frame);
  if(R()<.55)for(let k=1;k<5;k++)B(u-w/2+w*k/5-.012,y,0,u-w/2+w*k/5+.012,y+h,o*2.6,HD.grille);
  B(u-w/2-.12,y-.13,0,u+w/2+.12,y-.07,sgn*.16,HD.col);
  if(awn&&R()<.6)B(u-w/2-.2,y+h+.18,0,u+w/2+.2,y+h+.24,sgn*.55,HD.awn[(R()*3)|0]);}
function rr2(R,a,b){return a+(b-a)*R();}
function houseDeco(x0,x1,z0,z1,h,o){const R=hRand(x0+x1,z0+z1);o=o||{};const two=h>4.4;
  for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1]])bBox(HD.col,x-.13,0,z-.13,x+.13,h+(o.flat?.55:0),z+.13,1);
  bBox(HD.plinth,x0-.03,0,z0-.03,x1+.03,.32,z1+.03,1);
  if(two){const y=Math.min(2.85,h-1.4);bBox(HD.col,x0-.06,y,z0-.06,x1+.06,y+.24,z1+.06,1);}
  const floors=two?[1.05,Math.min(3.6,h-1.25)]:[1.05];
  const faces=[['x',z1,1,x0,x1],['x',z0,-1,x0,x1],['z',x1,1,z0,z1],['z',x0,-1,z0,z1]];
  for(const[ax,face,sgn,a,b]of faces){if(o.skipFront&&ax==='x'&&sgn===o.skipFront)continue;const L=b-a;if(L<2.6)continue;const n=Math.max(1,Math.floor(L/3));
    for(const fy of floors)for(let i=0;i<n;i++){if(R()<.18)continue;hWindow(R,ax,face,a+(i+.5)*L/n+rr2(R,-.25,.25),fy,sgn,true);}}
  if(o.door){const[ax,face,sgn,a,b]=faces[(R()*2)|0];const u=rr2(R,a+.9,b-.9);const m=HD.paint[(R()*5)|0];
    if(ax==='x')bBox(m,u-.45,0,Math.min(face,face+sgn*.05),u+.45,2.05,Math.max(face,face+sgn*.05),1);else bBox(m,Math.min(face,face+sgn*.05),0,u-.45,Math.max(face,face+sgn*.05),2.05,u+.45,1);}
  if(o.flat){for(const[ax0,az0,ax1,az1]of[[x0,z0,x1,z0+.14],[x0,z1-.14,x1,z1],[x0,z0,x0+.14,z1],[x1-.14,z0,x1,z1]])bBox(HD.slab,ax0,h,az0,ax1,h+.55,az1,1);
    for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1]])for(let k=0;k<4;k++){const dx=(k%2-.5)*.12,dz=((k>>1)-.5)*.12,hh=rr2(R,.5,1.1);bBox(HD.rebar,x+dx-.012,h+.55,z+dz-.012,x+dx+.012,h+.55+hh,z+dz+.012,1);}}}
for(const H of HOUSES05)houseDeco(H.x0,H.x1,H.z0,H.z1,H.h,{skipFront:H.front});
// pass 1: towers on a 14 m grid in Makati CBD and BGC
for(let x=WB.x0+7;x<WB.x1;x+=14)for(let z=WB.z0+7;z<WB.z1;z+=14){const zn=zoneAt(x,z);if(zn!=='cbd'&&zn!=='bgc')continue;const hw=rr(4.2,5.8),hd=rr(4.2,5.8);
  if(!clearOf(x,z,Math.max(hw,hd)*1.2+1.5))continue;cityTower(x,z,hw,hd,zn==='cbd'?rr(24,82):rr(20,66));for(const dx of[-3.5,3.5])for(const dz of[-3.5,3.5])used.add(Math.round((x+dx-WB.x0)/7)+','+Math.round((z+dz-WB.z0)/7));}
// pass 2: everything else on a 7 m grid
for(let x=WB.x0+3.5;x<WB.x1;x+=7)for(let z=WB.z0+3.5;z<WB.z1;z+=7){if(used.has(Math.round((x-WB.x0)/7)+','+Math.round((z-WB.z0)/7)))continue;const zn=zoneAt(x,z);
  const jx=x+rr(-.6,.6),jz=z+rr(-.6,.6);const hw=rr(2.2,2.9),hd=rr(2.2,2.9);if(!clearOf(jx,jz,Math.max(hw,hd)*1.25+.8))continue;
  if(zn==='villa'){if(rnd()<.42){if(rnd()<.55)KPLACE.push({k:'trees',x:jx,z:jz,r:((rnd()*4)|0)*Math.PI/2,s:2.4});else if(rnd()<.7)treeAt(jx,jz,rr(.9,1.4));continue;}if(!kHouse(jx,jz))houseB(jx,jz,hw,hd,rr(3.4,4.8),WT[[3,6,0][(rnd()*3)|0]],3);if(rnd()<.4)treeAt(jx+3.4,jz+3.4,1,false);}
  else if(zn==='low'&&rnd()<.35&&kHouse(jx,jz)){}
  else if(zn==='embo'||zn==='low')houseB(jx,jz,hw,hd,rr(3,zn==='embo'?6:8.5),WT[(rnd()*8)|0],(rnd()*5)|0);
  else if(zn==='mid'){rnd()<.55?midB(jx,jz,hw,hd,rr(6,22)):houseB(jx,jz,hw,hd,rr(3,6),WT[(rnd()*8)|0],(rnd()*5)|0);}
  else midB(jx,jz,hw,hd,rr(8,18));}
// trees in parks + along main avenues
for(const gr of GREENS){let xs=gr.p.map(p=>p[0]),zs=gr.p.map(p=>p[1]);for(let i=0;i<40;i++){const x=rr(Math.min(...xs),Math.max(...xs)),z=rr(Math.min(...zs),Math.max(...zs));if(inPoly(x,z,gr.p)&&!inRect({x,z},PIECE.B,1)&&rnd()<.55)treeAt(x,z,rr(.9,1.6));}}
for(const r of ROADS){if(r.k!=='main')continue;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
  for(let t=4;t<L;t+=11)for(const sd of[-1,1]){const x=a[0]+(b[0]-a[0])*t/L+nx*sd*(r.w/2+1.4),z=a[1]+(b[1]-a[1])*t/L+nz*sd*(r.w/2+1.4);const p={x,z};
    if(x<WB.x0+2||x>WB.x1-2||z<WB.z0+2||z>WB.z1-2||inRect(p,PIECE.T,2)||inRect(p,PIECE.B,2)||inRect(p,PIECE.M,2)||polyDist(x,z,RIVER)<9||nearCanal(x,z,2.2))continue;let ok=true;for(const s of ROADSEG)if(segDist(x,z,s.a,s.b)[0]<s.hw-.3){ok=false;break;}if(ok)treeAt(x,z,.8,true);}}}
bFlush();
// world bounds
addCol(WB.x0-1,-5,WB.z0-1,WB.x1+1,80,WB.z0,'wall');addCol(WB.x0-1,-5,WB.z1,WB.x1+1,80,WB.z1+1,'wall');addCol(WB.x0-1,-5,WB.z0,WB.x0,80,WB.z1,'wall');addCol(WB.x1,-5,WB.z0,WB.x1+1,80,WB.z1,'wall');
// line-wall collision (highway medians + river), used by the cat and by guards
function lineWallPush(p,r0){for(const Lw of LINEWALLS){if(p.y>Lw.h)continue;const pts=Lw.pts;const R=Lw.r+r0;
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(p.x<Math.min(a[0],b[0])-R-.5||p.x>Math.max(a[0],b[0])+R+.5||p.z<Math.min(a[1],b[1])-R-.5||p.z>Math.max(a[1],b[1])+R+.5)continue;
    const [d,cx,cz]=segDist(p.x,p.z,a,b);if(d>=R)continue;
    if(Lw.gate>=0){const gt=gates[Lw.gate];if(gt.open>.5&&Math.hypot(cx-gt.wx,cz-gt.wz)<gt.gap)continue;}
    let nx=p.x-cx,nz=p.z-cz;if(d<1e-4){nx=-(b[1]-a[1]);nz=b[0]-a[0];}const l=Math.hypot(nx,nz)||1;p.x=cx+nx/l*R;p.z=cz+nz/l*R;}}}
// 3D pixel clouds over locked districts
const cloudSprites=[[],[],[]];
for(const d of[1,2]){seed=d*911;let n=0,tries=0;while(n<26&&tries<4000){tries++;const x=rr(WB.x0,WB.x1),z=rr(WB.z0,WB.z1);if(distOf(x,z)!==d)continue;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,transparent:true,fog:false,opacity:.96}));const sc=rr(30,55);s.scale.set(sc,sc/2,1);s.position.set(x,rr(16,42),z);s.userData.base=s.position.clone();s.userData.ph=rr(0,6);scene.add(s);cloudSprites[d].push(s);n++;}}
for(const l of pointLights){l.userData.w=new V3();l.getWorldPosition(l.userData.w);}

// ---------- night-life pass: neon signs on towers, lit windows, street lamps ----------
const LAMPPOS=[];{const NE=(hex,b)=>{const m=new THREE.MeshBasicMaterial({color:LIN(hex).multiplyScalar(b)});m.userData.lin=1;return m;};
 const neon=[NE(0xff3ea5,3.2),NE(0x2ee6ff,3),NE(0xffb22e,2.6),NE(0x7dff6a,2.4),NE(0xff4a3a,3)];const lampM=NE(0xffd9a0,3.4),winM=NE(0xffb868,1.7);
 seed=777;
 for(const c of colliders){if(c.kind!=='bld')continue;const h=c.max.y,cx=(c.min.x+c.max.x)/2,cz=(c.min.z+c.max.z)/2;const zn=zoneAt(cx,cz);const face=(rnd()*4)|0;
   if(h>8&&(zn==='cbd'||zn==='bgc'||zn==='mid')&&rnd()<.45){const m=neon[(rnd()*neon.length)|0];const sy=rr(3.5,Math.min(14,h-4));const L=rr(1.6,3.2),Hh=rr(2.5,6);
     if(face===0)bBox(m,c.max.x,sy,cz-L/2,c.max.x+.15,sy+Hh,cz+L/2,1);else if(face===1)bBox(m,c.min.x-.15,sy,cz-L/2,c.min.x,sy+Hh,cz+L/2,1);
     else if(face===2)bBox(m,cx-L/2,sy,c.max.z,cx+L/2,sy+Hh,c.max.z+.15,1);else bBox(m,cx-L/2,sy,c.min.z-.15,cx+L/2,sy+Hh,c.min.z,1);}
   else if(h<9&&rnd()<.4){const wy=rr(1.1,Math.max(1.2,h-2));if(face<2){const x=face?c.min.x-.04:c.max.x;bBox(winM,x,wy,cz-.45,x+.04,wy+.7,cz+.45,1);}else{const z=face===2?c.max.z:c.min.z-.04;bBox(winM,cx-.45,wy,z,cx+.45,wy+.7,z+.04,1);}}}
 for(const r of ROADS){if(r.k==='minor')continue;let acc=0;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];const Lg=Math.hypot(b[0]-a[0],b[1]-a[1]);const nx=-(b[1]-a[1])/Lg,nz=(b[0]-a[0])/Lg;
   for(let t=(22-acc%22);t<Lg;t+=22){const sd=(((acc+t)/22)|0)%2?1:-1;const off=r.w/2+(r.k==='hwy'?1.8:1.1);const x=a[0]+(b[0]-a[0])*t/Lg+nx*sd*off,z=a[1]+(b[1]-a[1])*t/Lg+nz*sd*off;const p={x,z};
     if(x<WB.x0+1||x>WB.x1-1||z<WB.z0+1||z>WB.z1-1||inRect(p,PIECE.T,1)||inRect(p,PIECE.B,1)||inRect(p,PIECE.M,1)||polyDist(x,z,RIVER)<8||nearCanal(x,z,2.2))continue;
     let clash=false;for(const g of GATEPTS)if(Math.hypot(x-g[0],z-g[1])<8)clash=true;if(clash)continue;
     bBox(C(0x2e2e34),x-.07,0,z-.07,x+.07,5.2,z+.07,1);const hx=x-nx*sd*.9,hz=z-nz*sd*.9;bBox(C(0x2e2e34),Math.min(x,hx)-.05,5.1,Math.min(z,hz)-.05,Math.max(x,hx)+.05,5.2,Math.max(z,hz)+.05,1);
     bBox(lampM,hx-.18,4.95,hz-.12,hx+.18,5.1,hz+.12,1);LAMPPOS.push([hx,4.85,hz]);addCol(x-.1,0,z-.1,x+.1,5.2,z+.1,'pole');}
   acc+=Lg;}}
 bFlush();}
function linearizeBasics(){const seen=new Set();scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){if(seen.has(m)||m.userData.lin)continue;seen.add(m);
  if((m.isMeshBasicMaterial||m.isLineBasicMaterial)&&m.color){m.color.convertSRGBToLinear();if(m.isMeshBasicMaterial&&!m.transparent)m.color.multiplyScalar(m.map?1.7:2.4);}m.userData.lin=1;}});}

