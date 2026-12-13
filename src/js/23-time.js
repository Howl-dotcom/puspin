// ================= LIGHTING / TIME =================
// 24-hour lighting curve (v0.5.1). Keys: minute, sun colour/intensity, sky & ground hemisphere colours/intensity,
// fog colour/density, exposure, night (lamps, stars), dusk (sunset sky), day (blue sky)
const TOD_KEYS=[
 [0,   0x7f94c8,.22, 0x2c3866,0x0b0b14,.09, 0x0b0f1c,.0075, 1.12, 1,1,0],
 [300, 0x7f94c8,.22, 0x2c3866,0x0b0b14,.09, 0x0b0f1c,.0075, 1.12, 1,1,0],
 [345, 0xff9a6a,.55, 0x8f8fc8,0x3a2a3a,.2,  0xa08ca0,.006,  1.08, .35,.5,.2],
 [420, 0xffe2bc,1.35,0xbcd4f0,0x6a5a48,.42, 0xb8cde6,.0042, 1.0, 0,0,.85],
 [720, 0xfff4e6,1.6, 0xcfe2ff,0x7a6a56,.5,  0xb0ccee,.0032, .95, 0,0,1],
 [960, 0xffe8c8,1.5, 0xc8d8f0,0x6a5a48,.45, 0xbccde0,.0036, 1.0, 0,0,.9],
 [1050,0xffb070,1.3, 0xffd8b0,0x5a3a4a,.32, 0xd29a78,.0048, 1.1, 0,0,.25],
 [1110,0xff6a4a,.6,  0x8a72c8,0x3a2840,.2,  0x6a5080,.0055, 1.15, .3,.75,0],
 [1170,0x7f94c8,.22, 0x2c3866,0x0b0b14,.09, 0x0b0f1c,.0075, 1.12, 1,1,0],
 [1440,0x7f94c8,.22, 0x2c3866,0x0b0b14,.09, 0x0b0f1c,.0075, 1.12, 1,1,0]].map(k=>k.map((v,i)=>[1,3,4,6].includes(i)?LIN(v):v));
const TOD={night:0,dusk:0,day:0,fogD:.004};const _tc=new THREE.Color(),_sd=new V3();
function updLight(){const m=((G.clock%1440)+1440)%1440;let i=0;while(TOD_KEYS[i+1][0]<m)i++;const a=TOD_KEYS[i],b=TOD_KEYS[i+1],k=(m-a[0])/Math.max(1,b[0]-a[0]);
  const L=(j)=>a[j]+(b[j]-a[j])*k;
  sun.color.copy(a[1]).lerp(b[1],k);sun.intensity=L(2);hemi.color.copy(a[3]).lerp(b[3],k);hemi.groundColor.copy(a[4]).lerp(b[4],k);hemi.intensity=L(5);
  scene.fog.color.copy(a[6]).lerp(b[6],k);TOD.fogD=L(7);scene.fog.density=TOD.fogD;postMat.uniforms.ex.value=L(8);TOD.night=L(9);TOD.dusk=L(10);TOD.day=L(11);
  // sun arc: rises east (6:00), overhead at noon, sets west (18:00); at night a high moon
  const ang=(m-360)/720*Math.PI;if(m>330&&m<1140){_sd.set(-Math.cos(ang)*48,Math.max(.22,Math.sin(ang))*52,24);}else _sd.set(-22,52,30);
  SUNOFF.copy(_sd);if(typeof dust!=='undefined')dust.material.opacity=.05+.4*(1-TOD.day)*(1-TOD.night)+.12*TOD.night;SKYU.uDay.value=TOD.day;SKYU.uSun.value.copy(_sd).normalize();
  sun.position.copy(P.pos).add(SUNOFF);sun.target.position.copy(P.pos);for(const l of pointLights)l.visible=l.userData.w.distanceTo(P.pos)<50;}

