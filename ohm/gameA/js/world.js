'use strict';
// ---------- grid world: raycast, collision, pathfinding ----------
let map,doorHp,DOORS,SAFE;

let R_d;
// distance along (dx,dy) to the first bullet/sight-blocking cell
function ray(x,y,dx,dy){
  let mx=x|0,my=y|0;const ddx=dx?Math.abs(1/dx):1e30,ddy=dy?Math.abs(1/dy):1e30;
  let sx,sy,sdx,sdy;
  if(dx<0){sx=-1;sdx=(x-mx)*ddx}else{sx=1;sdx=(mx+1-x)*ddx}
  if(dy<0){sy=-1;sdy=(y-my)*ddy}else{sy=1;sdy=(my+1-y)*ddy}
  let side=0;
  for(let i=0;i<80;i++){
    if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}
    if(mx<0||my<0||mx>=MW||my>=MH)break;
    if(SOLR[map[my*MW+mx]])break;
  }
  return R_d=side?sdy-ddy:sdx-ddx;
}
function los(x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1e-6;return ray(x0,y0,dx/d,dy/d)>=d-.05}
const blk=(x,y,r)=>SOL[map[((y-r)|0)*MW+((x-r)|0)]]||SOL[map[((y-r)|0)*MW+((x+r)|0)]]||SOL[map[((y+r)|0)*MW+((x-r)|0)]]||SOL[map[((y+r)|0)*MW+((x+r)|0)]];
function move(e,mx,my,r){if(!blk(e.x+mx,e.y,r))e.x+=mx;if(!blk(e.x,e.y+my,r))e.y+=my}
const pass=k=>!SOL[map[k]]||map[k]==68;   // pathfinding treats closed doors as passable (enemies bash them)

function bfs(p){
  const f=new Int16Array(MW*MH).fill(-1),q=new Int16Array(MW*MH);let h=0,t=0;
  const s=(p.y|0)*MW+(p.x|0);f[s]=0;q[t++]=s;
  while(h<t){const k=q[h++],x=k%MW,y=(k/MW)|0,d=f[k]+1;
    for(let j=0;j<8;j++){const nx=x+DX[j],ny=y+DY[j];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;
      const nk=ny*MW+nx;if(f[nk]>=0||!pass(nk))continue;
      if(j>3&&(!pass(y*MW+nx)||!pass(ny*MW+x)))continue;
      f[nk]=d;q[t++]=nk}}
  return f;
}
let FX=0,FY=0;   // out-params of flow()
function flow(e,f){
  const cx=e.x|0,cy=e.y|0;let b=f[cy*MW+cx],bx=cx,by=cy;if(b<0)return false;
  for(let j=0;j<8;j++){const nx=cx+DX[j],ny=cy+DY[j];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;
    const v=f[ny*MW+nx];if(v<0||v>=b)continue;
    if(j>3&&(!pass(cy*MW+nx)||!pass(ny*MW+cx)))continue;
    b=v;bx=nx;by=ny}
  if(bx==cx&&by==cy)return false;
  const dx=bx+.5-e.x,dy=by+.5-e.y,l=Math.hypot(dx,dy)||1;FX=dx/l;FY=dy/l;return true;
}
const angDiff=(a,b)=>((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
const inRoom=p=>map[(p.y|0)*MW+(p.x|0)]==82;
// parse the current level into a fresh map array; records doors and the exit
function makeMap(){
  map=new Uint8Array(MW*MH);DOORS=[];doorHp={};SAFE=-1;
  LV.src.forEach((r,y)=>{for(let x=0;x<MW;x++){const c=r.charCodeAt(x),k=y*MW+x;map[k]=c;if(c==68){DOORS.push(k);doorHp[k]=60}if(c==83){DOORS.push(k);SAFE=k}}});
}
