'use strict';
// ---------- animatronic infected + fire/bombs + AI director ----------
// types: 0 Bonnie (common) · 1 Foxy (hunter: pounce + pin) · 2 Chica (boomer: bile horde) · 3 Freddy (tank)
function addEnemy(type,x,y){
  if(G.enemies.length>=70)return false;
  G.enemies.push({id:G.nid++,type,x,y,px:x,py:y,hp:ET[type].hp*DIFF[G.diff].hp,st:0,stT:0,cd:0,pc:0,pv:0,dx:0,dy:0,los:false,stun:0,pn:0,side:Math.random()*2-1});
  return true;
}
function spawnPos(){
  const hs=G.players.filter(p=>p.st==0&&p.human);if(!hs.length)return null;
  for(let n=0;n<60;n++){const x=Math.random()*MW|0,y=Math.random()*MH|0;if(!FLR[map[y*MW+x]])continue;
    const cx=x+.5,cy=y+.5;if(hs.every(p=>Math.hypot(p.x-cx,p.y-cy)>10&&!los(p.x,p.y,cx,cy)))return[cx,cy]}
  return null;
}
function horde(n){   // groups of 4 arriving from different places so the horde is spread out
  for(let g=0;g<n;g+=4){const s=spawnPos();if(!s)return;
    for(let k=0;k<Math.min(4,n-g);k++)for(let j=0;j<8;j++){const x=s[0]+(Math.random()-.5)*3,y=s[1]+(Math.random()-.5)*3;if(!blk(x,y,.25)){addEnemy(0,x,y);break}}}}
