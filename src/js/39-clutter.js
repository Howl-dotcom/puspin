// ================= STREET LIFE & CLUTTER (v0.5.1) =================
// Rooftops: tires on yero, TV antennas, roof sampayan with laundry, potted plants, blue drums.
// Street: fiesta banderitas over the Embo road, tangled service wires, tarpaulins, plants by the doors.
(function(){
  const CL={tire:M('rubber',{color:0x161616,roughness:.92}),pole:M('antPole',{color:0x8a8d92,roughness:.5,metalness:.5}),
    pot:M('potClay',{color:0xa8552e,roughness:.9}),leaf:M('potLeaf',{color:0x3f8a3a,roughness:.8}),leaf2:M('potLeaf2',{color:0x5aa840,roughness:.8}),
    drum:M('blueDrum',{color:0x1f5fc8,roughness:.6}),rope:M('ropeC',{color:0xd8d0c0,roughness:.9}),
    cloth:[0xff3ea5,0x2ee6ff,0xffd400,0xf2f2f2,0x7dff6a,0xe85a2a,0x3a4ab0].map((c,i)=>M('cloth'+i,{color:c,roughness:.95}))};
  const all=[...HOUSES05.map(H=>Object.assign({},H,{flat:false,main:true})),...HOUSESB.filter(H=>Math.abs((H.x0+H.x1)/2)<400)];
  for(const H of all){const R=hRand(H.x1*1.7,H.z0*2.3);const top=H.h+.14,cx=(H.x0+H.x1)/2,cz=(H.z0+H.z1)/2,w=H.x1-H.x0,d=H.z1-H.z0;
    const px=()=>H.x0+.5+R()*(w-1),pz=()=>H.z0+.5+R()*(d-1);
    if(!H.flat){
      if(R()<.4){const n=2+(R()*3|0);for(let i=0;i<n;i++)bAdd(CL.tire,TPL.torus,.28,.28,.28,px(),top+.06,pz(),1);}
      if(R()<.32){const x=R()<.5?H.x0+.4:H.x1-.4,z=R()<.5?H.z0+.4:H.z1-.4,hh=1.4+R()*.9;bBox(CL.pole,x-.025,top,z-.025,x+.025,top+hh,z+.025,1);
        for(let k=0;k<3;k++){const y=top+hh-.12-k*.22,L=.65-k*.12;bBox(CL.pole,x-L/2,y-.012,z-.012,x+L/2,y+.012,z+.012,1);}}}
    else{
      if(R()<.55){const z=cz+(R()-.5)*d*.5;const x0=H.x0+.5,x1=H.x1-.5;for(const x of[x0,x1])bBox(CL.pole,x-.025,top,z-.025,x+.025,top+1.5,z+.025,1);
        bBox(CL.rope,x0,top+1.47,z-.008,x1,top+1.49,z+.008,1);for(let x=x0+.35;x<x1-.3;x+=.38+R()*.25){if(R()<.25)continue;const cw=.25+R()*.25,ch=.3+R()*.35;
          bBox(CL.cloth[(R()*7)|0],x,top+1.47-ch,z-.01,x+cw,top+1.47,z+.01,1);}}
      const np=R()<.5?2+(R()*4|0):0;for(let i=0;i<np;i++){const x=H.x0+.35+R()*(w-.7),z=R()<.5?H.z0+.35:H.z1-.35;bAdd(CL.pot,TPL.cyl,.16,.28,.16,x,top+.14,z,1);
        bAdd(R()<.5?CL.leaf:CL.leaf2,TPL.ico,.26,.3,.26,x,top+.48,z,1);}
      if(R()<.3)bAdd(CL.drum,TPL.cyl,.3,.85,.3,px(),top+.42,pz(),1);}
    // potted plants by the front door of the hand-built Embo houses
    if(H.main&&H.front){const fz=H.front>0?H.z1+.35:H.z0-.35;for(let i=0;i<2+(R()*3|0);i++){const x=H.x0+.4+R()*(w-.8);if(R()<.35)continue;
      bAdd(CL.pot,TPL.cyl,.18,.32,.18,x,.16,fz,1);bAdd(R()<.5?CL.leaf:CL.leaf2,TPL.ico,.3,.36,.3,x,.55,fz,1);}}}
  bFlush();
  // ---- fiesta banderitas: strings of paper flags across the Embo road ----
  {const pos=[],col=[],pal=[[1,.24,.65],[.18,.9,1],[1,.83,0],[.49,1,.42],[.95,.95,.95],[1,.4,.15]].map(c=>c.map(x=>Math.pow(x,2.2)));
    for(let x=-36;x<=32;x+=5.5){const z0=-5.6,z1=6.2,y0=5.1,sag=.9,N=Math.floor((z1-z0)/.42);
      for(let i=0;i<N;i++){const t=(i+.5)/N,z=z0+(z1-z0)*t,y=y0-sag*4*t*(1-t),xx=x+Math.sin(t*3.1)*.6,c=pal[i%pal.length];
        pos.push(xx,y,z-.15, xx,y,z+.15, xx,y-.32,z);for(let k=0;k<3;k++)col.push(...c);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9}));m.castShadow=true;scene.add(m);
    const lp=[];for(let x=-36;x<=32;x+=5.5){const N=14;for(let i=0;i<N;i++){const f=(t)=>[x+Math.sin(t*3.1)*.6,5.1-.9*4*t*(1-t),-5.6+11.8*t];lp.push(...f(i/N),...f((i+1)/N));}}
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));scene.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x222222})));}
  // ---- service drops: tangled wires from the poles to the house fronts ----
  {const lp=[];const R=hRand(3,7);for(const[px,pz]of poleXs){const near=HOUSES05.filter(H=>H.front&&Math.abs((H.x0+H.x1)/2-px)<16&&Math.sign(H.front>0?H.z1:H.z0)===Math.sign(pz));
      for(const H of near)for(let k=0;k<2+(R()*2|0);k++){const tx=H.x0+.5+R()*(H.x1-H.x0-1),tz=H.front>0?H.z1+.02:H.z0-.02,ty=2.6+R()*.8,a=[px,5.6+R()*.6,pz],b=[tx,ty,tz],sag=.35+R()*.5;
        const N=10;for(let i=0;i<N;i++){const P=(t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];lp.push(...P(i/N),...P((i+1)/N));}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x111111})));}
  // ---- tarpaulins on a few house fronts ----
  const TARPS=[['HAPPY FIESTA, EMBO!','#d81b60','#ffd400'],['Maligayang Kaarawan, Lola Pacing! 80','#1565c0','#ffffff'],['LOAD · GCASH · ICE · YELO','#2e7d32','#ffffff'],
    ['FOR RENT · 0917-XXX-XXXX','#f5f5f5','#c62828'],['Congrats, Totoy! Grade 6 Graduate','#6a1b9a','#ffd54f']];
  let ti=0;for(const H of HOUSES05){if(!H.front||ti>=TARPS.length)continue;const R=hRand(H.x0,H.h);if(R()<.45)continue;const [txt,bg,fg]=TARPS[ti++];
    const tex=canvasTex(256,64,g=>{g.fillStyle=bg;g.fillRect(0,0,256,64);g.fillStyle=fg;g.font='bold 22px sans-serif';g.textAlign='center';g.textBaseline='middle';
      const words=txt.split(' ');let l1='',l2='';for(const w of words)(l1.length<18?l1+=w+' ':l2+=w+' ');g.fillText(l1.trim(),128,l2?20:32);if(l2)g.fillText(l2.trim(),128,46);
      g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=4;g.strokeRect(2,2,252,60);},false);
    const fz=H.front>0?H.z1+.05:H.z0-.05,x=H.x0+(H.x1-H.x0)*(.3+R()*.4),y=Math.min(H.h-.5,2.6+R()*.4);plane(2.6,.65,new THREE.MeshStandardMaterial({map:tex,roughness:.8,side:THREE.DoubleSide}),x,y,fz,H.front>0?0:Math.PI);}
})();
