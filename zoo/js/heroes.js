// 玩家專用的精緻版方塊動物：外型、顏色、動作都和原版一樣，只把面細分、圓角與眼睛邊緣算成平滑曲線
import {THREE,MOBILE} from './core.js?v=d92abf93';
import {PETS} from './models-data.js?v=d92abf93';
import {partGeo,partMat,pmat} from './models.js?v=d92abf93';
const V3=THREE.Vector3,cache={};
// 細分一次（Loop 細分；顏色交界和開口邊用平滑曲線規則，所以眼睛會變圓）
function refine(m){const{P,F,UV}=m,n=P.length,E=new Map(),key=(a,b)=>a<b?a*65536*8+b:b*65536*8+a;
  F.forEach((f,i)=>{for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],q=key(a,b);let e=E.get(q);if(!e)E.set(q,e={a:Math.min(a,b),b:Math.max(a,b),f:[],o:[]});e.f.push([i,k]);e.o.push(f[(k+2)%3])}});
  const nb=Array.from({length:n},()=>new Set()),cr=Array.from({length:n},()=>[]);
  for(const e of E.values()){nb[e.a].add(e.b);nb[e.b].add(e.a);let s=e.f.length!=2;if(!s){const[[i,k],[j,l]]=e.f,A=UV[i],B=UV[j],d=(x,y)=>Math.abs(A[x][0]-B[y][0])+Math.abs(A[x][1]-B[y][1]);const same=F[i][k]==F[j][l];s=d(k,same?l:(l+1)%3)>.02||d((k+1)%3,same?(l+1)%3:l)>.02}e.s=s;if(s){cr[e.a].push(e.b);cr[e.b].push(e.a)}}
  const Q=P.map((p,i)=>{const c=cr[i];if(c.length==2)return p.map((v,k)=>v*.75+(P[c[0]][k]+P[c[1]][k])*.125);if(c.length)return p.slice();const N=[...nb[i]],m=N.length;if(!m)return p.slice();const w=.375+.25*Math.cos(2*Math.PI/m),b=(.625-w*w)/m;return p.map((v,k)=>v*(1-m*b)+N.reduce((s,j)=>s+P[j][k],0)*b)});
  for(const e of E.values()){e.i=Q.length;const A=P[e.a],B=P[e.b];Q.push(e.s?A.map((v,k)=>(v+B[k])/2):A.map((v,k)=>(v+B[k])*.375+(P[e.o[0]][k]+P[e.o[1]][k])*.125))}
  const F2=[],U2=[],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];F.forEach((f,i)=>{const u=UV[i],x=E.get(key(f[0],f[1])).i,y=E.get(key(f[1],f[2])).i,z=E.get(key(f[2],f[0])).i,ux=mid(u[0],u[1]),uy=mid(u[1],u[2]),uz=mid(u[2],u[0]);F2.push([f[0],x,z],[x,f[1],y],[z,y,f[2]],[x,y,z]);U2.push([u[0],ux,uz],[ux,u[1],uy],[uz,uy,u[2]],[ux,uy,uz])});return{P:Q,F:F2,UV:U2}}
// 身體：由原本的各個平面組成，用平滑最大值把稜角算圓，平面部分維持原樣
function solid(P,F){const pl=[],lo=[9,9,9],hi=[-9,-9,-9];for(const f of F)for(const q of f)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[q][k]);hi[k]=Math.max(hi[k],P[q][k])}const c=lo.map((v,k)=>(v+hi[k])/2),a=new V3(),b=new V3(),e=new V3();
  for(const f of F){a.fromArray(P[f[0]]);b.fromArray(P[f[1]]).sub(a);e.fromArray(P[f[2]]).sub(a);const n=b.clone().cross(e);if(n.length()<1e-6)continue;n.normalize();let d=n.x*(a.x-c[0])+n.y*(a.y-c[1])+n.z*(a.z-c[2]);if(d<0)continue;const o=pl.find(q=>q.n.dot(n)>.985);if(o){if(d>o.d)o.d=d}else pl.push({n,d})}
  const K=27,sm=(x,y,z,t)=>{let q=0;for(const o of pl)q+=Math.exp(K*(t*(o.n.x*x+o.n.y*y+o.n.z*z)-o.d));return q-1};
  return{c,old:(x,y,z)=>{let t=9;for(const o of pl){const v=o.n.x*x+o.n.y*y+o.n.z*z;if(v>1e-4)t=Math.min(t,o.d/v)}return t},
    now:(x,y,z)=>{let a=.05,b=2;for(let i=0;i<22;i++){const m=(a+b)/2;if(sm(x,y,z,m)>0)b=m;else a=m}return a},
    nrm:(x,y,z)=>{const n=new V3();for(const o of pl)n.addScaledVector(o.n,Math.exp(K*(o.n.x*x+o.n.y*y+o.n.z*z-o.d)));return n.normalize()}}}