function spawnOne(t){
  if(t<3&&G.enemies.filter(e=>e.type>0&&e.st!=2).length>=4)return true;
  const s=spawnPos();return s?addEnemy(t,s[0],s[1]):false;
}
function enemies(dt){
  const g=G,tick=g.tick,ps=g.players.filter(p=>p.st<2),bomb=g.bombs.find(b=>b.k==0);
  for(const p of g.players)if(p.bile>0)p.bile-=dt;
  for(const e of g.enemies){
    e.stT+=dt;if(e.st==2)continue;
    e.cd-=dt;e.pc-=dt;
    const T=ET[e.type];
    if(e.stun>0){e.stun-=dt;if(e.st){e.st=0;e.stT=0}continue}
    if(e.pn){const pp=g.players[e.pn-1];   // hunter pinning a survivor
      if(!pp||pp.pin!=e.id||pp.st!=0)e.pn=0;
      else{e.x=pp.x;e.y=pp.y;if(e.st!=1){e.st=1;e.stT=0}if(e.cd<=0){hurtPlayer(pp,4);e.cd=.5}continue}}
    let tp=null,td=1e9;
    for(const p of ps){const d=Math.hypot(p.x-e.x,p.y-e.y)+(p.st==1?5:0);if(d<td){td=d;tp=p}}
    if(!tp)continue;
    td=Math.hypot(tp.x-e.x,tp.y-e.y);
    let st=0;
    if(e.pv>0){e.pv-=dt;move(e,e.dx*10*dt,e.dy*10*dt,T.r);
      if(td<1.2&&e.cd<=0){if(tp.st==0&&!tp.pin){tp.pin=e.id;e.pn=tp.id+1}else hurtPlayer(tp,15);e.cd=1;e.pv=0}}
    else if(td<T.rng){st=1;if(e.cd<=0){hurtPlayer(tp,T.dmg);e.cd=T.rate}}
    else{
      let cx=tp.x,cy=tp.y,cd=td,f=g.fields[tp.id];
      if(bomb&&td>1.6){cx=bomb.x;cy=bomb.y;cd=Math.hypot(cx-e.x,cy-e.y);f=bomb.f}   // pipe bomb draws the horde
      if((tick+e.id)%8==0)e.los=cd<12&&los(e.x,e.y,cx,cy);
      if(e.type==2&&e.pc<=0&&e.los&&td<4&&tp.st==0){e.pc=12;tp.bile=6;horde(6)}   // boomer vomit: bile on the survivor + a horde comes
      if(e.type==1&&!bomb&&e.pc<=0&&e.los&&td<6&&td>2&&tp.st==0){e.pv=Math.min(.6,td/10+.2);e.pc=4;e.dx=(tp.x-e.x)/td;e.dy=(tp.y-e.y)/td}
      else if(cd>.5){
        let ux,uy;
        if(e.los&&cd<12||!(f&&flow(e,f))){ux=(cx-e.x)/cd;uy=(cy-e.y)/cd;
          if(cd>3){const s=e.side*.7;[ux,uy]=[ux-uy*s,uy+ux*s];const l=Math.hypot(ux,uy);ux/=l;uy/=l}}   // approach from a personal angle: flanking
        else{ux=FX;uy=FY}
        const k=(((e.y+uy*.6)|0)*MW)+((e.x+ux*.6)|0),sp=T.sp*(g.dark?1.5:1)*dt;
        if(map[k]==68){if((doorHp[k]=(doorHp[k]??60)-T.bash*dt)<=0)map[k]=120}   // bash closed doors down
        else move(e,ux*sp,uy*sp,T.r);
      }
    }
    if(st!=e.st){e.st=st;e.stT=0}
  }
  const a=g.enemies;   // keep the horde from stacking on one pixel
  for(let i=0;i<a.length;i++){const e=a[i];if(e.st==2)continue;
    for(let j=i+1;j<a.length;j++){const o=a[j];if(o.st==2)continue;
      const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy);
      if(d<.7&&d>1e-4){const k=(.7-d)/d*.4;move(o,dx*k,dy*k,.2);move(e,-dx*k,-dy*k,.2)}}}
}
// thrown items: pipe bomb (k=0) lures + explodes, molotov (k=1) shatters into a fire patch
function bombs(dt){
  const g=G;
  for(let i=g.bombs.length-1;i>=0;i--){const b=g.bombs[i];b.t-=dt;
    if(b.vx||b.vy){
      if(blk(b.x+b.vx*dt,b.y+b.vy*dt,.1))b.vx=b.vy=0;else{b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.97;b.vy*=.97;if(Math.hypot(b.vx,b.vy)<.4)b.vx=b.vy=0}
      if(b.k==1&&!b.vx&&!b.vy)b.t=0;
    }else if(b.k==0&&(!b.f||g.tick%30==0))b.f=bfs(b);
    if(b.t>0)continue;
    if(b.k==1)g.fires.push({x:b.x,y:b.y,t:6});
    else{
      for(const e of g.enemies){const d=Math.hypot(e.x-b.x,e.y-b.y);if(e.st!=2&&d<3.5)hurtEnemy(e,160*(1-d/4),null)}
      for(const p of g.players){if(Math.hypot(p.x-b.x,p.y-b.y)<2)hurtPlayer(p,20)}
    }
    g.bombs.splice(i,1);
  }
  for(let i=g.fires.length-1;i>=0;i--){const f=g.fires[i];f.t-=dt;
    for(const e of g.enemies)if(e.st!=2&&Math.hypot(e.x-f.x,e.y-f.y)<1.4)hurtEnemy(e,(e.type==3?10:25)*dt,null);
    for(const p of g.players)if(p.st<2&&Math.hypot(p.x-f.x,p.y-f.y)<1)hurtPlayer(p,5*dt);
    if(f.t<=0)g.fires.splice(i,1)}
}
function director(dt){
  const d=G.dir,df=DIFF[G.diff],hr=Math.min(5,(G.t/(LV.night/6))|0);d.stress=Math.max(0,d.stress-dt*4);if(d.stress>55)return;   // stress high = relax period
  d.horde-=dt;d.spec-=dt;
  if(d.horde<=0){horde(8+hr*3);d.horde=(30+Math.random()*20)*df.sp;d.stress+=20}
  if(d.spec<=0){spawnOne(Math.random()<.6?1:2);d.spec=(25+Math.random()*15)*df.sp}
  if(d.tank.length&&G.t>=d.tank[0]&&spawnOne(3))d.tank.shift();
}
