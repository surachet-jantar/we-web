'use strict';
const $=id=>document.getElementById(id);
// ---------- constants, tuning tables, settings (shared by every other file) ----------
let MW=32,MH=32;                    // current level size (set by loadLevel)
const DT=1/60,WH=1.4,EYE=.75;
let HW=320,HH=200;                  // HUD logical size: at least 320x200, grows to match the window shape (set by resize)

// wall / prop characters: solid blocks of different height + texture. floor characters are walkable.
//  # brick  % curtain  @ kitchen tile  & metal  $ neon  ! concrete  = table  B counter  A arcade cabinet  C crate
//  D door  d open door  x broken door  S exit (locked)  s exit (open)  R safe room
const WALLH={35:WH,37:WH,64:WH,38:WH,36:WH,33:WH,61:.45,66:.6,65:1,67:.9};
const SOL=new Uint8Array(128);for(const ch of '#%@&$!=BACDS')SOL[ch.charCodeAt(0)]=1;     // blocks walking
const SOLR=new Uint8Array(128);for(const ch of '#%@&$!CADS')SOLR[ch.charCodeAt(0)]=1;     // blocks bullets / sight
const FLR=new Uint8Array(128);for(const ch of '.,:;_~')FLR[ch.charCodeAt(0)]=1;           // normal floors (spawn / pickup eligible)

const WEAP=[   // res = starting reserve, ammo = reserve gained per ammo pile
 {n:'PISTOL',dmg:20,rate:.28,mag:15,rl:1.1,pel:1,spr:.03,res:0,ammo:0,d:'Infinite ammo. Reliable backup.'},
 {n:'SMG',dmg:11,rate:.075,mag:40,rl:1.5,pel:1,spr:.09,res:120,ammo:60,d:'Fast fire, good against hordes.'},
 {n:'SHOTGUN',dmg:13,rate:.85,mag:8,rl:2,pel:8,spr:.22,res:24,ammo:8,d:'8 pellets. Devastating up close.'},
 {n:'RIFLE',dmg:17,rate:.11,mag:30,rl:1.7,pel:1,spr:.045,res:150,ammo:60,d:'Accurate automatic. All-rounder.'},
 {n:'SNIPER',dmg:75,rate:1.0,mag:5,rl:2.2,pel:1,spr:.004,res:30,ammo:10,d:'One-shots most things. Aim for the head.'},
 {n:'FIRE AXE',dmg:45,rate:.6,mag:0,rl:0,pel:0,spr:0,res:0,ammo:0,melee:1,d:'Swing in a wide arc. No ammo needed.'}];
// pickup types
const PK={AMMO:0,MED:1,BAT:2,PIPE:3,WEAPON:5,MOLO:6,PILLS:7};
const ITEMS={
 0:{n:'AMMO PILE',d:'Refills reserve ammo for your primary weapon.',c:'#ee0'},
 1:{n:'MEDKIT',d:'Hold H for 4 seconds to restore most of your health.',c:'#fff'},
 2:{n:'BATTERY',d:'Restores 25% of the restaurant power.',c:'#3d3'},
 3:{n:'PIPE BOMB',d:'Press G to throw. Lures the horde, explodes after 5 seconds.',c:'#f66'},
 5:{n:'WEAPON',d:'Press E to swap it with your primary weapon.',c:'#6cf'},
 6:{n:'MOLOTOV',d:'Press G to throw. Burns everything in the fire for 6 seconds.',c:'#f90'},
 7:{n:'PILLS',d:'Press V to instantly restore 40 health.',c:'#9f9'}};
// hp, speed, dmg, attack period, reach, radius, door-bash dps, height
const ET=[
 {n:'Bonnie',role:'Common infected',hp:40,sp:2.0,dmg:6,rate:.8,rng:.75,r:.25,bash:12,h:.85,info:'Swarms in hordes. Weak alone, deadly in numbers. Shove (RMB) to push them back.'},
 {n:'Foxy',role:'Hunter',hp:130,sp:3.0,dmg:8,rate:.6,rng:.8,r:.28,bash:25,h:.85,info:'Fast. Pounces and pins you down. Shoot or shove it off, or a teammate must save you.'},
 {n:'Chica',role:'Boomer',hp:60,sp:1.5,dmg:5,rate:1,rng:.8,r:.35,bash:15,h:.95,info:'Slow. Explodes into bile when killed and calls a horde. Kill it from far away.'},
 {n:'Freddy',role:'Tank',hp:700,sp:2.2,dmg:28,rate:1.3,rng:1.1,r:.45,bash:200,h:1.3,info:'Huge and nearly unstoppable. Smashes doors. Kite it, use fire and focus-fire.'}];
const DIFF=[{n:'EASY',dmg:.6,sp:1.4,hp:.8},{n:'NORMAL',dmg:1,sp:1,hp:1},{n:'HARD',dmg:1.5,sp:.7,hp:1.3}];
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
const SCOL=['#2a7','#c52','#38c','#c9c'];
const SNAME=['Mike','Jess','Dave','Lily'];

// ---------- shared mutable state ----------
let G=null,LV=null,mode='menu',mySlot=0,cap=0,fps=0,ALPHA=0;
const SET={sens:1,vol:.6,diff:1,hd:true,fov:78,bright:1,lv:0,name:'Survivor',fps:true,music:.5,scare:true};
try{Object.assign(SET,JSON.parse(localStorage.getItem('fnd')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem('fnd',JSON.stringify(SET))}catch(e){}};
const keys={};
const peers={};let netUp=null;
function newIn(){return{fx:0,fy:0,a:-.8,p:0,fire:0,cam:0,r:0,use:0,hold:0,fl:0,w:-1,jump:0,shv:0,nd:0,heal:0,pill:0}}
const inp=newIn();
const clearIn=i=>{i.r=i.use=i.fl=i.jump=i.shv=i.nd=i.pill=0;i.w=-1};
