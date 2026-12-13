// ================= LIGHTING / TIME =================
const sunA=LIN(0xffc488),sunB=LIN(0xff6a4a),hemA=LIN(0xffe2c0),hemB=LIN(0x7a6ac8),fogA=LIN(0xc99078),fogB=LIN(0x5a4a7a);
function updLight(){const k=clamp((G.clock-(17*60+20))/110,0,1)*.8;sun.color.copy(sunA).lerp(sunB,k);sun.intensity=1.35-k*.7;hemi.color.copy(hemA).lerp(hemB,k);hemi.intensity=.3-k*.1;postMat.uniforms.ex.value=1.15+k*.25;scene.fog.color.copy(fogA).lerp(fogB,k);
  sun.position.copy(P.pos).add(SUNOFF);sun.target.position.copy(P.pos);for(const l of pointLights)l.visible=l.userData.w.distanceTo(P.pos)<50;}

