'use strict';
// ---------- effects driven purely by state changes, so solo / host / client all get the same blood, sounds and messages ----------
const FXS={e:new Map(),p:[],dark:false,open:0,nk:0,nb:0,tank:false,msgs:[],gt:0,d:null,lastB:null,hurtF:0,lastHp:100,scare:null,dkT:0};
function fxReset(){Object.assign(FXS,{scare:null,dkT:0,e:new Map(),p:[],dark:false,open:0,nk:0,nb:0,tank:false,msgs:[],gt:0,d:null,lastB:null,hurtF:0,lastHp:100})}
function scare(type){if(!SET.scare||FXS.scare)return;FXS.scare={t:0,type};sfx('scream')}
function msg(t,c){FXS.msgs.push({t,c:c||'#fff',life:3.5})}
function fxUpdate(dt){
  if(!G)return;
  const me=G.players[mySlot],vp=viewP(),warm=G.t>1;
  // enemies: hit blood, death, hordes, tank
  const cur=new Map();let born=0;
  for(const e of G.enemies){
    const o=FXS.e.get(e.id);cur.set(e.id,{hp:e.hp,st:e.st});
    if(!o){born++;if(warm){
      if(e.type==3&&!FXS.tank){FXS.tank=true;msg(tr('FREDDY IS HERE!'),'#f66');sfx('roar',e.x,e.y)}
      else if(e.type==1){msg(tr('FOXY (HUNTER) NEARBY!'),'#fa4');sfx('screech',e.x,e.y)}
      else if(e.type==2){msg(tr('CHICA (BOOMER) NEARBY!'),'#cc4');sfx('gurgle',e.x,e.y)}}continue}
    if(e.hp<o.hp&&e.st!=2){bleed(ix(e),iy(e),ET[e.type].h*.6,e.type==2?'#aa0':'#a00',4);sfx('hit',e.x,e.y)}
    if(o.st!=2&&e.st==2){bleed(ix(e),iy(e),ET[e.type].h*.5,e.type==2?'#8a0':'#a00',e.type==2?20:10);sfx('die',e.x,e.y);if(e.type==2)sfx('boom',e.x,e.y)}
  }
  FXS.e=cur;
  if(born>=5&&warm){msg(tr('HORDE INCOMING!'),'#f44');sfx('alarm')}
  if((FXS.gt-=dt)<=0){FXS.gt=.9;const near=G.enemies.filter(e=>e.st!=2&&Math.hypot(e.x-vp.x,e.y-vp.y)<14);if(near.length){const e=near[Math.random()*near.length|0];sfx('groan',e.x,e.y)}}
  // survivors: shots, reloads, damage, down / revive
  G.players.forEach((p,i)=>{
    const o=FXS.p[i];
    if(o){
      if(p.fa<o.fa-.001&&p.fa<.2)sfx('shot',p.w,p.x,p.y);
      if(p.rl>0&&o.rl<=0)sfx('reload',p.x,p.y);
      if(o.st==0&&p.st==1)msg(i==mySlot?tr('YOU ARE DOWN!'):tr('P{0} IS DOWN!',i+1),'#f66');
      if(i==mySlot&&(o.st==0&&p.st==1||o.st<2&&p.st==2)){let b=null,bd=4;for(const e of G.enemies)if(e.st!=2){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd){bd=d;b=e}}scare(b?b.type:0)}
      if(i==mySlot&&p.pin&&!o.pin)scare(1);
      if(o.st==1&&p.st==0)msg(i==mySlot?tr('YOU WERE REVIVED'):tr('P{0} REVIVED',i+1),'#6f6');
      if(o.st<2&&p.st==2)msg(tr('P{0} DIED',i+1),'#f44');
    }
    FXS.p[i]={fa:p.fa,rl:p.rl,st:p.st,pin:p.pin};
  });
  if(me.bile>0&&!FXS.bile)msg(tr('BILE! A HORDE IS COMING!'),'#8c4');FXS.bile=me.bile>0;
  if(me.hp<FXS.lastHp-.01){FXS.hurtF=.35;sfx('hurt')}FXS.lastHp=me.hp;FXS.hurtF=Math.max(0,FXS.hurtF-dt);
  if(G.pickups.length<FXS.nk)sfx('pickup');FXS.nk=G.pickups.length;
  if(G.bombs.length<FXS.nb&&FXS.lastB)sfx('boom',FXS.lastB.x,FXS.lastB.y);
  FXS.nb=G.bombs.length;FXS.lastB=G.bombs[0]||FXS.lastB;
  if(G.dark&&!FXS.dark){msg(tr('POWER OUT!'),'#f80');sfx('power');FXS.dkT=6+Math.random()*8}FXS.dark=G.dark;
  if(G.dark&&FXS.dkT>0&&(FXS.dkT-=dt)<=0)scare(3);   // classic: the lights die, then Freddy shows up
  if(FXS.scare&&(FXS.scare.t+=dt)>1.1)FXS.scare=null;
  if(G.open&&!FXS.open){msg(tr('EXIT OPEN — REACH THE SAFE ROOM!'),'#6f6');sfx('exit')}FXS.open=G.open;
  // doors
  const d=String.fromCharCode(...DOORS.map(k=>map[k]));
  if(FXS.d&&d!==FXS.d)for(let i=0;i<DOORS.length;i++)if(d[i]!==FXS.d[i])sfx('door',DOORS[i]%MW+.5,((DOORS[i]/MW)|0)+.5);
  FXS.d=d;
  heartbeat(dt,me.st==0?me.hp:100);
  let danger=0;for(const e of G.enemies)if(e.st!=2&&Math.hypot(e.x-vp.x,e.y-vp.y)<14)danger+=e.type==3?4:e.type?2:1;
  music(dt,Math.min(1,danger/10),G.dark,!G.state);
  for(const m of FXS.msgs)m.life-=dt;FXS.msgs=FXS.msgs.filter(m=>m.life>0).slice(-4);
}
