'use strict';
// ---------- procedural pixel art: textures + Doom-style sprite frames (all canvases, no image files) ----------
function cvs(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;fn(g);return c}
function speckle(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*a})`;g.fillRect(Math.random()*w|0,Math.random()*h|0,1+(Math.random()*2|0),1)}}
// 1px black outline around opaque pixels (classic sprite look)
function outline(c){
  const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height),u=new Uint32Array(d.data.buffer),o=u.slice(),w=c.width,h=c.height,A=v=>(v>>>24)>127;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(A(o[i]))continue;
    if((x>0&&A(o[i-1]))||(x<w-1&&A(o[i+1]))||(y>0&&A(o[i-w]))||(y<h-1&&A(o[i+w])))u[i]=0xff000000}
  g.putImageData(d,0,0);return c;
}
const spr=fn=>outline(cvs(64,64,fn));

const ART={tex:{},floor:null,ceil:null,spr:[],surv:[],pick:[],blood:null};
ART.tex[35]=cvs(64,64,g=>{g.fillStyle='#3a2018';g.fillRect(0,0,64,64);for(let y=0;y<8;y++)for(let x=0;x<5;x++){g.fillStyle=`hsl(${8+Math.random()*8},45%,${24+Math.random()*10}%)`;g.fillRect(x*16-(y%2?8:0)+1,y*8+1,14,6)}speckle(g,64,64,80,.4)});
ART.tex[37]=cvs(64,64,g=>{for(let x=0;x<64;x++){g.fillStyle=`hsl(0,70%,${22+Math.sin(x*.7)*9}%)`;g.fillRect(x,0,1,64)}g.fillStyle='#c9a227';g.fillRect(0,0,64,4);g.fillRect(0,58,64,6)});
ART.tex[61]=cvs(64,64,g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)&1?'#e8e0d0':'#a22';g.fillRect(x*16,y*16,16,16)}});
ART.tex[68]=cvs(64,64,g=>{g.fillStyle='#6b4423';g.fillRect(0,0,64,64);g.fillStyle='#4a2d14';for(let x=0;x<64;x+=8)g.fillRect(x,0,1,64);g.fillStyle='#ee0';for(let x=-8;x<64;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(x+16,8);g.lineTo(x+8,8);g.fill()}g.fillStyle='#d4af37';g.fillRect(48,32,5,7);speckle(g,64,64,60,.4)});
ART.tex[83]=cvs(64,64,g=>{g.fillStyle='#0a4a18';g.fillRect(0,0,64,64);g.fillStyle='#fff';g.font='bold 18px monospace';g.fillText('EXIT',8,38);g.fillStyle='#ee0';g.fillRect(0,0,64,4);g.fillRect(0,60,64,4)});
ART.floor=cvs(64,64,g=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)&1?'#d8d0c4':'#1c1c1c';g.fillRect(x*32,y*32,32,32)}speckle(g,64,64,160,.35)});
ART.ceil=cvs(64,64,g=>{g.fillStyle='#262636';g.fillRect(0,0,64,64);g.fillStyle='#34344c';g.fillRect(2,2,60,60);g.fillStyle='#ffe9a0';g.fillRect(28,28,8,8);speckle(g,64,64,60,.3)});
ART.blood=cvs(4,4,g=>{g.fillStyle='#fff';g.fillRect(0,0,4,4)});

const COL=['#7a4bb0','#c0392b','#e0b020','#7a4a22'];
function animSprite(t,pose,f){return spr(g=>{
  const fat=[1,.95,1.3,1.25][t],hf=Math.min(fat,1.15);
  g.translate(32,62);
  if(pose==2){const k=(f+1)/3;g.rotate(k*1.45);g.translate(k*6,k*2)}
  const sw=pose==0?[0,5,0,-5][f]:0,up=pose==1?(f?-12:-6):0;
  g.fillStyle='#1a1a1a';g.fillRect(-9*fat+sw,-18,7*fat,18);g.fillRect(2*fat-sw,-18,7*fat,18);
  g.fillStyle=COL[t];g.fillRect(-12*fat,-38,24*fat,20);
  g.fillRect(-18*fat,-36+up,6*fat,18);g.fillRect(12*fat,-36+up,6*fat,18);
  g.beginPath();g.arc(0,-46,9*hf,0,6.3);g.fill();
  if(t==0){g.fillRect(-7,-62,4,10);g.fillRect(3,-62,4,10)}
  if(t==3){g.fillStyle='#111';g.fillRect(-7,-62,14,5);g.fillRect(-10,-57,20,3)}
  if(t==2){g.fillStyle='#fff';g.fillRect(-6,-34,12,8);g.fillStyle='#f80';g.fillRect(-4,-44,8,3)}
  if(t==1){g.fillStyle='#ccc';g.fillRect(12*fat,-20+up,3,6);g.fillStyle='#000';g.fillRect(2,-50,5,4)}
  g.fillStyle=pose==2?'#222':'#f22';g.fillRect(-5,-49,3,3);if(t!=1)g.fillRect(2,-49,3,3);
  if(t!=2){g.fillStyle='#eee';g.fillRect(-4,-43,8,2)}
})}
ART.spr=[0,1,2,3].map(t=>({walk:[0,1,2,3].map(f=>animSprite(t,0,f)),atk:[0,1].map(f=>animSprite(t,1,f)),die:[0,1,2].map(f=>animSprite(t,2,f))}));
ART.surv=SCOL.map(c=>{
  const body=s=>g=>{g.translate(32,62);g.fillStyle='#235';g.fillRect(-8+s,-20,7,20);g.fillRect(1-s,-20,7,20);g.fillStyle=c;g.fillRect(-10,-40,20,22);g.fillRect(-15,-38,5,16);g.fillRect(10,-38,5,16);g.fillStyle='#e9b98b';g.beginPath();g.arc(0,-47,8,0,6.3);g.fill();g.fillStyle='#222';g.fillRect(8,-30,14,4)};
  return[spr(body(-4)),spr(body(4)),spr(g=>{g.translate(32,60);g.rotate(1.5);body(0)(g)})];   // walk A, walk B, downed
});
ART.pick=[
 spr(g=>{g.fillStyle='#b8860b';g.fillRect(14,34,36,26);g.fillStyle='#ee0';for(let x=18;x<46;x+=6)g.fillRect(x,38,3,14)}),
 spr(g=>{g.fillStyle='#eee';g.fillRect(14,34,36,26);g.fillStyle='#d00';g.fillRect(29,38,6,18);g.fillRect(23,44,18,6)}),
 spr(g=>{g.fillStyle='#161';g.fillRect(20,32,24,28);g.fillStyle='#3d3';g.fillRect(28,26,8,6);g.fillStyle='#fff';g.fillRect(30,38,4,14);g.fillRect(26,43,12,4)}),
 spr(g=>{g.fillStyle='#a22';g.fillRect(24,34,16,24);g.fillStyle='#ccc';g.fillRect(24,34,16,4);g.fillRect(24,54,16,4);g.fillStyle='#ee0';g.fillRect(31,26,2,8)}),
 spr(g=>{g.fillStyle='#222';g.beginPath();g.arc(32,44,12,0,6.3);g.fill();g.fillStyle='#e22';g.fillRect(30,34,4,4)})];   // [4] = armed pipe bomb
