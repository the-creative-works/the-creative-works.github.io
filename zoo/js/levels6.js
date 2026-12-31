// 第 19 關：大熊的枕頭迷宮。大熊會看、會聽、會聞、會預判和包抄；玩家靠牆擋視線、躲枕頭堆、用道具逃出去
// H 的編號：32、149、150 三隻大熊（1 人 1 隻、2～3 人 2 隻、4 人以上 3 隻）
// 大熊狀態：0 不在場 1 追 2 起疑 3 抱住人 4 巡邏 5 去查看 6 搜索 7 嚇到或滑倒 8 放棄 9 大吼 10 翻枕頭堆 11 丟人 12 按鬧鐘 13 打瞌睡 14 翻牆（2 秒）
import {NR as RN,NL,HALF} from './dark.js?v=0501c624';
import * as M from './maze.js?v=0501c624';
export default X=>{
const{THREE,scene,me,H,A,ZONES,sfx,au,rnd,pick,E,S:Sp,C,lam,glow,clamp,lerp,damp,angd,flag,setF,reg,setR,sub,big,confetti,bubble,net,avs,$}=X;
const{CS,NC,NR,N,ZM,ZX,ZL,cell,cOf,rOf,cx,cz,NB,distTo,step,cast,los,keep,JSP,PILE,ITEM,DUCK,LEV,wallV,wallH,X0,NX,WH,WT,hy,HL}=M;
const ZI=18,D='d'+ZI,Z0=()=>ZONES[ZI].z0,hyp=Math.hypot,BI=[32,149,150],NM=['大熊','二熊','三熊'],bear=k=>H[BI[k]],JN=5;
let evN=0;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
// ---- 進度：低 5 位元是拿到哪幾罐，後面每 4 位元是一罐蜂蜜的位置 ----
const bz=()=>reg('bz',{r:0,i:0}),mask=()=>bz().i&31,cntJ=()=>{let n=0,m=mask();for(;m;m&=m-1)n++;return n},spot=k=>bz().i>>>(5+4*k)&15,got=k=>!!(mask()>>k&1),stage=()=>{const n=cntJ();return n>=JN?2:n>=2?1:0},left=()=>JN-cntJ();
// 最後階段：大門有 3 道鎖，分散在迷宮前、中、後段（挑沒放過蜂蜜的位置）
const swM=()=>bz().i>>>25&7,swOn=k=>!!(swM()>>k&1),swN=()=>[0,1,2].filter(swOn).length;let swK=-1,swL=[];const sws=()=>{const q=bz().i&0x1ffffff;if(q!==swK){swK=q;const u=[0,1,2,3,4].map(spot),f=[...JSP.keys()].filter(i=>!u.includes(i)).sort((a,b)=>JSP[a][1]-JSP[b][1]),h=(q>>>5)%7;swL=[f[h%3],f[4+h%3],f[f.length-1-h%2]].map(i=>JSP[i])}return swL};
const tgI=h=>X.host?(h.ti==null||![1,2,3,10,11,14].includes(h.mode)?-1:h.ti=='me'?X.myN():X.ordOf(h.ti)):h.tg,isMe=h=>h.on&&tgI(h)===X.myN()&&tgI(h)>=0;
// ======================== 大熊的腦袋（房主計算）========================
// 每一階段：巡邏速度、追人速度、看多遠、起疑多快、聽多遠、聞多久、搜幾個地方、多久追丟、翻枕頭堆的機率
// d：這麼多秒沒碰到人，就會往玩家附近找
const LV=[{v:2.9,c:5.2,R:12,g:.85,e:1,s:0,n:2,l:2,p:.25,d:15},{v:3.6,c:5.8,R:15,g:1.15,e:1.25,s:8,n:4,l:2.8,p:.45,d:9},{v:4.7,c:6.3,R:18,g:1.5,e:1.5,s:13,n:6,l:3.8,p:.65,d:5}];
let S={};const newS=()=>{S={t:0,nb:0,dn:0,seen:new Float32Array(N).fill(-60),p:{},ns:[],al:[],cl:[],pu:PILE.map(()=>0),fin:0,pulse:4,call:0}};newS();
// 門前最後一小條也算在迷宮格子裡，不能躲在門邊
const pz=p=>Math.min(p.z-Z0(),ZM+NX*CS-.2);
const L=h=>h.z-Z0(),ok=p=>!p.hd&&!p.imm&&!(p.bf&&p.bf[0]>=0)&&p.y-hy(p.x,pz(p))<3&&cell(p.x,pz(p))>=0;
const fog=(x,z,a,b)=>S.cl.some(c=>{const dx=a-x,dz=b-z,l=dx*dx+dz*dz||1,u=clamp(((c.x-x)*dx+(c.z-z)*dz)/l,0,1);return hyp(x+dx*u-c.x,z+dz*u-c.z)<3});
const sees=(h,p)=>los(h.x,L(h),p.x,pz(p))&&!fog(h.x,L(h),p.x,pz(p));
function pack(m,sp){let i=m;sp.forEach((s,k)=>i+=s*2**(5+4*k));return i}
function scare(h,t,why){if(h.im>0||h.mode==3||h.mode==11||h.mode==9||!h.mode)return false;const f=stage()>1;if(h.mode==14&&h.cl){h.x=h.cl[0];h.z=Z0()+h.cl[1]}h.mode=7;h.wr=t*(f?.7:1);h.im=h.wr+(f?17:13);h.why=why;h.sus={};h.ti=null;return true}
// 隔一面牆：直接翻過去，花 2 秒。上坡慢、下坡快
function hop(h,x,z){if(S.t<(h.cd||0))return false;const a=cell(h.x,L(h)),b=cell(clamp(x,X0+.1,-X0-.1),clamp(z,ZM+.1,ZL-2.1));if(a<0||b<0||a==b)return false;const dc=cOf(b)-cOf(a),dr=rOf(b)-rOf(a);if(Math.abs(dc)+Math.abs(dr)!=1||NB[a].includes(b)||rOf(b)<1&&S.t<(h.door||0))return false;const k=(v,m)=>clamp(v,m-1.1,m+1.1),mx=dc?(cx(a)+cx(b))/2:k(h.x,cx(a)),mz=dr?(cz(a)+cz(b))/2:k(L(h),cz(a));h.cl=[h.x,L(h),mx-dc*1.3,mz-dr*1.3,mx,mz,mx+dc*1.95,mz+dr*1.95];h.wr=2;h.mc=h.mode;h.mode=14;return true}
function climb(h,ps,dt){const c=h.cl;h.wr-=dt;const u=clamp(1-h.wr/2,0,1),q=u<.2?[0,u/.2]:u<.6?[1,(u-.2)/.4*.35]:u<.78?[1,.35+(u-.6)/.18*.65]:[2,(u-.78)/.22],i=q[0]*2;h.x=lerp(c[i],c[i+2],q[1]);h.z=Z0()+lerp(c[i+1],c[i+3],q[1]);h.yaw+=angd(h.yaw,Math.atan2(c[6]-c[2],c[7]-c[3]))*Math.min(1,dt*12);if(h.wr>0)return;h.cd=S.t+(stage()>1?2:3.5);h.wr=0;const p=ps.find(p=>p.id===h.ti);if(p&&h.mc==1){h.mode=1;h.ls=.36;h.pd=0;if(ok(p)&&hyp(p.x-h.x,p.z-h.z)<11){const s=S.p[p.id];h.lk=[p.x,pz(p),s?.vx||0,s?.vz||0]}else h.lk=[c[6],c[7],0,0]}else h.mode=5}
const slope=(h,dx,dz)=>clamp(1-(hy(h.x+dx,L(h)+dz)-hy(h.x-dx,L(h)-dz))*.5,.76,1.12);
// 走路：一格一格走，直線看得到就抄近路；急轉彎會慢下來，玩家可以靠轉彎甩開牠
function walk(h,x,z,v,dt){const z0=Z0();let a=cell(h.x,h.z-z0),b=cell(clamp(x,X0+.1,-X0-.1),clamp(z,ZM+.1,ZL-2.1));if(a<0){h.z=z0+clamp(h.z-z0,ZM+1.2,ZL-3);h.x=clamp(h.x,X0+1.3,-X0-1.3);a=cell(h.x,h.z-z0)}
  let tx=x,tz=z;if(a!=b){let n=step(a,b),q=n;for(let k=0;k<3&&q!=b;k++){const w=step(q,b);if((cOf(w)==cOf(a)||rOf(w)==rOf(a))&&NB[q].includes(w))q=w;else break}if(q!=b||hyp(cx(n)-h.x,cz(n)-L(h))>3.2){tx=cx(q);tz=cz(q)}
    // 要轉進下一格之前先走到這一格的中線
    const vx=cOf(n)!=cOf(a),off=vx?L(h)-cz(a):h.x-cx(a);if(Math.abs(off)>.75){if(vx){tx=lerp(h.x,cx(n),.25);tz=cz(a)}else{tz=lerp(L(h),cz(n),.25);tx=cx(a)}}}
  const dx=tx-h.x,dz=tz-L(h),l=hyp(dx,dz);if(l<.06){h.mv=0;return l}const w=Math.atan2(dx,dz),e=Math.abs(angd(h.yaw,w));h.yaw+=angd(h.yaw,w)*Math.min(1,dt*(h.mode==1?7.5:6));const u=v*slope(h,dx/l*.5,dz/l*.5)*(e>1.1?.45:e>.5?.75:1),s=Math.min(l,u*dt);h.x+=dx/l*s;h.z+=dz/l*s;h.mv=u;keep(h,z0);return hyp(x-h.x,z-L(h))}
const turn=(h,x,z,dt,k=5)=>{h.yaw+=angd(h.yaw,Math.atan2(x-h.x,z-h.z))*Math.min(1,dt*k)};
// 巡邏：挑最久沒看過、又靠近蜂蜜或枕頭堆的地方
function plan(h,k){const a=cell(h.x,L(h)),d=distTo(a<0?0:a),st=stage();let b=0,bs=-1e9;const jr=[...Array(JN).keys()].filter(j=>!got(j)).map(j=>cell(...JSP[spot(j)]));for(let i=0;i<NC*(st>1?NX:NR);i++){if(d[i]<2||rOf(i)<1&&S.t<(h.door||0))continue;let s=Math.min(45,S.t-S.seen[i])-d[i]*1.7+rnd()*9;if(jr.some(j=>distTo(j)[i]<=1))s+=9;if(st>1&&rOf(i)>NR-3)s+=8+k*4;for(let o=0;o<S.nb;o++)if(o!=k&&bear(o).go!=null&&distTo(bear(o).go)[i]<5)s-=16;if(s>bs){bs=s;b=i}}h.go=b;h.mode=4;h.sc=0}
// 追丟了：從最後看到的地方，順著逃跑的方向往前找，附近的枕頭堆也會翻
function hunt(h,x,z,vx=0,vz=0,n){const P=LV[stage()],a=cell(clamp(x,X0+.1,-X0-.1),clamp(z,ZM+.1,ZL-2.1)),d=distTo(a),l=hyp(vx,vz)||1,c=[];for(let i=0;i<N;i++){if(d[i]>4||d[i]<1&&n!==1&&c.length)continue;const ax=cx(i)-x,az=cz(i)-z,q=hyp(ax,az)||1;c.push([i,(l>1?(ax*vx+az*vz)/q/l*4:0)-d[i]*.8+(PILE.some(p=>p[2]==i)?1.6:0)+rnd()*1.6])}c.sort((p,q)=>q[1]-p[1]);h.q=c.slice(0,n??P.n).map(q=>q[0]);const p0=cell(h.x,L(h));h.q.sort((p,q)=>distTo(p0)[p]-distTo(p0)[q]);h.mode=6;h.wr=.7;h.ti=null}
const go=(h,x,z,o={})=>{h.mode=5;h.nx=clamp(x,X0+1,-X0-1);h.nz=clamp(z,ZM+1,ZL-3);h.al=o.al||null;h.sc=o.sc||0;h.fl=o.fl||0;h.lo=o.lo||0;h.p2=o.p2??-1;h.t5=0};
function chase(h,k,p){const f=h.mode!=1;h.mode=1;h.ti=p.id;h.ls=0;h.spi=-1;const s=S.p[p.id]||{vx:0,vz:0};h.lk=[p.x,pz(p),s.vx,s.vz];if(f)rally(k,p)}
// 呼叫同伴：跑到玩家前方的路口包抄，不是全部跟在後面
function rally(k,p){const st=stage(),s=S.p[p.id]||{vx:0,vz:0},a=cell(p.x,pz(p)),me0=cell(bear(k).x,L(bear(k)));if(a<0||me0<0)return;const used=[];for(let o=0;o<S.nb;o++){const h=bear(o);if(o==k||![4,5,6].includes(h.mode)||h.al||!(st>1||o==2||rnd()<.45*st))continue;const mine=distTo(cell(h.x,L(h)));let b=-1,bs=-1e9;for(let i=0;i<N;i++){const d=distTo(a)[i];if(d<2||d>5||used.some(u=>distTo(u)[i]<3))continue;const f=((cx(i)-p.x)*s.vx+(cz(i)-(pz(p)))*s.vz)/8,q=distTo(me0)[i]*1.2+f-Math.max(0,mine[i]-d*1.1)*1.5+NB[i].length*.7;if(q>bs){bs=q;b=i}}if(b>=0){used.push(b);go(h,cx(b),cz(b),{fl:1})}}}
function dir(ps,dt){const z0=Z0();S.t+=dt;if(ps.length&&!bz().r){const g=[[0,3],[3,6],[6,10],[10,13],[13,16]].map(([a,b])=>a+Math.floor(rnd()*(b-a)));g.sort(()=>rnd()-.5);setR('bz',{r:1,i:pack(0,g)})}
  const w=ps.length<2?1:ps.length<4?2:3;if(w>=S.nb){S.nb=w;S.dn=0}else if((S.dn+=dt)>8){S.nb=w;S.dn=0}
  for(const p of ps){const z=pz(p),s=S.p[p.id]??={x:p.x,z,vx:0,vz:0,c:-1,tr:[],nt:0};const k=Math.min(1,dt*5);s.vx=lerp(s.vx,(p.x-s.x)/Math.max(dt,.001),k);s.vz=lerp(s.vz,(z-s.z)/Math.max(dt,.001),k);if(hyp(s.vx,s.vz)>14)s.vx=s.vz=0;s.x=p.x;s.z=z;const c=cell(p.x,z),qt=p.bf&&p.bf[1];if(c>=0&&c!=s.c&&!qt&&!p.hd){s.c=c;s.tr.push([c,S.t]);if(s.tr.length>14)s.tr.shift()}
    if((s.nt-=dt)<0&&c>=0&&!qt&&!p.imm){const v=p.bf?p.bf[2]:p.mo*3;if(v>5){s.nt=.45;S.ns.push({x:p.x,z,R:14})}else if(v>2.7){s.nt=.6;S.ns.push({x:p.x,z,R:5})}}}
  for(const l of[S.al,S.cl])for(let i=l.length-1;i>=0;i--)if((l[i].t-=dt)<0)l.splice(i,1);
  // 最後階段：全部大吼醒來，之後每隔幾秒聞到大概的位置
  if(stage()>1&&!S.fin){S.fin=1;S.pulse=1;for(let k=0;k<S.nb;k++){const h=bear(k);if(h.mode!=3&&h.mode!=11){h.mode=9;h.wr=3;h.ti=null}h.im=0}}
  // 很久沒有線索，就往玩家附近找；不會直接知道確切位置
  if((S.pulse-=dt)<0){S.pulse=P0().d*(X.solo?1:.9);const l=ps.filter(p=>!p.imm&&cell(p.x,pz(p))>=0);for(let k=0;k<S.nb;k++){const h=bear(k);if(h.mode!=4||!l.length)continue;const p=pick(rnd,l),d=distTo(cell(p.x,pz(p))),far=stage()>1?2:stage()?3:4,c=[...Array(N).keys()].filter(i=>d[i]>=(stage()>1?0:1)&&d[i]<=far&&rOf(i)>0);if(c.length){const i=pick(rnd,c);go(h,cx(i),cz(i),{sc:stage()?1:0,fl:0});h.far=1}}}}
const P0=()=>LV[stage()];
function sim(i,h,n,ps,dt){const k=BI.indexOf(i),z0=Z0(),st=stage(),P=LV[st];if(i==32)dir(ps,dt);h.mv=0;if(flag(D)){h.mode=h.mode?8:0;return}if(k>=S.nb){h.mode=0;h.ti=null;return}
  if(!h.mode){const c=[M.id(4,7),M.id(8,12),M.id(1,12)][k];h.x=cx(c);h.z=z0+cz(c);h.yaw=Math.PI;h.sus={};h.im=0;h.door=0;plan(h,k)}
  h.im=Math.max(0,(h.im||0)-dt);h.sus??={};const D2=p=>hyp(p.x-h.x,p.z-h.z),cc=cell(h.x,L(h));if(cc>=0&&h.mode!=13&&h.mode!=7){S.seen[cc]=S.t;for(const j of NB[cc])if(los(h.x,L(h),cx(j),cz(j)))S.seen[j]=S.t}
  const grab=p=>{if(p.sa==1||p.sa==4||p.sa==7){if(!scare(h,1.6,3)){h.mode=6;h.q=[];h.wr=.6}return}h.mode=3;h.wr=2.6;h.ti=p.id;h.res=0;h.sus={}};
  if(h.mode==9){h.yaw+=Math.sin(S.t*20)*.04;if((h.wr-=dt)<=0)plan(h,k);return}
  if(h.mode==13){if((h.wr-=dt)<=0)plan(h,k);return}
  if(h.mode==3){const q=ps.find(p=>p.id===h.ti);if(!q||h.res){h.res=0;h.mode=7;h.wr=2.4;h.why=4;h.im=4;h.ti=null}else if((h.wr-=dt)<=0){h.mode=11;h.wr=.8;if(st>1)S.mc=(S.mc||0)+1;
      // 沒人來救：丟回門口，還會搶回一罐蜂蜜
      if(st<2&&mask()){const o=[0,1,2,3,4].filter(got),j=pick(rnd,o),sp=[0,1,2,3,4].map(spot),fr=[...Array(16).keys()].filter(q=>!sp.includes(q));sp[j]=pick(rnd,fr);setR('bz',{r:1,i:pack(mask()&~(1<<j),sp)})}}return}
  if(h.mode==14){climb(h,ps,dt);return}
  if(h.mode==11){if((h.wr-=dt)<=0){h.ti=null;h.door=S.t+14;plan(h,k)}return}
  if(h.mode==7){if((h.wr-=dt)<=0)hunt(h,h.x,L(h),0,0,2);return}
  if(h.mode==12){if((h.wr-=dt)<=0){const a=S.al.indexOf(h.al);if(a>=0)S.al.splice(a,1);h.al=null;hunt(h,h.x,L(h),0,0,3)}return}
  for(const p of ps)if(p.sa==1&&D2(p)<2.6&&scare(h,3,1))return;
  {const b=X.bait;if(b&&hyp(b.x-h.x,b.z-h.z)<1.35&&scare(h,2.6,2)){b.t=0;return}}
  // ---- 眼睛：前方扇形、有距離、會被牆和羽毛擋住；越近越快被認出來 ----
  let bp=null,bm=0;for(const p of ps){let m=h.sus[p.id]||0;if(ok(p)){const d=D2(p),a=Math.abs(angd(h.yaw,Math.atan2(p.x-h.x,p.z-h.z))),R=P.R*(k==0?1.12:1)*(hy(p.x,pz(p))>2.2?1.25:1);if(d<R&&(a<.9||d<2.7)&&sees(h,p)){const sp=p.bf?p.bf[2]:3;m+=dt*P.g*(d<4?4:lerp(2.3,.6,clamp((d-4)/(R-4),0,1)))*(sp<.4?.7:sp>5?1.3:1);h.sp=[p.x,pz(p)]}else m-=dt*.38}else m-=dt*.6;h.sus[p.id]=m=clamp(m,0,1.05);if(m>bm){bm=m;bp=p}}
  if(h.mode==1){const q=ps.find(p=>p.id===h.ti),s=S.p[h.ti];if(!q||cell(q.x,pz(q))<0||q.imm&&!q.hd&&D2(q)>2){h.door=S.t+7;hunt(h,h.x,L(h),0,0,2);return}
    const pl=q.bf?q.bf[0]:-1;if(pl>=0){if(h.ls<.8&&h.spi<0)h.spi=pl;if(h.spi==pl){if(walk(h,PILE[pl][0],PILE[pl][1],P.c,dt)<2){S.pu[pl]++;grab(q)}return}}
    const see=ok(q)&&D2(q)<P.R*1.35&&sees(h,q);if(see){h.ls=0;h.lk=[q.x,pz(q),s?.vx||0,s?.vz||0]}else{h.ls+=dt;if(ok(q)&&D2(q)<7.5&&!(q.bf&&(q.bf[1]||q.bf[2]<2.7))){h.lk=[q.x,pz(q),s?.vx||0,s?.vz||0];h.ls=Math.min(h.ls,.5);h.pd=0}}
    if(D2(q)<1.75&&h.ls<.35&&ok(q)){grab(q);return}
    if(!see&&hop(h,h.lk[0],h.lk[1]))return;
    // 看不到時：先衝到最後看到的地方，再順著方向預判下一格
    let[x,z,vx,vz]=h.lk;if(!see&&hyp(x-h.x,z-L(h))<1.7){const a=cell(x,z);if(a>=0&&hyp(vx,vz)>1.2&&!h.pd){let b=a,bs=.2;for(const j of NB[a]){const f=((cx(j)-cx(a))*vx+(cz(j)-cz(a))*vz)/CS/hyp(vx,vz);if(f>bs){bs=f;b=j}}if(b!=a){h.pd=1;h.lk=[cx(b),cz(b),vx,vz];return}}hunt(h,x,z,vx,vz);h.pd=0;return}if(see)h.pd=0;
    if(h.ls>P.l){hunt(h,x,z,vx,vz);return}walk(h,x,z,P.c-Math.min(.45,(S.mc||0)*.12)*(st>1?1:0),dt);if((S.call-=dt)<0){S.call=5;rally(k,q)}return}
  if(bm>=1){chase(h,k,bp);return}
  if(h.mode==2){h.ti=bp?bp.id:h.ti;h.wr=bm;const q=h.sp;if(q)turn(h,q[0],q[1]+z0,dt,4.5);if(bm<.12){h.ti=null;q?go(h,q[0],q[1]):plan(h,k)}else if(bm>.6&&q)walk(h,q[0],q[1],P.v*.7,dt);return}
  if(bm>.3&&h.mode!=10){h.mode=2;h.ti=bp.id;h.wr=bm;h.al=null;return}
  // ---- 耳朵：鬧鐘最近的那隻去關；跑步和踩鴨子會被聽到 ----
  if(!h.al&&h.mode!=10){const a=S.al.find(a=>a.t<10&&!a.by&&a.b!==k&&(()=>{let m=k,md=1e9;for(let o=0;o<S.nb;o++){const q=bear(o);if(![4,5,6].includes(q.mode))continue;const d=distTo(cell(q.x,L(q)))[cell(a.x,a.z)];if(d<md){md=d;m=o}}return m==k})());if(a&&cell(a.x,a.z)>=0){a.by=1;go(h,a.x,a.z,{al:a})}}
  if(!h.al&&[4,5,6].includes(h.mode)&&!(h.mode==5&&h.lo)&&(h.hc=(h.hc||0)-dt)<0){const s=S.ns.filter(s=>S.t-s.t0<.5&&hyp(s.x-h.x,s.z-L(h))<s.R*P.e*(k==0?1:1.1)).sort((a,b)=>hyp(a.x-h.x,a.z-L(h))-hyp(b.x-h.x,b.z-L(h)))[0];if(s){const d=hyp(s.x-h.x,s.z-L(h)),e=d*.16;h.hc=1.1;go(h,s.x+(rnd()-.5)*e*2,s.z+(rnd()-.5)*e*2,{hr:1})}}
  // ---- 鼻子：二熊從第 2 階段開始會追腳印，最後階段每隻都會 ----
  if(P.s&&(k==1||st>1)&&(h.mode==4||h.mode==6||h.mode==5&&h.sc&&!h.lo)&&!h.al&&(h.nc=(h.nc||0)-dt)<0){h.nc=.4;let b=null;for(const p of ps){const s=S.p[p.id];if(!s||p.hd)continue;s.tr.forEach(([c,t],j)=>{if(S.t-t>P.s||t<=(h.lt||0)||distTo(cc)[c]>1)return;const e=s.tr[Math.min(s.tr.length-1,j+2)];if(!b||e[1]>b[1])b=e})}if(b){h.lt=b[1]-.01;go(h,cx(b[0]),cz(b[0]),{sc:1})}}
  if(h.mode==5){h.t5+=dt;if(h.lo&&hop(h,h.nx,h.nz))return;const d=walk(h,h.nx,h.nz,h.lo?P.c*.95:h.al||h.fl?P.v*1.45:P.v*1.2,dt);if(h.al&&!S.al.includes(h.al)){h.al=null;hunt(h,h.x,L(h),0,0,1);return}if(d<(h.al?2.4:1.5)||h.t5>22){if(h.al){h.mode=12;h.wr=2.2}else if(h.p2>=0){h.mode=10;h.pi=h.p2;h.wr=1.4;h.ti=ps.find(q=>q.bf&&q.bf[0]==h.p2)?.id??null}else hunt(h,h.nx,h.nz,0,0,h.fl?1:h.sc?Math.max(2,P.n-2):2)}return}
  if(h.mode==10){const p=PILE[h.pi];turn(h,p[0],p[1]+z0,dt);if((h.wr-=dt)<=0){const q=ps.find(q=>q.bf&&q.bf[0]==h.pi);if(q)grab(q);else{h.mode=6;h.wr=.3}}return}
  if(h.mode==6){if(h.wr>0){h.wr-=dt;h.yaw+=Math.sin(S.t*3.4+k)*dt*2.4;return}if(!h.q?.length){plan(h,k);return}const c=h.q[0];if(walk(h,cx(c),cz(c),P.v*1.1,dt)<1.3){h.q.shift();h.wr=.75;const j=PILE.findIndex(p=>p[2]==c);if(j>=0&&rnd()<Math.min(.92,P.p+S.pu[j]*.22)){h.mode=10;h.pi=j;h.wr=st>1?1.5:2.1;h.ti=ps.find(q=>q.bf&&q.bf[0]==j)?.id??null}}return}
  if(h.go==null)plan(h,k);if(h.ps>0){h.ps-=dt;h.yaw+=Math.sin(S.t*2.6+k)*dt*1.8;return}if(walk(h,cx(h.go),cz(h.go),P.v,dt)<1.2){h.ps=st>1?.35:1;plan(h,k)}}
const noise=(x,z,R)=>S.ns.push({x,z:z-Z0(),R,t0:S.t});
// 走路的聲音只留一下下
const age0=()=>{for(const s of S.ns)s.t0??=S.t;while(S.ns.length&&S.t-S.ns[0].t0>.6)S.ns.shift()};
function onEv(p,e){if(flag(D))return;if(e[1]==93){const k=e[2]|0;if(k<0||k>4||got(k)||hyp(p.x-JSP[spot(k)][0],p.z-Z0()-JSP[spot(k)][1])>5)return;setR('bz',{r:1,i:bz().i|1<<k})}if(e[1]==95)noise(p.x,p.z,17);if(e[1]==96&&stage()>1&&swM()==7&&p.z>Z0()+ZX)setF(D);if(e[1]==97&&stage()>1){const k=e[2]|0,q=sws()[k];if(q&&!swOn(k)&&hyp(p.x-q[0],p.z-Z0()-q[1])<5){setR('bz',{r:1,i:bz().i|1<<(25+k)});noise(p.x,p.z,22)}}}
function onSk(p,c){if(X.zoneAt(p.z)!=ZI||flag(D))return;const R={0:5,8:5.2,2:8.5,6:7,9:4.6}[c];if(R)for(let k=0;k<S.nb;k++){const h=bear(k);if(X.inR(p,h.x,h.z,R))scare(h,{2:4,6:3.6,0:3,8:3.2,9:2.6}[c],1)}}
// 喊話、表情、叫聲、錄音：附近的大熊全部衝過來，知道確切位置；躲在枕頭堆裡出聲也一樣
const shout=p=>{if(flag(D)||cell(p.x,pz(p))<0||p.imm&&!p.hd)return;const R=[26,36,99][stage()],pl=p.bf?p.bf[0]:-1;for(let k=0;k<S.nb;k++){const h=bear(k),d=hyp(p.x-h.x,p.z-h.z);if(![2,4,5,6,10,13].includes(h.mode)||d>R)continue;if(d<10&&ok(p)){chase(h,k,p);continue}h.al=null;go(h,p.x,pz(p),{lo:1,p2:pl})}};
const alarm=(x,z)=>{S.al.push({x,z:z-Z0(),t:13})};
const rescue=p=>{for(let k=0;k<S.nb;k++){const h=bear(k);if(h.mode==3&&h.ti!==p.id&&hyp(p.x-h.x,p.z-h.z)<6)h.res=1}};
function help(){for(let k=0;k<S.nb;k++){const h=bear(k);if(h.mode&&![3,11].includes(h.mode)){h.mode=13;h.wr=stage()>1?5:8;h.ti=null;h.sus={}}}}
// ======================== 玩家 ========================
let FL=null,qt=0,pT=0;const its=ITEM.map(()=>0),INM=['','鬧鐘','羽毛彈','靜音拖鞋'];
const mine=m=>BI.map((i,k)=>[H[i],k]).find(([h])=>h.on&&h.mode==m&&isMe(h));
const moving=()=>{const K=X.K;return hyp(X.mv.x||0,X.mv.y||0)>.45||K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight};
const unpile=()=>{if(!(me.pl>=0))return;const p=PILE[me.pl];me.pl=-1;me.x=lerp(p[0],cx(p[2]),.95);me.z=Z0()+lerp(p[1],cz(p[2]),.95);me.y=gy();me.kx=me.kz=0;sfx.pop();X.hand()};
// 回傳 true：這一刻由這裡控制玩家（被抱住、被丟、躲在枕頭堆）
const gy=()=>{const z=me.z-Z0();return z>8&&z<104?hy(me.x,z):0};
// 被抓住的演出：鏡頭變成自己的眼睛，大熊撲到面前、越靠越近，最後一口咬下來
let cT=9,ct2=0,cYaw=0,jT=0;const jaw=c=>{const e=$('jaw');clearTimeout(jT);e.className=c;if(c=='c')jT=setTimeout(()=>e.className='',480)};
// 挑一個前面最空的方向演，鏡頭才不會卡進枕頭牆
const TAU=Math.PI*2,openYaw=h=>{let b=h.yaw,bs=-9;for(let i=0;i<24;i++){const w=h.yaw+i*TAU/24,s=Math.min(5,cast(h.x,h.z-Z0(),Math.sin(w),Math.cos(w),5))-Math.abs(angd(h.yaw,w))*.35;if(s>bs){bs=s;b=w}}return b};
const cine=()=>me.hug===1&&!!mine(3)||me.hug===1&&!!mine(11);
function cam(c,dt){if(!cine()){if(cT<9){cT=9;document.body.classList.remove('cau')}return}const hg=mine(3)||mine(11),h=hg[0],a=hg[1]?G.b[hg[1]]:me.hv[32];cT+=dt;const T=X.clock,z0=Z0(),u=clamp(cT/.28,0,1),e=1-(1-u)**3,cl=clamp((cT-.5)/1.9,0,1),lunge=clamp((cT-2.12)/.28,0,1),w=cYaw,dist=Math.min(lerp(lerp(6.5,4.3,e),3.65,cl)-lunge*.45,Math.max(2.9,cast(h.x,h.z-z0,Math.sin(w),Math.cos(w),7)-.35)),by=hy(h.x,h.z-z0),j=(cT<.55?.09:.018+.035*cl)*(1+lunge*3),q=f=>(Math.sin(T*f)+Math.sin(T*f*1.73+1))*.5;
  const X1=h.x+Math.sin(w)*dist,Z1=h.z+Math.cos(w)*dist,Y1=Math.max(by+lerp(1.6,.85,e)+cl*.3,hy(X1,Z1-z0)+.55);c.position.set(X1+q(37)*j,Y1+q(43)*j,Z1+q(31)*j);const ty=by+lerp(2.2,2.35,cl)-lunge*.25,dy=ty-Y1;c.rotation.set(clamp(Math.atan2(dy,dist-1),-1,1),w+(cT<.18?(1-cT/.18)*1.5:0),q(23)*.05*(1+lunge)+Math.sin(T*1.7)*.06*cl);
  if(cT>1.55&&ct2<1){ct2=1;jaw('a');au.bear(1,undefined,1.6,.8)}if(cT>2.1&&ct2<2){ct2=2;au.bear(0,undefined,2,1.15);X.shake(1)}if(cT>2.42&&ct2<3){ct2=3;jaw('b');au.bite();X.shake(1.6);navigator.vibrate?.(200)}}
function hold(dt){const z0=Z0(),hg=mine(3)||mine(11),h=hg?.[0];
  if(FL){FL.t+=dt/FL.d;const u=Math.min(1,FL.t);me.hug=2;me.vy=me.kx=me.kz=0;me.spd=0;me.ground=true;if(FL.drag){const e=$('fdl');e.style.opacity=u<.5?u*2.4:Math.max(0,(1-u)*2.4);if(u>.45){me.x=FL.b[0];me.z=FL.b[1];me.y=0}else me.y=gy()}else{me.x=lerp(FL.a[0],FL.b[0],u);me.z=lerp(FL.a[1],FL.b[1],u);me.y=FL.y*(1-u)+Math.sin(u*Math.PI)*FL.h;me.spin=.25}
    if(u>=1){if(FL.drag)$('fdl').style.opacity=0;FL=null;me.hug=0;me.spin=0;me.y=0;me.yaw=0;me.imm=4;me.squ=.3;plas();sfx.bonk();confetti(me.x,.6,me.z,18,5)}return true}
  if(h&&h.mode==3){if(me.hug!==1){me.hug=1;me.pl=-1;me.hits++;X.st('k',1);X.st('w',1);me.item=null;me.ak=0;me.cy=me.hj=-1;X.hand();me.sat=0;me.kx=me.kz=0;cT=0;ct2=0;cYaw=openYaw(h);document.body.classList.add('cau');au.swell();X.shake(1.4);navigator.vibrate?.([90,40,260]);sub(X.solo?`被${NM[hg[1]]}抓到了！牠要把你丟出去`:`被${NM[hg[1]]}抓到了！快叫朋友來拉你`,2.4)}me.yaw+=angd(me.yaw,Math.atan2(h.x-me.x,h.z-me.z))*Math.min(1,dt*6);me.x=damp(me.x,h.x+Math.sin(h.yaw)*1.9,12,dt);me.z=damp(me.z,h.z+Math.cos(h.yaw)*1.9,12,dt);me.y=damp(me.y,hy(h.x,h.z-z0)+.4+Math.sin(X.clock*14)*.16,12,dt);me.vy=0;me.spd=0;me.ground=true;return true}
  if(me.hug===1){me.y=gy();if(h&&h.mode==11){const hv=['pig','elephant'].includes(X.sp()),b=[(rnd()-.5)*5,z0+4.5];if(ct2<3){jaw('b');au.bite()}setTimeout(()=>jaw('c'),420);FL={y:me.y,t:0,d:hv?1.3:1.7,a:[me.x,me.z],b,h:11,drag:hv};sfx.whee();X.shake(.5);sub(hv?'太重了丟不動，大熊把你一路拖回門口！':pick(rnd,['大熊把你當枕頭丟出去了！','飛回門口了，重來！','大熊：「不要打擾我睡覺！」']),2.6);return true}jaw('c');plas();me.hug=0;me.imm=3.5;me.vy=3;me.ground=false;sfx.pop();sub('被朋友救出來了，快跑！',1.8)}
  if(me.pl>=0){const p=PILE[me.pl];pT+=dt;me.x=damp(me.x,p[0],16,dt);me.z=damp(me.z,z0+p[1],16,dt);me.y=gy();me.vy=me.kx=me.kz=0;me.spd=0;me.ground=true;if(flag(D)||pT>.55&&moving()&&!X.modal){unpile();return false}return true}
  return false}
// OK 繃：貼 1 分鐘，再被抓就重新算
const plas=()=>{me.ok=60;setTimeout(()=>{if(me.ok>0&&!me.hug){sfx.splat();sub('後腦勺貼上大 OK 繃，要貼 1 分鐘',2.2)}},1300)};
function player(dt,z){if(me.ok>0)me.ok=Math.max(0,me.ok-dt);me.bf=z==ZI?[me.pl>=0?me.pl:-1,qt>0?1:0,+(me.spd||0).toFixed(1)]:null;if(X.host&&z==ZI)age0();if(z!=ZI){if(me.pl>=0)me.pl=-1;if(me.ak>1)me.ak=0;qt=0;if(FL){FL=null;me.hug=0;$('fdl').style.opacity=0}return}
  if(qt>0&&(qt-=dt)<=0){qt=0;sub('靜音拖鞋穿壞了',1.6)}
  const z0=Z0(),T=X.clock;G.dk?.forEach((d,i)=>{const l=hyp(d.g.position.x-me.x,d.g.position.z-me.z);if(l<.8&&me.ground&&me.y-gy()<.5&&me.spd>.4&&!d.on&&!(me.hide>0)){d.on=1;d.sq=1;au.tone(900,.13,{to:1700,w:'square',v:.2});au.tone(1500,.2,{to:800,w:'square',v:.2,at:.13});if(qt>0)sub('有靜音拖鞋，鴨子只叫一點點',1.4);else{ev(95);sub('踩到橡皮鴨了，大熊會過來看！',1.8)}}else if(l>1.5)d.on=0})}
function tests(test){if(flag(D)||me.pl>=0||me.hug||me.ride)return;const z0=Z0();for(const[i,k]of BI.map((i,k)=>[i,k])){const h=H[i];if(h.on&&h.mode==3&&!isMe(h))test({p:[h.x,1+hy(h.x,h.z-z0),h.z],r:4,hold:.6,ok:()=>true,t:()=>'把朋友拉出來',use(){me.rs=(me.rs||0)+1;X.st('h',2);sfx.boing()}})}
  for(let k=0;k<JN;k++)if(bz().r&&!got(k)){const[x,z]=JSP[spot(k)];test({p:[x,1+hy(x,z),z0+z],r:2.5,ok:()=>!me.gr,t:()=>'拿蜂蜜',use(){ev(93,k);X.st('h',3);sfx.ding();confetti(x,1.2+hy(x,z),z0+z,18,5)}})}
  ITEM.forEach(([x,z,t],i)=>test({p:[x,.7+hy(x,z),z0+z],r:2.3,ok:()=>X.clock>=its[i]&&(t==3?!(qt>0):!me.ak),t:()=>t==3?'穿靜音拖鞋':`拿${INM[t]}`,use(){its[i]=X.clock+28;sfx.blip(1200);if(t==3){qt=16;sub('16 秒內跑步沒聲音，也聞不到腳印',2.6)}else{me.ak=t;sub(X.MOBILE?(t==1?'按「丟鬧鐘」，大熊會去把它按掉':'按「丟羽毛」，羽毛會擋住大熊的視線'):(t==1?'按 Q 丟鬧鐘，大熊會去把它按掉':'按 Q 丟羽毛彈，擋住大熊的視線'),2.8)}}}));
  PILE.forEach(([x,z],i)=>test({p:[x,.9+hy(x,z),z0+z],r:2.3,ok:()=>!me.gr&&me.y-gy()<1,t:()=>'躲進枕頭堆',use(){me.pl=i;pT=0;me.sat=0;sfx.splat();confetti(x,1.2+hy(x,z),z0+z,14,4);sub('躲好了，推搖桿就會出來',1.8)}}));
  if(stage()>1)sws().forEach(([x,z],k)=>{if(!swOn(k))test({p:[x,1+hy(x,z),z0+z],r:2.6,hold:2,ok:()=>true,t:()=>'開鎖',use(){ev(97,k);X.st('h',2);sfx.big();confetti(x,1.6+hy(x,z),z0+z,20,6)}})});if(stage()>1&&swM()==7)test({p:[LEV[0],1,z0+LEV[1]],r:3,hold:3,ok:()=>true,t:()=>'拉開大門',use(){ev(96);X.st('h',4);sfx.big()}});else test({p:[LEV[0],1,z0+LEV[1]],r:2.6,ok:()=>true,t:()=>stage()>1?`還有 ${3-swN()} 道鎖`:`鎖住了，還差 ${left()} 罐`,use(){sfx.no()}})}
const thrown=()=>{};
function puff(x,z){const c={x,z:z-Z0(),t:7};S.cl.push(c);G.pf.push({x,z,t:7,s:G.pf.length*7});if(G.pf.length>4)G.pf.shift();sfx.pop([x,z]);sfx.splat([x,z]);confetti(x,1+hy(x,z-Z0()),z,14,5)}
// ======================== 介面 ========================
const cone=()=>stage()<2;
const objective=()=>stage()>1?swM()==7?'拉開後面的大門逃出去！':`打開大門的鎖　${swN()}/3`:`拿蜂蜜　${cntJ()}/${JN}`;
function near(){let b=null,d=1e9;for(const i of BI){const h=H[i];if(!h.on||!h.mode||h.mode==8)continue;const q=hyp(h.x-me.x,h.z-me.z);if(q<d){d=q;b=h}}return[b,d]}
const tip=()=>{if(me.hug)return X.solo?'下次早點躲起來':'快叫朋友來拉你！';if(me.pl>=0)return mine(10)?'牠在翻這一堆，快跑！':'別動，等大熊走遠';if(mine(14))return'牠在翻牆，趁這 2 秒跑遠';if(mine(1))return'往上坡跑、連續轉彎，牠會慢下來';if(mine(2))return'快躲到牆後面，或停下來';if(me.ak==1)return'把鬧鐘丟到遠處，引開大熊';if(me.ak==2)return'被追的時候丟在身後';if(stage()>1)return swM()==7?me.z>Z0()+ZX?'長按「拉開大門」3 秒':'鎖都開了，往最後面跑！':'看小地圖的綠點，開鎖會有聲音，開完快走';if(me.z<Z0()+ZM)return'入口有 3 個，看小地圖選一個';const[,d]=near();return d<13?'慢慢走別出聲，表情和喊話會引來大熊':['看小地圖找蜂蜜，別踩到大熊的扇形視線','大熊變聰明了，會搜索和翻枕頭堆'][stage()]};
const targets=()=>{const z0=Z0();if(stage()>1)return swM()==7?[[LEV[0],z0+LEV[1]]]:sws().filter((_,k)=>!swOn(k)).map(([x,z])=>[x,z0+z]);if(!bz().r)return[];return[0,1,2,3,4].filter(k=>!got(k)).map(k=>[JSP[spot(k)][0],z0+JSP[spot(k)][1]])};
function danger(){if(me.hug)return null;let g=mine(10);if(g&&me.pl>=0)return{i:BI[g[1]],h:g[0],k:8,nm:'大熊',im:'bear',t:`${NM[g[1]]}在翻你這一堆！`,hint:'推搖桿，馬上跑出來',sm:1,ns:1};g=mine(1);{const w=mine(14);if(w&&!(me.imm>0))return{i:BI[w[1]],h:w[0],k:8,nm:'大熊',im:'bear',t:`${NM[w[1]]}正在翻牆！`,hint:'2 秒後就過來，快跑開！',sm:1}}if(g&&!(me.imm>0)){const p=me.pl>=0;return p?null:{i:BI[g[1]],h:g[0],k:8,nm:'大熊',im:'bear',t:`${NM[g[1]]}追來了！`,hint:me.ak==2?'快丟羽毛彈擋住視線':'連續轉彎甩開牠，或用技能',sm:1}}
  for(const[k,i]of BI.entries()){const h=H[i];if(h.on&&h.mode==9)return{i,h:{...h,mode:9},k:8,nm:'大熊',im:'bear',t:'大熊生氣了！',hint:'離牠們遠一點，先拉開距離再開鎖',sm:1,ns:1}}g=mine(2);if(g&&(g[0].wr||0)>.35)return{i:BI[g[1]],h:g[0],k:8,nm:'大熊',im:'bear',t:`${NM[g[1]]}好像看到你了`,hint:'離開地上的扇形，躲到牆後面',sm:1,ns:1};return null}
// ======================== 外觀 ========================
const HM=new THREE.Matrix4(),HR=new THREE.Matrix4(),CR=9,G={dk:null,pf:[]};const o3=new THREE.Object3D();
function build(){const z0=Z0(),add=(m,x,y,z)=>{m.position.set(x,y,z0+z);G.r.add(m);return m};G.r=new THREE.Group();scene.add(G.r);const cr=X.crowd;
  G.b=[null,...[[.93,.66,.4],[.5,.36,.42]].map(c=>{const a=cr.add('polar',0,0,{s:2.05,own:1,far:110,vis:false});X.tint(a,new THREE.Color(...c));return a})];
  const ic=(t,f,s)=>X.tex(128,128,g=>{g.clearRect(0,0,128,128);g.font='900 112px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=22;g.strokeStyle=s;g.strokeText(t,64,68);g.fillStyle=f;g.fillText(t,64,68)},{clamp:1});G.it={q:ic('?','#ffd23f','#23324a'),e:ic('!','#ff3b30','#fff'),z:ic('Z','#3f8dff','#fff'),n:ic('♪','#ff7eb0','#fff')};
  G.ic=BI.map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:G.it.q,transparent:true,depthTest:false,fog:false,toneMapped:false}));s.renderOrder=20;s.visible=false;scene.add(s);X.DK.lit(s.material);return s});
  // 視線扇形：被牆擋住的地方不會畫出來，畫多少就是看得到多少
  G.cn=BI.map(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((1+27*CR)*3),3));const ix=[];for(let i=1;i<27;i++)ix.push(0,i,i+1);for(let r=1;r<CR;r++)for(let i=0;i<26;i++){const a=1+(r-1)*27+i,b=a+27;ix.push(a,b,a+1,a+1,b,b+1)}g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xff5a4d,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));X.DK.lit(m.material);m.frustumCulled=false;m.renderOrder=3;m.visible=false;scene.add(m);return m});
  // 黑暗裡發光的眼睛
  {const gt=X.tex(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.clearRect(0,0,64,64);g.fillStyle=q;g.fillRect(0,0,64,64)},{clamp:1});G.ey=BI.map(()=>[[-.112,.875],[.252,.85]].map(([x,y])=>{const g=new THREE.Group(),m=X.DK.lit(new THREE.MeshBasicMaterial({color:0xff2a12,toneMapped:false,fog:false})),b=new THREE.Mesh(new THREE.SphereGeometry(.047,16,12),m),s=new THREE.Sprite(X.DK.lit(new THREE.SpriteMaterial({map:gt,color:0xff2a12,opacity:.6,fog:false,toneMapped:false,depthWrite:false})));b.scale.z=.45;s.scale.setScalar(.42);s.position.z=.05;g.add(b,s);g.m=m;g.s=s;g.o=new THREE.Vector3(x,y,.725);g.visible=false;scene.add(g);return g}))}
  G.jr=[0,1,2,3,4].map(()=>{const g=X.mk.jar();g.scale.setScalar(1.25);return add(g,0,0,0)});
  G.im=ITEM.map(([x,z,t])=>{const g=t==1?X.mk.clock():t==2?bomb():slip();g.scale.setScalar(t==1?1.8:1.3);const p=add(E(C(.75,.85,.16,28),lam([0,0x1e7bff,0xff86b3,0x35b98a][t])),x,.09+hy(x,z),z);p.receiveShadow=true;return add(g,x,.35,z)});
  G.dk=DUCK.map(([x,z],i)=>{const g=X.mk.duck();g.scale.setScalar(1.15);add(g,x,0,z);return{g,on:0,sq:0,x,z}});for(const d of G.dk){G.r.remove(d.g);scene.add(d.g)}
  // 羽毛
  G.fe=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.93,toneMapped:false}),4*70);G.fe.frustumCulled=false;G.fe.count=0;scene.add(G.fe);G.fr=[...Array(70)].map(()=>[rnd()*6.283,Math.sqrt(rnd())*3,rnd()*2.7,.22+rnd()*.5,rnd()*6]);
  // 大門的拉桿
  {const g=new THREE.Group();g.add(E(C(.9,1.1,.3,28),lam(0x23324a),0,.15,0),E(C(.5,.6,1,24),lam(0xffc928),0,.75,0));const l=new THREE.Group();l.add(E(C(.09,.09,1.5,12),lam(0xd5dae0),0,.75,0),E(Sp(.28,18,12),lam(0xff3b30),0,1.55,0));l.position.y=1.2;g.add(l);g.l=l;G.lv=add(g,LEV[0],0,LEV[1])}
  // 三道鎖
  G.sw=[0,1,2].map(()=>{const g=new THREE.Group();g.add(E(C(.62,.78,.24,26),lam(0x23324a),0,.12,0),E(C(.3,.38,.9,20),lam(0xfff6e6),0,.65,0));const b=E(Sp(.42,20,14),new THREE.MeshBasicMaterial({color:0xff3b30,toneMapped:false}),0,1.35,0);X.DK.lit(b.material);g.add(b);g.b=b;return add(g,0,0,0)});
  // 手電筒
  G.tl=[...Array(NL)].map(()=>{const g=new THREE.Group(),a=E(C(.075,.075,.42,14),lam(0x23324a),0,0,0),h=E(C(.15,.09,.16,16),lam(0xffc928),0,0,.27),l=E(Sp(.12,12,8),X.DK.lit(new THREE.MeshBasicMaterial({color:0xfff6d0,toneMapped:false})),0,0,.34,[1,1,.4]);a.rotation.x=h.rotation.x=Math.PI/2;g.add(a,h,l);g.visible=false;scene.add(g);return g});
  G.mc=$('bmap');G.mx=G.mc.getContext('2d');G.mc.onclick=()=>{G.sm=!G.sm;G.mc.classList.toggle('sm',!!G.sm)}}
