// ================= CORE =================
const $=id=>document.getElementById(id);
const V3=THREE.Vector3;
let seed=7331;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const rr=(a,b)=>a+rnd()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ZB=30; // z half extent

const canvas=$('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
const ANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy());
renderer.setPixelRatio(1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,16/9,0.08,420);

// --- low-res pixel pipeline
let RT_H=540;let rt=null,rtW=960,bA=null,bB=null,bloomOn=true;
const HDRT=(renderer.capabilities.isWebGL2||renderer.extensions.get('OES_texture_half_float'))?THREE.HalfFloatType:THREE.UnsignedByteType;
const postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsScene=new THREE.Scene(),FSQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2));FSQ.frustumCulled=false;fsScene.add(FSQ);
const SM=(u,fs)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:fs,depthTest:false,depthWrite:false});
const brightMat=SM({t:{value:null},th:{value:.85}},`uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(max(c.r,c.g),c.b);gl_FragColor=vec4(c*smoothstep(th,th+.9,l),1.);}`);
const blurMat=SM({t:{value:null},dir:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 dir;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=texture2D(t,vUv+dir*1.38).rgb*.316;c+=texture2D(t,vUv-dir*1.38).rgb*.316;c+=texture2D(t,vUv+dir*3.23).rgb*.07;c+=texture2D(t,vUv-dir*3.23).rgb*.07;gl_FragColor=vec4(c,1.);}`);
const postMat=SM({t:{value:null},b:{value:null},res:{value:new THREE.Vector2(960,540)},time:{value:0},bk:{value:.9},ex:{value:1.15},uPix:{value:0}},`uniform sampler2D t;uniform sampler2D b;uniform vec2 res;uniform float time;uniform float bk;uniform float ex;uniform float uPix;varying vec2 vUv;
 float bayer(vec2 p){p=mod(p,4.);int i=int(p.x)+int(p.y)*4;float m[16];m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
  for(int k=0;k<16;k++){if(k==i)return m[k]/16.;}return 0.;}
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 px=floor(vUv*res);vec2 uv=(px+.5)/res;vec2 cd=(uv-.5)*.0012;
  vec3 c=vec3(texture2D(t,uv+cd).r,texture2D(t,uv).g,texture2D(t,uv-cd).b);
  c+=texture2D(b,vUv).rgb*bk;c*=ex;c=aces(c);
  float l=dot(c,vec3(.299,.587,.114));c=mix(c,c*vec3(.9,1.,1.1),(1.-l)*.35);c=mix(c,c*vec3(1.05,1.,.92),l*.2);c=mix(vec3(l),c,1.12);
  c=pow(max(c,0.),vec3(1./2.2));
  if(uPix>.5){float d=bayer(px)-.5;c=floor(c*72.+.5+d*.35)/72.;}
  c+=(hash(px+fract(time*7.)*61.)-.5)*.018;
  float v=1.-.45*pow(length(vUv-.5)*1.35,2.2);gl_FragColor=vec4(c*v,1.);}`);
function fsPass(mat,target){FSQ.material=mat;renderer.setRenderTarget(target);renderer.render(fsScene,postCam);}
function resize(){
  const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);
  const H=RT_H||Math.max(240,Math.round(h*(window.__qscale||1)));rtW=Math.max(200,Math.round(H*w/h));
  [rt,bA,bB].forEach(x=>x&&x.dispose());
  rt=new THREE.WebGLRenderTarget(rtW,H,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,wrapS:THREE.ClampToEdgeWrapping,wrapT:THREE.ClampToEdgeWrapping,generateMipmaps:false,type:HDRT});
  const bo={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:HDRT,depthBuffer:false,generateMipmaps:false};
  bA=new THREE.WebGLRenderTarget(Math.max(64,Math.round(w/4)),Math.max(36,Math.round(h/4)),bo);bB=new THREE.WebGLRenderTarget(bA.width,bA.height,bo);
  postMat.uniforms.t.value=rt.texture;postMat.uniforms.res.value.set(rtW,H);
  camera.aspect=w/h;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();

// --- sky + fog + light
function canvasTex(w,h,draw,rep=true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANISO;t.encoding=THREE.sRGBEncoding;
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}t.userData={c,g};return t;}
const skyTex=canvasTex(4,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3d2b6b');gr.addColorStop(.35,'#c0628a');gr.addColorStop(.62,'#ff9a5c');gr.addColorStop(.8,'#ffd08a');gr.addColorStop(1,'#ffe3b0');g.fillStyle=gr;g.fillRect(0,0,w,h);},false);
scene.background=skyTex;
const LIN=c=>new THREE.Color(c).convertSRGBToLinear();
scene.fog=new THREE.FogExp2(LIN(0xc99078),.0055);
const hemi=new THREE.HemisphereLight(LIN(0xffd6a8),LIN(0x553a66),.3);scene.add(hemi);
const amb=new THREE.AmbientLight(LIN(0x6a4a70),.06);scene.add(amb);
const sun=new THREE.DirectionalLight(LIN(0xffc488),1.35);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:170});sun.shadow.bias=-0.0004;
scene.add(sun);scene.add(sun.target);
const SUNOFF=new V3(-40,30,26);
// image-based lighting from a procedural dusk sky (reflections on glass, wet roads, yero)
{const ss=new THREE.Scene();const sg=new THREE.SphereGeometry(10,64,32);const pa=sg.attributes.position,cols=[];const sd=new V3(-.72,.54,.47).normalize();const v=new V3();
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),ss_=(e0,e1,x)=>{const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return t*t*(3-2*t);};
  for(let i=0;i<pa.count;i++){v.set(pa.getX(i),pa.getY(i),pa.getZ(i)).normalize();const y=v.y;const top=[.06,.05,.16],mid=[.8,.3,.28],hor=[1.3,.7,.36],gr=[.08,.07,.09];
    let c=y>0?mix(hor,mix(mid,top,ss_(.18,.75,y)),ss_(0,.18,y)):mix(hor.map(x=>x*.5),gr,ss_(0,.3,-y));const s=Math.pow(Math.max(v.dot(sd),0),80);c=[c[0]+4*s,c[1]+2*s,c[2]+.8*s];cols.push(...c);}
  sg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));ss.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(ss,0).texture;pm.dispose();}

