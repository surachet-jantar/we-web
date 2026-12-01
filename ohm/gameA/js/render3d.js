'use strict';
// ---------- Three.js scene: real 3D level, Doom-style billboard characters. HD (native res) or retro (480x300 pixelated). ----------
let ren,scene,cam,amb,spot,muz,pool=[],lvl=null,doorList=[],particles=[],quad,glCanvas;
const matCache=new Map(),sprites={e:new Map(),p:new Map(),k:new Map(),b:new Map(),f:new Map()};

function tex(c,rx,ry){
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
  if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry)}return t;
}
function smat(c){   // cut-out sprite material, lit by the scene but never fully black (Doom fullbright feel)
  let m=matCache.get(c);
  if(!m){const t=tex(c);m=new THREE.MeshPhongMaterial({map:t,emissive:0x777777,emissiveMap:t,shininess:0,alphaTest:.5,side:THREE.DoubleSide});matCache.set(c,m)}
  return m;
}
function initRender(canvas){
  glCanvas=canvas;
  ren=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  ren.setClearColor(0);
  scene=new THREE.Scene();scene.fog=new THREE.Fog(0x000000,1,20);
  cam=new THREE.PerspectiveCamera(SET.fov,1.6,.05,70);cam.rotation.order='YXZ';scene.add(cam);
  amb=new THREE.AmbientLight(0x303048,.5);scene.add(amb);
  spot=new THREE.SpotLight(0xfff2d0,0,18,.55,.45,1);spot.position.set(0,0,0);spot.target.position.set(0,0,-1);cam.add(spot,spot.target);
  muz=new THREE.PointLight(0xffc060,0,7,1.5);muz.position.set(0,-.1,-.3);cam.add(muz);
  for(let i=0;i<4;i++){const l=new THREE.PointLight(0xffd9a0,1,11,1.4);scene.add(l);pool.push(l)}
  quad=new THREE.PlaneGeometry(1,1);quad.translate(0,.5,0);
  const pm=new THREE.MeshBasicMaterial({color:0xaa0000,fog:false});
  for(let i=0;i<60;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.04,.04),pm.clone());m.visible=false;scene.add(m);particles.push({m,vx:0,vy:0,vz:0,life:0})}
  resize();addEventListener('resize',resize);
}
// HD = canvas pixels match the screen; retro = fixed 480x300 stretched with nearest-neighbour
function resize(){
  if(!ren)return;
  const r=$('wrap').getBoundingClientRect(),hd=SET.hd,dpr=Math.min(window.devicePixelRatio||1,1.5);
  const a=(r.width||320)/(r.height||200),w=hd?Math.max(320,Math.round(r.width*dpr)):Math.round(a>=1.6?300*a:480),h=hd?Math.max(200,Math.round(r.height*dpr)):Math.round(a>=1.6?300:480/a);
  if(a>=1.6){HH=200;HW=Math.round(200*a)}else{HW=320;HH=Math.round(320/a)}
  ren.setPixelRatio(1);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=SET.fov;cam.updateProjectionMatrix();
  const hc=$('h');hc.width=hd?w:HW*2;hc.height=hd?h:HH*2;
  $('wrap').classList.toggle('retro',!hd);
}
function applyTheme(){
  const th=LV.theme;scene.fog.color.setHex(th.fog);amb.color.setHex(th.amb);
}
function buildLevel(){
  if(lvl)scene.remove(lvl);
  for(const g of Object.values(sprites)){for(const m of g.values())scene.remove(m);g.clear()}
  lvl=new THREE.Group();scene.add(lvl);doorList=[];applyTheme();
  const ph=(o)=>new THREE.MeshPhongMaterial(Object.assign({shininess:0},o));
  // floor: one baked texture, each map cell painted with its own floor type
  const fc=document.createElement('canvas');fc.width=MW*64;fc.height=MH*64;const fg=fc.getContext('2d');fg.imageSmoothingEnabled=false;
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=map[y*MW+x],t=ART.floors[c]||ART.floors[95];fg.drawImage(t,x*64,y*64)}
  const fm=new THREE.Mesh(new THREE.PlaneGeometry(MW,MH),ph({map:tex(fc)}));fm.rotation.x=-Math.PI/2;fm.position.set(MW/2,0,MH/2);lvl.add(fm);
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(MW,MH),ph({map:tex(ART.ceil,MW/2,MH/2),color:LV.theme.ceil}));ce.rotation.x=Math.PI/2;ce.position.set(MW/2,WH,MH/2);lvl.add(ce);
  const vis=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const k=(y+b)*MW+x+a;return x+a>=0&&y+b>=0&&x+a<MW&&y+b<MH&&!SOL[map[k]]});
  for(const ch in WALLH){
    const c=+ch,h=WALLH[c],cells=[];
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(map[y*MW+x]==c&&vis(x,y))cells.push([x,y]);
    if(!cells.length)continue;
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,h,1),ph({map:tex(ART.tex[c])}),cells.length),m4=new THREE.Matrix4();
    cells.forEach(([x,y],i)=>{m4.setPosition(x+.5,h/2,y+.5);im.setMatrixAt(i,m4)});lvl.add(im);
  }
  for(const k of DOORS){
    const x=k%MW,y=(k/MW)|0,ew=SOL[map[k-1]]&&SOL[map[k+1]]&&map[k-1]!=68;   // door spans east-west when walls are left/right
    const c=LV.src[y].charCodeAt(x),m=new THREE.Mesh(new THREE.BoxGeometry(1,WH-.02,.16),ph({map:tex(ART.tex[c])}));
    m.position.set(x+.5,WH/2,y+.5);if(!ew)m.rotation.y=Math.PI/2;lvl.add(m);doorList.push({k,m,x,y,ew});
  }
}
function updateDoors(){
  for(const d of doorList){const c=map[d.k],m=d.m;
    if(c==68||c==83){m.visible=true;m.position.set(d.x+.5,WH/2,d.y+.5);m.rotation.y=d.ew?0:Math.PI/2}
    else if(c==100){m.visible=true;   // swung open, flush against the wall
      if(d.ew){m.rotation.y=Math.PI/2;m.position.set(d.x+.07,WH/2,d.y+.5)}else{m.rotation.y=0;m.position.set(d.x+.5,WH/2,d.y+.07)}}
    else m.visible=false;
  }
}
const ix=e=>e.px===undefined?e.x:e.px+(e.x-e.px)*ALPHA,iy=e=>e.py===undefined?e.y:e.py+(e.y-e.py)*ALPHA;
function billboard(group,id,c,x,y,h,seen,lift){
  let m=group.get(id);if(!m){m=new THREE.Mesh(quad,smat(c));scene.add(m);group.set(id,m)}
  m.material=smat(c);m.position.set(x,lift||0,y);m.scale.set(h,h,1);
  m.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-y);seen.add(id);
}
function sweep(group,seen){for(const [id,m] of group)if(!seen.has(id)){scene.remove(m);group.delete(id)}}
function bleed(x,y,z,col,n){
  for(const p of particles){if(n<=0)break;if(p.life>0)continue;n--;
    p.life=.5+Math.random()*.4;p.vx=(Math.random()-.5)*2.5;p.vz=(Math.random()-.5)*2.5;p.vy=Math.random()*2.5;
    p.m.position.set(x,z,y);p.m.material.color.set(col);p.m.visible=true}
}
function enemyTex(e,t){const S=ART.spr[e.type];return e.st==2?S.die[Math.min(2,(e.stT*5)|0)]:e.st==1?S.atk[((e.stT*6)|0)&1]:S.walk[((t*8+e.id)|0)&3]}
const pickTex=k=>k.type==PK.WEAPON?ART.wpick[k.w]:ART.pick[k.type];

