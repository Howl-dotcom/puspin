// ================= MATERIALS & BUILDERS =================
const MC={};
const T_PUD=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='rgb(190,190,190)';g.fillRect(0,0,64,64);
  for(let i=0;i<9;i++){const x=rr(0,64),y=rr(0,64),r=rr(3,9);g.fillStyle='rgb(18,18,18)';g.beginPath();g.ellipse(x,y,r*1.4,r,rr(0,3),0,7);g.fill();g.fillStyle='rgb(90,90,90)';g.beginPath();g.ellipse(x+r,y+1,r*.5,r*.4,0,0,7);g.fill();}
  for(let i=0;i<300;i++){const v=150+rr(-40,40)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rr(0,64)|0,rr(0,64)|0,1,1);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t;})();
const WETU={value:0};
const WETGL=`uniform float uWet;varying vec3 vWP;float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.13)*.3+vn(p*4.7)*.15;}`;
function wetShader(sh,gr){sh.uniforms.uWet=WETU;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+WETGL).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat pn=fbm(vWP.xz*.21);float wet=max(smoothstep(.6-.2*uWet,.67-.2*uWet,pn)*'+(gr?'uWet':'1.')+',uWet*.6);roughnessFactor=mix(roughnessFactor,.04,wet);diffuseColor.rgb*=mix(1.,.6,wet);');}
function tuneMat(k,m){
  if(/^(gl|tgl)/.test(k)){m.roughness=.14;m.metalness=.75;m.emissiveIntensity=1.4;}
  else if(/^t(r0|r1|r2|loop|alley|hwy|main|asph2)$/.test(k)){m.roughness=.78;m.metalness=.05;m.onBeforeCompile=sh=>wetShader(sh,0);m.customProgramCacheKey=()=>'wet';}
  else if(/^t(g0|g1|g2|lot)$/.test(k)){m.onBeforeCompile=sh=>wetShader(sh,1);m.customProgramCacheKey=()=>'wetG';}
  else if(/^ty\d/.test(k)){m.roughness=.66;m.metalness=.3;}
  else if(k==='jp'||k==='jpf'){m.roughness=.28;m.metalness=.65;}
  else if(k==='water'){m.roughness=.03;m.metalness=.3;}
  else if(k==='cup'||k==='catEye'){m.roughness=.05;}
  else if(k==='rail'||k==='fence'){m.roughness=.35;m.metalness=.55;}
  else if(k.startsWith('fur')){m.roughness=.95;}}
function M(key,opts){if(MC[key])return MC[key];const o=Object.assign({roughness:.85,metalness:0},opts);if(o.color!==undefined)o.color=LIN(o.color);if(o.emissive!==undefined)o.emissive=LIN(o.emissive);
  const m=new THREE.MeshStandardMaterial(o);if(o.map&&o.map.userData&&o.map.userData.nrm){m.normalMap=o.map.userData.nrm;const s=o.map.userData.ns||1;m.normalScale.set(s,s);}tuneMat(key,m);MC[key]=m;return m;}
const C=c=>M('c'+c,{color:c});
const TM=(name,t,extra)=>M('t'+name,Object.assign({map:t},extra||{}));
function boxUV(g,w,h,d,s){const uv=g.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*dims[f][0]/s,uv.getY(i)*dims[f][1]/s);}uv.needsUpdate=true;}
const colliders=[];const mapRects=[];
function addCol(x0,y0,z0,x1,y1,z1,kind){const c={min:new V3(x0,y0,z0),max:new V3(x1,y1,z1),kind:kind||'solid',on:true};colliders.push(c);return c;}
function box(w,h,d,mat,x,y,z,o={}){const g=new THREE.BoxGeometry(w,h,d);boxUV(g,w,h,d,o.s||2);const m=new THREE.Mesh(g,mat);m.position.set(x,y+h/2,z);
  m.castShadow=o.cast!==false;m.receiveShadow=true;(o.parent||scene).add(m);
  if(o.col!==false&&!o.parent)m.userData.col=addCol(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,o.kind);
  if(o.map)mapRects.push({x0:x-w/2,z0:z-d/2,x1:x+w/2,z1:z+d/2,c:o.map,h:y+h,k:o.mk||''});return m;}
function boxA(x0,y0,z0,x1,y1,z1,mat,o={}){return box(x1-x0,y1-y0,z1-z0,mat,(x0+x1)/2,y0,(z0+z1)/2,o);}
function ground(x0,z0,x1,z1,t,y=0,s=2,name){const w=x1-x0,d=z1-z0;const g=new THREE.PlaneGeometry(w,d);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/s,uv.getY(i)*d/s);
  const m=new THREE.Mesh(g,TM(name||t.uuid,t));m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y+.03,(z0+z1)/2);m.receiveShadow=true;scene.add(m);return m;}
function cyl(rt_,rb,h,mat,x,y,z,seg=6,parent){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt_,rb,h,seg),mat);m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m;}
function plane(w,h,mat,x,y,z,ry=0,parent){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;(parent||scene).add(m);return m;}
const pointLights=[];
function lamp(x,y,z,col,int,dist){const l=new THREE.PointLight(col,int,dist,1.6);l.position.set(x,y,z);scene.add(l);pointLights.push(l);return l;}
function bulb(x,y,z,col=0xfff0a0,r=.09){const m=new THREE.Mesh(new THREE.SphereGeometry(r,6,4),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);scene.add(m);return m;}


