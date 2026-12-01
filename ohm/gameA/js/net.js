'use strict';
// ---------- co-op with a 6-digit lobby code. Host runs the game; up to 3 friends join with the SAME code. ----------
// 1) direct WebRTC link (PeerJS cloud only introduces the players)  2) if the networks block that, the free public relay in relay.js
const ICE={config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']}]}};
const FORCE_RELAY=typeof location!='undefined'&&/[?#&]relay\b/.test(location.search+location.hash);   // add ?relay to the address to skip the direct link
let stopRelay=null,joinGen=0;
let peer=null;
const LOBBY={code:'',names:['','','',''],err:''};     // host-side lobby
let CL={names:['','','',''],on:[1,0,0,0],lv:0,diff:1};   // client-side copy of the host's lobby

const rnd=v=>Math.round(v*100)/100;
const broadcast=m=>{for(const i in peers){const d=peers[i].dc;if(!d||!d.open)continue;if(d.relay&&m.t=='s'&&(d.skip^=1))continue;d.send(m)}};   // relay gets 10 snapshots/s instead of 20
const num=(v,lo,hi)=>Number.isFinite(+v)?Math.max(lo,Math.min(hi,+v)):0;   // everything from the network is untrusted
const int=(v,lo,hi)=>Math.round(num(v,lo,hi));
const cleanNames=a=>[0,1,2,3].map(i=>clean((a&&a[i])||'').slice(0,12));
function closeNet(){
  joinGen++;if(stopRelay){stopRelay();stopRelay=null}
  try{if(peer)peer.destroy()}catch(e){}
  peer=null;netUp=null;for(const k in peers)delete peers[k];LOBBY.code='';LOBBY.names=['','','',''];
}
// ----- host -----
function hostCreate(onCode,onErr){
  closeNet();
  const code=String(100000+Math.floor(Math.random()*900000)),pr=new Peer('fnd'+code,ICE);peer=pr;
  let shown=false,noDirect=false,noRelay=false;
  const ready=()=>{if(!shown){shown=true;LOBBY.code=code;LOBBY.names[0]=SET.name;onCode(code)}};
  const failed=why=>{if(noDirect&&noRelay)onErr(tr('Network error ({0}). Check your connection.',why))};   // fine as long as one of the two works
  if(!FORCE_RELAY)pr.on('open',ready);
  pr.on('error',e=>{if(e.type=='unavailable-id')hostCreate(onCode,onErr);else{noDirect=true;failed(e.type)}});
  pr.on('connection',onGuest);
  stopRelay=relayHost(code,onGuest,ready,()=>{noRelay=true;failed('relay')});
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
  else if(m.t=='in'&&G){const i=G.players[slot].in;
    i.fx=num(m.fx,-1,1);i.fy=num(m.fy,-1,1);i.a=num(m.a,-1e6,1e6);i.p=num(m.p,-1.25,1.25);
    for(const k of ['fire','cam','hold','heal'])i[k]=m[k]?1:0;
    for(const k of ['r','use','fl','jump','shv','nd','pill'])i[k]|=m[k]?1:0;
    const w=int(m.w,-1,2);if(w>=0)i.w=w}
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
  const gen=joinGen,live=()=>gen==joinGen;
  let phase=0,pr=null;   // 0 trying direct, 1 trying relay, 2 connected
  const use=c=>{
    phase=2;netUp=c;c.on('data',m=>{if(live())onClientMsg(m)});
    c.on('close',()=>{if(!live())return;if(G)G.state=3;else if(mode=='client')uiKicked('The host closed the lobby.')});
    c.send({t:'name',name:SET.name});
    onStatus(tr(c.relay?'Connected through the relay! Waiting for the host to start…':'Connected! Waiting for the host to start…'),false,true);
  };
  const viaRelay=()=>{
    if(!live()||phase)return;phase=1;clearTimeout(timer);
    try{if(pr)pr.destroy()}catch(e){}peer=null;
    onStatus(tr('Direct link failed — trying the relay…'));
    stopRelay=relayJoin(code,c=>{if(live())use(c)},()=>{if(live())onStatus(tr('No lobby answered. Check the code and your internet connection.'),true)});
  };
  const timer=setTimeout(viaRelay,7000);
  if(FORCE_RELAY){viaRelay();return}
  pr=new Peer(undefined,ICE);peer=pr;
  onStatus(tr('Connecting…'));
  pr.on('open',()=>{
    if(!live()||phase)return;
    const c=pr.connect('fnd'+code,{reliable:true,serialization:'json'});
    c.on('open',()=>{if(live()&&!phase){clearTimeout(timer);use(c)}});
    c.on('error',viaRelay);
  });
  pr.on('error',viaRelay);
}
function onClientMsg(m){
  if(m.t=='hi')mySlot=int(m.slot,1,3);
  else if(m.t=='lobby'){CL={names:cleanNames(m.names),on:[0,1,2,3].map(i=>m.on&&m.on[i]?1:0),lv:int(m.lv,0,LEVEL_DEFS.length-1),diff:int(m.diff,0,2)};SET.lv=CL.lv;SET.diff=CL.diff;if(typeof uiLobby=='function')uiLobby()}
  else if(m.t=='go')clientGo(m);
  else if(m.t=='s'&&G&&mode=='client')applySnap(m);
  else if(m.t=='chat')chatPush(m.s,m.m);
  else if(m.t=='full')uiKicked(m.why);
}
function clientGo(m){m.names=cleanNames(m.names);m.lv=int(m.lv,0,LEVEL_DEFS.length-1);m.diff=int(m.diff,0,2);mode='client';mySlot=int(m.slot,1,3);SET.diff=m.diff;startRound(m)}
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
    if(me.sx!==undefined){   // over the relay the host's position is ~0.4 s old: only correct big drift, or once we've stood still long enough
      const slow=netUp&&netUp.relay,dx=me.sx-me.x,dy=me.sy-me.y,d=Math.hypot(dx,dy);
      me.still=inp.fx||inp.fy?0:(me.still||0)+DT;
      if(d>(slow?2.5:1.5)){me.x=me.sx;me.y=me.sy}else if(!slow||d>1.2||me.still>.6){me.x+=dx*.08;me.y+=dy*.08}}
  }
  for(const p of G.players)if(p!==me&&p.sx!==undefined){p.x+=(p.sx-p.x)*.35;p.y+=(p.sy-p.y)*.35}
  for(const e of G.enemies)if(e.tx!==undefined){e.x+=(e.tx-e.x)*.35;e.y+=(e.ty-e.y)*.35}
  me.fa+=DT;
  if(netUp&&netUp.open&&ct++%(netUp.relay?4:2)==0){
    netUp.send({t:'in',fx:inp.fx,fy:inp.fy,a:rnd(inp.a),p:rnd(inp.p),fire:inp.fire,cam:inp.cam,hold:inp.hold,heal:inp.heal,r:inp.r,use:inp.use,fl:inp.fl,w:inp.w,jump:inp.jump,shv:inp.shv,nd:inp.nd,pill:inp.pill});
    clearIn(inp)}
}
