// ================= REAL MAP DATA (traced from a street map of Makati · BGC · Pembo, in image px) =================
// 1 image px = 0.35 m of game world. Pembo anchor px(1010,575) -> world(-2.5,0) so the Embo set piece sits in Pembo.
const RS=.35,RAX=1010,RAY=575;
const P2W=([px,py])=>[(px-RAX)*RS-2.5,(py-RAY)*RS];
const W2P=(x,z)=>[(x+2.5)/RS+RAX,z/RS+RAY];
const WB={x0:P2W([0,0])[0],x1:P2W([1160,0])[0],z0:P2W([0,60])[1],z1:P2W([0,760])[1]}; // world bounds
const pl=a=>a.map(P2W);
const HWY_EDSA=pl([[690,0],[682,100],[660,160],[625,200],[580,232],[530,252],[450,310],[380,370],[300,440],[240,490],[180,550],[110,610],[50,640],[0,662],[-40,690]]);
const HWY_C5=pl([[1150,0],[1135,70],[1115,140],[1080,185],[1040,225],[1000,285],[960,350],[930,390],[890,420],[860,450],[840,480],[825,520],[820,560],[835,600],[860,630],[880,670],[895,710],[900,760],[890,830],[875,905]]);
const RIVER=pl([[350,0],[400,30],[428,62],[465,76],[510,72],[560,62],[620,50],[670,46],[705,52],[760,75],[800,86],[850,102],[900,122],[950,142],[985,165],[1010,195],[1040,218],[1075,238],[1110,250],[1160,262]]);
const ROADS=[
 {n:'EDSA',k:'hwy',w:12,p:HWY_EDSA},
 {n:'C-5',k:'hwy',w:9,p:HWY_C5},
 {n:'Skyway',k:'hwy',w:9,p:pl([[-20,370],[0,400],[30,460],[70,520],[110,580],[140,630],[170,690],[210,770],[250,850]])},
 {n:'Kalayaan Ave',k:'main',w:6,p:pl([[20,10],[150,70],[260,115],[360,150],[470,180],[560,195],[625,200]])},
 {n:'Kalayaan Ave',k:'main',w:6,p:pl([[625,200],[700,195],[800,205],[880,225],[940,250],[1000,285]])},
 {n:'Buendia Ave',k:'main',w:7,p:pl([[180,60],[250,115],[300,165],[360,215],[410,260],[452,308]])},
 {n:'Ayala Ave',k:'main',w:7,p:pl([[40,150],[130,205],[200,250],[260,295],[300,345],[332,412]])},
 {n:'Paseo de Roxas',k:'main',w:6,p:pl([[340,160],[280,220],[230,280],[185,330],[150,380],[110,440]])},
 {n:'Makati Ave',k:'main',w:6,p:pl([[280,50],[225,120],[185,170],[150,215],[110,270],[60,335]])},
 {n:'McKinley Rd',k:'main',w:6,p:pl([[332,412],[380,432],[440,462],[500,490],[560,500],[620,515],[660,540]])},
 {n:'Lawton Ave',k:'main',w:6,p:pl([[660,540],[640,600],[600,660],[580,720],[575,800]])},
 {n:'5th Ave',k:'main',w:6,p:pl([[705,300],[700,345],[695,400],[690,450],[680,500],[668,540]])},
 {n:'32nd St',k:'main',w:7,p:pl([[575,330],[700,345],[800,368],[880,395],[905,410]])},
 {n:'Bonifacio Blvd',k:'main',w:6,p:pl([[600,215],[605,270],[602,330]])},
 {n:'Upper McKinley Rd',k:'main',w:6,p:pl([[785,780],[792,700],[808,655],[835,618],[856,628]])},
 {n:'Pembo Access Rd',k:'main',w:6,p:pl([[903,575],[826,575],[790,545],[785,480],[800,418]])},
 {n:'J.P. Rizal Ext',k:'main',w:5,p:pl([[1035,290],[1030,380],[1040,470],[1110,480]])},
 {n:'Rockwell Dr',k:'minor',w:4,p:pl([[430,150],[480,160],[530,170]])},
 {n:'Gen. Luna St',k:'minor',w:4,p:pl([[1090,640],[1095,700],[1100,770]])},
 {n:'Forbes Park Rd',k:'minor',w:4,p:pl([[420,500],[470,540],[520,560],[560,600],[600,620]])},
 {n:'Dasmariñas Rd',k:'minor',w:4,p:pl([[330,560],[400,600],[470,620],[520,680],[540,760]])},
 {n:'Bangkal Rd',k:'minor',w:4,p:pl([[40,440],[110,470],[180,520],[230,560]])},
 {n:'West Rembo Rd',k:'minor',w:4,p:pl([[860,240],[905,300],[950,330],[1000,330]])},
 {n:'Rizal St',k:'minor',w:4,p:pl([[940,660],[990,700],[1050,700],[1110,690]])},
 {n:'Guadalupe Rd',k:'minor',w:4,p:pl([[560,195],[590,130],[640,95]])},
];
const GREENS=[
 {n:'Manila Golf',p:pl([[565,315],[600,300],[640,325],[655,380],[650,430],[620,470],[585,455],[565,400]])},
 {n:'American Cemetery',p:pl([[700,520],[795,520],[805,600],[785,705],[700,705],[690,600]])},
 {n:'Washington Sycip Park',p:pl([[100,60],[205,60],[205,140],[100,140]])},
 {n:'BGC Greenway',p:pl([[628,490],[682,490],[682,512],[628,512]])},
 {n:'Forbes Greens',p:pl([[300,500],[330,495],[335,540],[300,545]])},
];
const MAPLABELS=[['MAKATI CITY',230,180],['GUADALUPE VIEJO',575,135],['WEST REMBO',905,185],['PINEDA',1015,150],['PEMBO',960,690],['RIZAL',980,740],['FORBES PARK',490,458],['DASMARIÑAS',352,617],['BANGKAL',55,502],['MAGALLANES',160,716],['BONIFACIO GLOBAL CITY',760,300],['PASIG RIVER',600,30]].map(([n,x,y])=>{const w=P2W([x,y]);return [n,w[0],w[1]];});
const NAMED=[['Pembo',960,600],['West Rembo',905,230],['Rizal',980,720],['Pineda',1015,180],['Market! Market!',830,420],['Uptown BGC',800,260],['High Street',720,410],['Manila Golf',610,390],['American Cemetery',745,610],['Forbes Park',480,500],['Dasmariñas',380,640],['Guadalupe',560,140],['Ayala Triangle',230,250],['Greenbelt',140,330],['Bangkal',60,500],['Magallanes',150,700],['Rockwell',480,170]].map(([n,x,y])=>{const w=P2W([x,y]);return [n,w[0],w[1]];});
function xAtZ(pts,z){if(z<=pts[0][1])return pts[0][0];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(z<=b[1]){const t=(z-a[1])/(b[1]-a[1]||1);return a[0]+(b[0]-a[0])*t;}}return pts[pts.length-1][0];}
function zAtX(pts,x){if(x<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(x<=b[0]){const t=(x-a[0])/(b[0]-a[0]||1);return a[1]+(b[1]-a[1])*t;}}return pts[pts.length-1][1];}
function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1];const l2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));const cx=a[0]+dx*t,cz=a[1]+dz*t;return [Math.hypot(x-cx,z-cz),cx,cz];}
function polyDist(x,z,pts){let best=1e9;for(let i=1;i<pts.length;i++){const d=segDist(x,z,pts[i-1],pts[i])[0];if(d<best)best=d;}return best;}
function inPoly(x,z,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if(((a[1]>z)!==(b[1]>z))&&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;}
// Set pieces (hand-built mission areas) and their placement
const PIECE={T:{x0:-40,x1:35,z0:-30,z1:30},
 B:{cx:-111,cz:-54.25},M:{cx:-280.75,cz:-96.25}};
PIECE.B.x0=PIECE.B.cx-35;PIECE.B.x1=PIECE.B.cx+35;PIECE.B.z0=PIECE.B.cz-30;PIECE.B.z1=PIECE.B.cz+30;
PIECE.M.x0=PIECE.M.cx-37.5;PIECE.M.x1=PIECE.M.cx+37.5;PIECE.M.z0=PIECE.M.cz-30;PIECE.M.z1=PIECE.M.cz+30;
const inRect=(p,r,m=0)=>p.x>r.x0-m&&p.x<r.x1+m&&p.z>r.z0-m&&p.z<r.z1+m;
const GATEPTS=[[-67.0,0],[P2W([329,415])[0],P2W([329,415])[1]]];
// Esteros (drainage canals): a Taguig back-alley canal, one along the Embo side of C-5, one south of Kalayaan Ave in Makati
function offsetPl(pts,d){return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [p[0]-dz/l*d,p[1]+dx/l*d];});}
const CANALS=[[[-39.5,-17.7],[34.5,-17.7]],
 (()=>{const a=offsetPl(HWY_C5,8),b=offsetPl(HWY_C5,-8);const i=(HWY_C5.length/2)|0;return a[i][0]>HWY_C5[i][0]?a:b;})(),
 (()=>{const k=ROADS.find(r=>r.n==='Kalayaan Ave').p;const a=offsetPl(k,7);return a[2][1]>k[2][1]?a:offsetPl(k,-7);})()];
function nearCanal(x,z,d){for(const cn of CANALS)if(polyDist(x,z,cn)<d)return true;return false;}