const bomb=()=>{const g=new THREE.Group();g.add(E(Sp(.42,18,12),lam(0xffffff),0,.42,0,[1.25,.8,.9]));for(const s of[-1,1])g.add(E(Sp(.12,10,8),lam(0xff86b3),s*.5,.42,0));for(let i=0;i<5;i++){const f=E(Sp(.12,8,6),lam(0xffe3ee),Math.cos(i*1.3)*.25,.75+i%2*.08,Math.sin(i*1.3)*.2,[.5,1.5,.25]);f.rotation.z=(i-2)*.35;g.add(f)}return g},slip=()=>{const g=new THREE.Group();for(const s of[-1,1]){g.add(E(Sp(.26,16,10),lam(0x35b98a),s*.26,.16,0,[.85,.45,1.5]),E(Sp(.22,14,10),lam(0xffffff),s*.26,.26,.16,[1,.75,.9]),E(Sp(.06,8,6),lam(0xff86b3),s*.26,.42,.3))}return g};
// 手電筒：自己和最近的三位朋友。大熊很近的時候會閃
let dkC=0,fk=1,fkT=0;let sgN=0,brT=2,brL=0;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches?.35:1;function dkU(dt,on,ch,d,st){const U=X.DK.u,z0=Z0();{const w=mine(2),ct=cine(),b=ct?1:ch?.42+clamp(1-d/14,0,1)*.3:mine(10)?.45:w?.1+.3*(w[0].wr||0):0;brT-=dt;if(brT<0){brL=.12+rnd()*.16;brT=(ch?.7:3.5)+rnd()*(ch?1.6:5)}brL-=dt;const tg=(on?b+(brL>0&&(b>0||d<16)?.38:0):0)*calm;sgN=damp(sgN,Math.min(1,tg),brL>0?26:9,dt);U.sg.value=sgN<.01?0:sgN;U.ct.value=damp(U.ct.value,ct?1:0,ct?16:4,dt)}U.k.value=damp(U.k.value,on?1:0,on?2.6:3.5,dt);if(U.k.value<.004&&!on){U.k.value=0;G.tl.forEach(g=>g.visible=false);return}U.t.value=X.clock%600;U.ch.value=dkC=damp(dkC,ch?1:0,5,dt);U.amb.value=damp(U.amb.value,st>1?.075:.105,2,dt);
  if((fkT-=dt)<0){fkT=.05+rnd()*.12;fk=d<9&&rnd()<(ch?.3:.16)?.25+rnd()*.35:1}
  const l=[[me.x,me.y,me.z,me.yaw,me.hug||me.pl>=0?0:1]];for(const[id,o]of net.peers){const v=X.avs.get(id)?.a;if(v&&o.d?.p&&X.zoneAt(o.d.p[2])==ZI&&hyp(v.x-me.x,v.z-me.z)<40)l.push([v.x,v.y,v.z,v.yaw,o.d.bf?.[0]>=0?0:1])}
  l.splice(1,9,...l.slice(1).sort((a,b)=>hyp(a[0]-me.x,a[2]-me.z)-hyp(b[0]-me.x,b[2]-me.z)).slice(0,NL-1));
  for(let i=0;i<NL;i++){const q=l[i],g=G.tl[i];g.visible=!!q&&q[4]>0&&U.k.value>.25;U.I.value[i]=q?q[4]?i?1:fk:.35:0;if(!q)continue;const[x,y,z,w]=q,s=Math.sin(w),c=Math.cos(w);U.L.value[i].set(x,y+.9,z,w);g.position.set(x-c*.62+s*.3,y+.72,z+s*.62+c*.3);g.rotation.y=w;for(let j=0;j<RN;j++){const a=w+(j/(RN-1)*2-1)*HALF;U.ry.value[i*RN+j]=q[4]?cast(x,z-z0,Math.sin(a),Math.cos(a),21):-9}}}
