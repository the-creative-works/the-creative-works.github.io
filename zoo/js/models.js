// 小鎮模型（頂點色）和動物群（一次畫完所有動物）
import {THREE,b64,clamp} from './core.js?v=ffb3fbd3';
import {PETTEX,PETS,STATIC,DATA} from './models-data.js?v=ffb3fbd3';
const bin=b64(DATA).buffer,cache={};const lin=[];for(let i=0;i<256;i++){const c=i/255;lin.push(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)}
export const vmat=new THREE.MeshLambertMaterial({vertexColors:true});
export const info=n=>{const m=STATIC[n];return{x0:m[5][0],x1:m[6][0],z0:m[5][2],z1:m[6][2],h:m[6][1]-m[5][1]}};
export function geo(n,roof){const k=n+(roof||'');if(cache[k])return cache[k];const[po,nc,nv,io,ni,lo,hi]=STATIC[n];const p=new Uint16Array(bin,po,nv*3),a=new Uint8Array(bin,nc,nv*8),s=new Int8Array(bin,nc,nv*8),ix=new Uint16Array(bin,io,ni);
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),Cc=new Float32Array(nv*3),R=new THREE.Color(roof||0xff6b5e);for(let i=0;i<nv;i++){for(let j=0;j<3;j++){P[i*3+j]=lo[j]+p[i*3+j]/65535*(hi[j]-lo[j]);N[i*3+j]=s[i*8+j]/127}P[i*3+1]-=lo[1];const r=a[i*8+4],g=a[i*8+5],b=a[i*8+6];if(r==255&&g==0&&b==255){Cc[i*3]=R.r;Cc[i*3+1]=R.g;Cc[i*3+2]=R.b}else{Cc[i*3]=lin[r];Cc[i*3+1]=lin[g];Cc[i*3+2]=lin[b]}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(Cc,3));g.setIndex(new THREE.BufferAttribute(ix.slice(),1));return cache[k]=g}
// ---- 動物 ----
const im=new Image(),ptex=new THREE.Texture(im);ptex.colorSpace=THREE.SRGBColorSpace;ptex.flipY=false;im.onload=()=>ptex.needsUpdate=true;im.src=PETTEX;export const pmat=new THREE.MeshLambertMaterial({map:ptex});
export const texReady=()=>im.decode?.().catch(()=>{});
export const SP=Object.keys(PETS);const FR=16,pg={};
export function partGeo(sp,i){const k=sp+i;if(pg[k])return pg[k];const[,po,no,uo,nv,io,ni,lo,hi]=PETS[sp].p[i];const p=new Uint16Array(bin,po,nv*3),n=new Int8Array(bin,no,nv*3),u=new Uint16Array(bin,uo,nv*2);const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2);for(let q=0;q<nv*3;q++){P[q]=lo[q%3]+p[q]/65535*(hi[q%3]-lo[q%3]);N[q]=n[q]/127}for(let q=0;q<nv*2;q++)U[q]=u[q]/65535;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin,io,ni).slice(),1));return pg[k]=g}
const an=(sp,a)=>{const q=PETS[sp].a[a];return q.d||(q.d=new Int16Array(bin,q[0],FR*PETS[sp].p.length*12))};
const mB=new THREE.Matrix4(),mP=new THREE.Matrix4(),mO=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),v=new THREE.Vector3(),sc=new THREE.Vector3();
export function partMat(sp,a,t,i,out){const A=PETS[sp].a[a],d=an(sp,a),n=PETS[sp].p.length,f=((t/A[1])%1+1)%1*FR,k0=Math.floor(f)%FR,k1=(k0+1)%FR,w=f-Math.floor(f),o0=(k0*n+i)*12,o1=(k1*n+i)*12,E=out.elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++)E[c*4+r]=(d[o0+r*4+c]*(1-w)+d[o1+r*4+c]*w)/8192;E[3]=E[7]=E[11]=0;E[15]=1;return out}
// 每隻動物：{sp,x,y,z,yaw,s,a(動作),t,sp速度...}
export class Crowd{constructor(scene,max=190){let nv=0,ni=0;for(const s of SP)for(const p of PETS[s].p){nv+=p[4];ni+=p[6]}this.m=new THREE.BatchedMesh(max*7,nv,ni,pmat);this.m.perObjectFrustumCulled=false;this.m.sortObjects=false;this.m.frustumCulled=false;this.m.castShadow=true;this.m.receiveShadow=true;this.id={};for(const s of SP)PETS[s].p.forEach((p,i)=>this.id[s+i]=this.m.addGeometry(partGeo(s,i)));scene.add(this.m);this.l=[];this.fr=new THREE.Frustum();
    this.bl=new THREE.InstancedMesh(new THREE.CircleGeometry(.62,14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x1a3a20,transparent:true,opacity:.28,depthWrite:false}),max);this.bl.frustumCulled=false;scene.add(this.bl)}
  add(sp,x=0,z=0,o={}){const a={sp,x,y:0,z,yaw:0,s:1,a:'idle',t:Math.random()*2,rate:1,vis:true,sx:1,rx:0,rz:0,...o};a.i=PETS[sp].p.map((_,i)=>{const id=this.m.addInstance(this.id[sp+i]);this.m.setVisibleAt(id,false);return id});this.l.push(a);return a}
  remove(a){const k=this.l.indexOf(a);if(k<0)return;this.l.splice(k,1);for(const i of a.i)this.m.deleteInstance(i)}
  update(dt,cam,shadow){mO.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.fr.setFromProjectionMatrix(mO);const sp=this._s||(this._s=new THREE.Sphere());let nb=0;const cx=cam.position.x,cz=cam.position.z;
    for(const a of this.l){a.t+=dt*a.rate;const d=Math.hypot(a.x-cx,a.z-cz);sp.center.set(a.x,a.y+.7*a.s,a.z);sp.radius=1.3*a.s;const on=a.vis&&!(d<4&&!a.rid&&this.hide?.(a,cx,cam.position.y,cz))&&d<(a.far||95)&&(this.fr.intersectsSphere(sp)||(shadow&&d<14));
      if(on!==a.on){a.on=on;for(const i of a.i)this.m.setVisibleAt(i,on&&!a.ghost)}if(!on)continue;
      e.set(a.rx,a.yaw,a.rz);q.setFromEuler(e);sc.set(a.s*(2-a.sx),a.s*a.sx,a.s*(2-a.sx));if(a.piv){v.set(0,a.piv*a.s,0).applyQuaternion(q);v.set(a.x-v.x,a.y+a.piv*a.s-v.y,a.z-v.z)}else v.set(a.x,a.y,a.z);mB.compose(v,q,sc);for(let i=0;i<a.i.length;i++){partMat(a.sp,a.a,a.t,i,mP);mO.multiplyMatrices(mB,mP);this.m.setMatrixAt(a.i[i],mO)}
      if(!shadow&&d<45){mO.makeScale(a.s,1,a.s);mO.setPosition(a.x,(a.gy||0)+.03,a.z);this.bl.setMatrixAt(nb++,mO)}}
    this.bl.count=nb;this.bl.visible=nb>0;this.bl.instanceMatrix.needsUpdate=true}
}
// 單獨一隻（選單、手部）
export function solo(sp){const g=new THREE.Group();g.parts=PETS[sp].p.map((p,i)=>{const m=new THREE.Mesh(partGeo(sp,i),pmat);m.matrixAutoUpdate=false;m.castShadow=true;g.add(m);return m});g.pose=(a,t)=>g.parts.forEach((m,i)=>{partMat(sp,a,t,i,m.matrix);m.matrixWorldNeedsUpdate=true});g.pose('idle',0);return g}
// 玩家外圍的發光框：把模型沿法線往外推、只畫背面
const glowM=c=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:new THREE.Color(c)},w:{value:.075}},vertexShader:'uniform float w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*w*(1.+max(0.,-p.z-6.)*.07);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
export function outline(sp,color){const g=solo(sp),m=glowM(color);for(const p of g.parts){p.material=m;p.castShadow=false}g.mat=m;return g}
export const partIndex=(sp,n)=>PETS[sp].p.findIndex(p=>p[0]==n);
