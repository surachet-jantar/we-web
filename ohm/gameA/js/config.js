'use strict';
const $=id=>document.getElementById(id);
// ---------- constants, level, tuning tables (shared by every other file) ----------
const MW=32,MH=32,DT=1/60,NIGHT=300,WH=1.4,EYE=.75,HW=320,HH=200;

// legend: # brick, % curtain, = table, D door, d open door, x broken door, S exit(locked), s exit(open), R safe room, . floor
const MAPSRC=[
"################################",
"#.....#%...............#RRRRRRR#",
"#.....#%...............#RRRRRRR#",
"#.....#%...............SRRRRRRR#",
"#.....#%...............#RRRRRRR#",
"#.....#%...............#RRRRRRR#",
"#.....#................#########",
"#.....#.................#......#",
"#.....D...==...==...==..#......#",
"#.....#.................D......#",
"#.....#.................#......#",
"#######.................#......#",
"#.....#.................########",
"#.....#...==...==...==..#......#",
"#.....D.................#......#",
"#.....#.................D......#",
"#.....#...==...==...==..#......#",
"#.....#.................#......#",
"#######.................########",
"########D######D#######D########",
"#.........#...........#........#",
"#.........#...........#........#",
"#.........#...........#..==....#",
"#.........#...=====...#........#",
"#.........#...........#........#",
"#.........D...........D........#",
"#.........#...........#........#",
"#.........#...=====...#........#",
"#.........#...........#....==..#",
"#.........#...........#........#",
"#.........#...........#........#",
"################################"];
const SOL=new Uint8Array(128);for(const ch of '#%=DS')SOL[ch.charCodeAt(0)]=1;   // blocks walking
const SOLR=new Uint8Array(128);for(const ch of '#%DS')SOLR[ch.charCodeAt(0)]=1;  // blocks bullets / sight (tables don't)

// ceiling lights [x, y, colour]; the renderer lights the 4 nearest the camera
const LIGHTS=[[15,3,0xffd9a0],[11,9,0xffd9a0],[19,9,0xffd9a0],[11,15,0xffd9a0],[19,15,0xffd9a0],[15,12,0xffd9a0],
  [3.5,5,0xcfe8ff],[3.5,14.5,0xcfe8ff],[27.5,9,0xffa0d0],[27.5,15,0xa0c8ff],[5,25,0xffe0a0],[16,25,0xffb070],[26.5,25,0xc0ffc0],[27.5,3,0x40ff60]];

const WEAP=[
 {n:'PISTOL',dmg:20,rate:.28,mag:15,rl:1.1,pel:1,spr:.03},
 {n:'SMG',dmg:11,rate:.075,mag:40,rl:1.5,pel:1,spr:.09},
 {n:'SHOTGUN',dmg:13,rate:.85,mag:8,rl:2,pel:8,spr:.22}];
// hp, speed, dmg, attack period, reach, radius, door-bash dps, height
const ET=[
 {n:'Bonnie',hp:40,sp:2.0,dmg:6,rate:.8,rng:.75,r:.25,bash:12,h:.85},
 {n:'Foxy',hp:130,sp:3.0,dmg:8,rate:.6,rng:.8,r:.28,bash:25,h:.85},
 {n:'Chica',hp:60,sp:1.5,dmg:5,rate:1,rng:.8,r:.35,bash:15,h:.95},
 {n:'Freddy',hp:700,sp:2.2,dmg:28,rate:1.3,rng:1.1,r:.45,bash:200,h:1.3}];
const DIFF=[{n:'EASY',dmg:.6,sp:1.4,hp:.8},{n:'NORMAL',dmg:1,sp:1,hp:1},{n:'HARD',dmg:1.5,sp:.7,hp:1.3}];
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
const SCOL=['#2a7','#c52','#38c','#c9c'];

// ---------- shared mutable state ----------
let G=null,mode='menu',mySlot=0,cap=0,fps=0,ALPHA=0;
const SET={sens:.0025,vol:.6,diff:1};
const keys={};
const peers={};let netUp=null;
function newIn(){return{fx:0,fy:0,a:-.8,p:0,fire:0,cam:0,r:0,use:0,hold:0,fl:0,w:-1,jump:0,shv:0,nd:0}}
const inp=newIn();
const clearIn=i=>{i.r=i.use=i.fl=i.jump=i.shv=i.nd=0;i.w=-1};