const m1=h=>h.mode==14&&hyp(h.x-me.x,h.z-me.z)<20;
function drawMap(){const g=G.mx,W=G.mc.width,Hh=G.mc.height,k=W/(NC*CS+4),z0=Z0(),st=stage(),px=x=>W/2-x*k,py=z=>Hh-5-(z-ZM+6)*k;g.clearRect(0,0,W,Hh);g.fillStyle='#fffdf5';g.beginPath();g.roundRect(0,0,W,Hh,14);g.fill();for(let i=0;i<NC*NR;i++)if(HL[i]){g.fillStyle=HL[i]>1?'#ffcf8a':'#ffe9bf';g.fillRect(px(X0+(cOf(i)+1)*CS),py(ZM+(rOf(i)+1)*CS),CS*k+.5,CS*k+.5)}g.strokeStyle='#4b3d86';g.lineWidth=4;g.lineCap='round';g.beginPath();for(let r=0;r<=NR;r++)for(let c=0;c<=NC;c++){const x=px(X0+c*CS),z=py(ZM+r*CS);if(r<NR&&wallV(c,r)){g.moveTo(x,z);g.lineTo(x,py(ZM+(r+1)*CS))}if(c<NC&&wallH(c,r)){g.moveTo(x,z);g.lineTo(px(X0+(c+1)*CS),z)}}g.stroke();
  const dot=(x,z,R,c,s)=>{g.fillStyle=c;g.beginPath();g.arc(px(x),py(z),R,0,7);g.fill();if(s){g.strokeStyle=s;g.lineWidth=2;g.stroke()}};
  for(const p of PILE)dot(p[0],p[1],3.4,'#ff9fc0');ITEM.forEach((p,i)=>{if(X.clock>=its[i])dot(p[0],p[1],3,['','#1e7bff','#b06bff','#1fa877'][p[2]])});if(bz().r&&st<2)for(let j=0;j<JN;j++)if(!got(j)){const[x,z]=JSP[spot(j)];dot(x,z,5.6,'#ffb31f','#8a4b00')}
  if(st>1)sws().forEach(([x,z],k)=>{if(!swOn(k))dot(x,z,6.4,Math.sin(X.clock*8)>0?'#1fbf5a':'#0f8a3e','#fff')});g.fillStyle=st>1&&swM()==7?(Math.sin(X.clock*8)>0?'#1fbf5a':'#0f8a3e'):'#b9b4c9';g.fillRect(px(3),py(ZL-1.5),6*k,6);
  for(const o of net.peers.values())if(o.d?.p&&X.zoneAt(o.d.p[2])==ZI)dot(o.d.p[0],o.d.p[2]-z0,4.4,'#2f8bff','#fff');
  // 大熊：看得到牠、牠在追你、或離你很近才會出現在地圖上
  for(const i of BI){const h=H[i];if(!h.on||!h.mode||h.mode==8)continue;const d=hyp(h.x-me.x,h.z-me.z);if(!(d<(st>1?9:17)||m1(h)||isMe(h)||d<45&&los(me.x,me.z-z0,h.x,h.z-z0)))continue;dot(h.x,h.z-z0,7,h.mode==1?'#ff2a20':h.mode==2?'#ff9d1f':'#8a5a35','#fff');g.strokeStyle='#ff2a20';g.lineWidth=3;g.beginPath();g.moveTo(px(h.x),py(h.z-z0));g.lineTo(px(h.x+Math.sin(h.yaw)*5),py(h.z-z0+Math.cos(h.yaw)*5));g.stroke()}
  const x=px(clamp(me.x,X0,-X0)),y=py(clamp(me.z-z0,ZM-4,ZL-1)),a=me.yaw;g.save();g.translate(x,y);g.rotate(-a);g.fillStyle='#e02457';g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(0,-9);g.lineTo(6.5,7);g.lineTo(0,3.5);g.lineTo(-6.5,7);g.closePath();g.stroke();g.fill();g.restore()}
