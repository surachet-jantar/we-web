'use strict';
// ---------- synthesized sound (WebAudio, no files); positional by distance + stereo pan ----------
let AC=null,master=null,mus=null,noiseBuf=null,beatT=0;
function audioInit(){
  if(AC||!(window.AudioContext||window.webkitAudioContext))return;
  AC=new (window.AudioContext||window.webkitAudioContext)();
  master=AC.createGain();master.gain.value=SET.vol;master.connect(AC.destination);
  mus=AC.createGain();mus.gain.value=SET.music;mus.connect(master);
  noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=48;o.type='sawtooth';g.gain.value=.025;   // low ambient drone
  const lp=AC.createBiquadFilter();lp.frequency.value=120;o.connect(lp);lp.connect(g);g.connect(master);o.start();
}
function setVolume(v){SET.vol=v;if(master)master.gain.value=v}
// listener-relative gain/pan for a world position
function spatial(x,y){
  if(x===undefined||!G)return[1,0];
  const vp=viewP(),a=vp===G.players[mySlot]?inp.a:vp.a,dx=x-vp.x,dy=y-vp.y,d=Math.hypot(dx,dy);
  return[Math.min(1,1/(1+d*.45)),d<.3?0:Math.sin(angDiff(a,Math.atan2(dy,dx)))];
}
function out(node,gv,x,y){
  const [s,pan]=spatial(x,y),g=AC.createGain();g.gain.value=gv*s;let n=node;n.connect(g);
  if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(master)}else g.connect(master);
}
function tone(f0,f1,dur,type,vol,x,y){
  if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);out(g,1,x,y);o.start(t);o.stop(t+dur);
}
function noise(dur,vol,freq,type,x,y){
  if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;
  s.buffer=noiseBuf;f.type=type||'lowpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f);f.connect(g);out(g,1,x,y);s.start(t);s.stop(t+dur);
}
const SFX={
  shot:(w,x,y)=>{[()=>{noise(.12,.5,3000,'lowpass',x,y);tone(300,60,.1,'square',.2,x,y)},
                  ()=>{noise(.07,.4,4500,'lowpass',x,y);tone(500,120,.05,'square',.12,x,y)},
                  ()=>{noise(.35,.9,1800,'lowpass',x,y);tone(140,40,.25,'sawtooth',.35,x,y)}][w]()},
  reload:(x,y)=>{tone(900,700,.04,'square',.12,x,y);setTimeout(()=>tone(600,900,.05,'square',.12,x,y),260)},
  hit:(x,y)=>noise(.08,.3,900,'lowpass',x,y),
  groan:(x,y)=>{tone(95,60,.55,'sawtooth',.1,x,y)},
  die:(x,y)=>{tone(120,35,.5,'sawtooth',.2,x,y);noise(.2,.3,600,'lowpass',x,y)},
  boom:(x,y)=>{noise(.7,1,700,'lowpass',x,y);tone(90,25,.6,'sine',.6,x,y)},
  hurt:()=>{noise(.18,.7,500,'lowpass');tone(160,70,.15,'square',.2)},
  door:(x,y)=>noise(.3,.25,500,'bandpass',x,y),
  pickup:()=>{tone(700,1100,.1,'sine',.15);setTimeout(()=>tone(1100,1500,.1,'sine',.12),90)},
  alarm:()=>{for(let i=0;i<4;i++)setTimeout(()=>tone(i&1?520:760,i&1?500:740,.22,'square',.1),i*240)},
  roar:(x,y)=>{noise(.9,.7,400,'lowpass',x,y);tone(70,30,.9,'sawtooth',.4,x,y)},
  power:()=>{tone(220,40,.9,'sawtooth',.3);noise(.5,.3,300,'lowpass')},
  exit:()=>{for(let i=0;i<3;i++)setTimeout(()=>tone(600+i*200,600+i*200,.3,'sine',.15),i*200)},
  thud:(x,y)=>tone(80,40,.12,'sine',.25,x,y),
  scream:()=>{noise(1.1,.9,2500,'bandpass');tone(900,300,1,'sawtooth',.5);tone(1350,500,1,'square',.3);tone(120,60,1,'sawtooth',.5)},
  screech:(x,y)=>{tone(1400,500,.5,'sawtooth',.3,x,y);noise(.4,.4,3000,'bandpass',x,y)},
  gurgle:(x,y)=>{tone(110,70,.7,'sawtooth',.3,x,y);noise(.6,.3,500,'lowpass',x,y)}
};
function sfx(name,...a){if(AC&&AC.state=='running'&&SFX[name])SFX[name](...a)}
function heartbeat(dt,hp){   // faster when low
  if(!AC||hp>40){beatT=0;return}
  if((beatT-=dt)<=0){beatT=.5+hp/80;tone(70,40,.1,'sine',.35);setTimeout(()=>tone(60,35,.12,'sine',.25),130)}
}

