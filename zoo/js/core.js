// 基礎工具：亂數、貼圖、食物與車子模型、碰撞、尋路
import * as THREE from 'three';
import {TEX,MODELS,BIN} from './kit-data.js?v=f33d9228';
export {THREE};
export const MOBILE=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent);
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export function rng(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function hash(str){let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return h>>>0}
export const pick=(r,a)=>a[Math.floor(r()*a.length)];
export function shuffle(r,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
export const FONT='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';

export const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
export const glow=(c,k=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)});

// ---- canvas 貼圖 ----
export function tex(w,h,fn,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(!o.clamp)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MOBILE?2:8;return t}
export function noise(g,w,h,n,cols,s0,s1,a=.15,r=Math.random){for(let i=0;i<n;i++){g.globalAlpha=a*r();g.fillStyle=cols[Math.floor(r()*cols.length)];const s=s0+r()*(s1-s0);g.fillRect(r()*w,r()*h,s,s)}g.globalAlpha=1}
export function stains(g,w,h,n,col,r=Math.random){for(let i=0;i<n;i++){const x=r()*w,y=r()*h,q=20+r()*90,G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,col);G.addColorStop(.7,col);G.addColorStop(1,'transparent');g.globalAlpha=.05+r()*.13;g.fillStyle=G;for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.save();g.translate(ox,oy);g.fillRect(x-q,y-q,q*2,q*2);g.restore()}}g.globalAlpha=1}
// 自動排版：放不下就縮小字級；標點不放行首；最後一行不留孤字
const NOHEAD='，。！？）」、：；…～—!?)',NOTAIL='（「';
function wrap(g,t,mw){const out=[];for(const p of t.split('\n')){const cm=[...p].findIndex(c=>'，。！？'.includes(c));if(cm>1&&cm<p.length-3&&g.measureText(p).width>mw){const A=p.slice(0,cm+1),B=p.slice(cm+1);if(g.measureText(A).width<=mw&&g.measureText(B).width<=mw){out.push(A,B);continue}}let l='';const ls=[];for(const ch of p){if(l&&g.measureText(l+ch).width>mw&&!NOHEAD.includes(ch)){let c='';if(NOTAIL.includes(l.at(-1))){c=l.at(-1);l=l.slice(0,-1)}ls.push(l);l=c+ch}else l+=ch}ls.push(l);
    if(ls.length>1&&ls.at(-1).length<3){const n=ls.length,q=[...ls.join('')],m=Math.ceil(q.length/n);const r=[];let c='';for(const ch of q){if(c.length>=m&&r.length<n-1&&!NOHEAD.includes(ch)){r.push(c);c=ch}else c+=ch}r.push(c);if(r.every(x=>g.measureText(x).width<=mw*1.02))ls.splice(0,n,...r)}out.push(...ls)}return out}
export function fitText(g,t,x,y,mw,mh,size,stroke){const F=s=>g.font=`900 ${s}px ${FONT}`,wide=ls=>Math.max(...ls.map(l=>g.measureText(l).width));let S=size,ls=null;
  if(t.includes('\n'))for(let s=size;s>=size*.55;s-=2){F(s);const q=t.split('\n');if(wide(q)<=mw&&q.length*s*1.2<=mh){S=s;ls=q;break}}
  if(!ls)for(let s=size;s>=12;s-=2){F(s);const q=wrap(g,t,mw);S=s;ls=q;if(wide(q)<=mw*1.02&&q.length*s*1.2<=mh)break}
  F(S);const lh=S*1.2;let yy=y-(ls.length-1)*lh/2;if(stroke){g.strokeStyle=stroke;g.lineWidth=S/6;g.lineJoin='round'}for(const l of ls){if(stroke)g.strokeText(l,x,yy);g.fillText(l,x,yy);yy+=lh}return{S,ls}}