let chT=0,wm=0,mo=0,moL=false,li=null,dr=0,drS='',fv=0,fvL=false,sayN=-1;const c1=new THREE.Color();let mapT=0,sgK='',hb=0,js=-1,sj=-1;
function vis(dt,mzn){const n=Math.abs(mzn-ZI)<=1,z0=Z0(),T=X.clock,inZ=mzn==ZI&&X.playing,dn=flag(D),st=stage();G.r.visible=n;
  BI.forEach((i,k)=>{const h=H[i],a=k?G.b[k]:me.hv[32];if(!X.host&&h.on){if(k){if(hyp(h.x-h.tx,h.z-h.tz)>7){h.x=h.tx;h.z=h.tz}h.x=damp(h.x,h.tx,13,dt);h.z=damp(h.z,h.tz,13,dt)}h.wr=[9,10,3,14].includes(h.mode)?Math.max(0,(h.wr||0)-dt):h.wr}
    const m=h.on?h.mode:0,on=n&&m>0;a.vis=on;G.ic[k].visible=G.cn[k].visible=false;G.ey[k].forEach(e=>e.visible=false);a.s=2.05;if(!on){a.pm=0;if(!k)X.capOf(a,false);return}a.x=h.x;a.z=h.z;a.vy2=(a.vy2??h.yaw)+angd(a.vy2??h.yaw,h.yaw)*Math.min(1,dt*11);a.yaw=a.vy2+(m==3?Math.sin(T*13)*.3:0);a.rx=0;a.rz=m==7&&h.mv<.1?Math.sin(T*22)*.06:m==9?Math.sin(T*26)*.05:0;a.y=hy(h.x,h.z-z0)+(m==9?Math.abs(Math.sin(T*9))*.35:0);if(m==14){const u=clamp(1-(h.wr||0)/2,0,1);a.y+=(u<.2?0:u<.6?(u-.2)/.4*(WH+.05):u<.78?WH+.05:(WH+.05)*(1-((u-.78)/.22)**2))+(u>.2&&u<.6?Math.abs(Math.sin(T*15))*.12:0);a.rx=u<.15?0:u<.6?-.75:u<.78?0:.55;a.rz=u>.2&&u<.6?Math.sin(T*15)*.13:0}a.a=m==1||m==14||m==5&&h.mv>5?'run':m==3||m==8?'dance':[9,10,11,12].includes(m)?'gesture-positive':m==7?'gesture-negative':h.mv>.4?'walk':'idle';a.rate=m==1?1.7:m==14?2:m==10||m==11?2.4:m==13?.2:m==5?1.4:1.1;
    if(m!==a.pm){const o=a.pm;a.pm=m;if(inZ){const p=[h.x,h.z],d=hyp(h.x-me.x,h.z-me.z);if(m==2&&d<26){bubble(a,pick(rnd,['嗯？','那是什麼？','有人嗎？']));if(isMe(h))sfx.blip(620)}if(o==14){au.gallop(p,1.6);sfx.rumble(p);au.bear(2,p,1.3);if(d<14)X.shake(.35)}else if(m==1){bubble(a,pick(rnd,['找到你了！','站住！','還我蜂蜜！']));au.bear(0,p,isMe(h)?1.5:1.1);a.rn=1.7;if(isMe(h))X.shake(.45)}if(m==14){bubble(a,'翻過去！');au.bear(1,p,1.4);a.sc=0}if(m==2&&d<30)au.bear(1,p,.9);if(m==6&&o==1)bubble(a,pick(rnd,['跑去哪了？','一定躲在附近','我聞得到你…']));if(m==5&&o==4&&d<24)bubble(a,pick(rnd,['那邊有聲音！','去看看','有味道…']));if(m==10)bubble(a,'躲在枕頭裡嗎？');if(m==9){bubble(a,'誰拿光我的蜂蜜！！');au.bear(0,p,1.6,.85);X.shake(.5)}if(m==7)bubble(a,pick(rnd,['嚇熊一跳！','哇啊！','嗚嗚…']));if(m==12)bubble(a,'吵死了，關掉');if(m==11){bubble(a,'出去！');au.bear(0,p,1.2,1.1)}if(m==8)bubble(a,'好啦，蜂蜜送你');if(m==13)bubble(a,'Zzz…')}}
    // 抓到自己：撲過來、身體脹大往前壓
    if(cine()&&(m==3||m==11)&&isMe(h)){const e=clamp(cT/.28,0,1),l=clamp((cT-2.12)/.28,0,1);a.s=2.05*(1+.16*e+.1*clamp((cT-.5)/1.9,0,1)+.12*l);a.yaw=a.vy2=cYaw;a.rx=.1+.16*e+.1*l;a.rz=Math.sin(T*31)*.035;a.a='idle';a.rate=1.6}
    if(!k){a.sx=a.sx||1;X.capOf(a,true,m==13)}
    if(![0,7,8,13].includes(m)){a.sx=a.sx||1;X.headOf(a,HM);const mad=[1,3,9,11,14].includes(m)||m==5&&h.mv>5,z=mad?1.15+Math.sin(T*17)*.12:.62;for(const e of G.ey[k]){e.visible=true;e.position.copy(e.o).applyMatrix4(HM);e.quaternion.setFromRotationMatrix(HR.extractRotation(HM));e.scale.setScalar(a.s*z);const c=mad?0xff1d0a:m==2?0xff8a1f:0xffc23f;e.m.color.setHex(c);e.s.material.color.setHex(c);e.s.material.opacity=mad?.75:.4}}
    // 頭上的符號
    const s=G.ic[k],q=m==1||m==9?'e':m==2||m==5||m==6||m==10?'q':m==13?'z':m==8?'n':null;if(q&&!dn){s.visible=true;if(s.material.map!==G.it[q])s.material.map=G.it[q];const u=m==2?.8+(h.wr||0)*1.3:m==1?1.7+Math.sin(T*16)*.15:1.1;s.scale.setScalar(u*1.15);s.position.set(h.x,a.y+3.5+Math.sin(T*3+k)*.08,h.z)}
    // 視線扇形
    if(inZ&&cone()&&![0,3,7,8,9,11,13].includes(m)&&hyp(h.x-me.x,h.z-me.z)<38){const c=G.cn[k],P=LV[st];c.visible=true;if((c.t=(c.t||0)-dt)<0){c.t=.07;const p=c.geometry.attributes.position,R=P.R*(k==0?1.12:1);p.setXYZ(0,h.x,.2+hy(h.x,h.z-z0),h.z);for(let j=0;j<27;j++){const w=a.vy2-.9+1.8*j/26,dx=Math.sin(w),dz=Math.cos(w),l=cast(h.x,h.z-z0,dx,dz,R);for(let r=1;r<=CR;r++){const q=l*r/CR,X1=h.x+dx*q,Z1=h.z+dz*q;p.setXYZ(1+(r-1)*27+j,X1,.2+hy(X1,Z1-z0),Z1)}}p.needsUpdate=true}c.material.color.setHex(m==1?0xff2015:m==2?0xff5a1f:0xffa01f);c.material.opacity=m==1?.17:m==2?.6:.5}
    if(inZ&&!dn){const d=hyp(h.x-me.x,h.z-me.z),p=[h.x,h.z],fast=m==1||m==5&&h.mv>5;if(h.mv>.4){a.sn=(a.sn||0)-dt*h.mv;if(a.sn<0){a.sn=fast?1.85:2.1;if(d<34){if(fast)au.gallop(p,1.25);else{au.tone(92,.14,{to:40,v:.6,pos:p});au.nz(.06,{f:420,v:.3,pos:p})}if(fast&&d<12)X.shake(.14*(1-d/12)+.03)}}}
      // 追的時候一直低吼、喘氣；平常偶爾低吼，聽聲音就知道牠在哪一邊
      a.rn=(a.rn??3)-dt;if(a.rn<0){if(fast){a.br=!a.br;au.bear(a.br?2:3,p,a.br?1.25:1.1);a.rn=a.br?.75:.85+rnd()*.6}else if([4,5,6].includes(m)){if(d<32)au.bear(1,p,.95,.9);a.rn=st>1?3+rnd()*3:6+rnd()*5}else a.rn=1}if(m==14&&(a.sc-=dt)<0){a.sc=.24;au.nz(.12,{f:1300,to:500,ft:'bandpass',v:.6,pos:p});sfx.splat(p)}}});
  if(inZ&&!dn){const[b,d]=near(),ch=!!(mine(1)||mine(14));if(b&&(d<13||ch)&&(hb-=dt)<0){hb=clamp(.3+d*.055,.34,1.1)*(ch?.75:1);au.tone(70,.13,{to:44,v:.5});au.tone(62,.12,{to:40,v:.36,at:.15})}}
  // 蜂蜜、道具、鴨子、拉桿
  if(n){for(let k=0;k<JN;k++){const g=G.jr[k],on=bz().r>0&&!got(k)&&!dn;g.visible=on;if(on){const[x,z]=JSP[spot(k)];g.position.set(x,.35+hy(x,z)+Math.abs(Math.sin(T*2+k))*.18,z0+z);g.rotation.y=T*1.2+k}}G.im.forEach((g,i)=>{g.visible=T>=its[i];g.rotation.y=T*1.1+i;g.position.y=.3+hy(ITEM[i][0],ITEM[i][1])+Math.sin(T*2.2+i)*.07});G.sw.forEach((g,k)=>{g.visible=st>1;if(st>1){const[x,z]=sws()[k],o=swOn(k);g.position.set(x,hy(x,z),z0+z);g.b.material.color.setHex(o||dn?0x2fd06f:Math.sin(T*9)>0?0xff3b30:0xffa39c);g.b.scale.setScalar(o?1:1.05+Math.sin(T*9)*.08)}});G.lv.l.rotation.x=damp(G.lv.l.rotation.x,dn?.9:-.7,4,dt)}
  G.dk.forEach((d,i)=>{d.g.visible=n;if(!n)return;d.sq=Math.max(0,d.sq-dt*3);const p=T*(.5+i%3*.12)+i*1.9,x=d.x+Math.cos(p)*1.05,z=z0+d.z+Math.sin(p*1.3)*1.05;if(d.on<1){d.g.rotation.set(0,Math.atan2(x-d.g.position.x,z-d.g.position.z),Math.sin(T*7+i)*.12);d.g.position.set(x,hy(x,z-z0)+Math.abs(Math.sin(T*7+i))*.07,z)}d.g.scale.set(1.15+d.sq*.4,1.15-d.sq*.7,1.15+d.sq*.4)});
  {let c=0;for(let i=G.pf.length-1;i>=0;i--){const p=G.pf[i];p.t-=dt;if(p.t<=0){G.pf.splice(i,1);continue}const u=Math.min(1,(7-p.t)*3,p.t*1.2);for(const[a,r,y,s,q]of G.fr){const w=a+T*.5*(q>3?1:-1);o3.position.set(p.x+Math.cos(w)*r*u,.25+hy(p.x,p.z-z0)+(y+Math.sin(T*1.6+q)*.25)*u,p.z+Math.sin(w)*r*u);o3.rotation.set(q,w,q*2);o3.scale.set(s*u,s*u*.55,s*u*.8);o3.updateMatrix();G.fe.setMatrixAt(c++,o3.matrix)}}G.fe.count=c;G.fe.instanceMatrix.needsUpdate=true}
  // 進度提示
  const j=cntJ()+(bz().r?0:-9);if(j!==js){const o=js;js=j;if(o>=0&&j>=0&&inZ&&!dn){if(j>=JN){big('大熊生氣了！','打開 3 道鎖，再去最後面拉開大門',3.2);sfx.big();X.shake(.6)}else if(j<o){sfx.no();sub(`大熊搶回一罐蜂蜜，現在 ${j}/${JN}`,2.6)}else{sfx.ding();if(j==2)big('大熊變聰明了！','牠們會搜索、聞腳印、翻枕頭堆',2.6);else sub(`拿到蜂蜜 ${j}/${JN}`,2)}}}
  {const q=bz().r?swN():0;if(q!==sj){const o=sj;sj=q;if(q>o&&o>=0&&inZ&&!dn){sfx.ding();if(q==3)big('鎖都開了！','跑到最後面，長按拉桿 3 秒',2.6);else sub(`開鎖 ${q}/3，大熊聽到了，快走！`,2.2)}}}
  // 緊張感：配樂、天色、暗角、視野
  {const on=inZ&&!dn&&me.z>z0+ZM-2.5,ch=on&&(mine(1)||mine(14)||mine(3)),[b,d]=near(),nr=on&&b?clamp(1-(d-5)/17,0,1):0;if(ch)chT=2.2;else chT=Math.max(0,chT-dt);const sc=on?me.hug===1?4:chT>0&&!me.hug?3:st>1?2:1:X.cold()?1:0;au.st.muf=me.pl>=0;if(sc&&!wm){wm=1;au.warm()}if(au.st.scare!==sc)au.st.scare=sc;au.st.near=on?nr:X.cold()?.32:0;
    mo=damp(mo,on?1:0,1.8,dt);if(mo>.004||moL){moL=mo>.004;const q=moL?mo:0;li??=[scene.children.find(o=>o.isHemisphereLight),scene.children.find(o=>o.isDirectionalLight)];li[0].intensity=lerp(2.1,1.9,q);li[1].intensity=lerp(2.6,2.2,q);li[1].color.setHex(0xfff0cf).lerp(c1.setHex(0xffd9b0),q*.8);li[0].color.setHex(0xdff4ff).lerp(c1.setHex(0xc9d4ff),q*.8);scene.fog.color.setHex(0xc4ecff).lerp(c1.setHex(0x3a3f66),q);scene.background.copy(scene.fog.color)}
    dr=damp(dr,on?chT>0?.95:nr*.6+(st>1?.15:0):0,4,dt);const o=dr<.01?0:dr*(chT>0?.82+.18*Math.sin(T*9):1),s=o.toFixed(2);if(s!==drS)$('dread').style.opacity=drS=s;
    dkU(dt,on,ch,d,st);{const w=on&&mine(2),v=!on?0:me.hug===1?1:ch?.5+.3*nr:on&&mine(10)?.6:w?.12+.3*(w[0].wr||0):d<7?.16:0;au.hiss(v*.13*(X.playing?1:0))}
    fv=damp(fv,ch?9:0,5,dt);if(fv>.05||fvL){fvL=fv>.05;const base=innerWidth<innerHeight?86:75;X.cam.fov=base+(fvL?fv:0);X.cam.updateProjectionMatrix()}
    // 自己出聲：提醒大熊聽到了
    const n=(me.say?.[0]||0)+me.bark*1e3+(me.vp?.[0]||0)*1e6;if(n!==sayN){if(sayN>=0&&on&&me.z>z0+ZM&&!me.hug){sub('你出聲了！大熊正往你這裡衝',2.2);X.ring(me.x,me.z);sfx.no()}sayN=n}}
  // 小地圖和警覺條
  {const on=inZ&&!X.modal&&me.z>z0-2&&!dn;if(G.mc.hidden===on)G.mc.hidden=!on;if(on&&(mapT-=dt)<0){mapT=.1;drawMap()}const e=$('sg');let v=0,t='',c='';if(on&&me.z>z0+ZM-1){const g=mine(1)||mine(14),w=mine(2);if(me.hug){v=1;t='被抓到了！';c='bad'}else if(me.pl>=0&&!mine(10)){v=1;t='躲好了';c='ok'}else if(g||mine(10)){v=1;t='被發現了！';c='bad'}else if(w){v=clamp(w[0].wr||0,.08,1);t='快被看到了';c='mid'}else if(qt>0){v=qt/16;t='靜音中';c='ok'}else if(st>1){v=.5;t='大熊在找你';c='mid'}else{v=.04;t='沒被發現';c='ok'}}const q=t+c+v.toFixed(2);if(q!==sgK){sgK=q;e.hidden=!t;if(t){e.className=c;e.firstChild.style.width=v*100+'%';e.lastChild.textContent=t}}}}
function reset(){evN=me.nx?.at(-1)?.[0]||evN;newS();for(const i of BI)Object.assign(H[i],{x:0,z:Z0()+50,tx:0,tz:Z0()+50,mode:0,wr:0,mv:0,yaw:Math.PI,ti:null,sus:{},im:0,go:null,q:[],al:null,cd:0,cl:null,lo:0,p2:-1,ls:0,lt:0,spi:-1,pd:0,ps:0,hc:0,nc:0,res:0,door:0});me.pl=-1;me.ok=0;me.bf=null;FL=null;cT=9;document.body.classList.remove('cau');jaw('');qt=0;its.fill(0);G.pf.length=0;js=sj=-1}
const hi=()=>X.zoneAt(me.z)==ZI&&me.z>Z0()+ZM-5&&!me.hug;
return{cam,cine,hy,sws,swOn,swM,swN,shout,bomb,BI,hi,sim,hold,onEv,onSk,alarm,rescue,puff,player,tests,objective,tip,targets,danger,help,vis,build,reset,tgI,cntJ,stage,mask,spot,bz,mine,maze:M,LV,get S(){return S},get qt(){return qt},is:h=>h===H[32]||h===H[149]||h===H[150]}};
