'use strict';
// ---------- round setup + damage rules ----------
// st: 0 standing, 1 downed (bleeding, revivable), 2 dead
function newPlayer(i,x,y){
  return{id:i,name:SNAME[i],x,y,px:x,py:y,a:-.8,z:0,vz:0,hp:100,st:0,dn:0,rv:0,rvT:0,pin:0,bile:0,k:0,
    prim:1,th:-1,med:0,pill:0,hl:0,                       // inventory: primary weapon id, throwable (-1 none, 0 pipe, 1 molotov), medkit, pills, heal progress
    w:1,mag:[15,40,8,30,5,0],res:[0,120,24,150,30,0],     // per weapon id
    fireT:0,shvT:0,rl:0,fa:9,fl:0,cam:0,human:false,wk:0,in:newIn()};
}
function newGame(lv){
  loadLevel(lv==null?SET.lv:lv);makeMap();
  G={players:[],enemies:[],pickups:[],bombs:[],fires:[],t:0,power:100,dark:false,open:0,state:0,nid:1,tick:0,fields:[],diff:SET.diff,lv:LV.id,
     dir:{stress:0,horde:30,spec:22,tank:[LV.night*.5,LV.night*.8]}};
  for(let i=0;i<4;i++)G.players.push(newPlayer(i,LV.spawn[i][0],LV.spawn[i][1]));
  // scatter pickups over the whole level, away from the start room
  let id=1;const sp=LV.spawn[0];
  const spots=(type,n,w)=>{for(let j=0;j<n;j++)for(let t=0;t<300;t++){const x=Math.random()*MW|0,y=Math.random()*MH|0;
    if(FLR[map[y*MW+x]]&&Math.hypot(x-sp[0],y-sp[1])>7&&!G.pickups.some(k=>Math.hypot(k.x-x-.5,k.y-y-.5)<2)){G.pickups.push({id:id++,type,w,x:x+.5,y:y+.5});break}}};
  spots(PK.AMMO,8);spots(PK.MED,4);spots(PK.BAT,6);spots(PK.PIPE,3);spots(PK.MOLO,3);spots(PK.PILLS,4);
  for(const w of [2,3,4,2,3])spots(PK.WEAPON,1,w);
  G.kid=id;   // id counter for pickups dropped later
  inp.a=-.8;inp.p=0;
}
function setHumans(names){
  G.players.forEach((p,i)=>{p.human=i==0||!!(peers[i]&&peers[i].dc&&peers[i].dc.open);p.prim=p.human?1:1;p.w=p.human?0:1;p.in.a=p.a;if(names&&names[i])p.name=names[i]});
  G.players[0].in=inp;if(!G.players[0].name||G.players[0].name==SNAME[0])G.players[0].name=SET.name||SNAME[0];
}
function hurtPlayer(p,d){
  if(p.st==2)return;
  p.hp-=d*DIFF[G.diff].dmg;G.dir.stress+=d*.6;p.hl=0;
  if(p.hp>0)return;
  p.pin=0;p.bile=0;
  if(p.st==0&&p.dn<2){p.st=1;p.dn++;p.hp=30;p.rv=0}else{p.st=2;p.hp=0}
}
function hurtEnemy(e,d,by){e.hp-=d;if(e.hp<=0&&e.st!=2)killEnemy(e,by)}
function killEnemy(e,by){
  e.hp=0;e.st=2;e.stT=0;e.pn=0;if(by)by.k++;
  if(e.type==2){for(const p of G.players)if(Math.hypot(p.x-e.x,p.y-e.y)<2.5)hurtPlayer(p,15);horde(8)}   // boomer: bile draws a horde
}
