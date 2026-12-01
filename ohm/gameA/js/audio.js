'use strict';
// ---------- synthesized sound (WebAudio, no files); positional by distance + stereo pan ----------
let AC=null,master=null,noiseBuf=null,beatT=0;
function audioInit(){
  if(AC||!(window.AudioContext||window.webkitAudioContext))return;
  AC=new (window.AudioContext||window.webkitAudioContext)();
  master=AC.createGain();master.gain.value=SET.vol;master.connect(AC.destination);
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
  thud:(x,y)=>tone(80,40,.12,'sine',.25,x,y)
};
function sfx(name,...a){if(AC&&AC.state=='running'&&SFX[name])SFX[name](...a)}
function heartbeat(dt,hp){   // faster when low
  if(!AC||hp>40){beatT=0;return}
  if((beatT-=dt)<=0){beatT=.5+hp/80;tone(70,40,.1,'sine',.35);setTimeout(()=>tone(60,35,.12,'sine',.25),130)}
}
