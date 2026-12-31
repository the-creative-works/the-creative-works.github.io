// 端珍奶過懸崖：三段橋接成一條路線（關卡和場景共用）。z 從這一區的入口算起
import {THREE,clamp,lerp} from './core.js?v=0501c624';
export const ZA=11,ZE=321,ZL=335,LR=.42;
const P=[[0,.12,10.4],[-6,.4,12.4],[-12.4,1,17],[-12,1.4,23.4],[-4.6,1.2,28],[4.6,1.2,30.4],[12.2,1.6,34],[12.4,1.4,40],[6.6,1,44.8],[0,.9,48.6],[0,.9,53.5],[0,.9,58.4]];
const wave=(z,n,gap,s,y0)=>{for(let i=0;i<n;i++){const x=s*(11.6+(i*37%5)*.35),q=z+i*gap,y=y0+Math.sin((i+.5)/n*Math.PI)*2.4+Math.sin(i*2.3)*.45;P.push([x,y,q-2.5],[x*1.03,y+.1,q+2.5]);s=-s}};
wave(66,8,15,1,1);P.push([0,1.1,178.6],[0,1.1,184],[0,1.1,189.4]);wave(196.6,9,14.5,-1,1.1);P.push([0,.12,ZE-.4]);
const crv=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)),false,'centripetal');crv.arcLengthDivisions=3000;
export const TL=crv.getLength();const N=1700,TP=crv.getSpacedPoints(N),TT=TP.map((p,i)=>{const a=TP[Math.max(0,i-1)],b=TP[Math.min(N,i+1)],l=a.distanceTo(b);return[(b.x-a.x)/l,(b.y-a.y)/l,(b.z-a.z)/l]});
export const at=s=>{const u=clamp(s/TL,0,1)*N,i=Math.min(N-1,Math.floor(u)),f=u-i,a=TP[i],b=TP[i+1],t=TT[i],q=TT[i+1],tx=lerp(t[0],q[0],f),ty=lerp(t[1],q[1],f),tz=lerp(t[2],q[2],f);return{x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),z:lerp(a.z,b.z,f),tx,ty,tz,yaw:Math.atan2(tx,tz)}};
export const sOf=(x,z)=>{let b=0,d=1e9;for(let i=0;i<=N;i++){const e=(TP[i].x-x)**2+(TP[i].z-z)**2;if(e<d){d=e;b=i}}return b/N*TL};
// ML 每一段的送達點、SS 每一段的起點、RP 休息石柱、PS 猴子會來搖的地方
export const MR=4.6,ML=[sOf(0,53.5),sOf(0,184),TL-1],SS=[.2,ML[0]+1.5,ML[1]+1.5],SEG=[[0,ML[0]-MR],[ML[0]+MR,ML[1]-MR],[ML[1]+MR,TL]],SAFE=1.7;
export const RP=[],PS=[],SUB=[];SEG.forEach(([a,b],k)=>{const n=k?5:3;for(let i=0;i<n;i++){SUB.push([a+(b-a)*i/n,a+(b-a)*(i+1)/n,k?Math.min(2,1+(i>2)+(k>1&&i>0&&i<3?0:0)):i]);if(i)RP.push(a+(b-a)*i/n);if(k||i)PS.push(a+(b-a)*(i+.55)/n)}});
export const stg=s=>s<=ML[0]+.01?0:s<=ML[1]+.01?1:2,sec=s=>(SUB.find(q=>s>=q[0]&&s<q[1])||[0,0,0])[2],mesa=s=>ML.slice(0,2).findIndex(m=>Math.abs(s-m)<MR),safe=s=>s<1.6||s>TL-2||mesa(s)>=0||RP.some(p=>Math.abs(s-p)<SAFE);
export const MS=PS.map((s,k)=>{const q=at(s),d=k%2?1:-1;return{s,x:q.x-Math.cos(q.yaw)*d*1.75,z:q.z+Math.sin(q.yaw)*d*1.75,y:q.y-.62,yaw:Math.atan2(Math.cos(q.yaw)*d,-Math.sin(q.yaw)*d)}});
// 懸崖的邊緣（逆時針一圈）
export const RIM=(()=>{const l=[],w=z=>25+Math.sin(z*.13)*1.9+Math.sin(z*.31+1)*1.3;for(let x=-24;x<=24;x+=4)l.push([x,ZA+(Math.abs(x)<5?0:Math.sin(x*1.7)*.8+.3)]);for(let z=ZA+7;z<ZE-4;z+=7)l.push([w(z),z]);for(let x=24;x>=-24;x-=4)l.push([x,ZE-(Math.abs(x)<5?0:Math.sin(x*1.3)*.8+.3)]);for(let z=ZE-7;z>ZA+4;z-=7)l.push([-w(z+40),z]);return l})();
export const inPit=(x,z)=>z>ZA+.1&&z<ZE-.1;
