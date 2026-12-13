// ================= PLAYER CAT =================
const catTex=canvasTex(16,16,(g)=>{g.fillStyle='#f08a2c';g.fillRect(0,0,16,16);g.fillStyle='#c25a16';for(let x=1;x<16;x+=4)g.fillRect(x,0,2,16);g.fillStyle='#f7a44c';g.fillRect(0,0,16,2);});
const furTex=canvasTex(64,32,(g)=>{noise(g,64,32,'#d27a2c',26,700);for(let x=0;x<64;x+=6){g.fillStyle='rgba(130,58,16,.32)';g.fillRect(x,0,2,32);g.fillStyle='rgba(150,70,20,.18)';g.fillRect(x+2,4,1,24);}for(let i=0;i<260;i++){g.fillStyle=rnd()<.5?'rgba(110,48,12,.25)':'rgba(255,210,150,.22)';g.fillRect(rr(0,64)|0,rr(0,32)|0,1,rr(1,3)|0);}
  g.fillStyle='rgba(255,200,140,.35)';g.fillRect(0,0,64,4);for(let i=0;i<120;i++){g.fillStyle='rgba(255,220,170,.35)';g.fillRect(rr(0,64)|0,rr(0,32)|0,1,2);}});
const furW=canvasTex(16,16,(g)=>noise(g,16,16,'#f1e6d6',18,90));
function buildCat(){
  const g=new THREE.Group();const root=new THREE.Group();g.add(root);
  const F=M('furCat',{map:furTex}),Wt=M('furWhite',{map:furW}),Pk=M('catPink',{color:0xe0909e,roughness:.55}),Eye=M('catEye',{color:0xb8e04a,emissive:0x4a7010,emissiveIntensity:.6}),Bk=M('catBlack',{color:0x070707,roughness:.2});
  const sph=(p,rx,ry,rz,m,x,y,z,seg=14)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(1,seg,Math.round(seg*.7)),m);s.scale.set(rx,ry,rz);s.position.set(x,y,z);s.castShadow=true;s.receiveShadow=true;p.add(s);return s;};
  const cyl=(p,r0,r1,h,m,x,y,z)=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,10),m);s.position.set(x,y,z);s.castShadow=true;p.add(s);return s;};
  const body=new THREE.Group();body.position.y=.22;root.add(body);
  sph(body,.105,.1,.2,F,0,0,0);sph(body,.1,.105,.11,F,0,.012,.13);sph(body,.108,.1,.115,F,0,0,-.14);sph(body,.08,.055,.16,Wt,0,-.055,.03);sph(body,.065,.07,.05,Wt,0,-.005,.205);
  const neck=new THREE.Group();neck.position.set(0,.07,.2);body.add(neck);sph(neck,.06,.07,.06,F,0,0,0);
  const head=new THREE.Group();head.position.set(0,.06,.05);neck.add(head);
  sph(head,.085,.078,.08,F,0,.02,.03,18);sph(head,.05,.036,.042,Wt,0,-.012,.095);for(const s of[-1,1])sph(head,.042,.038,.04,F,s*.045,-.002,.07);
  sph(head,.013,.009,.009,Pk,0,.012,.137,8);
  const ears=[];for(const s of[-1,1]){const eg=new THREE.Group();eg.position.set(s*.052,.085,.015);eg.rotation.z=-s*.28;head.add(eg);
    const e=new THREE.Mesh(new THREE.ConeGeometry(.036,.075,4),F);e.rotation.y=Math.PI/4;e.position.y=.03;e.scale.z=.55;e.castShadow=true;eg.add(e);
    const ei=new THREE.Mesh(new THREE.ConeGeometry(.024,.055,4),Pk);ei.rotation.y=Math.PI/4;ei.position.set(0,.026,.008);ei.scale.z=.4;eg.add(ei);ears.push(eg);
    sph(head,.019,.019,.012,Eye,s*.036,.036,.093,10);const pu=new THREE.Mesh(new THREE.BoxGeometry(.0055,.024,.004),Bk);pu.position.set(s*.036,.036,.105);head.add(pu);
    sph(head,.004,.004,.003,M('catGlint',{color:0xffffff,emissive:0xffffff}),s*.03,.044,.104,6);}
  {const wp=[];for(const s of[-1,1])for(const k of[-1,0,1]){wp.push(s*.035,-.005+k*.006,.12, s*.15,.01+k*.022,.1);}const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));
    head.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:0xf4f0e8,transparent:true,opacity:.75})));}
  const legs=[],knees=[];
  for(const [x,z,fr] of[[-.06,.15,1],[.06,.15,1],[-.065,-.15,0],[.065,-.15,0]]){const p=new THREE.Group();p.position.set(x,-.03,z);body.add(p);
    if(fr){cyl(p,.034,.029,.1,F,0,-.05,0);}else{sph(p,.052,.07,.062,F,0,-.025,-.005);cyl(p,.033,.025,.08,F,0,-.07,-.01);}
    const k=new THREE.Group();k.position.set(0,fr?-.1:-.11,fr?0:-.01);p.add(k);cyl(k,.027,.023,.085,F,0,-.04,0);sph(k,.03,.018,.038,Wt,0,-.083,.012,10);legs.push(p);knees.push(k);}
  const tail=[];let parent=body;
  for(let i=0;i<9;i++){const p=new THREE.Group();p.position.set(0,i?0:.05,i?-.052:-.22);parent.add(p);const r=.024-i*.0016;const s=new THREE.Mesh(new THREE.CylinderGeometry(r*.92,r,.058,8),i>6?Wt:F);s.rotation.x=Math.PI/2;s.position.z=-.026;s.castShadow=true;p.add(s);tail.push(p);parent=p;}
  g.scale.setScalar(1.3);
  return {g,root,body,head,legs,knees,tail,ears,neck};
}
const cat=buildCat();scene.add(cat.g);
