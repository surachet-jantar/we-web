'use strict';
// ---------- menus: main menu, lobby + map select, join, options, guide, pause ----------
const SCREENS=['main','lobby','join','opts','guide','pause'];
let cur='main',back='main',lobbyKind='solo';   // lobbyKind: solo | host | client
function showScr(id){$('ui').classList.remove('hidden');for(const s of SCREENS)$('s-'+s).hidden=s!=id;cur=id}
const hideUI=()=>$('ui').classList.add('hidden');
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const lockMouse=()=>{audioInit();if(AC&&AC.state=='suspended')AC.resume();if(TOUCH)goFull();else try{$('h').requestPointerLock()}catch(e){}};
function previewLevel(id){if(G)return;loadLevel(id);makeMap();buildLevel();menuT=0}

// ----- main menu -----
$('b-solo').onclick=()=>{mode='solo';lobbyKind='solo';openLobby()};
$('b-host').onclick=()=>{mode='host';lobbyKind='host';openLobby();$('l-msg').textContent=tr('Creating lobby…');
  hostCreate(()=>{$('l-msg').textContent=tr('Lobby ready. Waiting for friends…');uiLobby()},m=>{$('l-msg').textContent=m})};
$('b-join').onclick=()=>{mode='client';lobbyKind='client';$('j-msg').textContent='';showScr('join');$('j-code').focus()};
$('b-guide').onclick=()=>{back='main';buildGuide();showScr('guide')};
$('b-opts').onclick=()=>{back='main';optsLoad();showScr('opts')};
function openLobby(){
  LOBBY.names[0]=SET.name;previewLevel(SET.lv);showScr('lobby');uiLobby();
}
// ----- lobby -----
function drawPreview(c,id){
  const L=levelData(id),S=4;c.width=L.w*S;c.height=L.h*S;const g=c.getContext('2d');
  L.src.forEach((r,y)=>{for(let x=0;x<L.w;x++){g.fillStyle=cellCol(r.charCodeAt(x));g.fillRect(x*S,y*S,S,S)}});
  g.fillStyle='#f33';for(const [x,y] of L.spawn)g.fillRect(x*S-1,y*S-1,3,3);
}
function uiLobby(){
  if(cur!='lobby')return;
  const client=lobbyKind=='client',lv=client?CL.lv:SET.lv,diff=client?CL.diff:SET.diff,L=levelData(lv);
  $('l-title').textContent=tr(lobbyKind=='solo'?'CHOOSE YOUR CAMPAIGN':client?'LOBBY — WAITING FOR HOST':'CO-OP LOBBY');
  // map cards
  const box=$('l-maps');
  if(box.children.length!=LEVEL_DEFS.length){
    box.innerHTML='';LEVEL_DEFS.forEach((d,i)=>{const c=document.createElement('div');c.className='card';
      c.innerHTML=`<canvas></canvas><div class="n">${d.name}</div><div class="t">${tr(d.tag)} · <span class="stars">${stars(d.diff)}</span></div>`;
      drawPreview(c.querySelector('canvas'),i);
      c.onclick=()=>{if(lobbyKind=='client')return;SET.lv=i;saveSet();previewLevel(i);if(lobbyKind=='host')lobbyChanged();else uiLobby()};box.appendChild(c)})}
  [...box.children].forEach((c,i)=>{c.classList.toggle('sel',i==lv);c.classList.toggle('off',client)});
  // map details
  const rooms=[...new Set(L.rooms.map(r=>tr(r.n.replace(/ [A-Z]$/,''))))];
  $('l-info').innerHTML=`<b>${tr(L.tag)}</b><h2 style="margin:4px 0;font-size:22px">${L.name}</h2><div>${tr(L.desc)}</div>
    <div class="dim" style="margin-top:6px">${tr('Threat')} <span class="stars">${stars(L.diff)}</span> · ${tr('Night length {0} min',Math.round(L.night/60*10)/10)} · ${tr('{0}×{1} tiles',L.w,L.h)}</div>
    <div class="dim">${tr('Rooms')}: ${rooms.join(', ')}</div><div class="dim">${tr('Goal: survive until 6 AM, then reach the EXIT room together.')}</div>`;
  // difficulty
  $('l-diff').innerHTML=DIFF.map((d,i)=>`<span class="seg"><button class="${i==diff?'on':''}" data-d="${i}" ${client?'disabled':''}>${tr(d.n)}</button></span>`).join('');
  $('l-diff').querySelectorAll('button').forEach(b=>b.onclick=()=>{SET.diff=+b.dataset.d;saveSet();if(lobbyKind=='host')lobbyChanged();else uiLobby()});
  // lobby code
  $('l-code-p').hidden=lobbyKind!='host';
  if(lobbyKind=='host'){$('l-code').textContent=LOBBY.code?LOBBY.code.replace(/(\d{3})(\d{3})/,'$1 $2'):'······';
    const free=[1,2,3].filter(i=>!peers[i]).length;$('l-slots-left').textContent=free?tr('{0} slot(s) left — friends enter this same code. Empty slots become bots.',free):tr('Lobby full — all 4 survivors are players.')}
  // survivors
  const names=client?CL.names:LOBBY.names,on=client?CL.on:[1,...[1,2,3].map(i=>peers[i]?1:0)];
  $('l-slots').innerHTML=[0,1,2,3].map(i=>{
    const human=lobbyKind=='solo'?i==0:!!on[i],nm=i==0&&!client?SET.name:human?(names[i]||('Player '+(i+1))):SNAME[i];
    const st=lobbyKind=='solo'&&i==0||!client&&i==0?'YOU (HOST)':client&&i==mySlot?'YOU':human?'PLAYER':'BOT';
    return`<div class="slot"><i style="background:${SCOL[i]}"></i><b>${nm}</b><span class="st" style="color:${human?'#6f6':'#889'}">${tr(i==0&&client?'HOST':st)}</span></div>`}).join('');
  $('l-name').value=SET.name;
  $('b-start').hidden=client;$('b-start').disabled=lobbyKind=='host'&&!LOBBY.code;
  if(client)$('l-msg').textContent=tr('The host picks the map and starts the game.');
}
$('l-name').oninput=e=>{SET.name=e.target.value.replace(/[<>&]/g,'').slice(0,12)||'Survivor';saveSet();LOBBY.names[0]=SET.name;
  if(lobbyKind=='host')lobbyChanged();else if(lobbyKind=='client'&&netUp&&netUp.open)netUp.send({t:'name',name:SET.name})};
