'use strict';
// ---------- campaigns: one hand-built level + procedurally generated ones (same seed = same level for everyone) ----------
const MAP_PIZZA=[
"################################",
"#.....#%...............#RRRRRRR#",
"#.BBB.#%...............#RRRRRRR#",
"#.....#%...............SRRRRRRR#",
"#.BBB.#%...............#RRRRRRR#",
"#.....#%...............#RRRRRRR#",
"#.....#................#########",
"#.....#.................#......#",
"#.....D...==...==...==..#.....A#",
"#.....#.................D......#",
"#.....#.................#.....A#",
"#######.................#......#",
"#.....#.................########",
"#.....#...==...==...==..#......#",
"#.....D.................#.....A#",
"#.....#.................D......#",
"#.....#...==...==...==..#.....A#",
"#.....#.................#......#",
"#######.................########",
"########D######D#######D########",
"#.........#...........#........#",
"#.........#...........#........#",
"#.........#...........#..CC....#",
"#.........#...CCCCC...#........#",
"#.........#...........#........#",
"#.........D...........D........#",
"#.........#...........#........#",
"#.........#...CCCCC...#........#",
"#.........#...........#....CC..#",
"#.........#...........#........#",
"#.........#...........#........#",
"################################"];
const PIZZA_ROOMS=[   // [x0,y0,x1,y1] inclusive, floor / wall paint, display name
 {r:[0,0,6,11],f:',',w:'@',n:'Kitchen'},{r:[0,11,6,18],f:',',w:'@',n:'Restrooms'},
 {r:[7,0,23,5],n:'Show Stage'},{r:[7,6,24,18],n:'Dining Hall'},
 {r:[24,6,31,12],f:':',w:'$',n:'Party Room A'},{r:[24,12,31,18],f:':',w:'$',n:'Party Room B'},
 {r:[23,0,31,6],n:'SAFE ROOM'},
 {r:[0,19,10,31],f:'_',w:'&',n:'Security Office'},{r:[10,19,22,31],f:'~',w:'!',n:'Pirate Cove'},{r:[22,19,31,31],f:'_',w:'&',n:'Backstage'}];
const PIZZA_LIGHTS=[[15,3,0xffd9a0],[11,9,0xffd9a0],[19,9,0xffd9a0],[11,15,0xffd9a0],[19,15,0xffd9a0],[15,12,0xffd9a0],
  [3.5,5,0xcfe8ff],[3.5,14.5,0xcfe8ff],[27.5,9,0xffa0d0],[27.5,15,0xa0c8ff],[5,25,0xffe0a0],[16,25,0xffb070],[26.5,25,0xc0ffc0],[27.5,3,0x40ff60]];

// style: floor, wall, props, name, light colour
const STYLES={
 dining:{f:'.',w:'#',o:['='],n:'Dining Hall',lc:0xffd9a0},kitchen:{f:',',w:'@',o:['B'],n:'Kitchen',lc:0xcfe8ff},
 party:{f:':',w:'$',o:['=','A'],n:'Party Room',lc:0xffa0d0},arcade:{f:';',w:'$',o:['A'],n:'Arcade',lc:0xff60ff},
 storage:{f:'_',w:'&',o:['C'],n:'Storage',lc:0xffe0a0},office:{f:'_',w:'#',o:['B'],n:'Office',lc:0xffe0a0},
 sewer:{f:'~',w:'!',o:['!','C'],n:'Sewer',lc:0x80ff90},hall:{f:'.',w:'#',o:['='],n:'Hall',lc:0xc0c0ff},
 freezer:{f:',',w:'&',o:['C'],n:'Freezer',lc:0xa0d8ff}};

const LEVEL_DEFS=[
 {name:"Freddy's Pizzeria",tag:'CAMPAIGN 1',diff:2,night:300,
  desc:'The original night shift. Cross the dining hall and the show stage to reach the EXIT behind the curtains.',
  theme:{amb:0x303048,ambI:.5,fog:0x000000,fogFar:20,ceil:0xffffff},hand:true},
 {name:'Warehouse Nightmare',tag:'CAMPAIGN 2',diff:3,night:300,seed:7,styles:['storage','storage','office','freezer','hall'],
  desc:'A sprawling supply depot. Crates, freezers and narrow aisles. The exit is on the far side of the building.',
  theme:{amb:0x28384a,ambI:.5,fog:0x04080c,fogFar:17,ceil:0xaabbcc}},
 {name:'Neon Arcade Mall',tag:'CAMPAIGN 3',diff:3,night:300,seed:21,styles:['arcade','arcade','party','dining','hall'],
  desc:'Flashing cabinets and party halls. Loud, colourful and full of places for animatronics to hide.',
  theme:{amb:0x3a2850,ambI:.55,fog:0x080010,fogFar:18,ceil:0xddaaff}},
 {name:'Sewer Run',tag:'CAMPAIGN 4',diff:4,night:270,seed:5,styles:['sewer','sewer','storage','hall'],
  desc:'Dark, wet tunnels under the restaurant. Short sight lines and no mercy. Bring your flashlight.',
  theme:{amb:0x1c3020,ambI:.4,fog:0x020a04,fogFar:14,ceil:0x88aa88}}];

