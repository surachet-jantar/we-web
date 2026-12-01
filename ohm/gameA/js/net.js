'use strict';
// ---------- WebRTC co-op: host-authoritative, manual copy/paste signaling (no server) ----------
// ponytail: copy/paste signaling + public STUN; add a WebSocket signaling server for one-click join if wanted.
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
const enc=o=>btoa(JSON.stringify(o)),dec=s=>JSON.parse(atob(s.trim()));
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState=='complete')return r();pc.onicegatheringstatechange=()=>pc.iceGatheringState=='complete'&&r();setTimeout(r,4000)});
const rnd=v=>Math.round(v*100)/100;

async function hostInvite(slot){
  const pc=new RTCPeerConnection(ICE),dc=pc.createDataChannel('g');peers[slot]={pc,dc};
  dc.onopen=()=>{$('t'+slot).textContent='CONNECTED'};
  dc.onclose=()=>{$('t'+slot).textContent='disconnected';if(G&&G.players[slot])G.players[slot].human=false};   // slot falls back to a bot
  dc.onmessage=e=>{const m=JSON.parse(e.data);if(m.t!='in'||!G)return;
    const i=G.players[slot].in;i.fx=m.fx;i.fy=m.fy;i.a=m.a;i.p=m.p;i.fire=m.fire;i.cam=m.cam;i.hold=m.hold;
    i.r|=m.r;i.use|=m.use;i.fl|=m.fl;i.jump|=m.jump;i.shv|=m.shv;i.nd|=m.nd;if(m.w>=0)i.w=m.w};
  await pc.setLocalDescription(await pc.createOffer());await gathered(pc);
  return enc(pc.localDescription);
}
async function joinAnswer(offer){
  const pc=new RTCPeerConnection(ICE);
  pc.ondatachannel=e=>{netUp=e.channel;
    netUp.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.t=='go')clientGo(m);else if(m.t=='s'&&G&&mode=='client')applySnap(m)};
    netUp.onclose=()=>{if(G)G.state=3}};
  await pc.setRemoteDescription(dec(offer));await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);
  return enc(pc.localDescription);
}
const broadcast=s=>{for(const i in peers){const d=peers[i].dc;if(d&&d.readyState=='open')d.send(s)}};
function sendGo(){
  const pk=G.pickups.map(k=>[k.id,k.type,k.x,k.y]);
  for(const i in peers){const d=peers[i].dc;if(d&&d.readyState=='open')d.send(JSON.stringify({t:'go',slot:+i,pk,diff:G.diff}))}
}
// player row: x y a hp w fa fl human rl cam m0 m1 m2 r1 r2 wk z st rv kills nades pin
function snap(){
  return JSON.stringify({t:'s',T:rnd(G.t),P:rnd(G.power),S:G.state,D:G.dark?1:0,O:G.open,
    p:G.players.map(p=>[rnd(p.x),rnd(p.y),rnd(p.a),Math.ceil(p.hp),p.w,rnd(Math.min(p.fa,9)),p.fl,p.human?1:0,rnd(Math.max(0,p.rl)),p.cam,...p.mag,p.res[1],p.res[2],rnd(p.wk),rnd(p.z),p.st,rnd(p.rv),p.k,p.nd,p.pin]),
    e:G.enemies.map(e=>[e.id,e.type,rnd(e.x),rnd(e.y),Math.ceil(e.hp),e.st,rnd(e.stT)]),
    k:G.pickups.map(k=>k.id),
    b:G.bombs.map(b=>[rnd(b.x),rnd(b.y)]),
    d:String.fromCharCode(...DOORS.map(k=>map[k]))});
}
function clientGo(m){
  mode='client';mySlot=m.slot;SET.diff=m.diff;startRound(m);
}
function applySnap(m){
  G.t=m.T;G.power=m.P;G.state=m.S;G.dark=!!m.D;G.open=m.O;
  m.p.forEach((a,i)=>{const p=G.players[i];p.sx=a[0];p.sy=a[1];p.hp=a[3];p.w=a[4];p.fa=a[5];p.fl=a[6];p.human=!!a[7];p.rl=a[8];p.cam=a[9];
    p.mag=[a[10],a[11],a[12]];p.res=[0,a[13],a[14]];p.st=a[17];p.rv=a[18];p.k=a[19];p.nd=a[20];p.pin=a[21];
    if(i!=mySlot){p.a=a[2];p.wk=a[15];p.z=a[16]}});
  const old=new Map(G.enemies.map(e=>[e.id,e]));
  G.enemies=m.e.map(a=>{let e=old.get(a[0]);if(!e)e={id:a[0],x:a[2],y:a[3]};
    e.type=a[1];e.tx=a[2];e.ty=a[3];e.hp=a[4];e.st=a[5];e.stT=a[6];return e});
  const ks=new Set(m.k);G.pickups=G.pickups.filter(k=>ks.has(k.id));
  G.bombs=m.b.map(a=>({x:a[0],y:a[1]}));
  for(let i=0;i<DOORS.length;i++)map[DOORS[i]]=m.d.charCodeAt(i);
}
let ct=0;
function clientTick(me){
  if(G.state==0)G.t+=DT;
  if(me.st<2&&G.state==0){
    if(inp.jump&&me.st==0&&me.z==0&&!me.pin)me.vz=3.4;
    physZ(me,DT);movePlayer(me,inp,DT);   // local prediction, host corrects softly
    if(me.sx!==undefined){const dx=me.sx-me.x,dy=me.sy-me.y;if(Math.hypot(dx,dy)>1.5){me.x=me.sx;me.y=me.sy}else{me.x+=dx*.08;me.y+=dy*.08}}
  }
  for(const p of G.players)if(p!==me&&p.sx!==undefined){p.x+=(p.sx-p.x)*.35;p.y+=(p.sy-p.y)*.35}
  for(const e of G.enemies)if(e.tx!==undefined){e.x+=(e.tx-e.x)*.35;e.y+=(e.ty-e.y)*.35}
  me.fa+=DT;
  if(netUp&&netUp.readyState=='open'&&ct++%2==0){
    netUp.send(JSON.stringify({t:'in',fx:inp.fx,fy:inp.fy,a:rnd(inp.a),p:rnd(inp.p),fire:inp.fire,cam:inp.cam,hold:inp.hold,r:inp.r,use:inp.use,fl:inp.fl,w:inp.w,jump:inp.jump,shv:inp.shv,nd:inp.nd}));
    clearIn(inp)}
}
