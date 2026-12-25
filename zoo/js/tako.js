// 章魚燒：金黃小球＋醬汁、美乃滋、海苔粉、柴魚片（一整顆合成一個模型）
import {THREE} from './core.js?v=fc4a16c2';
let F=null;export function takoG(){if(F)return F;const P=[],N=[],C=[],I=[],c=new THREE.Color(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),n=new THREE.Vector3();
 const add=(g,col,m)=>{g=(g.index?g:g).clone().applyMatrix4(m);const o=P.length/3,p=g.attributes.position,r=g.attributes.normal;c.setHex(col);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(r.getX(i),r.getY(i),r.getZ(i));C.push(c.r,c.g,c.b)}for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+o)};
 const M=(x,y,z,sx=1,sy=sx,sz=sx,Q=q.identity())=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),Q.clone(),new THREE.Vector3(sx,sy,sz));
 const on=(a,t,R)=>{n.set(Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t));return[n.clone().multiplyScalar(R),new THREE.Quaternion().setFromUnitVectors(up,n)]};
 add(new THREE.SphereGeometry(1,20,14),0xe09a45,M(0,0,0));for(let i=0;i<9;i++){const[p,Q]=on(i*2.4,1.7+(i%3)*.35,.97);add(new THREE.SphereGeometry(.2,8,5),0xb86f2a,M(p.x,p.y,p.z,1,.25,1,Q))}
 const cap=new THREE.SphereGeometry(1.05,20,8,0,6.2832,0,1.02),v=cap.attributes.position;for(let i=0;i<v.count;i++){const a=Math.atan2(v.getZ(i),v.getX(i));if(v.getY(i)<.62)v.setY(i,v.getY(i)-.12-.14*Math.sin(a*5))}cap.computeVertexNormals();add(cap,0x5a2c14,M(0,0,0));
 const box=new THREE.BoxGeometry(1,1,1);for(let k=-2;k<=2;k++)for(let j=-3;j<3;j++){const x=j*.2+.1,z=k*.24+(j%2?.05:-.05),r=Math.hypot(x,z);if(r>.8)continue;add(box,0xfff3cf,M(x,Math.sqrt(1.16-r*r)+.01,z,.23,.05,.07,new THREE.Quaternion().setFromEuler(new THREE.Euler(z*.9,j%2?.45:-.45,-x*.9))))}
 for(let i=0;i<14;i++){const[p,Q]=on(i*2.4+.7,.12+(i%5)*.18,1.1);add(box,0x3f9a45,M(p.x,p.y,p.z,.1,.03,.06,Q))}
 for(let i=0;i<4;i++){const[p,Q]=on(i*1.7+.3,.35,1.22);add(box,0xf0b98a,M(p.x,p.y,p.z,.4,.03,.2,Q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.7,i,.4)))))}
 F=new THREE.BufferGeometry();F.setAttribute('position',new THREE.Float32BufferAttribute(P,3));F.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));F.setAttribute('color',new THREE.Float32BufferAttribute(C,3));F.setIndex(I);return F}