export const LABELS=[];
export function label(t,o={}){const{w=512,h=128,bg='#fff',fg='#222',size=64,border}=o;return tex(w,h,g=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}if(border){g.strokeStyle=border;g.lineWidth=12;g.strokeRect(6,6,w-12,h-12)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const r=fitText(g,t,w/2,h/2,w-(border?52:28),h-(border?34:10),size,o.stroke);if(LABELS.length<400)LABELS.push({t,o,c:g.canvas,...r})},{clamp:1})}
export function sprite(t,o={}){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:label(t,{bg:null,fg:'#fff',stroke:'#000',...o}),transparent:true,depthTest:o.depth!==false,fog:false,toneMapped:false}));const s=o.scale||1;m.scale.set(s*(o.w||512)/(o.h||128),s,1);return m}

// ---- 模型包 ----
const bin=b64(BIN),texs={},mats={},geos={};
for(const k in TEX){const i=new Image();const t=new THREE.Texture(i);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;i.onload=()=>t.needsUpdate=true;i.src=TEX[k];texs[k]=t}
export function kitMat(k){return mats[k]||(mats[k]=lam(0xffffff,{map:texs[k]}))}
export function kitGeo(n){if(geos[n])return geos[n];const[k,o,nv,io,ni,lo,hi]=MODELS[n];const dv=bin.buffer;
  const p=new Uint16Array(dv,o,nv*3),u=new Uint16Array(dv,o+nv*6,nv*2),no=new Int8Array(dv,o+nv*10,nv*3),ix=new Uint16Array(dv,io,ni);
  const P=new Float32Array(nv*3),U=new Float32Array(nv*2),N=new Float32Array(nv*3);
  for(let i=0;i<nv;i++){for(let a=0;a<3;a++){P[i*3+a]=lo[a]+p[i*3+a]/65535*(hi[a]-lo[a]);N[i*3+a]=no[i*3+a]/127}P[i*3+1]-=lo[1];U[i*2]=u[i*2]/65535;U[i*2+1]=u[i*2+1]/65535}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(ix.slice(),1));
  return geos[n]=g}
export const kitInfo=n=>{const m=MODELS[n];return{atlas:m[0],x0:m[5][0],x1:m[6][0],z0:m[5][2],z1:m[6][2],h:m[6][1]-m[5][1]}};
export function kitMesh(n,s=1){const m=new THREE.Mesh(kitGeo(n),kitMat(MODELS[n][0]));m.scale.setScalar(s);return m}

