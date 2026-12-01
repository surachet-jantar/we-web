'use strict';
// ---------- game loop (fixed 60 Hz sim + interpolated render + FPS cap), input, round start ----------
const viewP=()=>{const me=G.players[mySlot];return me.st<2?me:G.players.find(p=>p.st<2)||me};
const locked=()=>document.pointerLockElement===$('h');

function startRound(go,names){   // go = host's 'go' message when joining as a client
  newGame(go?go.lv:SET.lv);
  if(go){G.pickups=go.pk.map(a=>({id:a[0],type:a[1],x:a[2],y:a[3],w:a[4]}));G.diff=go.diff;G.players.forEach((p,i)=>{if(go.names[i])p.name=go.names[i]})}
  else{G.diff=SET.diff;setHumans(names)}
  buildLevel();resetMap();fxReset();clearIn(inp);
  if(go)showPause();else hideUI();
}
function tick(){
  if(!G)return;
  inp.fx=Math.max(-1,Math.min(1,(keys.KeyW?1:0)-(keys.KeyS?1:0)+TJ.fx));inp.fy=Math.max(-1,Math.min(1,(keys.KeyD?1:0)-(keys.KeyA?1:0)+TJ.fy));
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
  if(G&&!(mode=='solo'&&!$('ui').classList.contains('hidden')&&!G.state))   // solo pauses while a menu is open
    while(acc>=DT){tick();acc-=DT}
  else acc=0;
  ALPHA=acc/DT;
  if(G)fxUpdate(dt);else music(dt,0,false,true);
  render3d(dt);drawHud();
  fc++;if(now-ft>=500){fps=Math.round(fc*1000/(now-ft));fc=0;ft=now}
}

// ---------- input ----------
const slotOf=p=>p.w==0?0:p.w==5?2:1;
addEventListener('keydown',e=>{
  const t=e.target.tagName;if(!G||mode=='menu'||t=='TEXTAREA'||t=='INPUT'||t=='SELECT')return;
  const k=e.code;if(k=='Tab'||k=='Space')e.preventDefault();
  if(!keys[k]){   // edge-triggered actions
    if(k=='KeyR')inp.r=1;else if(k=='KeyE')inp.use=1;else if(k=='KeyF')inp.fl=1;
    else if(k=='KeyC')inp.cam^=1;else if(k=='KeyM')showMap=!showMap;
    else if(k=='KeyG'||k=='KeyQ')inp.nd=1;else if(k=='Space')inp.jump=1;else if(k=='KeyV')inp.pill=1;
    else if(k=='Digit1')inp.w=0;else if(k=='Digit2')inp.w=1;else if(k=='Digit3')inp.w=2;
    else if(k=='KeyP')cap=cap==0?60:cap==60?30:0;
    else if(k=='KeyT'||(k=='Enter'&&!G.state)){e.preventDefault();openChat();return}
    else if(k=='Enter'&&G.state&&mode!='client'){startRound(null,[SET.name,...[1,2,3].map(i=>LOBBY.names[i]||SNAME[i])]);if(mode=='host')sendGo()}
  }
  keys[k]=1;if(k=='KeyE')inp.hold=1;if(k=='KeyH')inp.heal=1;
});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code=='KeyE')inp.hold=0;if(e.code=='KeyH')inp.heal=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;inp.fire=0;inp.hold=0;inp.heal=0});
addEventListener('contextmenu',e=>{if(G)e.preventDefault()});
$('h').addEventListener('click',()=>{audioInit();if(AC&&AC.state=='suspended')AC.resume();if(!TOUCH&&G&&!locked()&&$('ui').classList.contains('hidden'))$('h').requestPointerLock()});
addEventListener('mousemove',e=>{if(locked()){inp.a+=e.movementX*.0025*SET.sens;inp.p=Math.max(-1.25,Math.min(1.25,inp.p-e.movementY*.0025*SET.sens))}});
addEventListener('mousedown',e=>{if(!locked())return;if(e.button==0)inp.fire=1;else if(e.button==2)inp.shv=1});
addEventListener('mouseup',e=>{if(e.button==0)inp.fire=0});
addEventListener('wheel',e=>{if(G&&locked())inp.w=(slotOf(G.players[mySlot])+(e.deltaY>0?1:2))%3});
document.addEventListener('pointerlockchange',()=>{if(G&&!chatOn&&!locked()&&$('ui').classList.contains('hidden')){inp.fire=0;inp.hold=0;inp.heal=0;showPause()}});

