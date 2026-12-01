'use strict';
// ---------- co-op: PeerJS (WebRTC) with a 6-digit lobby code. Host runs the game; up to 3 friends join with the SAME code. ----------
// The free PeerJS cloud broker only introduces peers; game data then flows peer-to-peer.
// STUN finds each player's public address; TURN (relay) is what lets players on strict NATs / mobile data connect.
// ponytail: public TURN servers come and go (none answered in my last test) — put your own credentials here if cross-network play fails.
const ICE={config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']},
  {urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'},
  {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}],
  iceCandidatePoolSize:4}};
let peer=null;
const LOBBY={code:'',names:['','','',''],err:''};     // host-side lobby
let CL={names:['','','',''],on:[1,0,0,0],lv:0,diff:1};   // client-side copy of the host's lobby

const rnd=v=>Math.round(v*100)/100;
const broadcast=m=>{for(const i in peers){const d=peers[i].dc;if(d&&d.open)d.send(m)}};
function closeNet(){
  try{if(peer)peer.destroy()}catch(e){}
  peer=null;netUp=null;for(const k in peers)delete peers[k];LOBBY.code='';LOBBY.names=['','','',''];
}
// ----- host -----
function hostCreate(onCode,onErr){
  closeNet();
  const code=String(100000+Math.floor(Math.random()*900000)),pr=new Peer('fnd'+code,ICE);peer=pr;
  pr.on('open',()=>{LOBBY.code=code;LOBBY.names[0]=SET.name;onCode(code)});
  pr.on('error',e=>{if(e.type=='unavailable-id'){try{pr.destroy()}catch(x){}hostCreate(onCode,onErr)}else onErr('Network error ('+e.type+'). Check your connection.')});
  pr.on('connection',onGuest);
}
function onGuest(c){
  c.on('open',()=>{
    const slot=[1,2,3].find(i=>!peers[i]);
    if(!slot||G){c.send({t:'full',why:G?'The game already started.':'The lobby is full.'});setTimeout(()=>c.close(),400);return}
    peers[slot]={dc:c};LOBBY.names[slot]='Player '+(slot+1);
    c.on('data',m=>onHostMsg(slot,m));
    c.on('close',()=>{delete peers[slot];LOBBY.names[slot]='';if(G&&G.players[slot])G.players[slot].human=false;lobbyChanged()});   // slot falls back to a bot
    c.send({t:'hi',slot});lobbyChanged();
  });
}
function onHostMsg(slot,m){
  if(m.t=='name'){LOBBY.names[slot]=String(m.name||'').replace(/[<>&]/g,'').slice(0,12)||'Player '+(slot+1);lobbyChanged();if(G)G.players[slot].name=LOBBY.names[slot]}
  else if(m.t=='chat')chatFromSlot(slot,m.m);
  else if(m.t=='in'&&G){const i=G.players[slot].in;i.fx=m.fx;i.fy=m.fy;i.a=m.a;i.p=m.p;i.fire=m.fire;i.cam=m.cam;i.hold=m.hold;i.heal=m.heal;
    i.r|=m.r;i.use|=m.use;i.fl|=m.fl;i.jump|=m.jump;i.shv|=m.shv;i.nd|=m.nd;i.pill|=m.pill;if(m.w>=0)i.w=m.w}
}
function lobbyState(){return{t:'lobby',names:LOBBY.names,on:[1,...[1,2,3].map(i=>peers[i]&&peers[i].dc.open?1:0)],lv:SET.lv,diff:SET.diff}}
function lobbyChanged(){broadcast(lobbyState());if(typeof uiLobby=='function')uiLobby()}
function sendGo(){
  const pk=G.pickups.map(k=>[k.id,k.type,k.x,k.y,k.w||0]),names=G.players.map(p=>p.name);
  for(const i in peers){const d=peers[i].dc;if(d&&d.open)d.send({t:'go',slot:+i,pk,diff:G.diff,lv:G.lv,names})}
}
// ----- client -----
function joinCode(code,onStatus){
  closeNet();
  const pr=new Peer(undefined,ICE);peer=pr;let done=false;
  const fail=m=>{if(!done){done=true;onStatus(m,true)}};
  const timer=setTimeout(()=>fail('Could not connect. Check the code — if it is right, your networks may block direct connections (try the same Wi-Fi).'),15000);
  pr.on('open',()=>{
    onStatus('Connecting…');
    const c=pr.connect('fnd'+code,{reliable:true,serialization:'json'});netUp=c;
    c.on('open',()=>{clearTimeout(timer);done=true;c.send({t:'name',name:SET.name});onStatus('Connected! Waiting for the host to start…')});
    c.on('data',onClientMsg);
    c.on('close',()=>{if(G)G.state=3;else if(mode=='client')uiKicked('The host closed the lobby.')});
    c.on('error',e=>fail('Connection error ('+e.type+')'));
  });
  pr.on('error',e=>{clearTimeout(timer);fail(e.type=='peer-unavailable'?'No lobby with that code.':'Network error ('+e.type+')')});
}
function onClientMsg(m){
  if(m.t=='hi')mySlot=m.slot;
  else if(m.t=='lobby'){CL=m;SET.lv=m.lv;SET.diff=m.diff;if(typeof uiLobby=='function')uiLobby()}
  else if(m.t=='go')clientGo(m);
  else if(m.t=='s'&&G&&mode=='client')applySnap(m);
  else if(m.t=='chat')chatPush(m.s,m.m);
  else if(m.t=='full')uiKicked(m.why);
}
function clientGo(m){mode='client';mySlot=m.slot;SET.diff=m.diff;startRound(m)}
// ----- snapshots (host -> clients, 20 Hz) -----
// player row: 0 x 1 y 2 a 3 hp 4 w 5 fa 6 fl 7 human 8 rl 9 cam 10-15 mags 16-19 reserves(1-4) 20 wk 21 z 22 st 23 rv 24 kills 25 throwable 26 medkit 27 pills 28 heal 29 pin 30 primary
function snap(){
  return{t:'s',T:rnd(G.t),P:rnd(G.power),S:G.state,D:G.dark?1:0,O:G.open,
    p:G.players.map(p=>[rnd(p.x),rnd(p.y),rnd(p.a),Math.ceil(p.hp),p.w,rnd(Math.min(p.fa,9)),p.fl,p.human?1:0,rnd(Math.max(0,p.rl)),p.cam,...p.mag,p.res[1],p.res[2],p.res[3],p.res[4],rnd(p.wk),rnd(p.z),p.st,rnd(p.rv),p.k,p.th,p.med,p.pill,rnd(p.hl),p.pin,p.prim,rnd(p.bile)]),
    e:G.enemies.map(e=>[e.id,e.type,rnd(e.x),rnd(e.y),Math.ceil(e.hp),e.st,rnd(e.stT)]),
    k:G.pickups.map(k=>[k.id,k.type,rnd(k.x),rnd(k.y),k.w||0]),
    b:G.bombs.map(b=>[rnd(b.x),rnd(b.y),b.k]),f:G.fires.map(f=>[rnd(f.x),rnd(f.y)]),
    d:String.fromCharCode(...DOORS.map(k=>map[k]))};
}
function applySnap(m){
  G.t=m.T;G.power=m.P;G.state=m.S;G.dark=!!m.D;G.open=m.O;
  m.p.forEach((a,i)=>{const p=G.players[i];p.sx=a[0];p.sy=a[1];p.hp=a[3];p.w=a[4];p.fa=a[5];p.fl=a[6];p.human=!!a[7];p.rl=a[8];p.cam=a[9];
    p.mag=a.slice(10,16);p.res=[0,a[16],a[17],a[18],a[19],0];p.st=a[22];p.rv=a[23];p.k=a[24];p.th=a[25];p.med=a[26];p.pill=a[27];p.hl=a[28];p.pin=a[29];p.prim=a[30];p.bile=a[31];
    if(i!=mySlot){p.a=a[2];p.wk=a[20];p.z=a[21]}});
  const old=new Map(G.enemies.map(e=>[e.id,e]));
  G.enemies=m.e.map(a=>{let e=old.get(a[0]);if(!e)e={id:a[0],x:a[2],y:a[3]};
    e.type=a[1];e.tx=a[2];e.ty=a[3];e.hp=a[4];e.st=a[5];e.stT=a[6];return e});
  G.pickups=m.k.map(a=>({id:a[0],type:a[1],x:a[2],y:a[3],w:a[4]}));
  G.bombs=m.b.map(a=>({x:a[0],y:a[1],k:a[2]}));G.fires=m.f.map(a=>({x:a[0],y:a[1]}));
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
  if(netUp&&netUp.open&&ct++%2==0){
    netUp.send({t:'in',fx:inp.fx,fy:inp.fy,a:rnd(inp.a),p:rnd(inp.p),fire:inp.fire,cam:inp.cam,hold:inp.hold,heal:inp.heal,r:inp.r,use:inp.use,fl:inp.fl,w:inp.w,jump:inp.jump,shv:inp.shv,nd:inp.nd,pill:inp.pill});
    clearIn(inp)}
}
