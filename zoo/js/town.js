// 動物小鎮地圖：農場、市集、公園、舞台、大街
import {THREE,MOBILE,rng,pick,lam,glow,tex,noise,label,kitGeo,kitMat,kitInfo,Boxes,Phys,Nav,FONT,E,S,B,C} from './core.js?v=0378a849';
import {geo,info,vmat} from './models.js?v=0378a849';
export const ZONES=[{n:'雞飛狗跳農場',sub:'第 1 關 ★☆☆☆☆｜小雞又越獄了',z0:0,z1:60},{n:'肚子餓市集',sub:'第 2 關 ★☆☆☆☆｜客人很餓，猴子更餓',z0:70,z1:130},{n:'喬位子公園',sub:'第 3 關 ★★☆☆☆｜每隻動物都有自己的位子',z0:140,z1:200},{n:'五音不全合唱團',sub:'第 4 關 ★★★☆☆｜主唱到處亂跑',z0:210,z1:270},{n:'誰是冒牌貨派對',sub:'第 5 關 ★★★☆☆｜蛋糕被吃光之前抓到牠們',z0:280,z1:340},{n:'彩色果凍舞池',sub:'第 6 關 ★★★★☆｜不准停下來，一停就融化',z0:350,z1:410},{n:'大熊睡午覺',sub:'第 7 關 ★★★★★｜被抓到會被丟出去',z0:420,z1:480},{n:'全鎮大暴走',sub:'最後一關 ★★★★★｜大熊氣醒了，先跑再說',z0:490,z1:660}].map(z=>({...z,start:[0,z.z0-(z.z0?5:-3)],h:60}));
export const LZ=ZONES.length-1;
export const phys=new Phys(),root=new THREE.Group(),zg=[],nav=[];
export const A={coins:[],bounce:[],doors:[],spin:[],bananas:[],homes:[],plates:[],stalls:[],seats:[],cars:[],lamps:[],hur:[]};
const ROOF=[0xff6b5e,0xffb52e,0x3fa7f0,0xff86b3,0x35b98a,0x9a7bff];const M={};
function mats(){const r=rng(3);
  M.grass=lam(0xffffff,{map:tex(512,512,(g,w,h)=>{g.fillStyle='#8ccf62';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.globalAlpha=.12;g.fillStyle=r()<.5?'#a6dd7c':'#74bb50';g.beginPath();g.ellipse(r()*w,r()*h,20+r()*50,14+r()*30,r()*3,0,7);g.fill()}g.globalAlpha=.5;for(let i=0;i<2600;i++){g.strokeStyle=['#76bd52','#a8dc7e','#68ad48'][i%3];g.lineWidth=2;const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*5,y-5-r()*7);g.stroke()}g.globalAlpha=1;for(let i=0;i<34;i++){g.fillStyle=['#fff','#ffe45c','#ffb3d1'][i%3];const x=r()*w,y=r()*h;for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*4,y+Math.sin(k*1.26)*4,3,0,7);g.fill()}}})});
  M.road=lam(0xffffff,{map:tex(512,512,(g,w,h)=>{g.fillStyle='#e2c391';g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const c=['#f7e2b8','#f2d8a6','#fbeac8','#efd09a'][Math.floor(r()*4)];g.fillStyle=c;g.beginPath();g.roundRect(i*64+4+(j%2)*10,j*64+4,55-r()*6,55,16);g.fill()}noise(g,w,h,1500,['#c9a86f','#fff'],1,3,.3,r)})});
  M.wall=lam(0xffffff,{map:tex(256,256,(g,w,h)=>{g.fillStyle='#fff3d6';g.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){g.fillStyle=['#ffe9bd','#fff8e6','#fbe0ad'][Math.floor(r()*3)];g.beginPath();g.roundRect(i*64+3+(j%2)*32,j*64+3,58,58,10);g.fill()}})});
  M.cap=lam(0xff6b5e);M.white=lam(0xffffff);M.wood=lam(0xb87843);M.dark=lam(0x34415c);M.water=new THREE.MeshPhongMaterial({color:0x4fc3f0,shininess:120,specular:0xffffff,transparent:true,opacity:.85});M.hedge=lam(0x62b04e);M.c=[0xff6b5e,0x3f8dff,0xffc928,0x35c26b,0xff86b3,0x9a7bff].map(c=>lam(c))}
