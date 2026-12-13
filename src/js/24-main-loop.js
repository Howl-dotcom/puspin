// ================= MAIN LOOP =================
let last=performance.now();
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);last=now;step(dt);render();}
function step(dt){const t=G.time;
  const sim=!G.paused&&!G.overlay;
  if(sim){G.time+=dt;G.clock=(G.clock+dt/3)%1440;updatePlayer(dt);updateNPCs(dt);updFlood(dt);updTraffic(dt);updJobs(dt);updateObjects(dt);updateWanted(dt);updChaos(dt);updParkour(dt);updParts(dt);}
  else if(G.overlay==='map'){for(let d=1;d<3;d++)if(G.revealAnim[d]>0&&G.reveal[d]<1)G.reveal[d]=Math.min(1,G.reveal[d]+dt/3);}
  for(const k in pressed)delete pressed[k];
  updateCamera(sim?dt:0.0001);introCam(dt);updLight();updWeather(sim?dt:0);applyNight(sim?dt:.016);sndTick(dt);hudQuiet(dt);
  if(!G.paused){pumpToast(dt);pumpBanner(dt);updHUD(dt);drawMinimap(performance.now()/1000);}
  drawWorldMap(performance.now()/1000);}
const DUSTN=420,dustG=new THREE.BufferGeometry(),dustP=new Float32Array(DUSTN*3),dustV=[];
for(let i=0;i<DUSTN;i++){dustP[i*3]=P.pos.x+rr(-14,14);dustP[i*3+1]=rr(0,7);dustP[i*3+2]=P.pos.z+rr(-14,14);dustV.push(rr(0,6));}
dustG.setAttribute('position',new THREE.BufferAttribute(dustP,3));
const dust=new THREE.Points(dustG,new THREE.PointsMaterial({color:LIN(0xffc890).multiplyScalar(1.6),size:.045,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));dust.frustumCulled=false;dustG.setDrawRange(0,240);scene.add(dust);
function updDust(dt,t){const a=dustP;for(let i=0;i<DUSTN;i++){let x=a[i*3],y=a[i*3+1],z=a[i*3+2];const s=dustV[i];x+=Math.sin(t*.3+s)*dt*.15;y+=Math.sin(t*.5+s*2)*dt*.08;z+=Math.cos(t*.27+s)*dt*.15;
  if(x-P.pos.x>14)x-=28;else if(x-P.pos.x<-14)x+=28;if(z-P.pos.z>14)z-=28;else if(z-P.pos.z<-14)z+=28;if(y<P.pos.y-1)y+=7;if(y>P.pos.y+6)y-=7;a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z;}dustG.attributes.position.needsUpdate=true;}
function render(){updDust(1/60,performance.now()/1000);renderer.setRenderTarget(rt);renderer.render(scene,camera);
  if(bloomOn){brightMat.uniforms.t.value=rt.texture;fsPass(brightMat,bA);for(let i=0;i<2;i++){blurMat.uniforms.t.value=bA.texture;blurMat.uniforms.dir.value.set(1.7/bA.width,0);fsPass(blurMat,bB);blurMat.uniforms.t.value=bB.texture;blurMat.uniforms.dir.value.set(0,1.7/bA.height);fsPass(blurMat,bA);}}
  postMat.uniforms.b.value=bA.texture;postMat.uniforms.bk.value=bloomOn?.9:0;postMat.uniforms.time.value=performance.now()/1000;fsPass(postMat,null);}
CAM.tgt.set(P.pos.x,P.pos.y+.55,P.pos.z);
requestAnimationFrame(frame);
$('load').textContent='Ready. Press PLAY (sound on).';
$('go').addEventListener('click',()=>{initAudio();if(AC&&AC.state==='suspended')AC.resume();$('start').classList.add('hidden');G.paused=false;G.started=true;G.lastProg=G.time;
  setTimeout(()=>toast('Welcome to Embo, Puspin! Street jobs pop up around you based on the weather, traffic and who is around. Finish 3 in a district to earn the Street Rep that opens the next checkpoint. [J] = live job board.'),7200);sfx.meow(1.1);});
window.__game={keys,pressed,G,P,Q,step,render,tp,debug,openOverlay,closeOverlay,unlockDistrict,addProg,CAM};

