'use strict';
// ---------- touch controls (phones/tablets): floating joystick, drag-to-look, on-screen buttons ----------
const TOUCH=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
const EK=TOUCH?'USE':'E',TJ={fx:0,fy:0};   // TJ = joystick vector, added to keyboard movement in tick()
function goFull(){   // fullscreen + landscape where the browser allows it
  try{const d=document.documentElement,r=(d.requestFullscreen||d.webkitRequestFullscreen).call(d);r&&r.catch&&r.catch(()=>{});
    if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}catch(e){}
}
function toggleFull(){if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else goFull()}
if(TOUCH){
  document.body.classList.add('touch');
  const tc=$('tc'),base=$('tj'),knob=$('tjk'),T={},R=55;
  const ACT={fire:[()=>inp.fire=1,()=>inp.fire=0],rl:[()=>inp.r=1],jump:[()=>inp.jump=1],use:[()=>{inp.use=1;inp.hold=1},()=>inp.hold=0],
    shv:[()=>inp.shv=1],fl:[()=>inp.fl=1],nd:[()=>inp.nd=1],heal:[()=>inp.heal=1,()=>inp.heal=0],pill:[()=>inp.pill=1],
    sw:[()=>inp.w=(slotOf(G.players[mySlot])+1)%3],map:[()=>showMap=!showMap],cam:[()=>inp.cam^=1],chat:[()=>openChat()],pause:[()=>showPause()]};
  const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
  tc.addEventListener('touchstart',e=>{e.preventDefault();
    for(const t of e.changedTouches){
      const b=t.target.closest&&t.target.closest('[data-k]');
      if(b){T[t.identifier]={r:'b',b};b.classList.add('on');ACT[b.dataset.k][0]()}
      else if(t.clientX<innerWidth*.45&&t.clientY>innerHeight*.25){T[t.identifier]={r:'j',x:t.clientX,y:t.clientY};
        base.style.cssText=`display:block;left:${t.clientX}px;top:${t.clientY}px`;knob.style.transform='translate(0,0)'}
      else T[t.identifier]={r:'l',x:t.clientX,y:t.clientY}}
  },{passive:false});
  tc.addEventListener('touchmove',e=>{e.preventDefault();
    for(const t of e.changedTouches){const s=T[t.identifier];if(!s)continue;
      if(s.r=='j'){const dx=clamp(t.clientX-s.x,R),dy=clamp(t.clientY-s.y,R);knob.style.transform=`translate(${dx}px,${dy}px)`;
        TJ.fy=Math.abs(dx)<8?0:dx/R;TJ.fx=Math.abs(dy)<8?0:-dy/R}
      else if(s.r=='l'){inp.a+=(t.clientX-s.x)*.006*SET.sens;inp.p=clamp(inp.p-(t.clientY-s.y)*.006*SET.sens,1.25);s.x=t.clientX;s.y=t.clientY}}
  },{passive:false});
  const end=e=>{e.preventDefault();
    for(const t of e.changedTouches){const s=T[t.identifier];if(!s)continue;delete T[t.identifier];
      if(s.r=='b'){s.b.classList.remove('on');const f=ACT[s.b.dataset.k][1];f&&f()}
      else if(s.r=='j'){TJ.fx=TJ.fy=0;base.style.display='none'}}
  };
  tc.addEventListener('touchend',end,{passive:false});tc.addEventListener('touchcancel',end,{passive:false});
  setInterval(()=>{   // controls only while playing; release everything when a menu opens
    const on=!!G&&$('ui').classList.contains('hidden');
    if(!on&&!tc.hidden){for(const k in T)delete T[k];TJ.fx=TJ.fy=0;inp.fire=inp.hold=inp.heal=0;base.style.display='none';document.querySelectorAll('#tc .on').forEach(b=>b.classList.remove('on'))}
    tc.hidden=!on;
  },150);
}