class Zone{constructor(){this.g=new THREE.Group();root.add(this.g);this.b=new Map();this.i=new Map();this.k=new Map()}
  box(m,x0,y0,z0,x1,y1,z1,o={}){if(o.show!==false)(this.b.get(m)||this.b.set(m,new Boxes()).get(m)).add(x0,y0,z0,x1,y1,z1,o.ts||3,o.skip);if(o.solid!==false)return phys.add({x0,y0,z0,x1,y1,z1})}
  put(n,x,z,ry=0,s=1,o={}){const kit=o.kit,k=kit?kitInfo(n):info(n),key=n+'|'+(o.roof||'');const L=kit?this.k:this.i;(o.arr||L.get(key)||L.set(key,[]).get(key)).push(new THREE.Matrix4().compose(new THREE.Vector3(x,o.y||0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(s,s*(o.sy||1),s)));
    if(o.solid!==false){const c=Math.abs(Math.cos(ry)),q=Math.abs(Math.sin(ry)),f=o.fit||1,hx=(k.x1-k.x0)/2*s*f,hz=(k.z1-k.z0)/2*s*f,ax=(k.x1+k.x0)/2*s,az=(k.z1+k.z0)/2*s,cx=x+ax*Math.cos(ry)+az*Math.sin(ry),cz=z-ax*Math.sin(ry)+az*Math.cos(ry),X=hx*c+hz*q,Z=hx*q+hz*c;return phys.add({x0:cx-X,x1:cx+X,z0:cz-Z,z1:cz+Z,y0:o.y||0,y1:(o.y||0)+k.h*s*(o.hh||1)})}}
  add(m,x,y,z){m.position.set(x,y,z);this.g.add(m);return m}
  sign(t,x,y,z,ry,w,h,o={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:label(t,{w:512,h:Math.round(512*h/w),bg:'#fff',fg:'#23324a',size:64,border:'#ff6b5e',...o}),emissive:0xffffff,emissiveIntensity:.12,side:THREE.DoubleSide}));m.rotation.y=ry;return this.add(m,x,y,z)}
  done(){for(const[m,b]of this.b)this.g.add(b.mesh(m));for(const[L,kit]of[[this.i,0],[this.k,1]])for(const[k,l]of L){const[n,r]=k.split('|');const im=new THREE.InstancedMesh(kit?kitGeo(n):geo(n,r?+r:0),kit?kitMat(kitInfo(n).atlas):vmat,l.length);l.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();this.g.add(im)}}}
const trees=['CommonTree_4','CommonTree_5','BirchTree_1','PineTree_1','CommonTree_Autumn_2'];
const tree=(Z,r,x,z,s)=>Z.put(pick(r,trees),x,z,r()*6,s||1.7+r()*.7,{fit:.22});
const house=(Z,r,x,z,ry,n,s=1)=>Z.put(n||pick(r,['House_1','House_2','House_1','House_3']),x,z,ry,s,{roof:pick(r,ROOF),fit:.9,hh:.72});
const seal=(Z,z)=>{for(const s of[-1,1]){Z.box(M.hedge,s<0?-34:3,0,z-1.1,s<0?-3:34,1.5,z-.1);phys.add({x0:s<0?-60:3,x1:s<0?-3:60,y0:0,y1:60,z0:z-1.1,z1:z-.1})}};
function shell(Z,i,r,o={}){const{z0,z1}=ZONES[i],X=o.x||32;Z.box(M.grass,-60,-.4,z0-(i?5:40),60,0,z1+5,{ts:9,solid:false,skip:'y-'});
  for(const s of[-1,1]){phys.add({x0:s<0?-X-2:X,x1:s<0?-X:X+2,y0:0,y1:60,z0:z0-12,z1:z1+12});for(let z=z0+2;z<z1;z+=1.86*1.1)Z.put('Fence',s*(X-.1),z,Math.PI/2,1.1,{solid:false})}
  // 看不見的高牆：不管被撞多高都不會飛出去
  if(i)seal(Z,z0);
  if(i<LZ){phys.add({x0:-60,x1:-3,y0:4,y1:60,z0:z1,z1:z1+1.2});phys.add({x0:3,x1:60,y0:4,y1:60,z0:z1,z1:z1+1.2});phys.add({x0:-3,x1:3,y0:4,y1:60,z0:z1,z1:z1+1.2});for(const s of[-1,1])phys.add({x0:s<0?-5:3,x1:s<0?-3:5,y0:0,y1:60,z0:z1+1.2,z1:z1+9});
  // 兩區之間的彩色城牆和大門
    for(const[a,b]of[[-60,-3],[3,60]]){Z.box(M.wall,a,0,z1,b,4,z1+1.2,{ts:4});Z.box(M.cap,a,4,z1-.25,b,4.5,z1+1.45)}for(const s of[-1,1]){Z.box(M.wall,s*4-1.1,0,z1-.6,s*4+1.1,6.5,z1+1.8,{ts:4});Z.add(E(new THREE.ConeGeometry(1.9,2.4,4),M.c[(i+1)%6]),s*4,7.7,z1+.6).rotation.y=.785;Z.add(E(S(.3),M.c[2]),s*4,9,z1+.6)}Z.box(M.c[(i+1)%6],-3,4.2,z1+.1,3,5.4,z1+1.1);Z.sign(ZONES[i+1].n,0,4.8,z1+.05,Math.PI,5.6,1,{bg:'#23324a',fg:'#ffd23f',border:null,size:66});
    Z.box(M.wall,-4,0,z1+1.2,-3,2.2,z1+9,{ts:4});Z.box(M.wall,3,0,z1+1.2,4,2.2,z1+9,{ts:4});for(let k=0;k<3;k++)for(const s of[-1,1])Z.put('Flowers',s*2.5,z1+2.6+k*2.3,r()*6,1.1,{solid:false})}
  Z.box(M.road,-(o.rw||3),-.02,z0-6,o.rw||3,.02,z1+6,{ts:4,solid:false,skip:'x+x-z+z-y-'})}
