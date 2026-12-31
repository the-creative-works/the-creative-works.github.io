// 大熊的枕頭迷宮：格子地圖（場景、大熊 AI、小地圖共用）。z 從這一區的入口算起
import {rng,shuffle} from './core.js?v=f33d9228';
export const CS=5,NC=10,NR=16,NX=18,X0=-25,ZM=13,ZX=ZM+NR*CS,ZL=105,WT=.62,WH=2.25;// NX 包含迷宮後面的逃生區兩排
export const N=NC*NX,id=(c,r)=>r*NC+c,cOf=i=>i%NC,rOf=i=>i/NC|0,cx=i=>X0+(cOf(i)+.5)*CS,cz=i=>ZM+(rOf(i)+.5)*CS;
export const cell=(x,z)=>{const c=Math.floor((x-X0)/CS),r=Math.floor((z-ZM)/CS);return c<0||r<0||c>=NC||r>=NX?-1:id(c,r)};
// wv[i]=這格左邊（x 小的那邊）有牆；wh[i]=這格前面（z 小的那邊）有牆
export const wv=new Uint8Array(N+NC),wh=new Uint8Array(N+NC),ROOMS=[[4,7,2,2],[1,3,2,2],[7,4,2,2],[1,11,2,2],[7,12,2,2]],IN=[1,4,8],OUT=[2,7];
{const r=rng(2024);wv.fill(1);wh.fill(1);const seen=new Set([id(4,7)]),st=[id(4,7)];const nb=i=>{const c=cOf(i),q=rOf(i),l=[];if(c>0)l.push([i-1,'v',i]);if(c<NC-1)l.push([i+1,'v',i+1]);if(q>0)l.push([i-NC,'h',i]);if(q<NR-1)l.push([i+NC,'h',i+NC]);return l};const cut=([,k,w])=>{(k=='v'?wv:wh)[w]=0};
  while(st.length){const i=st.at(-1),o=shuffle(r,nb(i).filter(q=>!seen.has(q[0])));if(!o.length){st.pop();continue}cut(o[0]);seen.add(o[0][0]);st.push(o[0][0])}
  const isW=q=>(q[1]=='v'?wv:wh)[q[2]];
  for(const[c,q,w,h]of ROOMS)for(let y=q;y<q+h;y++)for(let x=c;x<c+w;x++){if(x>c)wv[id(x,y)]=0;if(y>q)wh[id(x,y)]=0}
  // 打通大部分死路，到處都能繞圈逃跑；再多開幾個口
  for(let i=0;i<NR*NC;i++){const w=nb(i).filter(isW);if(nb(i).length-w.length<2&&r()<.86)cut(shuffle(r,w)[0])}for(let k=0;k<15;k++){const i=Math.floor(r()*NR*NC),w=nb(i).filter(isW);if(w.length>1)cut(shuffle(r,w)[0])}
  for(let c=0;c<NC;c++){wh[id(c,0)]=IN.includes(c)?0:1;wh[id(c,NR)]=OUT.includes(c)?0:1;wh[id(c,NR+1)]=0;for(const q of[NR,NR+1])if(c)wv[id(c,q)]=0}}
