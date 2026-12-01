'use strict';
// ---------- procedural pixel art: textures + Doom-style sprite frames (all canvases, no image files) ----------
function cvs(w,h,fn,s){s=s||1;const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(s,s);fn(g);return c}
function speckle(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*a})`;g.fillRect(Math.random()*w|0,Math.random()*h|0,1+(Math.random()*2|0),1)}}
// 1px black outline around opaque pixels (classic sprite look)
function outline(c){
  const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height),u=new Uint32Array(d.data.buffer),o=u.slice(),w=c.width,h=c.height,A=v=>(v>>>24)>127;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(A(o[i]))continue;
    if((x>0&&A(o[i-1]))||(x<w-1&&A(o[i+1]))||(y>0&&A(o[i-w]))||(y<h-1&&A(o[i+w])))u[i]=0xff000000}
  g.putImageData(d,0,0);return c;
}
const spr=fn=>outline(cvs(64,64,fn));
const T64=fn=>cvs(64,64,fn,2);   // 128px wall textures: crisp even in HD

const ART={tex:{},floors:{},ceil:null,spr:[],surv:[],pick:{},wpick:[],fire:[],bomb:[]};
// ----- walls & props (keyed by map character code) -----
ART.tex[35]=T64(g=>{g.fillStyle='#3a2018';g.fillRect(0,0,64,64);for(let y=0;y<8;y++)for(let x=0;x<5;x++){g.fillStyle=`hsl(${8+Math.random()*8},45%,${24+Math.random()*10}%)`;g.fillRect(x*16-(y%2?8:0)+1,y*8+1,14,6)}speckle(g,64,64,80,.4)});
ART.tex[37]=T64(g=>{for(let x=0;x<64;x++){g.fillStyle=`hsl(0,70%,${22+Math.sin(x*.7)*9}%)`;g.fillRect(x,0,1,64)}g.fillStyle='#c9a227';g.fillRect(0,0,64,4);g.fillRect(0,58,64,6)});
ART.tex[61]=T64(g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)&1?'#e8e0d0':'#a22';g.fillRect(x*16,y*16,16,16)}});
ART.tex[64]=T64(g=>{g.fillStyle='#dfe6e6';g.fillRect(0,0,64,64);g.fillStyle='#98a4a4';for(let i=0;i<64;i+=16){g.fillRect(i,0,1,64);g.fillRect(0,i,64,1)}g.fillStyle='#4a6a6a';g.fillRect(0,56,64,8);speckle(g,64,64,40,.15)});
ART.tex[38]=T64(g=>{g.fillStyle='#56626e';g.fillRect(0,0,64,64);g.fillStyle='#3a444e';for(let y=0;y<64;y+=21)g.fillRect(0,y,64,2);g.fillStyle='#8a96a2';for(let y=4;y<64;y+=21)for(let x=4;x<64;x+=14)g.fillRect(x,y,2,2);g.fillStyle='#e0b020';for(let x=-8;x<64;x+=12){g.beginPath();g.moveTo(x,64);g.lineTo(x+6,64);g.lineTo(x+14,56);g.lineTo(x+8,56);g.fill()}speckle(g,64,64,50,.3)});
ART.tex[36]=T64(g=>{g.fillStyle='#14082a';g.fillRect(0,0,64,64);for(const [x,c] of [[8,'#f0f'],[24,'#0ff'],[40,'#f0f'],[56,'#0ff']]){g.fillStyle=c;g.fillRect(x-1,0,3,64);g.globalAlpha=.25;g.fillRect(x-4,0,9,64);g.globalAlpha=1}g.fillStyle='#fff';g.fillRect(0,30,64,2)});
ART.tex[33]=T64(g=>{g.fillStyle='#66665e';g.fillRect(0,0,64,64);speckle(g,64,64,160,.45);g.fillStyle='#3a5a2a';for(let x=0;x<64;x+=3)g.fillRect(x,54+Math.random()*6,2,10);g.fillStyle='#2a2a26';g.fillRect(10,10,1,14);g.fillRect(11,24,1,10);g.fillRect(40,30,1,12)});
ART.tex[66]=T64(g=>{g.fillStyle='#8a95a0';g.fillRect(0,0,64,64);g.fillStyle='#c8d0d8';g.fillRect(0,0,64,10);g.fillStyle='#5a6670';g.fillRect(0,40,64,2);g.fillRect(31,40,2,24)});
ART.tex[65]=T64(g=>{g.fillStyle='#14143a';g.fillRect(0,0,64,64);g.fillStyle='#38f';g.fillRect(10,10,44,22);g.fillStyle='#fff';for(let i=0;i<6;i++)g.fillRect(14+i*6,14+(i%3)*5,3,3);g.fillStyle='#f0f';g.fillRect(0,0,64,3);g.fillRect(0,61,64,3);g.fillStyle='#d22';g.fillRect(16,40,5,10);g.fillStyle='#ee0';g.fillRect(40,44,5,5);g.fillStyle='#0f0';g.fillRect(48,44,5,5)});
ART.tex[67]=T64(g=>{g.fillStyle='#8a5a2a';g.fillRect(0,0,64,64);g.fillStyle='#5a3a18';g.fillRect(0,0,64,4);g.fillRect(0,60,64,4);g.fillRect(0,0,4,64);g.fillRect(60,0,4,64);g.beginPath();g.moveTo(0,0);g.lineTo(6,0);g.lineTo(64,58);g.lineTo(64,64);g.lineTo(58,64);g.lineTo(0,6);g.fill();for(let y=14;y<60;y+=14){g.fillStyle='#4a2e12';g.fillRect(4,y,56,1)}speckle(g,64,64,50,.3)});
ART.tex[68]=T64(g=>{g.fillStyle='#6b4423';g.fillRect(0,0,64,64);g.fillStyle='#4a2d14';for(let x=0;x<64;x+=8)g.fillRect(x,0,1,64);g.fillStyle='#ee0';for(let x=-8;x<64;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(x+16,8);g.lineTo(x+8,8);g.fill()}g.fillStyle='#d4af37';g.fillRect(48,32,5,7);speckle(g,64,64,60,.4)});
ART.tex[83]=T64(g=>{g.fillStyle='#0a4a18';g.fillRect(0,0,64,64);g.fillStyle='#fff';g.font='bold 18px monospace';g.fillText('EXIT',8,38);g.fillStyle='#ee0';g.fillRect(0,0,64,4);g.fillRect(0,60,64,4)});
// ----- floors (64px per map cell, keyed by floor character code) -----
const F=(code,fn)=>ART.floors[code]=cvs(64,64,fn);
F(46,g=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)&1?'#d8d0c4':'#1c1c1c';g.fillRect(x*32,y*32,32,32)}speckle(g,64,64,60,.3)});                         // pizzeria checker
F(44,g=>{g.fillStyle='#cfd8d8';g.fillRect(0,0,64,64);g.fillStyle='#8a9a9a';for(let i=0;i<64;i+=16){g.fillRect(i,0,1,64);g.fillRect(0,i,64,1)}speckle(g,64,64,50,.2)});    // kitchen tile
F(58,g=>{g.fillStyle='#4a1520';g.fillRect(0,0,64,64);g.fillStyle='#6a2030';for(let y=0;y<64;y+=16)for(let x=0;x<64;x+=16){g.beginPath();g.moveTo(x+8,y);g.lineTo(x+16,y+8);g.lineTo(x+8,y+16);g.lineTo(x,y+8);g.fill()}speckle(g,64,64,70,.3)});   // party carpet
F(59,g=>{g.fillStyle='#0a0a1c';g.fillRect(0,0,64,64);g.fillStyle='#5a30d0';for(let i=0;i<64;i+=16){g.fillRect(i,0,1,64);g.fillRect(0,i,64,1)}g.fillStyle='#f0f';for(let i=0;i<8;i++)g.fillRect(Math.random()*64|0,Math.random()*64|0,2,2)});   // arcade neon grid
F(95,g=>{g.fillStyle='#5c5c58';g.fillRect(0,0,64,64);speckle(g,64,64,200,.5);g.fillStyle='#46463f';g.fillRect(0,31,64,1);g.fillRect(31,0,1,64)});                                      // concrete
F(126,g=>{g.fillStyle='#2c3a30';g.fillRect(0,0,64,64);g.fillStyle='#1a4a4a';for(let i=0;i<5;i++)g.fillRect(Math.random()*52|0,Math.random()*56|0,8+Math.random()*10,4+Math.random()*4);speckle(g,64,64,120,.5)});   // wet sewer stone
F(82,g=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)&1?'#2a9a4a':'#1a6a30';g.fillRect(x*32,y*32,32,32)}});                                                        // safe room
ART.ceil=cvs(64,64,g=>{g.fillStyle='#262636';g.fillRect(0,0,64,64);g.fillStyle='#34344c';g.fillRect(2,2,60,60);g.fillStyle='#ffe9a0';g.fillRect(28,28,8,8);speckle(g,64,64,60,.3)});

// ----- characters -----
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
// ----- items -----
ART.pick[0]=spr(g=>{g.fillStyle='#b8860b';g.fillRect(14,34,36,26);g.fillStyle='#ee0';for(let x=18;x<46;x+=6)g.fillRect(x,38,3,14)});
ART.pick[1]=spr(g=>{g.fillStyle='#eee';g.fillRect(14,34,36,26);g.fillStyle='#d00';g.fillRect(29,38,6,18);g.fillRect(23,44,18,6)});
ART.pick[2]=spr(g=>{g.fillStyle='#161';g.fillRect(20,32,24,28);g.fillStyle='#3d3';g.fillRect(28,26,8,6);g.fillStyle='#fff';g.fillRect(30,38,4,14);g.fillRect(26,43,12,4)});
ART.pick[3]=spr(g=>{g.fillStyle='#a22';g.fillRect(24,34,16,24);g.fillStyle='#ccc';g.fillRect(24,34,16,4);g.fillRect(24,54,16,4);g.fillStyle='#ee0';g.fillRect(31,26,2,8)});
ART.pick[6]=spr(g=>{g.fillStyle='#8cf';g.fillRect(24,34,16,24);g.fillStyle='#e60';g.fillRect(24,44,16,14);g.fillStyle='#ddd';g.fillRect(28,28,8,6);g.fillStyle='#fa0';g.fillRect(30,22,4,6)});
ART.pick[7]=spr(g=>{g.fillStyle='#f8f8f8';g.fillRect(24,32,16,28);g.fillStyle='#e44';g.fillRect(24,32,16,10);g.fillStyle='#fff';g.fillRect(28,44,8,4)});
const gun=(g,len,col,scope)=>{g.translate(32,48);g.rotate(-.5);g.fillStyle=col;g.fillRect(-len/2,-3,len,6);g.fillStyle='#432';g.fillRect(-len/2,-3,len*.28,7);g.fillRect(-4,3,6,10);if(scope){g.fillStyle='#124';g.fillRect(-6,-8,16,4)}};
ART.wpick[1]=spr(g=>gun(g,34,'#333'));ART.wpick[2]=spr(g=>gun(g,48,'#555'));ART.wpick[3]=spr(g=>gun(g,46,'#2a3a2a'));ART.wpick[4]=spr(g=>gun(g,54,'#222',true));
ART.pick[5]=ART.wpick[2];
ART.bomb=[spr(g=>{g.fillStyle='#222';g.beginPath();g.arc(32,44,12,0,6.3);g.fill();g.fillStyle='#e22';g.fillRect(30,34,4,4)}),
          spr(g=>{g.fillStyle='#8cf';g.fillRect(28,38,10,16);g.fillStyle='#fa0';g.fillRect(31,30,4,8)})];
ART.fire=[0,1,2].map(f=>spr(g=>{const c=['#f60','#fa0','#ff6'];for(let i=0;i<5;i++){g.fillStyle=c[(i+f)%3];const x=10+i*10,h=20+((i*7+f*13)%24);g.beginPath();g.moveTo(x,62);g.lineTo(x+5,62-h);g.lineTo(x+10,62);g.fill()}}));