function deco(Z,r,n,ok){const{z0,z1}=Z.z;for(let i=0;i<n*(MOBILE?.6:1);i++){const x=(r()-.5)*60,z=z0+3+r()*(z1-z0-6);if(Math.abs(x)<4.5||phys.near(x,z,1).some(c=>x>c.x0-.7&&x<c.x1+.7&&z>c.z0-.7&&z<c.z1+.7)||(ok&&!ok(x,z)))continue;Z.put(pick(r,['Flowers','Flowers','Grass_Short','Grass_Short','Grass','Bush_1','BushBerries_1','Rock_5']),x,z,r()*6,.8+r()*.5,{solid:false})}
  for(let z=z0-2;z<z1;z+=6.5)for(const s of[-1,1]){if(r()<.55)tree(Z,r,s*(35+r()*5),z+r()*3,2.2+r());else house(Z,r,s*(39+r()*2),z+2,-s*Math.PI/2)}}
const coin=(x,y,z)=>A.coins.push([x,y,z]),hay=(Z,x,z)=>{const m=Z.add(E(C(1.1,1.2,.9,20),lam(0xf5cf63)),x,.45,z);Z.add(E(C(.8,.8,.06,20),lam(0xff86b3)),x,.93,z);phys.add({x0:x-.95,x1:x+.95,z0:z-.95,z1:z+.95,y0:0,y1:.9});A.bounce.push([x,z,1.2,m])},ban=(x,z)=>A.bananas.push([x,z]);

function farm(){const Z=new Zone(),r=rng(11);Z.z=ZONES[0];shell(Z,0,r);const f=(x,z,ry)=>Z.put('Fence',x,z,ry,1,{fit:1,hh:1.1});
  Z.box(M.hedge,-60,0,-3,60,3,-1.5);phys.add({x0:-60,x1:60,y0:0,y1:60,z0:-9,z1:-1.5});Z.sign('動物小鎮\n歡迎光臨（快跑）',0,2.6,-1.4,0,6,2.2,{size:70});
  Z.put('Mill',-22,14,.5,1.1,{roof:0xff6b5e,fit:.62,hh:.8});Z.put('Stable',21,13,-1.57,1.1,{roof:0x3fa7f0,fit:.9,hh:.7});house(Z,r,22,45,-1.57,'House_2');house(Z,r,-24,54,.0,'House_4',1.1);
  // 雞圈
  const px=-13,pz=40;A.pen=[px,pz];for(let i=0;i<4;i++){f(px-3+i*1.9,pz-4,0);f(px-3+i*1.9,pz+4,0);f(px-4,pz-3+i*1.9,1.57);if(i!=1&&i!=2)f(px+3.9,pz-3+i*1.9,1.57)}Z.put('Hay',px-2.5,pz+2.5,0,3,{solid:false});Z.sign('雞圈\n（門壞了三年）',px,2.3,pz+4.1,Math.PI,3,1.2,{size:58});Z.box(M.wood,px-1.4,0,pz+4.1,px-1.25,2,pz+4.2);Z.box(M.wood,px+1.25,0,pz+4.1,px+1.4,2,pz+4.2);
  for(let i=0;i<6;i++)for(let j=0;j<3;j++)Z.put('Corn_2',10+i*1.5,27+j*1.6,r()*6,.95,{solid:false});for(const[x,z]of[[8,8],[-8,26],[12,38],[-24,30],[26,29]])tree(Z,r,x,z,2.1);
  for(const[x,z]of[[7,18],[-9,12],[14,52]]){Z.put('Crate',x,z,.3,2.6);Z.put('Barrel',x+1.3,z+.4,0,2.2)}Z.put('Cart',-7,50,.8,1.5,{fit:.8});Z.put('Bags',8.5,48,0,1.8);Z.put('Well',9,58-3,0,1.3,{fit:.8});
  hay(Z,-20,49);hay(Z,14.5,18);A.chicks=[[12,12],[-14,20],[18,34],[-24,38],[6,44],[24,55]];coin(-24,3.4,54);coin(18,6,13);coin(0,2.9,30);ban(6,6);ban(-10,33);ban(18,49);deco(Z,r,150);Z.done();return Z}