export const wallV=(c,r)=>c<=0||c>=NC||r<0||r>=NX||!!wv[id(c,r)],wallH=(c,r)=>c<0||c>=NC?true:r<=0?!!wh[id(c,0)]||r<0:r>=NX||!!wh[id(c,r)];
// 四面牆交會的角落有沒有柱子
export const post=(c,r)=>wallV(c,r)||r>0&&wallV(c,r-1)||wallH(c,r)||c>0&&wallH(c-1,r);
export const NB=[...Array(N)].map((_,i)=>{const c=cOf(i),r=rOf(i),l=[];if(!wallV(c,r))l.push(i-1);if(!wallV(c+1,r))l.push(i+1);if(r>0&&!wallH(c,r))l.push(i-NC);if(r<NX-1&&!wallH(c,r+1))l.push(i+NC);return l});
// 從某一格出發，到每一格要走幾步
export function dist(a,ban){const d=new Int16Array(N).fill(999),q=[a];d[a]=0;for(let k=0;k<q.length;k++)for(const j of NB[q[k]])if(d[j]>999-1&&j!==ban){d[j]=d[q[k]]+1;q.push(j)}return d}
const DC=new Map();export const distTo=b=>{let d=DC.get(b);if(!d)DC.set(b,d=dist(b));return d};
export const step=(a,b)=>{if(a==b)return b;const d=distTo(b);let m=a;for(const j of NB[a])if(d[j]<d[m])m=j;return m};
// 視線：枕頭牆會擋住。t 回傳走到哪裡被擋
export function cast(x,z,dx,dz,R){const S=.3;for(let t=S;t<=R;t+=S){if(hitW(x+dx*t,z+dz*t))return t-S}return R}
const hitW=(x,z)=>{const c=Math.floor((x-X0)/CS),r=Math.floor((z-ZM)/CS);if(c<0||c>=NC||r>=NX)return true;const u=x-X0-c*CS,v=z-ZM-r*CS,W=WT+.02;if(r<0)return v>CS-W&&r==-1&&!!wh[id(c,0)];return u<W&&wallV(c,r)||u>CS-W&&wallV(c+1,r)||v<W&&wallH(c,r)||v>CS-W&&wallH(c,r+1)||(u<W||u>CS-W)&&(v<W||v>CS-W)&&post(u<W?c:c+1,v<W?r:r+1)};
export const los=(x,z,a,b)=>{const l=Math.hypot(a-x,b-z);return l<.4||cast(x,z,(a-x)/l,(b-z)/l,l)>=l-.35};
// 把大熊留在走道裡，不會穿牆
export function keep(h,z0,R=1.15){const z=h.z-z0,i=cell(h.x,z);if(i<0)return;const c=cOf(i),r=rOf(i),a=X0+c*CS,b=ZM+r*CS,L=R+WT;let u=h.x-a,v=z-b;const w=[wallV(c,r),wallV(c+1,r),wallH(c,r)||r==0,wallH(c,r+1)];if(w[0]&&u<L)u=L;if(w[1]&&u>CS-L)u=CS-L;if(w[2]&&v<L)v=L;if(w[3]&&v>CS-L)v=CS-L;// 牆角
  const ku=u<L?u-L:u>CS-L?u-(CS-L):0,kv=v<L?v-L:v>CS-L?v-(CS-L):0;if(ku&&kv&&post(ku<0?c:c+1,kv<0?r:r+1)){if(Math.abs(ku)<Math.abs(kv))u-=ku;else v-=kv}h.x=a+u;h.z=z0+b+v}
// 擺東西的位置：靠牆的那一側，不會擋路
const side=(i,k=1.25)=>{const c=cOf(i),r=rOf(i),o=[];if(wallV(c,r))o.push([-1,0]);if(wallV(c+1,r))o.push([1,0]);if(wallH(c,r+1))o.push([0,1]);if(wallH(c,r))o.push([0,-1]);const s=o[i%o.length]||[0,0];return[cx(i)+s[0]*k,cz(i)+s[1]*k]};
export const JSP=[],PILE=[],ITEM=[],DUCK=[];
{const r=rng(77),use=new Set(),far=(l,i,m)=>l.every(j=>Math.abs(cOf(j)-cOf(i))+Math.abs(rOf(j)-rOf(i))>=m),take=(l,n,m,ok=()=>true)=>{let k=m,g=0;while(l.length<n&&g++<9000){const i=Math.floor(r()*NC*NR);if(g%1200==0)k--;if(use.has(i)||!ok(i)||!far(l,i,k))continue;use.add(i);l.push(i)}};
  const a=[],b=[],c=[],d=[],hw=i=>NB[i].length<4;take(a,16,3,i=>rOf(i)>1&&hw(i));take(b,16,3,i=>rOf(i)>0&&hw(i));take(c,12,3,hw);take(d,11,3,i=>rOf(i)>1);a.sort((p,q)=>p-q);
  JSP.push(...a.map(i=>side(i)));PILE.push(...b.map(i=>[...side(i,1.1),i]));ITEM.push(...c.map((i,k)=>[...side(i),k%3+1]));DUCK.push(...d.map(i=>[cx(i),cz(i)]))}
// 地勢：每一格有高度（0、1.5、3 公尺），格子中間平、走道是斜坡。前後和逃生區是平地
export const UP=1.5,HL=new Int8Array(N);{const r=rng(9),a=r()*6,b=r()*6;for(let i=0;i<N;i++){const c=cOf(i),q=rOf(i),v=Math.sin(c*.95+a+q*.35)+Math.sin(q*.8+b-c*.4)+Math.sin(c*.5-q*.55);HL[i]=q<1||q>NR-2?0:v>.75?2:v>-.35?1:0}for(let k=0;k<3;k++)for(let i=0;i<N;i++){const c=cOf(i),q=rOf(i);for(const j of[c>0?i-1:i,c<NC-1?i+1:i,q>0?i-NC:i,q<NX-1?i+NC:i])HL[i]=Math.min(HL[i],HL[j]+1)}}
const hl=(c,r)=>r<0||r>=NX?0:HL[id(c<0?0:c>=NC?NC-1:c,r)],ss=t=>t*t*(3-2*t);
export const hy=(x,z)=>{const u=(x-X0)/CS-.5,v=(z-ZM)/CS-.5,c=Math.floor(u),r=Math.floor(v),a=ss(u-c),b=ss(v-r);return UP*((hl(c,r)*(1-a)+hl(c+1,r)*a)*(1-b)+(hl(c,r+1)*(1-a)+hl(c+1,r+1)*a)*b)};
export const LEV=[4.6,ZL-4.4];
