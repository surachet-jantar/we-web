'use strict';
// ---------- map system: rotating radar minimap, explored-area big map (M), security-camera map (C) ----------
let seen=new Uint8Array(MW*MH),showMap=false;
function resetMap(){seen=new Uint8Array(MW*MH);showMap=false}
function markSeen(vp){
  const cx=vp.x|0,cy=vp.y|0;
  for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){const x=cx+dx,y=cy+dy;if(x>=0&&y>=0&&x<MW&&y<MH&&dx*dx+dy*dy<=36)seen[y*MW+x]=1}
}
function cellCol(c){return c==65?'#a3a':c==67?'#8a5a2a':c==61||c==66?'#7a5a3a':SOL[c]&&WALLH[c]?'#56677a':c==68?'#e80':c==83||c==115?'#0f0':c==82?'#0b4a22':c==100?'#864':c==44?'#223a3a':c==58?'#3a1a28':c==59?'#1a1040':c==126?'#1a2c22':'#1d2230'}
function drawCells(g,S,all){
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const k=y*MW+x;if(!all&&!seen[k])continue;g.fillStyle=cellCol(map[k]);g.fillRect(x*S,y*S,S,S)}
}
function dot(g,x,y,S,r,c){g.fillStyle=c;g.fillRect(x*S-r,y*S-r,2*r,2*r)}
const miniPos=()=>TOUCH?[96,40,28]:[HW-44,64,40];   // phones: beside the squad list, so the top-right buttons don't cover it
function drawMini(g,vp,a){
  const S=4,[cx,cy,r]=miniPos();
  g.save();g.beginPath();g.arc(cx,cy,r,0,6.3);g.clip();g.fillStyle='rgba(0,0,0,.75)';g.fillRect(cx-r,cy-r,2*r,2*r);
  g.translate(cx,cy);g.rotate(-a-Math.PI/2);g.translate(-vp.x*S,-vp.y*S);   // facing = up
  drawCells(g,S,false);
  for(const k of G.pickups)if(seen[(k.y|0)*MW+(k.x|0)])dot(g,k.x,k.y,S,1,ITEMS[k.type].c);
  for(const b of G.bombs)dot(g,b.x,b.y,S,2,'#f80');
  for(const e of G.enemies)if(e.st!=2&&Math.hypot(e.x-vp.x,e.y-vp.y)<11&&los(vp.x,vp.y,e.x,e.y))dot(g,e.x,e.y,S,e.type==3?3:1.5,e.type==3?'#f0f':e.type?'#f80':'#f33');
  for(const p of G.players)if(p!==vp&&p.st<2)dot(g,p.x,p.y,S,2,p.st==1?'#888':SCOL[p.id]);
  if(G.open){const pulse=2+Math.sin(performance.now()/200);g.fillStyle='#0f0';g.fillRect(((SAFE%MW)+.5)*S-pulse,(((SAFE/MW)|0)+.5)*S-pulse,2*pulse,2*pulse)}
  g.restore();
  g.strokeStyle='#6c6';g.lineWidth=1;g.beginPath();g.arc(cx,cy,r,0,6.3);g.stroke();
  g.fillStyle='#fff';g.beginPath();g.moveTo(cx,cy-4);g.lineTo(cx+3,cy+3);g.lineTo(cx-3,cy+3);g.fill();
}
function bigMap(g,all,title){
  const S=Math.min(10,Math.floor((HH-14)/MH),Math.floor(HW/MW)),ox=(HW-MW*S)/2,oy=Math.max(4,(HH-10-MH*S)/2);
  g.fillStyle='rgba(0,16,0,.9)';g.fillRect(0,0,HW,HH);
  g.save();g.translate(ox,oy);drawCells(g,S,all);
  for(const k of G.pickups)if(all||seen[(k.y|0)*MW+(k.x|0)])dot(g,k.x,k.y,S,1,ITEMS[k.type].c);
  if(all)for(const e of G.enemies)if(e.st!=2)dot(g,e.x,e.y,S,e.type==3?4:2,e.type==3?'#f0f':e.type?'#f80':'#f33');
  for(const p of G.players)if(p.st<2)dot(g,p.x,p.y,S,2.5,p.st==1?'#888':SCOL[p.id]);
  g.restore();
  g.font='8px monospace';g.fillStyle='#8f8';g.fillText(title,4,HH-4);
  if(all){g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<HH;y+=2)g.fillRect(0,y,HW,1)}   // CRT scanlines
}