const FOOD={burger:'food_burger',onion:'food_ingredient_onion',tomato:'food_ingredient_tomato',carrot:'food_ingredient_carrot',cheese:'food_ingredient_cheese',steak:'food_ingredient_steak',lettuce:'food_ingredient_lettuce',bun:'food_ingredient_bun'};A.FOOD=FOOD;
function market(){const Z=new Zone(),r=rng(12);Z.z=ZONES[1];const{z0}=Z.z;shell(Z,1,r);Z.box(M.road,-15,-.01,z0+20,15,.03,z0+42,{ts:4,solid:false,skip:'x+x-z+z-y-'});
  const ks=Object.keys(FOOD);const P=[[-9,8,1.57],[9,8,-1.57],[-9,15,1.57],[9,15,-1.57],[-20,24,1.57],[20,24,-1.57],[-20,38,1.57],[20,38,-1.57]];
  P.forEach(([x,z,ry],i)=>{const s=1.35;Z.put('MarketStand_1',x,z0+z,ry,s,{fit:.8});const f=x<0?1:-1;Z.put({burger:'crate_buns',onion:'crate_onions',tomato:'crate_tomatoes',carrot:'crate_carrots',cheese:'crate_cheese',steak:'crate_buns',lettuce:'crate_lettuce',bun:'crate_buns'}[ks[i]],x+f*2.2,z0+z+1.2,0,.55,{kit:1});A.stalls.push([x+f*2.3,z0+z-.5,ks[i]])});
  Z.put('Gazebo',0,z0+31,0,2.1,{roof:0xffb52e,solid:false});for(const[x,z]of[[-7,26],[7,26],[-7,37],[7,37],[0,44]]){Z.put('table_round_A',x,z0+z,0,.72,{kit:1});for(const a of[0,2,4])Z.put('chair_stool',x+Math.cos(a)*1.7,z0+z+Math.sin(a)*1.7,0,.7,{kit:1,solid:false});A.seats.push([x+(x<0?-2.1:2.1),z0+z,x<0?Math.PI/2:-Math.PI/2])}
  for(const[x,z,n]of[[-24,8,'House_1'],[24,8,'House_2'],[-26,50,'House_2'],[25,51,'Inn'],[-15,52,'House_1']])house(Z,r,x,z0+z,x<0?1.57:-1.57,n);Z.put('Bell_Tower',14,z0+53,0,1,{roof:0xff86b3,fit:.85});
  for(const[x,z]of[[-5,4],[5,48],[-6,47],[12,44]]){Z.put('Cart',x,z0+z,r()*6,1.4,{fit:.8})}for(const[x,z]of[[15,16],[-15,17],[-14,45]])tree(Z,r,x,z0+z,2);for(let i=0;i<10;i++)Z.put(i%2?'Barrel':'Crate',(i%2?-1:1)*(12+r()*2),z0+4+i*5,r(),2.3);
  hay(Z,-17.4,z0+8);hay(Z,16.2,z0+48);hay(Z,0,z0+31);coin(-23,7,z0+8);coin(0,5.8,z0+31);coin(22.5,7.2,z0+50);ban(-4,z0+12);ban(12,z0+30);ban(-12,z0+40);deco(Z,r,70,(x,z)=>Math.abs(x)>16||z<z0+18||z>z0+44);
  for(let k=0;k<3;k++){const y=6.2,a=z0+12+k*16;for(let i=0;i<=12;i++){const x=-12+i*2,h=y-Math.sin(i/12*Math.PI)*1.5;const t=Z.add(new THREE.Mesh(new THREE.ConeGeometry(.42,.8,3),M.c[(i+k)%6]),x,h,a);t.rotation.x=Math.PI}for(const s of[-1,1])Z.box(M.white,s*12-.08,0,a-.08,s*12+.08,6.4,a+.08)}Z.done();return Z}
function pond(Z,x,z,R){Z.add(new THREE.Mesh(new THREE.CylinderGeometry(R,R,.12,32),M.water),x,.08,z);const g=Z.add(new THREE.Mesh(new THREE.TorusGeometry(R+.15,.28,8,36),lam(0xd5dae0)),x,.08,z);g.rotation.x=Math.PI/2;for(let i=0;i<4;i++)Z.put('Lilypad',x+Math.cos(i*1.7)*R*.6,z+Math.sin(i*1.7)*R*.6,i,.8,{y:.12,solid:false})}
function park(){const Z=new Zone(),r=rng(13);Z.z=ZONES[2];const{z0}=Z.z;shell(Z,2,r);
  A.pond3=[0,z0+31,5];pond(Z,0,z0+31,5);Z.box(M.road,-8,-.01,z0+22,8,.025,z0+40,{ts:4,solid:false,skip:'x+x-z+z-y-'});
  const hd=(x0,z0_,x1,z1_)=>Z.box(M.hedge,x0,0,z0+z0_,x1,1.7,z0+z1_);
  hd(-20,12,-8,13);hd(8,12,20,13);hd(-20,13,-19,24);hd(19,13,20,24);hd(-12,22,-11,34);hd(11,22,12,34);hd(-20,44,-6,45);hd(6,44,20,45);hd(-26,34,-18,35);hd(18,34,26,35);
  // 食物攤
  const F=[['carrot',-4,9],['steak',4,9],['lettuce',-4,4.5],['burger',4,4.5]];A.feeds=F.map(([k,x,z])=>{Z.put('Crate',x+(x<0?-1:1)*1.6,z0+z,0,2.6);return[k,x+(x<0?-1:1)*1.6,z0+z]});
  A.plates=[[-24,z0+18],[24,z0+20],[-22,z0+50],[22,z0+50]].map(([x,z],i)=>{Z.add(E(C(1.7,1.9,.24,28),M.white),x,.12,z);const m=lam([0xff6b5e,0x3f8dff,0xffc928,0x35c26b][i]);Z.add(E(C(1.5,1.5,.1,28),m),x,.26,z);return{x,z,m}});A.homes=[[-15,z0+17],[15,z0+17],[-6,z0+50],[8,z0+52]];
  for(const[x,z]of[[-28,8],[28,8],[-15,28],[15,28],[-28,42],[28,42],[-12,54],[13,55],[-7,17],[7,17]])tree(Z,r,x,z0+z,2.2);for(const[x,z]of[[-8,24],[8,38],[-8,38],[8,24]])Z.put('Bench_1',x,z0+z,x<0?1.57:-1.57,1.2);
  for(const s of[-1,1])Z.add(E(new THREE.TorusGeometry(2.6,.28,10,28,Math.PI),M.c[s<0?4:5]),s*15,0,z0+38);
  hay(Z,-15,z0+38);hay(Z,27,z0+30);coin(0,2.8,z0+31);coin(-15,4.6,z0+38);coin(27,5,z0+30);ban(-14,z0+20);ban(14,z0+42);ban(0,z0+48);deco(Z,r,170,(x,z)=>Math.hypot(x,z-z0-31)>6.5&&!A.plates.some(p=>Math.hypot(x-p.x,z-p.z)<2.6));Z.done();return Z}