function lighting(x,y,t,lit,fl,fa,melee){
  const th=LV.theme,ls=LV.lights.map(l=>({l,d:(l[0]-x)**2+(l[1]-y)**2})).sort((p,q)=>p.d-q.d);
  pool.forEach((p,i)=>{const l=ls[i].l;p.position.set(l[0],WH-.15,l[1]);p.color.setHex(l[2]);
    p.intensity=lit?(.9+.15*Math.sin(t*13+l[0]*3)*(l[0]%2<1?1:0)):0});
  amb.intensity=(lit?th.ambI:.04)*SET.bright;spot.intensity=fl&&lit?2:0;muz.intensity=fa<.06&&!melee?2.5:0;
  scene.fog.far=lit?th.fogFar:7;
  const em=(lit?.22:.08)*SET.bright;for(const m of matCache.values())m.emissive.setScalar(em);
}
function render3d(dt){
  if(!G){renderMenu(dt);return}
  const me=G.players[mySlot],vp=viewP(),t=performance.now()/1000,lit=G.power>0;
  const a=vp===me?inp.a:vp.a,pit=vp===me?inp.p:0,x=ix(vp),y=iy(vp);
  const bob=vp.st==0?Math.sin(vp.wk*9)*.018:0;
  cam.position.set(x,EYE+vp.z+bob-(vp.st==1?.45:0),y);
  cam.rotation.y=-a-Math.PI/2;cam.rotation.x=pit;cam.rotation.z=vp.st==1?.25:0;
  lighting(x,y,t,lit,vp.fl,vp.fa,WEAP[vp.w].melee);
  updateDoors();
  let s=new Set();for(const e of G.enemies)billboard(sprites.e,e.id,enemyTex(e,t),ix(e),iy(e),ET[e.type].h,s);sweep(sprites.e,s);
  s=new Set();for(const p of G.players){if(p===vp||p.st==2)continue;billboard(sprites.p,p.id,ART.surv[p.id][p.st==1?2:((p.wk*6)|0)&1],ix(p),iy(p),.85,s)}sweep(sprites.p,s);
  s=new Set();for(const k of G.pickups)billboard(sprites.k,k.id,pickTex(k),k.x,k.y,k.type==PK.WEAPON?.55:.4,s,.01);sweep(sprites.k,s);
  s=new Set();G.bombs.forEach((b,i)=>billboard(sprites.b,i,ART.bomb[b.k||0],b.x,b.y,.3,s,.01));sweep(sprites.b,s);
  s=new Set();G.fires.forEach((f,i)=>billboard(sprites.f,i,ART.fire[((t*9+i)|0)%3],f.x,f.y,1.3,s,0));sweep(sprites.f,s);
  for(const p of particles){if(p.life<=0)continue;p.life-=dt;p.vy-=6*dt;p.m.position.x+=p.vx*dt;p.m.position.z+=p.vz*dt;p.m.position.y=Math.max(.02,p.m.position.y+p.vy*dt);
    p.m.rotation.y=Math.atan2(cam.position.x-p.m.position.x,cam.position.z-p.m.position.z);if(p.life<=0)p.m.visible=false}
  ren.render(scene,cam);
}
// main-menu backdrop: a slow tour through the selected level's rooms
let menuT=0;
function renderMenu(dt){
  if(!LV||!lvl)return;
  menuT+=dt;const t=performance.now()/1000,L=LV.lights,i=((menuT/14)|0)%L.length,l=L[i];
  cam.position.set(l[0],EYE+.1,l[1]);cam.rotation.set(-.05,menuT*.25,0,'YXZ');
  lighting(l[0],l[1],t,true,false,9,false);scene.fog.far=LV.theme.fogFar;
  updateDoors();ren.render(scene,cam);
}
