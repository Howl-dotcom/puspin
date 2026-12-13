// =====================================================================
// KENNEY ASSETS (MIT, kenney.nl) · VEHICLE LEAP + CARRY · DYNAMIC STREET JOBS
// =====================================================================
const KM={};let KREADY=false;
const KVEH={pickup:{keys:['truckRed','truckYellow','truckGreen','truckPurple'],s:1.18,rot:Math.PI},moto:{keys:['moto'],s:.82,rot:Math.PI}};
function b64buf(s){const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer;}
function kNorm(root){const bb=new THREE.Box3().setFromObject(root);const c=bb.getCenter(new V3());const w=new THREE.Group();root.position.set(-c.x,-bb.min.y,-c.z);w.add(root);return w;}
function loadKenney(done){if(!THREE.GLTFLoader){done();return;}const L=new THREE.GLTFLoader();const keys=Object.keys(KASSET);let n=keys.length;
  keys.forEach(k=>{try{glbParse(b64buf(KASSET[k]),g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const m=o.material;if(m.map){m.map.magFilter=THREE.NearestFilter;m.map.minFilter=THREE.NearestFilter;}m.roughness=Math.max(.55,m.roughness||1);m.metalness=Math.min(.2,m.metalness||0);}});
    g.scene.updateMatrixWorld(true);KM[k]=kNorm(g.scene);if(--n===0){KREADY=true;done();}},e=>{console.warn('asset',k,e);if(--n===0)done();});}catch(e){console.warn(e);if(--n===0)done();}});}
function placeKenney(){
  // instanced houses & tree tiles from the city generator
  const by={};for(const p of KPLACE)(by[p.k]=by[p.k]||[]).push(p);
  for(const k in by){const root=KM[k];if(!root)continue;root.updateMatrixWorld(true);const list=by[k];
    root.traverse(o=>{if(!o.isMesh)return;const im=new THREE.InstancedMesh(o.geometry,o.material,list.length);im.castShadow=k!=='trees';im.receiveShadow=true;const mw=o.matrixWorld.clone();const M4=new THREE.Matrix4(),R=new THREE.Matrix4(),S=new THREE.Matrix4();
      list.forEach((p,i)=>{M4.makeTranslation(p.x,0,p.z);R.makeRotationY(p.r);S.makeScale(p.s,p.s,p.s);M4.multiply(R).multiply(S).multiply(mw);im.setMatrixAt(i,M4);});im.instanceMatrix.needsUpdate=true;scene.add(im);});}
  // swap Kenney models onto pickup trucks & motorcycles in traffic
  kExtra();for(const ve of VEHS){const K=KVEH[ve.type];if(!K)continue;const key=K.keys[(rnd()*K.keys.length)|0];if(!KM[key])continue;
    for(const ch of [...ve.g.children])if(![VM.head,VM.tail,VM.brake].includes(ch.material))ve.g.remove(ch);
    const m=KM[key].clone();m.scale.setScalar(K.s);m.rotation.y=K.rot;ve.g.add(m);}}