function stage(){const Z=new Zone(),r=rng(14);Z.z=ZONES[3];const{z0,z1}=Z.z;shell(Z,3,r);
  const sz=z0+46;for(const s of[-1,1]){Z.box(M.c[5],s<0?-13:4,0,sz,s<0?-4:13,1.1,sz+7);Z.box(M.wood,s<0?-13:4,1.1,sz,s<0?-4:13,1.2,sz+7,{solid:false});Z.box(M.c[0],s<0?-13.6:12.8,0,sz+6,s<0?-12.8:13.6,8,sz+7)}Z.box(M.c[0],-13.6,7,sz+6,13.6,9,sz+7,{solid:false});Z.sign('動物好聲音（自稱）',0,8,sz+5.95,Math.PI,13,1.5,{size:46,bg:'#23324a',fg:'#ffd23f',border:null});
  A.stage=[0,sz];A.lampPos=[[-10.5,3.6,sz+5.6],[-6,3.6,sz+5.6],[6,3.6,sz+5.6],[10.5,3.6,sz+5.6]];
  A.pond4=[0,z0+22,4.2];pond(Z,0,z0+22,4.2);const w=Z.add(E(C(.5,.8,1.4,14),lam(0xd5dae0)),0,.7,z0+22);phys.add({x0:-.7,x1:.7,z0:z0+21.3,z1:z0+22.7,y0:0,y1:1.4});
  for(const[x,z]of[[-24,10],[24,10],[-28,28],[28,30],[-20,52],[21,52],[-14,14],[14,34]])tree(Z,r,x,z0+z,2.2);for(let i=0;i<5;i++)for(const s of[-1,1])Z.put('Bench_1',s*(5+i*2.6),z0+37,Math.PI,1.1);house(Z,r,-26,z0+44,1.57,'House_1');house(Z,r,26,z0+42,-1.57,'House_2');
  hay(Z,-20,z0+38);hay(Z,16,z0+16);coin(-26,6.8,z0+44);coin(0,2.8,z0+20.6);coin(-10,2.8,sz-.8);ban(-8,z0+10);ban(10,z0+26);ban(-18,z0+30);deco(Z,r,120,(x,z)=>z<sz-3&&Math.hypot(x,z-z0-22)>5.5);
  for(let i=0;i<26;i++){const a=i/25*Math.PI;const b=Z.add(E(S(.36,12,9),M.c[i%6]),Math.cos(a)*5.4,Math.sin(a)*5.6,z0+3);b.scale.y=1.15}Z.done();return Z}