$('b-copy').onclick=()=>{try{navigator.clipboard.writeText(LOBBY.code);$('b-copy').textContent=tr('COPIED ✓')}catch(e){}setTimeout(()=>$('b-copy').textContent=tr('COPY CODE'),1500)};
$('b-lback').onclick=()=>{closeNet();mode='menu';showScr('main')};
$('b-start').onclick=()=>{
  const names=[SET.name,...[1,2,3].map(i=>LOBBY.names[i]||SNAME[i])];
  startRound(null,names);if(lobbyKind=='host')sendGo();lockMouse();
};
// ----- join -----
$('j-code').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,6)};
$('j-code').onkeydown=e=>{if(e.key=='Enter')$('b-jgo').click()};
$('b-jgo').onclick=()=>{
  const c=$('j-code').value;if(!/^\d{6}$/.test(c)){$('j-msg').textContent=tr('The code is 6 digits.');return}
  $('b-jgo').disabled=true;
  joinCode(c,(m,err,ok)=>{$('j-msg').textContent=m;if(err)$('b-jgo').disabled=false;
    if(ok){$('b-jgo').disabled=false;showScr('lobby');uiLobby()}});
};
$('b-jback').onclick=()=>{closeNet();mode='menu';showScr('main')};
function uiKicked(why){   // lost the lobby / game started without us
  if(G)return;closeNet();mode='menu';showScr('join');$('j-msg').textContent=tr(why||'Disconnected.');$('b-jgo').disabled=false;
}
// ----- options -----
function optsLoad(){
  $('o-lang').value=SET.lang;$('o-hd').value=SET.hd?'1':'0';$('o-fov').value=SET.fov;$('o-fov-v').textContent=SET.fov+'°';$('o-bright').value=SET.bright;
  $('o-sens').value=SET.sens;$('o-vol').value=SET.vol;$('o-fps').checked=SET.fps;$('o-music').value=SET.music;$('o-scare').checked=SET.scare;$('o-name').value=SET.name;
}
function setLang(v){SET.lang=v;saveSet();applyLang();$('l-maps').innerHTML='';$('b-lang').textContent=v=='th'?'🌐 English':'🌐 ภาษาไทย'}
$('o-lang').onchange=e=>setLang(e.target.value);
$('b-lang').onclick=()=>setLang(SET.lang=='th'?'en':'th');
$('o-hd').onchange=e=>{SET.hd=e.target.value=='1';saveSet();resize()};
$('o-fov').oninput=e=>{SET.fov=+e.target.value;$('o-fov-v').textContent=SET.fov+'°';saveSet();resize()};
$('o-bright').oninput=e=>{SET.bright=+e.target.value;saveSet()};
$('o-sens').oninput=e=>{SET.sens=+e.target.value;saveSet()};
$('o-vol').oninput=e=>{setVolume(+e.target.value);saveSet()};
$('o-music').oninput=e=>{setMusic(+e.target.value);saveSet()};
$('o-scare').onchange=e=>{SET.scare=e.target.checked;saveSet()};
$('o-fps').onchange=e=>{SET.fps=e.target.checked;saveSet()};
$('o-name').oninput=e=>{SET.name=e.target.value.replace(/[<>&]/g,'').slice(0,12)||'Survivor';saveSet()};
$('b-full').onclick=$('b-pfull').onclick=()=>toggleFull();
$('b-oback').onclick=()=>showScr(back);
// ----- guide -----
function buildGuide(){
  const img=c=>`<img src="${c.toDataURL()}">`,key=k=>`<kbd>${tr(k)}</kbd>`;
  const ctl=[['W','Move forward'],['A S D','Strafe left / back / strafe right'],['Mouse','Look around (click the game first)'],['Left click','Fire / swing'],['Right click','Shove — pushes enemies back, frees you from Foxy'],['Space','Jump'],
    ['R','Reload'],['1 / 2 / 3 or wheel','Pistol / primary weapon / fire axe'],['E','Open or close a door · take a weapon · HOLD to revive a downed friend'],
    ['F','Flashlight (uses power)'],['G','Throw pipe bomb or molotov'],['H (hold)','Use medkit — 4 seconds'],['V','Eat pills (+40 health)'],
    ['C','Security cameras — see every animatronic (uses power)'],['M','Map of explored areas'],['Tab (hold)','Scoreboard'],['T / Enter','Chat with your team (type /name Bob to rename)'],['P','Cycle FPS cap'],['Esc','Pause menu']];
  const wp=WEAP.map(w=>`<tr><td><b>${tr(w.n)}</b></td><td>${tr(w.d)}</td><td class="dim">${w.melee?tr('melee'):tr('{0} per mag',w.mag)}</td></tr>`).join('');
  const it=[0,1,2,3,6,7].map(t=>`<div class="it">${img(ART.pick[t])}<div><b style="color:${ITEMS[t].c}">${tr(ITEMS[t].n)}</b><br><span class="dim">${tr(ITEMS[t].d)}</span></div></div>`).join('');
  const en=ET.map((e,i)=>`<div class="it">${img(ART.spr[i].walk[0])}<div><b>${e.n} — ${tr(e.role)}</b><br><span class="dim">${tr(e.info)}</span></div></div>`).join('');
  $('guide').innerHTML=`
   <h3>${tr('GOAL')}</h3><p>${tr('Survive from <b>12 AM to 6 AM</b>. At 6 AM the green <b>EXIT</b> door unlocks. Every living survivor must reach the safe room. Watch the objective at the top of the screen.')}</p>
   <h3>${tr('POWER')}</h3><p>${tr('The restaurant has limited power. Flashlight, cameras and doors drain it. Pick up <b>batteries</b>. At 0% the lights die, every door pops open and the animatronics run faster.')}</p>
   <h3>${tr('TEAMWORK')}</h3><p>${tr('When your health hits 0 you are <b>down</b>: you bleed out, can only use the pistol, and a teammate must <b>hold E</b> next to you for 3 seconds. Bots will rescue you too. Foxy can <b>pin</b> you — shoot it or shove it off.')}</p>
   <h3>${tr('CONTROLS')}</h3><table>${ctl.map(c=>`<tr><td>${c[0].split(' / ').map(key).join(' / ')}</td><td>${tr(c[1])}</td></tr>`).join('')}</table>
   <h3>${tr('WEAPONS')}</h3><table>${wp}</table>
   <h3>${tr('ITEMS')}</h3><div class="grid">${it}</div>
   <h3>${tr('THE ANIMATRONICS')}</h3><div class="grid">${en}</div>
   <h3>${tr('TIPS')}</h3><p>${tr('Headshots do double damage. Close doors to slow a horde. Throw a pipe bomb to pull enemies away. Stay near your team — a lone survivor goes down fast. Use the minimap (top-right) and the room name under it.')}</p>`;
}
$('b-gback').onclick=()=>showScr(back);
// ----- pause -----
function showPause(){
  $('p-note').textContent=tr(mode=='solo'?'The game is paused.':'Multiplayer keeps running while you are in this menu.');
  $('b-resume').textContent=tr(G&&G.t<1&&mode=='client'?'CLICK TO PLAY':'RESUME');showScr('pause');
}
$('b-resume').onclick=()=>{hideUI();lockMouse()};
$('b-popts').onclick=()=>{back='pause';optsLoad();showScr('opts')};
$('b-pguide').onclick=()=>{back='pause';buildGuide();showScr('guide')};
$('b-leave').onclick=()=>leaveGame();
function leaveGame(){
  try{document.exitPointerLock()}catch(e){}
  G=null;mode='menu';closeNet();fxReset();keys.Tab=0;
  $('h').getContext('2d').clearRect(0,0,$('h').width,$('h').height);
  previewLevel(SET.lv);showScr('main');
}

// ---------- boot (last script to load) ----------
setLang(SET.lang);initRender($("g"));hud=$("h").getContext("2d");previewLevel(SET.lv);showScr("main");
requestAnimationFrame(frame);
