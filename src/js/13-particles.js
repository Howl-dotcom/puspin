// ================= SPRITES / PARTICLES =================
function iconTex(ch,col,bg){return canvasTex(16,16,(g)=>{if(bg){g.fillStyle=bg;g.beginPath();g.arc(8,8,7.5,0,7);g.fill();}g.fillStyle=col;g.font='bold 13px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,8,9);},false);}
const ICON={ex:iconTex('!','#fff','#e8262e'),q:iconTex('?','#000','#ffd400'),heart:iconTex('♥','#ff3ea5'),star:iconTex('★','#ffe14a'),z:iconTex('z','#ffffff'),coin:iconTex('₱','#2a1a00','#ffd400')};
const parts=[];
function emit(tex,pos,n=1,sp=1){for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.scale.setScalar(.35);s.position.copy(pos).add(new V3(rr(-.3,.3),rr(0,.3),rr(-.3,.3)));scene.add(s);parts.push({s,v:new V3(rr(-.5,.5)*sp,rr(1,2),rr(-.5,.5)*sp),life:1.2});}}
function updParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.s.position.addScaledVector(p.v,dt);p.v.y-=dt*.8;p.s.material.opacity=clamp(p.life,0,1);if(p.life<=0){scene.remove(p.s);p.s.material.dispose();parts.splice(i,1);}}}