// ---- 第 5 關：派對廣場 ----
function flags(Z,z0,rows,y=6.2,w=12){rows.forEach((d,k)=>{const a=z0+d;for(let i=0;i<=w;i++){const x=-w+i*2,h=y-Math.sin(i/w*Math.PI)*1.5,t=Z.add(new THREE.Mesh(new THREE.ConeGeometry(.42,.8,3),M.c[(i+k)%6]),x,h,a);t.rotation.x=Math.PI}for(const s of[-1,1])Z.box(M.white,s*w-.08,0,a-.08,s*w+.08,y+.2,a+.08)})}
function balloons(Z,x,z,n=5){for(let i=0;i<n;i++){const a=i/n*6.28,X=x+Math.cos(a)*.55,Q=z+Math.sin(a)*.55,y=3+(i%3)*.5;const b=Z.add(E(S(.42,16,12),M.c[i%6]),X,y,Q);b.scale.y=1.18;Z.add(E(C(.015,.015,y-1,4),M.white),(X+x)/2,(y+1)/2,(Q+z)/2)}Z.put('Barrel',x,z,0,1.8)}
function party(){const Z=new Zone(),r=rng(16);Z.z=ZONES[4];const{z0}=Z.z;shell(Z,4,r);Z.box(M.road,-17,-.01,z0+11,17,.03,z0+49,{ts:4,solid:false,skip:'x+x-z+z-y-'});
  flags(Z,z0,[10,30,50]);A.snack=[[-8,z0+22],[8,z0+22],[-8,z0+40],[8,z0+40]];const F=['food_burger','food_ingredient_carrot','food_ingredient_cheese','food_ingredient_steak'];
  A.snack.forEach(([x,z],i)=>{Z.put('table_round_A',x,z,0,1,{kit:1});for(let k=0;k<3;k++)Z.put(F[(i+k)%4],x+Math.cos(k*2.1)*.55,z+Math.sin(k*2.1)*.55,k,.6,{kit:1,y:kitInfo('table_round_A').h,solid:false})});
  // 中間的大蛋糕
  const cz=z0+31,cols=[M.c[4],M.white,M.c[2]];const CG=A.cakeG=new THREE.Group();Z.add(CG,0,0,cz);const ca=(m,x,y,z)=>{m.position.set(x,y,z);CG.add(m)};[[2.6,1.1],[1.9,1],[1.2,.9]].reduce((y,[R,h],i)=>{ca(E(C(R,R,h,32),cols[i]),0,y+h/2,0);for(let k=0;k<10+(2-i)*4;k++){const n=10+(2-i)*4,a=k/n*6.283;ca(E(S(.17,10,8),i==1?M.c[0]:M.white),Math.cos(a)*R,y+h,Math.sin(a)*R)}return y+h},0);for(let k=0;k<5;k++){const a=k*1.257;ca(E(C(.07,.07,.7,8),M.c[k%6]),Math.cos(a)*.7,3.35,Math.sin(a)*.7);ca(E(S(.12,8,6),glow(0xffb52e)),Math.cos(a)*.7,3.82,Math.sin(a)*.7)}phys.add({x0:-2.2,x1:2.2,z0:cz-2.2,z1:cz+2.2,y0:0,y1:3});
  Z.sign('抓到 5 隻猴子才准切蛋糕',0,4.9,z0+52,Math.PI,9,1.3,{size:60,bg:'#23324a',fg:'#ffd23f',border:null});for(const s of[-1,1])Z.box(M.white,s*4.5-.1,0,z0+52,s*4.5+.1,5.4,z0+52.2);
  for(const[x,z]of[[-14,13],[14,13],[-15,48],[15,48],[-20,31],[20,31]])balloons(Z,x,z0+z);house(Z,r,-26,z0+14,1.57,'House_2');house(Z,r,26,z0+46,-1.57,'House_1');house(Z,r,26,z0+16,-1.57,'Inn');for(const[x,z]of[[-24,30],[25,31],[-26,48],[-21,55],[20,56]])tree(Z,r,x,z0+z,2.2);
  hay(Z,-19,z0+20);hay(Z,19,z0+42);coin(0,6,cz);coin(-26,7,z0+14);ban(-6,z0+9);ban(12,z0+31);ban(-13,z0+35);deco(Z,r,90,(x,z)=>Math.abs(x)>18.5||z<z0+9||z>z0+50);Z.done();return Z}
// ---- 第 6 關：果凍舞池（6x7 格，每格 4 公尺）----
function floor(){const Z=new Zone(),r=rng(17);Z.z=ZONES[5];const{z0}=Z.z;shell(Z,5,r);const fz=z0+15;A.floor={x0:-12,z0:fz,s:4,nx:6,nz:7};
  Z.box(M.dark,-12.5,-.02,fz-.5,12.5,.035,fz+28.5,{solid:false,skip:'y-'});for(const s of[-1,1]){Z.box(M.c[4],s*12.6-.2,0,fz-.6,s*12.6+.2,.16,fz+28.6,{solid:false})}Z.box(M.c[4],-12.8,0,fz-.8,12.8,.16,fz-.4,{solid:false});Z.box(M.c[4],-12.8,0,fz+28.4,12.8,.16,fz+28.8,{solid:false});
  // DJ 台和大螢幕
  Z.box(M.c[5],-5.5,0,z0+50,-3.4,1,z0+54);Z.box(M.c[5],3.4,0,z0+50,5.5,1,z0+54);for(const s of[-1,1]){for(let k=0;k<3;k++){Z.box(M.dark,s*8-1.2,k*1.9,z0+50,s*8+1.2,k*1.9+1.8,z0+52);const c=Z.add(E(C(.7,.7,.12,24),M.c[(k+(s>0?3:0))%6]),s*8,k*1.9+.9,z0+49.95);c.rotation.x=Math.PI/2}Z.box(M.white,s*6.4-.12,0,z0+52,s*6.4+.12,9.6,z0+52.3)}
  A.screen=[0,7.6,z0+51.9];A.dj=[-4.45,1,z0+52];A.fans=[];for(const s of[-1,1])for(let i=0;i<8;i++)A.fans.push([s*(15+(i%2)*2.4+r()),fz+1+i*3.6]);flags(Z,z0,[8]);for(const[x,z]of[[-9,8],[9,8]])balloons(Z,x,z0+z);
  const bx=Z.add(E(S(1.3,20,14),new THREE.MeshPhongMaterial({color:0xffffff,specular:0xffffff,shininess:160,flatShading:true})),0,10.5,fz+14);A.spin.push(bx);Z.add(E(C(.04,.04,30,4),M.white),0,26,fz+14);
  for(const[x,z]of[[-25,12],[26,14],[-27,34],[26,36],[-22,53],[23,54]])tree(Z,r,x,z0+z,2.2);house(Z,r,-27,z0+24,1.57,'House_1');house(Z,r,27,z0+25,-1.57,'House_2');hay(Z,-21,z0+10);hay(Z,21,z0+46);coin(-21,5,z0+10);coin(4.45,2.6,z0+52);ban(-15,z0+12);ban(15,z0+47);deco(Z,r,90,(x,z)=>Math.abs(x)>19||z<fz-2);Z.done();return Z}
