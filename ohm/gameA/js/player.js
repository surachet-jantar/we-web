'use strict';
// ---------- survivors: movement, weapons, revive, shove, pipe bomb, bots ----------
function movePlayer(p,i,dt,sp){
  p.a=i.a;if(p.pin)return;
  const c=Math.cos(p.a),s=Math.sin(p.a);let fx=i.fx,fy=i.fy;const l=Math.hypot(fx,fy);if(l>1){fx/=l;fy/=l}
  const v=(sp||(p.st==1?.9:3.2))*dt;move(p,(c*fx-s*fy)*v,(s*fx+c*fy)*v,.25);if(l)p.wk+=dt;
}
function physZ(p,dt){
  if(p.z>0||p.vz>0){p.vz-=9*dt;p.z=Math.max(0,p.z+p.vz*dt);if(p.z==0)p.vz=0}
}
function hitscan(p,ang,pit,dmg){
  const dx=Math.cos(ang),dy=Math.sin(ang),eh=EYE+p.z,tn=Math.tan(pit);
  let wall=ray(p.x,p.y,dx,dy),best=null,bh=0;
  if(tn<-1e-3)wall=Math.min(wall,eh/-tn);else if(tn>1e-3)wall=Math.min(wall,(WH-eh)/tn);
  for(const e of G.enemies){if(e.st==2)continue;const T=ET[e.type],ex=e.x-p.x,ey=e.y-p.y,t=ex*dx+ey*dy;
    if(t<=0||t>=wall||Math.abs(ex*dy-ey*dx)>=T.r)continue;
    const h=eh+t*tn;if(h<0||h>T.h)continue;
    wall=t;best=e;bh=h/T.h}
  if(best)hurtEnemy(best,bh>.78?dmg*2:dmg,p);   // headshots double
}
function shoot(p,pit){
  const w=WEAP[p.w],h=p.human;if(h)p.mag[p.w]--;
  p.fireT=w.rate*(h?1:2);p.fa=0;
  for(let k=0;k<w.pel;k++)hitscan(p,p.a+(Math.random()-.5)*w.spr*(h?1:2.5),pit,h?w.dmg:w.dmg*.6);
}
function use(p){
  if(G.power<=0)return;
  for(const d of [.7,1.3]){
    const x=p.x+Math.cos(p.a)*d,y=p.y+Math.sin(p.a)*d,k=(y|0)*MW+(x|0),c=map[k];
    if(c==68){map[k]=100;G.power-=.4;return}
    if(c==100){const cx=(x|0)+.5,cy=(y|0)+.5;
      if([...G.enemies,...G.players].some(e=>e.st!=2&&Math.hypot(e.x-cx,e.y-cy)<.75))return;
      map[k]=68;doorHp[k]=60;G.power-=.4;return}
  }
}
function shove(p){
  for(const e of G.enemies){if(e.st==2||e.type==3)continue;
    const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
    if(d>1.5||Math.abs(angDiff(p.a,Math.atan2(dy,dx)))>1)continue;
    e.stun=1;e.pv=0;move(e,dx/d*.7,dy/d*.7,ET[e.type].r)}
}
function throwBomb(p){G.bombs.push({x:p.x,y:p.y,vx:Math.cos(p.a)*7,vy:Math.sin(p.a)*7,t:5,f:null})}

function stepPlayer(p,dt){
  const i=p.in;p.fa+=dt;p.fireT-=dt;p.shvT-=dt;
  if(p.st==2){clearIn(i);return}
  physZ(p,dt);
  if(p.st==1){
    if(G.tick-p.rvT>2)p.rv=0;
    if(p.rv==0&&(p.hp-=dt)<=0){p.hp=0;p.st=2;clearIn(i);return}
  }
  if(p.pin){const h=G.enemies.find(e=>e.id==p.pin);if(!h||h.st==2||h.stun>0)p.pin=0}
  movePlayer(p,i,dt);
  if(i.jump&&p.st==0&&!p.pin&&p.z==0)p.vz=3.4;i.jump=0;
  if(i.w>=0&&i.w!=p.w&&p.st==0){p.w=i.w;p.rl=0}i.w=-1;if(p.st==1)p.w=0;
  if(i.fl)p.fl^=1;i.fl=0;if(G.dark)p.fl=0;
  p.cam=i.cam;
  const dn=p.st==0?G.players.find(q=>q!==p&&q.st==1&&Math.hypot(q.x-p.x,q.y-p.y)<1.3):null;
  if(dn&&i.hold){dn.rv+=dt;dn.rvT=G.tick;if(dn.rv>=3){dn.st=0;dn.hp=30;dn.rv=0}}
  if(i.use&&!dn&&p.st==0)use(p);i.use=0;
  if(i.shv&&p.shvT<=0&&p.st==0){shove(p);p.shvT=.9}i.shv=0;
  if(i.nd&&p.nd>0&&p.st==0&&G.bombs.length<2){throwBomb(p);p.nd--}i.nd=0;
  const w=WEAP[p.w];
  if(p.rl>0){if((p.rl-=dt)<=0){const n=w.mag-p.mag[p.w],t=p.w?Math.min(n,p.res[p.w]):n;p.mag[p.w]+=t;if(p.w)p.res[p.w]-=t}}
  else if((i.r||(p.mag[p.w]<=0&&i.fire))&&p.mag[p.w]<w.mag&&(p.w==0||p.res[p.w]>0))p.rl=w.rl;
  else if(i.fire&&p.fireT<=0&&p.mag[p.w]>0&&!(dn&&i.hold))shoot(p,i.p);
  i.r=0;
}
// ponytail: bots follow the leader, shoot what they see, revive downed allies; no healing, pickups, bombs or door-closing
function bot(p,dt){
  const i=p.in;i.fire=0;i.fx=i.fy=0;i.hold=0;
  if(p.st!=0)return;
  p.w=1;
  let t=null,td=9;
  for(const e of G.enemies){if(e.st==2)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<td&&los(p.x,p.y,e.x,e.y)){t=e;td=d}}
  const dn=G.players.find(q=>q!==p&&q.st==1);
  const dest=dn&&(!t||td>3)?dn:G.players.find(q=>q!==p&&q.st==0&&q.human)||G.players.find(q=>q!==p&&q.st==0);
  let mv=false;
  if(dest){const d=Math.hypot(dest.x-p.x,dest.y-p.y),f=G.fields[dest.id],stop=dest===dn?.9:t?5:2.5;
    if(dest===dn&&d<1.1)i.hold=1;
    else if(d>stop&&f&&flow(p,f)){mv=true;
      const k=(((p.y+FY*.6)|0)*MW)+((p.x+FX*.6)|0);if(map[k]==68)map[k]=100;
      move(p,FX*3*dt,FY*3*dt,.25);p.wk+=dt}}
  const want=t?Math.atan2(t.y-p.y,t.x-p.x):mv?Math.atan2(FY,FX):i.a,df=angDiff(i.a,want);
  i.a+=Math.max(-6*dt,Math.min(6*dt,df));p.a=i.a;
  if(t){i.p=Math.atan2(ET[t.type].h*.55-(EYE+p.z),td);if(Math.abs(df)<.15&&!i.hold)i.fire=1;if(td<1&&p.shvT<=0)i.shv=1}
  else i.p=0;
}
