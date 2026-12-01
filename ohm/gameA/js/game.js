'use strict';
// ---------- round setup + damage rules ----------
function newPlayer(i,x,y){
  return{id:i,x,y,px:x,py:y,a:-.8,z:0,vz:0,hp:100,st:0,dn:0,rv:0,rvT:0,pin:0,k:0,nd:1,w:1,mag:[15,40,8],res:[0,120,24],
    fireT:0,shvT:0,rl:0,fa:9,fl:0,cam:0,human:false,wk:0,in:newIn()};
}
// st: 0 standing, 1 downed (bleeding, revivable), 2 dead
function newGame(){
  map=new Uint8Array(MW*MH);DOORS=[];doorHp={};
  MAPSRC.forEach((r,y)=>{for(let x=0;x<MW;x++){const c=r.charCodeAt(x),k=y*MW+x;map[k]=c;if(c==68){DOORS.push(k);doorHp[k]=60}if(c==83){DOORS.push(k);SAFE=k}}});
  G={players:[],enemies:[],pickups:[],bombs:[],t:0,power:100,dark:false,open:0,state:0,nid:1,tick:0,fields:[],diff:SET.diff,
     dir:{stress:0,horde:30,spec:22,tank:[150,240]}};
  const sp=[[3.5,26.5],[4.5,26.5],[3.5,27.5],[4.5,27.5]];
  for(let i=0;i<4;i++)G.players.push(newPlayer(i,sp[i][0],sp[i][1]));
  let id=1;for(const [type,n] of [[0,8],[1,6],[2,7],[3,4]])for(let j=0;j<n;j++){
    for(let t=0;t<200;t++){const x=Math.random()*MW|0,y=Math.random()*MH|0;
      if(map[y*MW+x]==46&&!(x<11&&y>19)){G.pickups.push({id:id++,type,x:x+.5,y:y+.5});break}}}
  inp.a=-.8;inp.p=0;
}
function setHumans(){
  G.players.forEach((p,i)=>{p.human=i==0||!!(peers[i]&&peers[i].dc&&peers[i].dc.readyState=='open');p.w=p.human?0:1;p.in.a=p.a});
  G.players[0].in=inp;
}
function hurtPlayer(p,d){
  if(p.st==2)return;
  p.hp-=d*DIFF[G.diff].dmg;G.dir.stress+=d*.6;
  if(p.hp>0)return;
  p.pin=0;
  if(p.st==0&&p.dn<2){p.st=1;p.dn++;p.hp=30;p.rv=0}else{p.st=2;p.hp=0}
}
function hurtEnemy(e,d,by){e.hp-=d;if(e.hp<=0&&e.st!=2)killEnemy(e,by)}
function killEnemy(e,by){
  e.hp=0;e.st=2;e.stT=0;e.pn=0;if(by)by.k++;
  if(e.type==2){for(const p of G.players)if(Math.hypot(p.x-e.x,p.y-e.y)<2.5)hurtPlayer(p,15);horde(8)}   // boomer: bile draws a horde
}