// ---- 第 7 關：大熊家的院子 ----
function bearHome(){const Z=new Zone(),r=rng(18);Z.z=ZONES[6];const{z0}=Z.z;shell(Z,6,r);const bz=z0+42;A.bed=[0,bz];
  // 大床
  Z.box(M.wood,-3.4,0,bz-3.6,3.4,.7,bz+4.2);Z.box(M.white,-3.2,.7,bz-3.4,3.2,1.05,bz+4);Z.box(M.wood,-3.6,0,bz+4.1,3.6,3.2,bz+4.6);Z.box(M.c[1],-3.3,.7,bz-3.5,3.3,1.14,bz-.4,{solid:false});for(const s of[-1,1])Z.add(E(S(.32),M.c[2]),s*3.4,3.4,bz+4.35);const pl=Z.add(E(S(1.5,20,14),M.white,0,0,0,[1.6,.36,.75]),0,1.25,bz+2.7);
  // 蜂蜜推車
  A.cart=[0,z0+8];Z.put('Cart',4.6,z0+8,1.57,1.7,{fit:.8});Z.sign('蜂蜜放這裡',4.6,3,z0+8.2,Math.PI,3,.8,{size:92,bg:'#ffd23f'});
  A.jars=[[-7.5,bz-1],[7.5,bz-1],[0,bz+8.5],[-19,z0+33],[19,z0+30]];for(const[x,z]of A.jars){Z.put('TreeStump',x,z,0,1.3,{fit:.7})}
  // 可以躲的大抱枕：大熊看不到後面
  A.hide=[[-7,14,0],[7,16,1],[-12,24,2],[1,25,3],[13,24,4],[-14,41,5],[14,41,0],[-7,52,1],[8,52,2]].map(([x,z,c])=>[x,z0+z,c]);for(const[x,z,c]of A.hide){const m=Z.add(E(S(1,28,18),M.c[c],0,0,0,[2.2,1.2,.95]),x,1.08,z);for(const s of[-1,1]){Z.add(E(S(.2,10,8),M.white),x+s*2,1.05,z)}phys.add({x0:x-1.9,x1:x+1.9,z0:z-.75,z1:z+.75,y0:0,y1:2.05})}
  // 地上的橡皮鴨：踩到會叫
  A.ducks=[[-3.5,30],[4,32],[-9,35],[9.5,35],[-4.5,47],[5,48],[15,33],[-15.5,30],[0,20],[-1.5,14],[-11,20],[10,19],[1.5,26]].map(([x,z])=>[x,z0+z]);A.clocks=[[-10,z0+9],[-22,z0+40],[22,z0+42]];
  house(Z,r,-26,z0+20,1.57,'House_2');house(Z,r,26,z0+18,-1.57,'House_1');for(const[x,z]of[[-25,8],[24,8],[-27,33],[27,34],[-24,53],[25,54],[-13,56],[14,56]])tree(Z,r,x,z0+z,2.3);Z.sign('大熊的家\n睡覺中，請勿打擾',-8,2.6,z0+4.2,Math.PI,4.4,1.7,{size:60});for(const s of[-1,1])Z.box(M.wood,-8+s*1.8-.08,0,z0+4.25,-8+s*1.8+.08,1.8,z0+4.4);
  coin(0,5,bz+4.35);coin(24,3,z0+50);coin(-24,2.8,z0+26);deco(Z,r,150,(x,z)=>Math.hypot(x,z-bz)>8);Z.done();return Z}