function keepSize(m,k){const n=m.P.length,base=m.P.map(v=>v.slice());for(let r=0;r<3;r++){const t=refine(refine(m));for(let q=0;q<n;q++)for(let j=0;j<3;j++)m.P[q][j]+=(base[q][j]-t.P[q][j])*k}return m}
const base={};
function fine(sp,i,lv){const k=sp+i+'_'+lv;if(cache[k])return cache[k];const g=partGeo(sp,i),p=g.attributes.position,u=g.attributes.uv,ix=g.index.array,W=new Map(),P=[],id=[];for(let q=0;q<p.count;q++){const v=[p.getX(q),p.getY(q),p.getZ(q)],s=v.map(x=>Math.round(x*700)).join()+(sp=='tiger'&&u.getX(q)>.9?'k':'');if(!W.has(s)){W.set(s,P.length);P.push(v)}id.push(W.get(s))}
  const F=[],UV=[];for(let q=0;q<ix.length;q+=3){const f=[id[ix[q]],id[ix[q+1]],id[ix[q+2]]];if(f[0]==f[1]||f[1]==f[2]||f[0]==f[2])continue;F.push(f);UV.push([0,1,2].map(j=>[u.getX(ix[q+j]),u.getY(ix[q+j])]))}
  // 拆成一塊一塊（身體、眼白、眼珠、鼻子…）
  const pa=P.map((_,q)=>q),fd=q=>{while(pa[q]!=q)q=pa[q]=pa[pa[q]];return q};for(const f of F){pa[fd(f[0])]=fd(f[1]);pa[fd(f[1])]=fd(f[2])}const G=new Map();F.forEach((f,q)=>{const r=fd(f[0]);if(!G.has(r))G.set(r,[]);G.get(r).push(q)});
  const comps=[...G.values()].map(l=>{const M=new Map(),c={P:[],F:[],UV:[]};for(const q of l){c.F.push(F[q].map(v=>{if(!M.has(v)){M.set(v,c.P.length);c.P.push(P[v].slice())}return M.get(v)}));c.UV.push(UV[q])}let lo=[9,9,9],hi=[-9,-9,-9];for(const v of c.P)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k])}c.v=(hi[0]-lo[0])*(hi[1]-lo[1])*(hi[2]-lo[2])*(sp=='tiger'&&c.UV[0][0][0]>.9?.001:1);return c}).sort((a,b)=>b.v-a.v);
  const op=[],on=[],ou=[],oi=[],isB=PETS[sp].p[i][0]=='body';let S=null;
  comps.forEach((c,ci)=>{let m=c,L=lv,sn=null;if(isB&&ci==0){const own=sp!='tiger';if(own)base[sp]=S=solid(c.P,c.F);else{fine('dog',PETS.dog.p.findIndex(q=>q[0]=='body'),lv);S=base.dog}
      for(const v of c.P){const x=v[0]-S.c[0],y=v[1]-S.c[1],z=v[2]-S.c[2],l=Math.hypot(x,y,z)||1;v[3]=l/S.old(x/l,y/l,z/l)}L=MOBILE?3:4;m=c;for(let r=0;r<L;r++)m=refine(m);m={...m,P:m.P.map(v=>{const x=v[0]-S.c[0],y=v[1]-S.c[1],z=v[2]-S.c[2],l=Math.hypot(x,y,z)||1,t=(own?1:v[3])*S.now(x/l,y/l,z/l)/l;return[x*t+S.c[0],y*t+S.c[1],z*t+S.c[2]]})};if(own)sn=v=>S.nrm(v[0]-S.c[0],v[1]-S.c[1],v[2]-S.c[2])}
    else if(S){let mn=9,mx=0;for(const v of c.P){const x=v[0]-S.c[0],y=v[1]-S.c[1],z=v[2]-S.c[2],l=Math.hypot(x,y,z)||1,q=l/S.old(x/l,y/l,z/l);v[3]=q;mn=Math.min(mn,q);mx=Math.max(mx,q)}const big=sp=='tiger'&&mn<1.005&&mx>1.05&&c.UV[0][0][0]>.9,decal=big||mn>.95&&mx<1.09;m=keepSize(c,decal?.5:.35);for(let r=0;r<L;r++)m=refine(m);m={...m,P:m.P.map(v=>{const x=v[0]-S.c[0],y=v[1]-S.c[1],z=v[2]-S.c[2],l=Math.hypot(x,y,z)||1,X=x/l,Y=y/l,Z=z/l,n=S.now(X,Y,Z),t=big?(1+(v[3]-1)*1.3-.014)*n/l:decal?Math.max(v[3],1.003)*n/l:1+(n/S.old(X,Y,Z)-1)*Math.max(0,1-Math.abs(v[3]-1)*2.2);return[x*t+S.c[0],y*t+S.c[1],z*t+S.c[2]]})}}
    else{m=keepSize(c,.3);for(let r=0;r<L;r++)m=refine(m)}
    const N=m.P.map(()=>new V3());if(sn)m.P.forEach((v,q)=>N[q]=sn(v));else{const a=new V3(),b=new V3(),e=new V3();for(const f of m.F){a.fromArray(m.P[f[0]]);b.fromArray(m.P[f[1]]).sub(a);e.fromArray(m.P[f[2]]).sub(a);b.cross(e);for(const q of f)N[q].add(b)}N.forEach(v=>v.normalize())}
    const M=new Map();m.F.forEach((f,q)=>f.forEach((v,j)=>{const w=m.UV[q][j],s=v+'_'+Math.round(w[0]*4096)+'_'+Math.round(w[1]*4096);let t=M.get(s);if(t===undefined){M.set(s,t=op.length/3);op.push(m.P[v][0],m.P[v][1],m.P[v][2]);on.push(N[v].x,N[v].y,N[v].z);ou.push(...w)}oi.push(t)}))});
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(op,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(on,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(ou,2));o.setIndex(oi);return cache[k]=o}
// 柔和的光澤和邊緣亮光；stencil 讓發光外框不會蓋到身體
const mat=new THREE.MeshStandardMaterial({map:pmat.map,roughness:.5,stencilWrite:true,stencilRef:1,stencilZPass:THREE.ReplaceStencilOp});mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat rf=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);totalEmissiveRadiance+=(diffuseColor.rgb*.7+.08)*rf*.45+diffuseColor.rgb*.05;')};
const glowM=c=>new THREE.ShaderMaterial({side:THREE.BackSide,stencilWrite:true,stencilFunc:THREE.NotEqualStencilFunc,stencilRef:1,uniforms:{c:{value:new THREE.Color(c)}},vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*.055*(1.+max(0.,-p.z-6.)*.075);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
const LV=MOBILE?2:3,lvl=(sp,i)=>PETS[sp].p[i][6]/3>120?Math.min(LV,2):LV;
export const tris=sp=>PETS[sp].p.reduce((s,_,i)=>s+fine(sp,i,lvl(sp,i)).index.count/3,0);
export function hero(sp,color,glow){const g=new THREE.Group(),om=glow?glowM(color):null,L=[];g.rotation.order='YXZ';PETS[sp].p.forEach((_,i)=>{const geo=fine(sp,i,lvl(sp,i)),h=new THREE.Group();h.matrixAutoUpdate=false;const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.renderOrder=1;h.add(m);if(om){const o=new THREE.Mesh(geo,om);o.renderOrder=2;h.add(o)}g.add(h);L.push(h)});
  g.pose=(a,t)=>L.forEach((h,i)=>{partMat(sp,a,t,i,h.matrix);h.matrixWorldNeedsUpdate=true});g.pose('idle',0);g.updateMatrixWorld(true);g.top=Math.max(1.5,new THREE.Box3().setFromObject(L[0].parent).max.y);g.free=()=>om?.dispose();return g}
export function heroPaw(sp,s){const P=PETS[sp].p,f=n=>P.findIndex(p=>p[0]==n);let k=f(s<0?'leg-front-right':'leg-front-left');if(k<0)k=f(s<0?'leg-right':'leg-left');if(k<0)k=1;const g=new THREE.Group(),m=new THREE.Mesh(fine(sp,k,3),mat);m.scale.setScalar(.6);g.add(m);return g}
