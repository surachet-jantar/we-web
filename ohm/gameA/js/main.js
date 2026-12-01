'use strict';
// ---------- game loop (fixed 60 Hz sim + interpolated render + FPS cap), input, round start ----------
const viewP=()=>{const me=G.players[mySlot];return me.st<2?me:G.players.find(p=>p.st<2)||me};

function startRound(go){   // go = host's 'go' message when joining as a client
  newGame();
  if(go){G.pickups=go.pk.map(a=>({id:a[0],type:a[1],x:a[2],y:a[3]}));G.diff=go.diff}
  else setHumans();
  buildLevel();resetMap();fxReset();$('ui').hidden=true;
}
function tick(){
  if(!G)return;
  inp.fx=(keys.KeyW?1:0)-(keys.KeyS?1:0);inp.fy=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  inp.a+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*2.2*DT;
  inp.p=Math.max(-1.25,Math.min(1.25,inp.p+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*1.6*DT));
  const me=G.players[mySlot];
  if(mode=='client')clientTick(me);
  else{sim(DT);if(mode=='host'&&G.tick%3==0)broadcast(snap())}
  if(G.tick%6==0)markSeen(viewP());
}
let acc=0,last=performance.now(),lastR=0,fc=0,ft=0;
function frame(now){
  requestAnimationFrame(frame);
  if(cap&&now-lastR<1000/cap-2)return;
  const dt=Math.min(.25,(now-last)/1000);lastR=now;last=now;acc+=dt;
  while(acc>=DT){tick();acc-=DT}
  ALPHA=acc/DT;
  if(G){fxUpdate(dt);render3d(dt);drawHud()}
  fc++;if(now-ft>=500){fps=Math.round(fc*1000/(now-ft));fc=0;ft=now}
}

// ---------- input ----------
addEventListener('keydown',e=>{
  if(!G||mode=='menu'||e.target.tagName=='TEXTAREA'||e.target.tagName=='INPUT'||e.target.tagName=='SELECT')return;
  const k=e.code;if(k=='Tab'||k=='Space')e.preventDefault();
  if(!keys[k]){   // edge-triggered actions
    if(k=='KeyR')inp.r=1;else if(k=='KeyE'){inp.use=1}else if(k=='KeyF')inp.fl=1;
    else if(k=='KeyC')inp.cam^=1;else if(k=='KeyM')showMap=!showMap;
    else if(k=='KeyG'||k=='KeyQ')inp.nd=1;else if(k=='Space')inp.jump=1;
    else if(k=='Digit1')inp.w=0;else if(k=='Digit2')inp.w=1;else if(k=='Digit3')inp.w=2;
    else if(k=='KeyP')cap=cap==0?60:cap==60?30:0;
    else if(k=='Enter'&&G.state&&mode!='client'){startRound();if(mode=='host')sendGo()}
  }
  keys[k]=1;if(k=='KeyE')inp.hold=1;
});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code=='KeyE')inp.hold=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;inp.fire=0;inp.hold=0});
addEventListener('contextmenu',e=>e.preventDefault());
const locked=()=>document.pointerLockElement===$('h');
$('h').addEventListener('click',()=>{audioInit();if(AC&&AC.state=='suspended')AC.resume();if(G&&!locked())$('h').requestPointerLock()});
addEventListener('mousemove',e=>{if(locked()){inp.a+=e.movementX*SET.sens;inp.p=Math.max(-1.25,Math.min(1.25,inp.p-e.movementY*SET.sens))}});
addEventListener('mousedown',e=>{if(!locked())return;if(e.button==0)inp.fire=1;else if(e.button==2)inp.shv=1});
addEventListener('mouseup',e=>{if(e.button==0)inp.fire=0});
addEventListener('wheel',e=>{if(G&&locked())inp.w=((G.players[mySlot].w+(e.deltaY>0?1:2))%3)});

// ---------- boot ----------
initRender($('g'));hud=$('h').getContext('2d');
requestAnimationFrame(frame);