function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function genLevel(def){
  const R=rng(def.seed),N=33,g=Array.from({length:N},()=>Array(N).fill('#')),pick=a=>a[R()*a.length|0];
  const rooms=[],lights=[],cnt={};
  const cell=[];
  for(let cy=0;cy<4;cy++)for(let cx=0;cx<4;cx++){
    const safe=cx==3&&cy==0,spawn=cx==0&&cy==3,key=safe?'safe':spawn?'office':pick(def.styles),st=safe?null:STYLES[key];
    cell.push({cx,cy,safe,spawn,key,st});
    const x0=cx*8,y0=cy*8;
    // walls of this cell's border, then floor
    for(let y=y0;y<=y0+8&&y<N;y++)for(let x=x0;x<=x0+8&&x<N;x++)g[y][x]=safe?'#':st.w;
    for(let y=y0+1;y<y0+8;y++)for(let x=x0+1;x<x0+8;x++)g[y][x]=safe?'R':st.f;
    // props in the four quadrants, keeping the centre cross and the outer ring free so every room stays connected
    if(!safe&&!spawn)for(const qx of [[x0+2,x0+3],[x0+5,x0+6]])for(const qy of [[y0+2,y0+3],[y0+5,y0+6]]){
      const k=R(),o=pick(st.o);
      if(k<.3)continue;
      if(k<.5)g[qy[R()*2|0]][qx[R()*2|0]]=o;
      else if(k<.7){const y=qy[R()*2|0];g[y][qx[0]]=o;g[y][qx[1]]=o}
      else if(k<.85){const x=qx[R()*2|0];g[qy[0]][x]=o;g[qy[1]][x]=o}
      else{g[qy[0]][qx[0]]=o;g[qy[0]][qx[1]]=o;g[qy[1]][qx[0]]=o;g[qy[1]][qx[1]]=o}
    }
    const nm=safe?'SAFE ROOM':spawn?'Security Office':(cnt[key]=(cnt[key]||0)+1,st.n+' '+String.fromCharCode(64+cnt[key]));
    rooms.push({r:[x0+1,y0+1,x0+7,y0+7],n:nm});
    lights.push([x0+4.5,y0+4.5,safe?0x40ff60:st?st.lc:0xffe0a0]);
  }
  const open=(a,b)=>{   // join cell a and b (adjacent): door or archway in the shared wall
    const hz=a.cy==b.cy,x=Math.max(a.cx,b.cx)*8,y=Math.max(a.cy,b.cy)*8,mid=hz?a.cy*8+4:a.cx*8+4;
    const set=(o,c)=>{if(hz)g[mid+o][x]=c;else g[y][mid+o]=c};
    if(R()<.55)set(0,'D');else{const f=(b.st||a.st).f;for(let o=-1;o<=1;o++)set(o,f)}
  };
  const at=(cx,cy)=>cell[cy*4+cx],link=new Set();
  // random spanning tree over the 15 non-safe cells (iterative DFS)
  const seen=new Set([0]),stack=[at(0,0)];seen.clear();seen.add(at(0,0));
  while(stack.length){const c=stack[stack.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[c.cx+dx,c.cy+dy]).filter(([x,y])=>x>=0&&y>=0&&x<4&&y<4&&!(x==3&&y==0)&&!seen.has(at(x,y)));
    if(!nb.length){stack.pop();continue}
    const [x,y]=pick(nb),n=at(x,y);seen.add(n);open(c,n);link.add(c.cy*4+c.cx+','+(y*4+x));link.add((y*4+x)+','+(c.cy*4+c.cx));stack.push(n)}
  for(const c of cell)for(const [dx,dy] of [[1,0],[0,1]]){const x=c.cx+dx,y=c.cy+dy;if(x>3||y>3||c.safe||(x==3&&y==0))continue;
    const k=c.cy*4+c.cx+','+(y*4+x);if(!link.has(k)&&R()<.3)open(c,at(x,y))}
  g[4][24]='S';   // exit door between the stage-side room (2,0) and the safe room (3,0)
  return{src:g.map(r=>r.join('')),rooms,lights,spawn:[[3.5,28.5],[4.5,28.5],[3.5,29.5],[4.5,29.5]]};
}
const LEVEL_CACHE={};
function levelData(id){
  if(LEVEL_CACHE[id])return LEVEL_CACHE[id];
  const d=LEVEL_DEFS[id];let L;
  if(d.hand){
    const g=MAP_PIZZA.map(r=>r.split(''));
    for(const rm of PIZZA_ROOMS){const [x0,y0,x1,y1]=rm.r;
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=g[y][x];if(c=='.'&&rm.f)g[y][x]=rm.f;else if(c=='#'&&rm.w)g[y][x]=rm.w}}
    L={src:g.map(r=>r.join('')),rooms:PIZZA_ROOMS.map(r=>({r:r.r,n:r.n})),lights:PIZZA_LIGHTS,spawn:[[3.5,26.5],[4.5,26.5],[3.5,27.5],[4.5,27.5]]};
  }else L=genLevel(d);
  return LEVEL_CACHE[id]=Object.assign({id,w:L.src[0].length,h:L.src.length},d,L);
}
function loadLevel(id){LV=levelData(id);MW=LV.w;MH=LV.h;return LV}
// name of the room containing (x,y): the smallest matching rectangle
function roomName(x,y){
  let best=null,ba=1e9;x|=0;y|=0;
  for(const rm of LV.rooms){const [a,b,c,d]=rm.r;if(x>=a&&x<=c&&y>=b&&y<=d){const ar=(c-a+1)*(d-b+1);if(ar<ba){ba=ar;best=rm.n}}}
  return best||'Corridor';
}
