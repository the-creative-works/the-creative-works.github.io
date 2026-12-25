// 浣熊的臉：黑眼罩、白眉毛、白嘴巴、黑鼻子。套在灰色的身體上，跟貓熊分得出來
import {THREE} from './core.js?v=243c7c56';
export const RGRAY=new THREE.Color(1.75,1.62,1.55);
let F=null;export function raccoonFace(){if(F)return F;const P=[],N=[],C=[],I=[],c=new THREE.Color(),add=(g,col,x,y,z,sx=1,sy=1,sz=1,rz=0)=>{g=g.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,rz)),new THREE.Vector3(sx,sy,sz)));const o=P.length/3,p=g.attributes.position,n=g.attributes.normal,ix=g.index;c.setHex(col);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c.r,c.g,c.b)}for(let i=0;i<ix.count;i++)I.push(ix.getX(i)+o)};
 const s=new THREE.SphereGeometry(1,18,12);
 for(const k of[-1,1]){add(s,0x1f1b20,k*.33,.93,.6,.34,.25,.13,-k*.28);add(s,0x1f1b20,k*.6,.84,.5,.17,.19,.17,-k*.4);add(s,0xfffdf6,k*.33,1.21,.61,.27,.075,.08,-k*.22);add(s,0xffffff,k*.29,.95,.7,.135,.15,.06);add(s,0x120d14,k*.27,.94,.745,.078,.095,.04);add(s,0xffffff,k*.27+.03,.985,.782,.026,.03,.014);add(s,0xfffdf6,k*.5,.6,.55,.2,.13,.14,k*.3)}
 add(s,0x1f1b20,0,.92,.63,.14,.12,.07);add(s,0xfffdf6,0,.63,.68,.27,.19,.18);add(s,0x120d14,0,.72,.86,.085,.06,.05);add(s,0x4a4146,0,1.32,.55,.1,.2,.1);
 F=new THREE.BufferGeometry();F.setAttribute('position',new THREE.Float32BufferAttribute(P,3));F.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));F.setAttribute('color',new THREE.Float32BufferAttribute(C,3));F.setIndex(I);return F}
export const faceMat=()=>new THREE.MeshLambertMaterial({vertexColors:true});
export const tailMat=(tex)=>new THREE.MeshLambertMaterial({map:tex(8,64,c=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#262126':'#b9afaa';c.fillRect(0,i*8,8,8)}})});
export const tailGeo=()=>new THREE.CapsuleGeometry(.24,.95,6,16).rotateX(-.95).translate(0,.7,-1);
