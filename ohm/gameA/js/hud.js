'use strict';
// ---------- 2D overlay (logical 320x200, scaled to the canvas): weapon, inventory bar, objective, prompts, scoreboard ----------
let hud;
function mid(g,t,x,y,max){g.textAlign='center';g.fillText(t,x,y,max||HW-8);g.textAlign='left'}   // centred by real width, so Thai lines up too
function drawGun(g,p){
  if(p.st==2)return;
  const w=p.w,rec=Math.max(0,1-p.fa*10)*8,dip=p.rl>0?18*Math.sin(Math.min(1,p.rl/WEAP[w].rl)*Math.PI):p.st==1?20:0,
        bob=Math.sin(p.wk*9)*2,x=HW/2+bob,y=HH+rec+dip,skin='#e9b98b';
  g.fillStyle='#222';
  if(w==0){g.fillRect(x-6,y-44,12,30);g.fillStyle='#444';g.fillRect(x-4,y-44,8,10);g.fillStyle=skin;g.fillRect(x-8,y-16,16,16)}
  else if(w==1){g.fillRect(x-5,y-56,10,50);g.fillStyle='#444';g.fillRect(x-3,y-56,6,14);g.fillRect(x-14,y-26,8,22);g.fillStyle=skin;g.fillRect(x-10,y-14,20,14)}
  else if(w==2){g.fillRect(x-7,y-70,14,64);g.fillStyle='#555';g.fillRect(x-4,y-70,3,40);g.fillRect(x+1,y-70,3,40);g.fillStyle='#6b4423';g.fillRect(x-9,y-34,18,14);g.fillStyle=skin;g.fillRect(x-10,y-12,20,12)}
  else if(w==3){g.fillStyle='#2a3a2a';g.fillRect(x-5,y-62,10,56);g.fillStyle='#111';g.fillRect(x-3,y-62,6,16);g.fillRect(x-14,y-30,8,24);g.fillStyle='#432';g.fillRect(x-7,y-16,14,16);g.fillStyle=skin;g.fillRect(x-10,y-12,20,12)}
  else if(w==4){g.fillStyle='#222';g.fillRect(x-3,y-86,6,80);g.fillStyle='#124';g.fillRect(x-6,y-50,12,14);g.fillStyle='#432';g.fillRect(x-7,y-22,14,22);g.fillStyle=skin;g.fillRect(x-9,y-12,18,12)}
  else{   // fire axe: swings across the screen
    const sw=p.fa<.4?Math.sin(p.fa/.4*Math.PI):0;g.save();g.translate(x+26-sw*30,y-6);g.rotate(-.5-sw*1.3);
    g.fillStyle='#6b4423';g.fillRect(-3,-62,6,66);g.fillStyle='#bbb';g.fillRect(-14,-62,14,16);g.fillStyle='#d22';g.fillRect(-3,-46,6,3);g.fillStyle=skin;g.fillRect(-5,-8,10,12);g.restore()}
  if(p.fa<.06&&!WEAP[w].melee){g.fillStyle='#ffb';const t=[44,56,70,62,86][w];g.beginPath();g.moveTo(x-9,y-t);g.lineTo(x,y-t-18);g.lineTo(x+9,y-t);g.fill()}
}
const SLOTS=[['1','PISTOL',s=>0],['2','PRIMARY',s=>1],['3','AXE',s=>5],['G','THROW',null],['H','MEDKIT',null],['V','PILLS',null]];
function inventoryBar(g,vp){
  const x0=(HW-6*27)/2,y=HH-21;
  SLOTS.forEach((sl,i)=>{
    const x=x0+i*27;let sel=false,txt='',cnt='',on=true;
    if(i<3){const id=[0,vp.prim,5][i];sel=id==vp.w&&id>=0&&(id>0||i==0);on=id>0||i==0;txt=i==1?(vp.prim?(SET.lang=='th'?tr(WEAP[vp.prim].n):WEAP[vp.prim].n.slice(0,4)):'—'):tr(i==0?'PIST':'AXE');cnt=i==1&&vp.prim?vp.mag[vp.prim]+'/'+vp.res[vp.prim]:i==0?vp.mag[0]+'/∞':''}
    else if(i==3){on=vp.th>=0;txt=vp.th==0?tr('PIPE'):vp.th==1?tr('MOLO'):'—'}
    else if(i==4){on=vp.med>0;txt=on?tr('KIT'):'—';cnt=vp.hl>0?(4-vp.hl).toFixed(1)+'s':''}
    else{on=vp.pill>0;txt=on?tr('PILL'):'—'}
    g.fillStyle=sel?'rgba(180,40,40,.85)':'rgba(0,0,0,.7)';g.fillRect(x,y,25,18);g.strokeStyle=sel?'#fff':on?'#888':'#444';g.lineWidth=.6;g.strokeRect(x+.3,y+.3,24.4,17.4);
    g.font='5px monospace';g.fillStyle='#ff8';g.fillText(sl[0],x+2,y+6);
    g.font='6px monospace';g.fillStyle=on?'#fff':'#666';g.fillText(txt,x+2,y+12,22);
    g.font='5px monospace';g.fillStyle='#fc6';g.fillText(cnt,x+2,y+17);
  });
  g.font='8px monospace';
}
function facing(vp){   // what the player is looking at / standing next to, for tooltips
  const near=G.pickups.map(k=>[Math.hypot(k.x-vp.x,k.y-vp.y),k]).filter(([d])=>d<1.5).sort((a,b)=>a[0]-b[0])[0];
  if(near){const k=near[1],it=ITEMS[k.type];
    if(k.type==PK.WEAPON)return{t:`[${tr(EK)}] `+tr('Take {0}',tr(WEAP[k.w].n))+(vp.prim?' '+tr('(swaps {0})',tr(WEAP[vp.prim].n)):''),d:tr(WEAP[k.w].d),c:it.c};
    return{t:tr('{0} — walk over it to pick up',tr(it.n)),d:tr(it.d),c:it.c}}
  for(const d of [.7,1.3]){const x=vp.x+Math.cos(vp.a)*d,y=vp.y+Math.sin(vp.a)*d,c=map[(y|0)*MW+(x|0)];
    if(c==68)return{t:`[${tr(EK)}] `+tr('Open door'),d:tr('Costs a little power. Closed doors slow the horde — Freddy smashes them.'),c:'#fc6'};
    if(c==100)return{t:`[${tr(EK)}] `+tr('Close door'),d:tr('Closed doors block hordes for a while. Costs a little power.'),c:'#fc6'};
    if(c==83)return{t:tr('EXIT — locked until 6 AM'),d:tr('Survive the night, then bring every survivor inside.'),c:'#f66'};
    if(c==115)return{t:tr('EXIT — open!'),d:tr('Get everyone into the safe room.'),c:'#6f6'}}
  return null;
}
function drawHud(){
  if(!hud)return;
  const g=hud,cv=g.canvas,s=cv.width/HW;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  if(!G)return;
  g.setTransform(s,0,0,s,0,0);g.font='8px monospace';g.textBaseline='alphabetic';
  const me=G.players[mySlot],vp=viewP(),a=vp===me?inp.a:vp.a,hrLen=LV.night/6;
  const camOn=vp===me&&inp.cam&&G.power>0;
  if(camOn)bigMap(g,true,tr('SECURITY CAM — DRAINING POWER'));
  else if(showMap)bigMap(g,false,tr('MAP (M to close)  —  green = exit'));
  else drawGun(g,vp);
  if(FXS.hurtF>0){g.fillStyle=`rgba(200,0,0,${Math.min(.5,FXS.hurtF)})`;g.fillRect(0,0,HW,HH)}
  if(vp.st==0&&vp.hp<35){const al=.15+.1*Math.sin(performance.now()/180);g.fillStyle=`rgba(160,0,0,${al})`;g.fillRect(0,0,HW,12);g.fillRect(0,HH-12,HW,12);g.fillRect(0,0,12,HH);g.fillRect(HW-12,0,12,HH)}
  if(vp.bile>0){g.fillStyle=`rgba(90,140,20,${Math.min(.4,vp.bile*.15)})`;g.fillRect(0,0,HW,HH)}
  if(vp.st==1){g.fillStyle='rgba(120,0,0,.35)';g.fillRect(0,0,HW,HH)}
  if(vp.fa<.05&&!WEAP[vp.w].melee){g.fillStyle='rgba(255,220,120,.1)';g.fillRect(0,0,HW,HH)}
  if(!camOn&&vp.st==0&&!WEAP[vp.w].melee){const sp=2+WEAP[vp.w].spr*20;g.fillStyle='#fff';
    g.fillRect(HW/2-1,HH/2-sp-3,2,3);g.fillRect(HW/2-1,HH/2+sp,2,3);g.fillRect(HW/2-sp-3,HH/2-1,3,2);g.fillRect(HW/2+sp,HH/2-1,3,2)}
  // top bar: fps · clock + objective · power
  const hr=Math.min(6,(G.t/hrLen)|0);
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,HW,9);
  if(SET.fps){g.fillStyle='#8f8';g.fillText(fps+' FPS'+(cap?' (cap '+cap+')':''),2,7)}
  g.fillStyle='#fff';g.fillText(clock(hr),HW/2-82,7,36);
  const left=Math.max(0,LV.night-G.t),ex=(SAFE%MW)+.5,ey=((SAFE/MW)|0)+.5;
  g.fillStyle=G.open?'#6f6':'#fc6';
  g.fillText(G.open?tr('GET TO THE EXIT! {0}m',Math.round(Math.hypot(ex-vp.x,ey-vp.y))):tr('SURVIVE {0} TO 6 AM',(left/60|0)+':'+String(left%60|0).padStart(2,'0')),HW/2-44,7,132);
  g.fillStyle=G.power>25?'#ee4':'#f44';g.fillText(tr('POWER {0}%',Math.ceil(G.power))+(G.dark?' '+tr('OUT'):''),HW-68,7,66);
  if(G.open&&!camOn&&!showMap){   // arrow toward the exit
    const rel=angDiff(a,Math.atan2(ey-vp.y,ex-vp.x));g.save();g.translate(HW/2,20);g.rotate(rel);g.fillStyle='#6f6';g.beginPath();g.moveTo(0,-6);g.lineTo(5,5);g.lineTo(0,2);g.lineTo(-5,5);g.fill();g.restore()}
  // bottom bar: health · inventory · ammo
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,HH-23,HW,23);
  g.fillStyle='#300';g.fillRect(4,HH-14,60,8);g.fillStyle=vp.st==1?'#a33':vp.hp>35?'#3c3':'#e33';g.fillRect(4,HH-14,60*Math.max(0,vp.hp)/100,8);
  g.fillStyle='#fff';g.fillText(vp.st==2?tr('DEAD'):vp.st==1?tr('DOWN'):tr('HP {0}',Math.ceil(vp.hp)),6,HH-7.5);
  g.fillStyle='#fc6';g.fillText(WEAP[vp.w].melee?tr('MELEE'):vp.mag[vp.w]+' / '+(vp.w?vp.res[vp.w]:'∞')+(vp.rl>0?' '+tr('RELOAD'):''),TOUCH?HW/2-24:HW-68,TOUCH?HH-26:HH-7,66);
  inventoryBar(g,vp);
  // squad
  G.players.forEach((p,i)=>{
    g.fillStyle='rgba(0,0,0,.6)';g.fillRect(2,11+i*9,60,8);
    g.fillStyle=p.st==2?'#444':p.st==1?'#a33':SCOL[i];g.fillRect(2,11+i*9,Math.max(0,p.hp)*.6,8);
    g.fillStyle='#fff';g.fillText((p.human?'':tr('[BOT]')+' ')+(i==mySlot?'* ':'')+p.name.slice(0,9)+(p.st==1?' '+tr('DOWN'):p.st==2?' X':''),4,17.5+i*9,58)});
  if(!camOn&&!showMap){drawMini(g,vp,a);g.fillStyle='#bdb';const [mx,my,mr]=miniPos();mid(g,trRoom(roomName(vp.x,vp.y)),mx,my+mr+8,mr*2+6)}
  // prompts + tooltip
  let pr='';
  const dn=me.st==0&&G.players.find(q=>q!==me&&q.st==1&&Math.hypot(q.x-me.x,q.y-me.y)<1.3);
  if(me.st==1)pr=tr('YOU ARE DOWN — wait for rescue ({0}s)',Math.ceil(me.hp));
  else if(me.pin)pr=tr('PINNED! shoot Foxy, or a teammate must save you');
  else if(dn){pr=tr('HOLD {0} TO REVIVE {1}',tr(EK),dn.name.toUpperCase());g.fillStyle='#000a';g.fillRect(HW/2-30,HH/2+20,60,5);g.fillStyle='#6f6';g.fillRect(HW/2-30,HH/2+20,60*dn.rv/3,5)}
  else if(me.hl>0){pr=tr('HEALING… keep holding');g.fillStyle='#000a';g.fillRect(HW/2-30,HH/2+20,60,5);g.fillStyle='#fff';g.fillRect(HW/2-30,HH/2+20,60*me.hl/4,5)}
  if(pr){g.fillStyle='#ff8';mid(g,pr,HW/2,HH/2+16)}
  else if(vp===me&&me.st==0&&!camOn&&!showMap){const f=facing(me);if(f){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(HW/2-95,HH/2+26,190,19);g.fillStyle=f.c;mid(g,f.t,HW/2,HH/2+34,186);g.fillStyle='#bbb';g.font='6px monospace';mid(g,f.d,HW/2,HH/2+42,186);g.font='8px monospace'}}
  if(G.t<30&&!G.state&&!camOn){const h=(TOUCH?['Left thumb: move · drag right side: look · FIRE button','USE: doors / take items / revive · RELOAD · JUMP · SHOVE','Left buttons: light, throw, medkit, pills · top: map, cam, chat']:['WASD move · mouse look · LMB fire · R reload','RMB shove · Space jump · F flashlight · E use / revive','G throw · H medkit · V pills · C cameras · M map · Tab scores'])[((G.t/3)|0)%3];
    g.fillStyle='rgba(0,0,0,.55)';g.fillRect(HW/2-110,HH-44,220,12);g.fillStyle='#ccc';mid(g,tr(h),HW/2,HH-35,216)}
  FXS.msgs.forEach((m,i)=>{g.fillStyle=m.c;g.globalAlpha=Math.min(1,m.life);mid(g,m.t,HW/2,40+i*10);g.globalAlpha=1});
  if(vp!==me&&!G.state){g.fillStyle='#f55';mid(g,tr('YOU DIED — spectating {0}',vp.name),HW/2,54)}
  const now=performance.now();CHAT.filter(c=>now-c.t<9000).slice(-5).forEach((c,i,a)=>{
    const y=HH-48-(a.length-1-i)*8,cx=TOUCH?28:0;g.globalAlpha=Math.min(1,(9000-(now-c.t))/1500);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(cx+3,y-7,150,8);
    const who=c.n.slice(0,10)+': ',ww=g.measureText(who).width;g.fillStyle=SCOL[c.s];g.fillText(who,cx+4,y);g.fillStyle='#fff';g.fillText(c.m.slice(0,28),cx+4+ww,y,148-ww);g.globalAlpha=1});
  if(keys.Tab||G.state)scoreboard(g);
  const sc=FXS.scare;if(sc){   // JUMPSCARE: huge animatronic face, shaking, strobing
    const t=sc.t,spr=ART.spr[sc.type].atk[(t*16|0)%2],k=Math.min(1,t/.1)*(1+t*.4),sh=spr.height*.55,h=HH*1.3*k,w=h*spr.width/sh;
    g.fillStyle=`rgba(0,0,0,${Math.min(.95,t*9)})`;g.fillRect(0,0,HW,HH);g.imageSmoothingEnabled=false;
    g.drawImage(spr,0,0,spr.width,sh,HW/2-w/2+(Math.random()-.5)*10,HH/2-h/2+(Math.random()-.5)*10,w,h);
    if((t*30|0)%3==0){g.fillStyle='rgba(255,255,255,.3)';g.fillRect(0,0,HW,HH)}
    g.fillStyle='rgba(160,0,0,.22)';g.fillRect(0,0,HW,HH)}
  if(G.state){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,HH/2-62,HW,26);g.fillStyle=G.state==1?'#6f6':'#f44';g.font='16px monospace';
    mid(g,tr(G.state==1?'YOU SURVIVED THE NIGHT':G.state==2?'GAME OVER':'DISCONNECTED'),HW/2,HH/2-44);
    g.font='8px monospace';g.fillStyle='#ccc';mid(g,tr(G.state==3||mode=='client'?'Esc = menu':'Enter = restart · Esc = menu'),HW/2,HH/2-33)}
}
function scoreboard(g){
  const x=HW/2-110,y=G.state?HH/2-28:40;g.fillStyle='rgba(0,0,0,.82)';g.fillRect(x,y,220,56);g.fillStyle='#8f8';g.fillText(tr('SURVIVOR'),x+6,y+9);g.fillText(tr('KILLS'),x+104,y+9);g.fillText(tr('STATUS'),x+150,y+9);
  G.players.forEach((p,i)=>{g.fillStyle=SCOL[i];g.fillText((p.human?'':tr('[BOT]')+' ')+p.name.slice(0,10)+(i==mySlot?' '+tr('(you)'):''),x+6,y+21+i*9,96);
    g.fillStyle='#fff';g.fillText(String(p.k),x+110,y+21+i*9);g.fillStyle=p.st==2?'#f66':p.st==1?'#fa4':'#6f6';g.fillText(p.st==2?tr('dead'):p.st==1?tr('down'):tr('{0} hp',Math.ceil(p.hp)),x+150,y+21+i*9)});
}