// ---------- music: synthesized rock (drums, bass, distorted power chords). Faster with double kick + lead as danger rises; detuned when the power is out ----------
// riffs: 16th-note steps, semitones above low E, -1 = rest. Two bars each.
const RIFF=[0,0,-1,0, 3,-1,0,0, -1,0,5,-1, 3,-1,2,-1,  0,0,-1,0, 7,-1,6,-1, 5,-1,3,-1, 0,-1,3,5];
const LEAD=[12,-1,-1,15, -1,17,-1,-1, 19,-1,18,17, -1,15,-1,-1];
let musT=0,musStep=0,musLvl=0,gtr=null;
function setMusic(v){SET.music=v;if(mus)mus.gain.value=v}
function guitarBus(){   // everything fed into gtr gets overdriven, then the fizz is filtered off like a speaker cab
  gtr=AC.createGain();const ws=AC.createWaveShaper(),lp=AC.createBiquadFilter(),out=AC.createGain(),c=new Float32Array(1024);
  for(let i=0;i<1024;i++)c[i]=Math.tanh((i/512-1)*6);
  ws.curve=c;ws.oversample='2x';lp.type='lowpass';lp.frequency.value=2800;out.gain.value=.11;gtr.connect(ws);ws.connect(lp);lp.connect(out);out.connect(mus);
}
function mtone(f,t,dur,type,vol,dest,f1){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(dest||mus);o.start(t);o.stop(t+dur)}
function mnoise(t,dur,vol,type,freq){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type=type;f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(f);f.connect(g);g.connect(mus);n.start(t,Math.random()*.5);n.stop(t+dur)}
function music(dt,target,dark,active){   // call every frame
  if(!AC||AC.state!='running'||!active||SET.music<.01){musT=0;return}
  if(!gtr)guitarBus();
  musLvl+=(target-musLvl)*Math.min(1,dt*.5);
  const step=60/(112+musLvl*48)/4*(dark?1.15:1),det=dark?.94:1;
  if(musT<AC.currentTime)musT=AC.currentTime+.05;
  while(musT<AC.currentTime+.25){
    const s=musStep%16,r=musStep%32,t=musT,n=RIFF[r];
    // drums: kick, snare on 2 and 4, hi-hat, crash every 4 bars
    if(s==0||s==8||s==10||(musLvl>.5&&s%2==0&&s%8!=4))mtone(150,t,.13,'sine',.55,mus,45);
    if(s%8==4){mnoise(t,.17,.4,'bandpass',1900);mtone(210,t,.09,'triangle',.22,mus,120)}
    if(s%2==0||musLvl>.35)mnoise(t,s%4==2?.09:.035,.12,'highpass',7500);
    if(musStep%64==0)mnoise(t,1.1,.18,'highpass',4500);
    // rhythm guitar + bass
    if(n>=0){const f=82.41*Math.pow(2,n/12)*det,len=r%4==0?step*1.9:step*.9;
      mtone(f,t,len,'sawtooth',.5,gtr);mtone(f*1.498,t,len,'sawtooth',.4,gtr);mtone(f*2.004,t,len,'square',.2,gtr);
      mtone(f/2,t,len,'triangle',.28)}
    // lead guitar joins when it gets bad
    if(musLvl>.6&&musStep%128>=64){const m=LEAD[s];if(m>=0)mtone(329.6*Math.pow(2,(m-12)/12)*det,t,step*2.5,'sawtooth',.3,gtr)}
    musT+=step;musStep++;
  }
}