function street(){const Z=new Zone(),r=rng(15);Z.z=ZONES[LZ];const{z0,z1}=Z.z;const X=7.5;seal(Z,z0);Z.box(M.grass,-60,-.4,z0-5,60,0,z1+60,{ts:9,solid:false,skip:'y-'});Z.box(M.road,-X,-.02,z0-6,X,.02,z1+46,{ts:4,solid:false,skip:'x+x-z+z-y-'});
  for(const s of[-1,1]){phys.add({x0:s<0?-X-2:X,x1:s<0?-X:X+2,y0:0,y1:60,z0:z0-10,z1:z1});for(let z=z0+3;z<z1;z+=8.4){house(Z,r,s*(X+4.2),z,-s*Math.PI/2,null,1);if(r()<.6)tree(Z,r,s*(X+11),z+3,2.6)}for(let z=z0+7;z<z1;z+=8.4)Z.put(pick(r,['Barrel','Crate','Bush_1','Flowers']),s*(X-.5),z,r()*6,1.8,{solid:false})}
  A.gates=[z0+45,z0+95,z0+143];let last='';for(let z=z0+18;z<z1-10;z+=8.5){if(A.gates.some(g=>Math.abs(g-z)<6))continue;const t=last=='low'?pick(r,['L','R','mid']):pick(r,['low','low','L','R','mid']);last=t;
    if(t=='low'){const arr=[],cs=[];for(let i=0;i<8;i++)cs.push(Z.put('Fence',-X+.95+i*1.9,z,0,1,{fit:1,hh:.92,arr}));const im=new THREE.InstancedMesh(geo('Fence'),vmat,8);arr.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();Z.g.add(im);A.hur.push({z,cs,arr,im})}else if(t=='mid')Z.put('Cart',0,z,1.57,2.1,{fit:.8});else{const s=t=='L'?-1:1;Z.put('Cart',s*5,z,1.57,2.2,{fit:.8});Z.put('Bags',s*2.4,z,0,2.4);Z.put('crate_tomatoes',s*3.2,z+1.4,0,.7,{kit:1})}}
  for(let k=0;k<11;k++){const a=z0+10+k*15;for(let i=0;i<=8;i++){const t=Z.add(new THREE.Mesh(new THREE.ConeGeometry(.42,.8,3),M.c[(i+k)%6]),-7+i*1.75,7-Math.sin(i/8*Math.PI)*1.3,a);t.rotation.x=Math.PI}}
  // 終點廣場
  Z.sign('終點',0,6.4,z1,Math.PI,9,2.2,{bg:'#ffd23f',size:200,border:'#23324a'});for(const s of[-1,1])Z.box(M.c[1],s*5-.3,0,z1-.3,s*5+.3,7.6,z1+.3);phys.add({x0:-30,x1:30,z0:z1+42,z1:z1+44,y0:0,y1:60});for(const s of[-1,1])phys.add({x0:s<0?-22:20,x1:s<0?-20:22,z0:z1,z1:z1+44,y0:0,y1:60}),phys.add({x0:s<0?-22:X,x1:s<0?-X:22,z0:z1-1,z1:z1+1,y0:0,y1:60});
  const cy=z1+22;A.fin=[0,cy];Z.box(M.road,-20,-.01,z1,20,.03,z1+42,{ts:4,solid:false,skip:'x+x-z+z-y-'});const cup=new THREE.Group();cup.add(E(C(2.6,1.9,5,30),lam(0xd9a066),0,2.9,0));cup.add(E(C(2.75,2.75,.3,30),M.white,0,5.5,0));const st=E(C(.3,.3,4.6,14),M.c[0],.6,7,0);st.rotation.z=-.15;cup.add(st);for(let i=0;i<34;i++){const a=i*2.4,k=.7+(i%4)*.42;cup.add(E(S(.27,12,9),lam(0x3a2218),Math.cos(a)*(1.86+k*.14),k,Math.sin(a)*(1.86+k*.14)))}for(const s of[-1,1]){cup.add(E(S(.26),M.dark,s*.75,3.6,-2.38));}const mo=E(new THREE.TorusGeometry(.4,.09,8,18,Math.PI),M.dark,0,3.2,-2.4);mo.rotation.z=Math.PI;cup.add(mo);Z.add(cup,0,0,cy);phys.add({x0:-2.4,x1:2.4,z0:cy-2.4,z1:cy+2.4,y0:0,y1:5.6});A.cup=cup;
  for(let i=0;i<9;i++)house(Z,r,-24+i*6,z1+46,Math.PI);for(const s of[-1,1])for(let i=0;i<5;i++)house(Z,r,s*25,z1+6+i*8.5,-s*1.57);for(let i=0;i<8;i++){if(i==6)continue;const a=i/8*6.283;Z.put('MarketStand_1',Math.cos(a)*15,cy+Math.sin(a)*15,-a-1.57,1.3,{fit:.8})}ban(3,z0+6);ban(-4,z0+42);ban(4,z0+92);coin(0,2.7,z0+60);coin(4,2.7,z0+120);Z.done();return Z}
export async function build(step){mats();const F=[farm,market,park,stage,party,floor,bearHome,street];for(let i=0;i<=LZ;i++){step(.15+i*.09,'正在蓋'+ZONES[i].n);await new Promise(r=>setTimeout(r));zg.push(F[i]())}
  A.doors=ZONES.slice(0,LZ).map((_,i)=>i).map(i=>{const z=ZONES[i].z1,g=new THREE.Group();for(const s of[-1,1]){const d=new THREE.Group();const m=E(B(2.95,4,.3),M.wood,s*-1.47,2,0);d.add(m);for(const y of[.8,3.1])d.add(E(B(2.7,.35,.4),M.c[2],s*-1.47,y,0));d.add(E(S(.18),M.c[0],s*-2.6,2,-.25));d.position.x=s*2.98;g.add(d);g['d'+(s>0?1:0)]=d}g.position.set(0,0,z+.6);zg[i].g.add(g);return{g,z,c:phys.add({x0:-3,x1:3,y0:0,y1:4,z0:z+.3,z1:z+.9}),open:false,y:0}});
  A.blocks=A.gates.map((z,i)=>({z,open:false,c:phys.add({x0:-7.5,x1:7.5,y0:0,y1:60,z0:z-1.6,z1:z+1.6})}));
  step(.88,'正在叫動物起床');await new Promise(r=>setTimeout(r));for(let i=0;i<LZ;i++)nav.push(new Nav(-32,ZONES[i].z0,32,ZONES[i].z1,phys,.75))}
export const zoneAt=z=>{for(let i=LZ;i>0;i--)if(z>=ZONES[i].z0-9)return i;return 0};export {M};