// ---- 盒子合併器（以世界尺寸鋪貼圖）----
export class Boxes{constructor(){this.p=[];this.n=[];this.u=[];this.i=[]}
  add(x0,y0,z0,x1,y1,z1,ts=1,skip=''){
    const F=[['x+',[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],['x-',[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],['y+',[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],['y-',[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]],['z+',[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]],['z-',[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]]];
    for(const[k,a,b,c,d,n]of F){if(skip.includes(k))continue;const o=this.p.length/3;for(const v of[a,b,c,d]){this.p.push(...v);this.n.push(...n);if(n[1])this.u.push(v[0]/ts,-v[2]/ts);else if(n[0])this.u.push(-v[2]*n[0]/ts,v[1]/ts);else this.u.push(v[0]*n[2]/ts,v[1]/ts)}this.i.push(o,o+1,o+2,o,o+2,o+3)}}
  mesh(mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setIndex(this.i);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=true;return m}}

// ---- 碰撞 ----
export class Phys{constructor(){this.g=new Map();this.all=[]}
  add(c){c.on=true;this.all.push(c);for(let i=Math.floor(c.x0/4);i<=Math.floor(c.x1/4);i++)for(let j=Math.floor(c.z0/4);j<=Math.floor(c.z1/4);j++){const k=i*10000+j;(this.g.get(k)||this.g.set(k,[]).get(k)).push(c)}return c}
  near(x,z,r,out=[]){out.length=0;for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)for(let j=Math.floor((z-r)/4);j<=Math.floor((z+r)/4);j++){const a=this.g.get(i*10000+j);if(a)for(const c of a)if(c.on&&!out.includes(c))out.push(c)}return out}
  // 線段是否被擋住；回傳最近的比例 (1 = 沒擋)
  ray(ax,ay,az,bx,by,bz,minH=0,minW=0){const dx=bx-ax,dy=by-ay,dz=bz-az;let best=1;const seen=this._s||(this._s=new Set());seen.clear();
    const len=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(len/2));
    for(let s=0;s<=n;s++){const a=this.g.get(Math.floor((ax+dx*s/n)/4)*10000+Math.floor((az+dz*s/n)/4));if(!a)continue;
      for(const c of a){if(!c.on||c.ghost||c.sky||seen.has(c)||c.y1-c.y0<minH||Math.max(c.x1-c.x0,c.z1-c.z0)<minW)continue;seen.add(c);let t0=0,t1=best;
        const T=(o,d,l,h)=>{if(Math.abs(d)<1e-7)return o>=l&&o<=h;let a=(l-o)/d,b=(h-o)/d;if(a>b){const q=a;a=b;b=q}if(a>t0)t0=a;if(b<t1)t1=b;return t0<=t1};
        if(T(ax,dx,c.x0,c.x1)&&T(ay,dy,c.y0,c.y1)&&T(az,dz,c.z0,c.z1)&&t0<best)best=t0}}return best}
  // 角色移動：回傳是否著地
  move(b,dx,dy,dz){const wasG=b.ground,near=this.near(b.x,b.z,1.6,this._n||(this._n=[]));const R=b.r,H=b.h;
    const hit=(x,y,z)=>{for(const c of near)if(!c.ghost&&x+R>c.x0&&x-R<c.x1&&z+R>c.z0&&z-R<c.z1&&y+H>c.y0+.001&&y<c.y1-.001)return c;return null};
    const st=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.2));let bump=false;
    for(let i=0;i<st;i++)for(const ax of['x','z']){const d=(ax=='x'?dx:dz)/st;if(!d)continue;const nx=ax=='x'?b.x+d:b.x,nz=ax=='z'?b.z+d:b.z;const c=hit(nx,b.y,nz);
      if(!c){b.x=nx;b.z=nz}else if(c.y1-b.y<.46&&b.ground&&!hit(nx,c.y1+.002,nz)){b.x=nx;b.z=nz;b.y=c.y1+.002}else bump=true}
    b.ground=false;let ny=b.y+dy;const c=hit(b.x,ny,b.z);if(c){if(dy<=0){ny=c.y1;b.ground=true}else ny=c.y0-H-.002;b.vy=0}
    {const f=this.floor?this.floor(b.x,b.z):undefined;if(f===undefined){if(ny<=0){ny=0;b.vy=0;b.ground=true}}else if(ny<=f||wasG&&dy<=0&&ny-f<.32){ny=f;b.vy=0;b.ground=true}}b.y=ny;return bump}
}

