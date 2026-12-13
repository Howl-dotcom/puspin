// ================= AUDIO (procedural Web Audio) =================
let AC=null,master=null,muted=false;
function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.45;master.connect(AC.destination);}catch(e){AC=null;}}
function osc(type,f0,f1,dur,vol,when=0,fq=0,q=1){if(!AC||muted)return;const t=AC.currentTime+when;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+dur);let n=o;if(fq){const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=fq;f.Q.value=q;o.connect(f);n=f;}n.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);return o;}
let nbuf=null;function nz(dur,vol,fq,q=1,when=0,type='bandpass'){if(!AC||muted)return;if(!nbuf){nbuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const t=AC.currentTime+when;const s=AC.createBufferSource();s.buffer=nbuf;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fq;f.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*.5);s.stop(t+dur+.05);}
const sfx={
 meow(p=1){if(!AC||muted)return;const t=AC.currentTime;const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o2.type='triangle';
  o.frequency.setValueAtTime(430*p,t);o.frequency.linearRampToValueAtTime(820*p,t+.13);o.frequency.linearRampToValueAtTime(600*p,t+.42);o2.frequency.setValueAtTime(860*p,t);o2.frequency.linearRampToValueAtTime(1640*p,t+.13);o2.frequency.linearRampToValueAtTime(1150*p,t+.42);
  f.type='bandpass';f.Q.value=2.5;f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(1800,t+.15);f.frequency.linearRampToValueAtTime(1100,t+.42);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.05);g.gain.linearRampToValueAtTime(.35,t+.3);g.gain.exponentialRampToValueAtTime(.001,t+.48);
  o.connect(f);o2.connect(f);f.connect(g);g.connect(master);o.start(t);o2.start(t);o.stop(t+.5);o2.stop(t+.5);},
 clang(){[523,789,1046,1397,1661].forEach((f,i)=>osc(i%2?'square':'triangle',f,f*.97,.5-i*.05,.09,0));nz(.25,.25,4000,2);osc('triangle',110,70,.25,.25);},
 clatter(){for(let i=0;i<5;i++)nz(.07,.3,1500+i*400,3,i*.06);osc('square',220,120,.12,.12);osc('square',330,180,.1,.08,.12);},
 chime(){[1318,1760,2093].forEach((f,i)=>osc('sine',f,0,.6,.12,i*.08));},
 alert(){osc('square',880,0,.12,.1);osc('square',660,0,.14,.1,.13);},
 jingle(){[523,659,784,1046,784,1046].forEach((f,i)=>osc('square',f,0,.16,.09,i*.09));[262,330,392].forEach((f,i)=>osc('triangle',f,0,.4,.12,i*.18));},
 unlock(){[392,523,659,784,1046,1318,1568].forEach((f,i)=>osc('square',f,0,.25,.08,i*.1));[196,262,330,392].forEach((f,i)=>osc('triangle',f,0,.7,.14,i*.2));nz(1.6,.08,6000,.5,.2,'highpass');},
 swipe(){nz(.16,.35,2600,.8);},
 pickup(){osc('square',988,1975,.12,.09);osc('square',1318,2637,.12,.07,.06);},
 coin(){osc('square',1568,0,.07,.07);osc('square',2093,0,.15,.07,.06);},
 shoo(){nz(.5,.4,5000,1.5);osc('sawtooth',160,90,.3,.12);},
 jump(){osc('square',300,620,.09,.05);},
 land(){nz(.06,.18,600,1);},
 pounce(){osc('square',600,1500,.1,.08);nz(.12,.2,3000,1,.02);},
 purr(){if(!AC||muted)return;for(let i=0;i<6;i++){nz(.18,.12,120,2,i*.22,'lowpass');}},
 tick(){osc('square',1200,0,.04,.04);}
};

