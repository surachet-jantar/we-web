'use strict';
// ---------- one fixed 60 Hz simulation step (host / solo only) ----------
function sim(dt){
  const g=G;g.tick++;if(g.state)return;
  for(const e of g.enemies){e.px=e.x;e.py=e.y}for(const p of g.players){p.px=p.x;p.py=p.y}   // for render interpolation
  g.t+=dt;
  const hs=g.players.filter(p=>p.st<2&&p.human);
  g.power-=dt*(.1+hs.reduce((s,p)=>s+(p.fl?.12:0)+(p.cam?.25:0),0));
  if(g.power<=0){g.power=0;if(!g.dark){g.dark=true;for(const k of DOORS)if(map[k]==68)map[k]=100;g.players.forEach(p=>p.fl=0)}}else g.dark=false;
  if(g.t>=NIGHT&&!g.open){g.open=1;map[SAFE]=115}
  if(g.tick%15==1)g.fields=g.players.map(p=>p.st<2?bfs(p):null);
  for(const p of g.players){if(!p.human)bot(p,dt);stepPlayer(p,dt)}
  enemies(dt);bombs(dt);director(dt);
  for(const p of hs){if(p.st)continue;for(let j=g.pickups.length-1;j>=0;j--){const k=g.pickups[j];
    if(Math.hypot(k.x-p.x,k.y-p.y)>.6)continue;
    if(k.type==0){p.res[1]+=50;p.res[2]+=6}
    else if(k.type==1){if(p.hp>=100)continue;p.hp=Math.min(100,p.hp+35)}
    else if(k.type==2)g.power=Math.min(100,g.power+25);
    else{if(p.nd>=3)continue;p.nd++}
    g.pickups.splice(j,1)}}
  g.enemies=g.enemies.filter(e=>e.st!=2||e.stT<3);
  const live=g.players.filter(p=>p.human&&p.st<2);
  if(!live.length||!g.players.some(p=>p.st==0))g.state=2;
  else if(g.open&&live.every(p=>p.st==0&&inRoom(p)))g.state=1;
}
