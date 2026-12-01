'use strict';
// ---------- Three.js scene: real 3D level, Doom-style billboard characters, low-res nearest-neighbour look ----------
const RW=480,RH=300;
let ren,scene,cam,amb,spot,muz,pool=[],lvl=null,doorList=[],particles=[];
const matCache=new Map(),sprites={e:new Map(),p:new Map(),k:new Map(),b:new Map()};
let quad;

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
  ren=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  ren.setPixelRatio(1);ren.setSize(RW,RH,false);ren.setClearColor(0);
  scene=new THREE.Scene();scene.fog=new THREE.Fog(0x000000,1,20);
  cam=new THREE.PerspectiveCamera(78,RW/RH,.05,60);cam.rotation.order='YXZ';scene.add(cam);
  amb=new THREE.AmbientLight(0x303048,.5);scene.add(amb);
  spot=new THREE.SpotLight(0xfff2d0,0,18,.55,.45,1);spot.position.set(0,0,0);spot.target.position.set(0,0,-1);cam.add(spot,spot.target);
  muz=new THREE.PointLight(0xffc060,0,7,1.5);muz.position.set(0,-.1,-.3);cam.add(muz);
  for(let i=0;i<4;i++){const l=new THREE.PointLight(0xffd9a0,1,11,1.4);scene.add(l);pool.push(l)}
  quad=new THREE.PlaneGeometry(1,1);quad.translate(0,.5,0);
  const pm=new THREE.MeshBasicMaterial({color:0xaa0000,fog:false});
  for(let i=0;i<60;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.07,.07),pm.clone());m.visible=false;scene.add(m);particles.push({m,vx:0,vy:0,vz:0,life:0})}
}
function buildLevel(){
  if(lvl)scene.remove(lvl);
  for(const g of Object.values(sprites))for(const m of g.values())scene.remove(m);
  for(const g of Object.values(sprites))g.clear();
  lvl=new THREE.Group();scene.add(lvl);doorList=[];
  const ph=(o)=>new THREE.MeshPhongMaterial(Object.assign({shininess:0},o));
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(MW,MH),ph({map:tex(ART.floor,MW/2,MH/2)}));fl.rotation.x=-Math.PI/2;fl.position.set(MW/2,0,MH/2);lvl.add(fl);
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(MW,MH),ph({map:tex(ART.ceil,MW/2,MH/2)}));ce.rotation.x=Math.PI/2;ce.position.set(MW/2,WH,MH/2);lvl.add(ce);
  const sf=new THREE.Mesh(new THREE.PlaneGeometry(7,5),ph({color:0x1a8a3a,transparent:true,opacity:.55}));sf.rotation.x=-Math.PI/2;sf.position.set(27.5,.01,3.5);lvl.add(sf);   // safe room carpet
  const vis=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const k=(y+b)*MW+x+a;return x+a>=0&&y+b>=0&&x+a<MW&&y+b<MH&&!SOL[map[k]]});
  for(const [c,h] of [[35,WH],[37,WH],[61,.45]]){
    const cells=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(map[y*MW+x]==c&&vis(x,y))cells.push([x,y]);
    if(!cells.length)continue;
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,h,1),ph({map:tex(ART.tex[c])}),cells.length),m4=new THREE.Matrix4();
    cells.forEach(([x,y],i)=>{m4.setPosition(x+.5,h/2,y+.5);im.setMatrixAt(i,m4)});lvl.add(im);
  }
  for(const k of DOORS){
    const x=k%MW,y=(k/MW)|0,ew=SOL[map[k-1]]&&SOL[map[k+1]]&&map[k-1]!=68;   // door spans east-west when walls are left/right
    const c=MAPSRC[y].charCodeAt(x),m=new THREE.Mesh(new THREE.BoxGeometry(1,WH-.02,.16),ph({map:tex(ART.tex[c])}));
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

function render3d(dt){
  if(!G)return;
  const me=G.players[mySlot],vp=viewP(),t=performance.now()/1000,lit=G.power>0;
  const a=vp===me?inp.a:vp.a,pit=vp===me?inp.p:0,x=ix(vp),y=iy(vp);
  const bob=vp.st==0?Math.sin(vp.wk*9)*.018:0;
  cam.position.set(x,EYE+vp.z+bob-(vp.st==1?.45:0),y);
  cam.rotation.y=-a-Math.PI/2;cam.rotation.x=pit;cam.rotation.z=vp.st==1?.25:0;
  // lighting: 4 nearest ceiling lamps, flashlight, muzzle flash; everything dies with the power
  const ls=LIGHTS.map(l=>({l,d:(l[0]-x)**2+(l[1]-y)**2})).sort((p,q)=>p.d-q.d);
  pool.forEach((p,i)=>{const l=ls[i].l;p.position.set(l[0],WH-.15,l[1]);p.color.setHex(l[2]);
    p.intensity=lit?(.9+.15*Math.sin(t*13+l[0]*3)*(l[0]%2<1?1:0)):0});
  amb.intensity=lit?.5:.04;spot.intensity=vp.fl&&lit?2:0;muz.intensity=vp.fa<.06?2.5:0;
  scene.fog.far=lit?20:7;
  const em=lit?.22:.08;for(const m of matCache.values())m.emissive.setScalar(em);
  updateDoors();
  // billboards
  let s=new Set();for(const e of G.enemies)billboard(sprites.e,e.id,enemyTex(e,t),ix(e),iy(e),ET[e.type].h,s);sweep(sprites.e,s);
  s=new Set();for(const p of G.players){if(p===vp||p.st==2)continue;billboard(sprites.p,p.id,ART.surv[p.id][p.st==1?2:((p.wk*6)|0)&1],ix(p),iy(p),.85,s)}sweep(sprites.p,s);
  s=new Set();for(const k of G.pickups)billboard(sprites.k,k.id,ART.pick[k.type],k.x,k.y,.4,s,.01);sweep(sprites.k,s);
  s=new Set();G.bombs.forEach((b,i)=>billboard(sprites.b,i,ART.pick[4],b.x,b.y,.3,s,.01));sweep(sprites.b,s);
  for(const p of particles){if(p.life<=0)continue;p.life-=dt;p.vy-=6*dt;p.m.position.x+=p.vx*dt;p.m.position.z+=p.vz*dt;p.m.position.y=Math.max(.02,p.m.position.y+p.vy*dt);
    p.m.rotation.y=Math.atan2(cam.position.x-p.m.position.x,cam.position.z-p.m.position.z);if(p.life<=0)p.m.visible=false}
  ren.render(scene,cam);
}
