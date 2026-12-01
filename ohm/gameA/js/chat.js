'use strict';
// ---------- chat: lobby + in-game. Host relays every message to everyone (T or Enter opens the box in game). ----------
const CHAT=[];let chatOn=false;
const clean=s=>String(s).replace(/[<>&]/g,'').trim().slice(0,120);
function nameOf(s){
  if(G&&G.players[s])return G.players[s].name;
  return (mode=='client'?CL.names[s]:LOBBY.names[s])||SNAME[s];
}
function chatPush(s,m){
  s=[0,1,2,3].includes(s)?s:0;m=clean(m);if(!m)return;
  CHAT.push({s,n:nameOf(s),m,t:performance.now()});if(CHAT.length>40)CHAT.shift();
  if(typeof chatLobbyRender=='function')chatLobbyRender();
  if(AC)sfx('pickup');
}
function chatSend(text){
  text=clean(text);if(!text)return;
  if(text.startsWith('/name ')){   // rename yourself: /name Bob
    SET.name=clean(text.slice(6)).slice(0,12)||'Survivor';saveSet();
    if(mode=='client'){if(netUp&&netUp.open)netUp.send({t:'name',name:SET.name})}
    else{LOBBY.names[0]=SET.name;if(G)G.players[0].name=SET.name;if(mode=='host')lobbyChanged()}
    return;
  }
  if(mode=='client'){if(netUp&&netUp.open)netUp.send({t:'chat',m:text})}   // the host echoes it back to everybody, us included
  else{chatPush(0,text);broadcast({t:'chat',s:0,m:text})}
}
function chatFromSlot(slot,m){m=clean(m);if(!m)return;chatPush(slot,m);broadcast({t:'chat',s:slot,m})}
function chatLobbyRender(){
  const box=$('l-chat');if(!box)return;
  box.innerHTML=CHAT.slice(-30).map(c=>`<div><b style="color:${SCOL[c.s]}">${c.n}</b>: ${c.m}</div>`).join('');box.scrollTop=1e6;
}
function openChat(){try{document.exitPointerLock()}catch(e){}chatOn=true;$('chat').hidden=false;$('chat-in').value='';$('chat-in').focus()}
function closeChat(){chatOn=false;$('chat').hidden=true;$('chat-in').blur();if(!TOUCH&&G&&$('ui').classList.contains('hidden'))try{$('h').requestPointerLock()}catch(e){}}
$('chat-in').onkeydown=e=>{
  e.stopPropagation();
  if(e.key=='Enter'){chatSend($('chat-in').value);closeChat()}else if(e.key=='Escape')closeChat();
};
$('l-chat-in').onkeydown=e=>{e.stopPropagation();if(e.key=='Enter'){chatSend(e.target.value);e.target.value=''}};