// ---- 尋路網格 ----
export class Nav{constructor(x0,z0,x1,z1,phys,infl,res=.5){this.x0=x0;this.z0=z0;this.res=res;this.w=Math.ceil((x1-x0)/res);this.h=Math.ceil((z1-z0)/res);this.b=new Uint8Array(this.w*this.h);
    for(const c of phys.all){if(c.y1<.5||c.y0>1.6||c.ghost)continue;const a=Math.max(0,Math.ceil((c.x0-infl-x0)/res-.5)),b=Math.min(this.w-1,Math.floor((c.x1+infl-x0)/res-.5)),d=Math.max(0,Math.ceil((c.z0-infl-z0)/res-.5)),e=Math.min(this.h-1,Math.floor((c.z1+infl-z0)/res-.5));for(let j=d;j<=e;j++)for(let i=a;i<=b;i++)this.b[j*this.w+i]=1}
    this.d=new Uint16Array(this.w*this.h);this.q=new Int32Array(this.w*this.h);this.goal=-1}
  idx(x,z){return clamp(Math.floor((z-this.z0)/this.res),0,this.h-1)*this.w+clamp(Math.floor((x-this.x0)/this.res),0,this.w-1)}
  free(i){if(!this.b[i])return i;const w=this.w,x=i%w,y=i/w|0;for(let r=1;r<9;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!=r)continue;const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<w&&Y<this.h&&!this.b[Y*w+X])return Y*w+X}return i}
  pos(i){return[this.x0+(i%this.w+.5)*this.res,this.z0+((i/this.w|0)+.5)*this.res]}
  flow(x,z){const g=this.free(this.idx(x,z));if(g===this.goal)return;this.goal=g;const{d,q,b,w,h}=this;d.fill(65535);let a=0,e=0;q[e++]=g;d[g]=0;while(a<e){const i=q[a++],n=d[i]+1,X=i%w;if(X>0&&!b[i-1]&&d[i-1]>n){d[i-1]=n;q[e++]=i-1}if(X<w-1&&!b[i+1]&&d[i+1]>n){d[i+1]=n;q[e++]=i+1}if(i>=w&&!b[i-w]&&d[i-w]>n){d[i-w]=n;q[e++]=i-w}if(i<w*(h-1)&&!b[i+w]&&d[i+w]>n){d[i+w]=n;q[e++]=i+w}}}
  clear(ax,az,bx,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/(this.res*.5));for(let i=0;i<=n;i++)if(this.b[this.idx(ax+(bx-ax)*i/n,az+(bz-az)*i/n)])return false;return true}
  // 往目標走的方向
  dir(x,z,gx,gz){if(this.clear(x,z,gx,gz)){const l=Math.hypot(gx-x,gz-z)||1;return[(gx-x)/l,(gz-z)/l]}
    this.flow(gx,gz);const s=this.free(this.idx(x,z)),{d,w,h,b}=this;let i=s;let p0=this.pos(s);if(this.b[this.idx(x,z)]){const q=this.idx(x,z),X=q%w,Y=q/w|0;let bs=1e9;for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const nx=X+a,ny=Y+c;if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=ny*w+nx;if(b[j]||d[j]==65535)continue;const sc=d[j]+Math.hypot(a,c)*1.6;if(sc<bs){bs=sc;p0=this.pos(j)}}const l=Math.hypot(p0[0]-x,p0[1]-z)||1;return[(p0[0]-x)/l,(p0[1]-z)/l]}
    if(d[i]==65535)return[0,0];let tgt=p0;for(let k=0;k<10;k++){let bi=i;const X=i%w,Y=i/w|0;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const nx=X+a,ny=Y+c;if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=ny*w+nx;if(b[j]||(a&&c&&(b[Y*w+nx]||b[ny*w+X])))continue;if(d[j]<d[bi])bi=j}if(bi==i)break;i=bi;const p=this.pos(i);if(!this.clear(x,z,p[0],p[1]))break;tgt=p}
    const l=Math.hypot(tgt[0]-x,tgt[1]-z);return l<.05?[0,0]:[(tgt[0]-x)/l,(tgt[1]-z)/l]}
  random(r=Math.random){for(let k=0;k<200;k++){const i=Math.floor(r()*this.b.length);if(!this.b[i]&&(this.goal<0||this.d[i]<65535))return this.pos(i)}return this.pos(0)}
}

export const E=(g,m,x=0,y=0,z=0,s)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);if(s)Array.isArray(s)?e.scale.set(...s):e.scale.setScalar(s);e.castShadow=true;return e};
export const S=(r,a=18,b=12)=>new THREE.SphereGeometry(r,a,b),B=(x,y,z)=>new THREE.BoxGeometry(x,y,z),C=(a,b,h,n=18)=>new THREE.CylinderGeometry(a,b,h,n);
