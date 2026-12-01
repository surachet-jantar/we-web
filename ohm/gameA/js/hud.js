'use strict';
// ---------- 2D overlay: weapon sprite, status, prompts, messages, scoreboard (logical 320x200, drawn at 2x) ----------
let hud;
function drawGun(g,p){
  if(p.st==2)return;
  const w=p.w,rec=Math.max(0,1-p.fa*10)*8,dip=p.rl>0?18*Math.sin(Math.min(1,p.rl/WEAP[w].rl)*Math.PI):p.st==1?20:0,
        bob=Math.sin(p.wk*9)*2,x=HW/2+bob,y=HH+rec+dip;
  g.fillStyle='#222';
  if(w==0){g.fillRect(x-6,y-44,12,30);g.fillStyle='#444';g.fillRect(x-4,y-44,8,10);g.fillStyle='#e9b98b';g.fillRect(x-8,y-16,16,16)}
  else if(w==1){g.fillRect(x-5,y-56,10,50);g.fillStyle='#444';g.fillRect(x-3,y-56,6,14);g.fillRect(x-14,y-26,8,22);g.fillStyle='#e9b98b';g.fillRect(x-10,y-14,20,14)}
  else{g.fillRect(x-7,y-70,14,64);g.fillStyle='#555';g.fillRect(x-4,y-70,3,40);g.fillRect(x+1,y-70,3,40);g.fillStyle='#6b4423';g.fillRect(x-9,y-34,18,14);g.fillStyle='#e9b98b';g.fillRect(x-10,y-12,20,12)}
  if(p.fa<.06){g.fillStyle='#ffb';const t=[44,56,70][w];g.beginPath();g.moveTo(x-9,y-t);g.lineTo(x,y-t-18);g.lineTo(x+9,y-t);g.fill()}
}
function drawHud(){
  if(!G||!hud)return;
  const g=hud,me=G.players[mySlot],vp=viewP();
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,HW,HH);g.font='8px monospace';
  const camOn=vp===me&&inp.cam&&G.power>0;
  if(camOn)bigMap(g,true,'SECURITY CAM — DRAINING POWER');
  else if(showMap)bigMap(g,false,'MAP (M to close)  green = exit');
  else drawGun(g,vp);
  if(FXS.hurtF>0){g.fillStyle=`rgba(200,0,0,${Math.min(.5,FXS.hurtF)})`;g.fillRect(0,0,HW,HH)}
  if(vp.st==0&&vp.hp<35){const a=.15+.1*Math.sin(performance.now()/180);g.fillStyle=`rgba(160,0,0,${a})`;g.fillRect(0,0,HW,12);g.fillRect(0,HH-12,HW,12);g.fillRect(0,0,12,HH);g.fillRect(HW-12,0,12,HH)}
  if(vp.st==1){g.fillStyle='rgba(120,0,0,.35)';g.fillRect(0,0,HW,HH)}
  if(vp.fa<.05){g.fillStyle='rgba(255,220,120,.1)';g.fillRect(0,0,HW,HH)}
  if(!camOn&&vp.st==0){const sp=2+WEAP[vp.w].spr*20;g.fillStyle='#fff';
    g.fillRect(HW/2-1,HH/2-sp-3,2,3);g.fillRect(HW/2-1,HH/2+sp,2,3);g.fillRect(HW/2-sp-3,HH/2-1,3,2);g.fillRect(HW/2+sp,HH/2-1,3,2)}
  // top / bottom bars
  const hr=Math.min(6,(G.t/50)|0);
  g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,0,HW,9);g.fillRect(0,HH-12,HW,12);
  g.fillStyle='#8f8';g.fillText(fps+' FPS'+(cap?' (cap '+cap+')':''),2,7);
  g.fillStyle='#fff';g.fillText((hr?hr:12)+' AM',HW/2-10,7);
  g.fillStyle=G.power>25?'#ee4':'#f44';g.fillText('PWR '+Math.ceil(G.power)+'%'+(G.dark?' DARK':''),HW-70,7);
  g.fillStyle=vp.st==1?'#f33':'#f66';g.fillText(vp.st==2?'DEAD':vp.st==1?'DOWN '+Math.ceil(vp.hp):'HP '+Math.ceil(vp.hp),4,HH-3);
  g.fillStyle='#fc6';g.fillText(WEAP[vp.w].n+' '+vp.mag[vp.w]+(vp.w?'/'+vp.res[vp.w]:'/inf')+(vp.rl>0?' RELOAD':''),HW-125,HH-3);
  g.fillStyle='#fa4';g.fillText('BOMB x'+vp.nd,70,HH-3);
  g.fillStyle='#999';g.fillText((vp.fl?'[F]LIGHT ':'')+(G.open?'EXIT OPEN!':''),120,HH-3);
  // squad
  G.players.forEach((p,i)=>{
    g.fillStyle='rgba(0,0,0,.65)';g.fillRect(2,11+i*8,46,7);
    g.fillStyle=p.st==2?'#444':p.st==1?'#a33':SCOL[i];g.fillRect(2,11+i*8,Math.max(0,p.hp)*.46,7);
    g.fillStyle='#fff';g.fillText((p.human?'P':'B')+(i+1)+(i==mySlot?'*':'')+(p.st==1?' DOWN':p.st==2?' X':''),4,17+i*8)});
  // minimap
  if(!camOn&&!showMap)drawMini(g,vp,vp===me?inp.a:vp.a);
  // prompts
  let pr='';
  const dn=me.st==0&&G.players.find(q=>q!==me&&q.st==1&&Math.hypot(q.x-me.x,q.y-me.y)<1.3);
  if(me.st==1)pr='YOU ARE DOWN — wait for rescue ('+Math.ceil(me.hp)+'s)';
  else if(me.pin)pr='PINNED! shoot or ask a teammate to shoot Foxy';
  else if(dn){pr='HOLD E TO REVIVE';g.fillStyle='#000a';g.fillRect(HW/2-30,HH/2+20,60,5);g.fillStyle='#6f6';g.fillRect(HW/2-30,HH/2+20,60*dn.rv/3,5)}
  if(pr){g.fillStyle='#ff8';g.fillText(pr,HW/2-pr.length*2.1,HH/2+16)}
  FXS.msgs.forEach((m,i)=>{g.fillStyle=m.c;g.globalAlpha=Math.min(1,m.life);g.fillText(m.t,HW/2-m.t.length*2.1,30+i*10);g.globalAlpha=1});
  if(document.pointerLockElement!==hud.canvas&&!G.state){g.fillStyle='rgba(0,0,0,.7)';g.fillRect(0,HH/2-30,HW,16);g.fillStyle='#fff';g.fillText('click to capture mouse',HW/2-50,HH/2-18)}
  if(vp!==me&&!G.state){g.fillStyle='#f55';g.fillText('YOU DIED — spectating P'+(vp.id+1),HW/2-55,44)}
  if(keys.Tab||G.state)scoreboard(g);
  if(G.state){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,HH/2-52,HW,26);g.fillStyle=G.state==1?'#6f6':'#f44';g.font='16px monospace';
    const t=G.state==1?'YOU SURVIVED THE NIGHT':G.state==2?'GAME OVER':'DISCONNECTED';g.fillText(t,HW/2-t.length*4.8,HH/2-34);
    g.font='8px monospace';g.fillStyle='#ccc';if(G.state!=3&&mode!='client')g.fillText('Enter = restart',HW/2-30,HH/2-24)}
}
function scoreboard(g){
  const x=60,y=G.state?HH/2-20:40;g.fillStyle='rgba(0,0,0,.8)';g.fillRect(x,y,200,52);g.fillStyle='#8f8';g.fillText('SURVIVOR   KILLS   STATUS',x+6,y+9);
  G.players.forEach((p,i)=>{g.fillStyle=SCOL[i];g.fillText((p.human?'P':'BOT')+(i+1)+(i==mySlot?' (you)':''),x+6,y+20+i*8);
    g.fillStyle='#fff';g.fillText(String(p.k),x+84,y+20+i*8);g.fillStyle=p.st==2?'#f66':p.st==1?'#fa4':'#6f6';g.fillText(p.st==2?'dead':p.st==1?'down':Math.ceil(p.hp)+' hp',x+130,y+20+i*8)});
}
