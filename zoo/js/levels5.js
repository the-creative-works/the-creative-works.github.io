// 第 18 關：端珍奶過獨木橋（高空懸崖，傾斜手機保持平衡）
import * as W from './route.js?v=0501c624';
// H 的編號：145-146 搖橋的猴子、147 側風、148 哪幾個位置有人扶
export default X=>{
const{THREE,scene,me,H,A,ZONES,sfx,au,rnd,pick,E,S,C,lam,glow,clamp,lerp,damp,angd,flag,setF,reg,setR,sub,big,confetti,bubble,net,avs,TI}=X;
const ZI=17,D='d'+ZI,Z0=()=>ZONES[ZI].z0,hyp=Math.hypot,ceil=Math.ceil,RD=(x,z,a,b)=>hyp(x-a,z-b),shake=v=>X.shake(v);
let evN=0;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
const{at,sOf,TL,ML,SS,RP,PS,MS,MR,LR,ZA,ZE,SAFE,stg,sec,mesa,safe}=W,NP=PS.length;
// ---- 進度：r 送到第幾段、i 灑太多幾次 ----
const bb=()=>reg('bb',{r:0,i:0}),good=()=>Math.min(3,bb().r),stars=()=>3-Math.min(3,bb().i||0),OKC=50;
const monk=k=>H[145+k],busy=h=>h.on&&(h.mode==9||h.mode==1),pil=h=>(h.mv|0)-1,held=k=>((X.host?H[148].x:H[148].tx)|0)>>k&1;
const ACT=PS.map(()=>0);// 每個位置現在搖得多大（畫面和手感共用）
const wob=(s,T)=>{if(safe(s))return 0;let y=Math.sin(T*1.7+s*.5)*.035*(1+sec(s)*.5);for(let k=0;k<NP;k++)if(ACT[k]>.01){const f=Math.max(0,1-Math.abs(s-PS[k])/9);y+=Math.sin(T*24+s)*.075*f*ACT[k]}return y};
const inPit=z=>z>Z0()+ZA+.1&&z<Z0()+ZE-.1;
// ---- 黑幕轉場：畫面暗下來才換位置，不會看到自己被拖回去 ----
let FD=null,fe=null;const cut=fn=>{if(!FD)FD={t:0,fn}};
function fade(dt){if(!FD)return;fe??=document.getElementById('fdl');FD.t+=dt;if(FD.t>=.42&&FD.fn){const f=FD.fn;FD.fn=null;f()}fe.style.opacity=FD.t<.42?FD.t/.36:Math.max(0,1-(FD.t-.56)/.4);if(FD.t>1)FD=null}
// ======================== 自己走在橋上 ========================
const STALL=[4.6,6.4];
const put=(s,c)=>{me.br={s,v:0,a:0,av:0,c,p:rnd()*9,t:0,k:stg(s+.1),cp:s,cc:c,wait:.55};me.kx=me.kz=me.vy=0;me.pitch=0;me.spin=me.slip=me.sat=0;me.yaw=cyaw=at(s).yaw;own=Math.max(own,FD?1:0)};
const how=()=>TI.on?'傾斜手機保持平衡，會自己往前走':X.MOBILE?'搖桿左右推保持平衡，會自己往前走':'按 A、D 保持平衡，會自己往前走';
function board(k=Math.min(2,good())){TI.cal();sfx.whee();sfx.blip(900);if(k){cut(()=>{put(SS[k],100);sub(`從第 ${k+1} 段開始`,2)});return}put(SS[0],100);sub(how(),3.2)}
function assist(s=.3){me.br={help:1,s,v:0,a:0,av:0,c:0,t:0,d:s>TL/2?-1:1,k:0};me.kx=me.kz=me.vy=0;me.pitch=0;me.spin=me.slip=0;me.yaw=cyaw=at(s).yaw+(s>TL/2?Math.PI:0);sfx.blip(900);sub('空手不會晃：前後走，趕猴子、扶橋',3)}
function ground(end){me.br=null;me.x=end?0:2.4;me.z=Z0()+(end?ZE+1.4:5);me.y=0;me.vy=me.kx=me.kz=0;me.yaw=end?0:.9;me.pitch=0;me.spin=0;me.ground=true;me.imm=1.5;X.hand()}
const FELL=['失去平衡，摔下懸崖了！','掉下去了！這懸崖也太深了吧','懸崖：「謝謝招待珍奶」','還在掉……怎麼還沒到底'];
function drop(b){const q=at(b.s),d=Math.sign(b.a)||1;b.fall={t:0,y:me.y,vy:2.6,x:me.x,z:me.z,a:-Math.cos(q.yaw)*d*2.6,c:Math.sin(q.yaw)*d*2.6,r:0,d};me.brf=(me.brf||0)+1;me.hits++;X.st('w',1);sfx.no();sfx.whee();au.cry(X.sp());shake(.3);sub(pick(rnd,FELL),2.2)}
function falling(b,dt){const f=b.fall;f.t+=dt;f.vy-=17*dt;f.x+=f.a*dt;f.z+=f.c*dt;f.y+=f.vy*dt;f.r+=dt*(3+f.t*3)*f.d;me.x=f.x;me.y=Math.max(-90,f.y);me.z=f.z;me.vy=me.kx=me.kz=0;me.ground=true;me.imm=1;b.a=f.d;if(f.t>.9&&!f.w){f.w=1;sfx.whee()}
  if(f.t>1.6&&!f.c2){f.c2=1;cut(()=>{sfx.pop();if(b.gnd){ground(b.gnd>1);return}if(b.help){assist(b.cp??b.s);return}const c=b.cc-15;if(c>=OKC&&b.cp>SS[b.k]+1){put(b.cp,c);me.br.k=b.k;sub(`回到休息石柱，珍奶剩 ${Math.round(c)}%`,2.4)}else{put(SS[b.k],100);sub(`重端一杯，從第 ${b.k+1} 段再來`,2.4)}})}}
function arrive(b){// 送到：同一個平台直接換新的一杯，接著走下一段
  const k=b.k,ok=b.c>=OKC,c=Math.round(b.c),a=G.cu?.[k]?.[Math.floor(rnd()*3)];b.done=ok?1.7:2.2;b.ok=ok;b.v=0;ev(90,ok?1:0,k);me.brf=ok?Math.floor((me.brf||0)/2):(me.brf||0)+1;
  if(ok){X.st('h',3);sfx.ding();sfx.big();confetti(me.x,me.y+1.5,me.z+1,46,8);sub(`送到了！還剩 ${c}%`,2);if(a)bubble(a,pick(rnd,c>84?['滿滿一杯！','你是走路用飄的嗎？','五星好評！']:['有喝到就好','好喝！','下次可以滿一點']))}
  else{X.st('w',1);sfx.no();shake(.25);sub(`只剩 ${c}%，灑太多了！扣 1 顆星，這段重送`,2.8);if(a)bubble(a,pick(rnd,['我點的是空氣嗎？','我的珍奶呢？','只剩珍珠？']))}}
function walk(dt){const b=me.br,T=X.clock,K=X.K,m=X.modal||FD?.fn?0:1,f=((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+(X.mv.y||0))*m;me.slip=0;me.wk=0;me.spin=0;me.flat=0;b.t+=dt;if(b.fall)return falling(b,dt);
  if(b.help){// 空手的朋友：自由前後走
    b.v=damp(b.v,clamp(f,-1,1)*7.6,9,dt);b.s+=b.v*dt;if(Math.abs(b.v)>.6)b.d=Math.sign(b.v);b.cp=clamp(b.s,.4,TL-.6);if(b.s<=.1&&b.v<0)return ground(0);if(b.s>=TL-.1&&b.v>0)return ground(1);b.s=clamp(b.s,0,TL)}
  else if(b.done){b.done-=dt;b.a=damp(b.a,0,8,dt);b.av=0;if(b.done<=0){if(b.ok&&b.k>1)return ground(1);if(b.ok){b.done=0;b.k++;b.c=b.cc=100;b.s=b.cp=ML[b.k-1]+.02;b.wait=.35;sfx.pop();sfx.blip(1100);confetti(me.x,me.y+2.2,me.z,18,5);sub('換一杯新的，繼續走！',1.8)}else{b.done=9;cut(()=>{put(SS[b.k],100)})}}}
  else{const u=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(X.mv.x||0)+TI.value(),-1,1)*m,r=b.k,sf=safe(b.s),sc=sec(b.s),ez=(1-.12*Math.min(4,me.brf||0))*(X.solo?.86:1)*[.75,.96,1.1][r];
    if(b.wait>0)b.wait-=dt;b.v=damp(b.v,!m||b.wait>0||f<-.35?0:f>.6?6.3:4.9,5,dt);b.s+=b.v*dt;
    if(sf){b.a=damp(b.a,0,6,dt);b.av=damp(b.av,0,7,dt);const p=RP.find(p=>Math.abs(p-b.s)<SAFE);if(p&&p!==b.cp&&p>b.cp){b.cp=p;b.cc=b.c;sfx.blip(1000)}}
    else{let F=(Math.sin(b.t*1.25+b.p)*.62+Math.sin(b.t*2.15+b.p*2)*.38)*[.95,1.25,1.5][sc]*(1+.12*r),jo=0;const w=H[147];
      if(w.on&&w.mode==1&&(sc||r))F+=wdir()*(2.3+.3*r)*Math.sin(clamp(w.wr/2.6,0,1)*Math.PI)**.6*(sc?1:.6);
      for(let k=0;k<NP;k++){const g=Math.max(0,1-Math.abs(b.s-PS[k])/9);if(g>0&&ACT[k]>.02){F+=Math.sin(T*3.3+k)*2.3*g*ACT[k];jo+=g*ACT[k]}if(g>0&&held(k))F*=1-.6*g}
      b.av+=(b.a*(1.15+.75*ez)+u*5.8+F*ez*1.12)*dt;b.av*=Math.exp(-(2.3+2*Math.max(0,1-ez))*dt);b.a+=b.av*dt;if(jo>.2)shake(.1*jo);
      const x=Math.abs(b.a)-.3;if(x>0||jo>.35){const o=b.c;b.c=Math.max(0,b.c-(x>0?(x*x*85+x*8)*(b.v>5.6?1.4:1)*SPL[r]*(1-.1*Math.min(4,me.brf||0)):0)*dt-(jo>.35?1.6*jo*dt:0));drip(o-b.c)}
      if(Math.abs(b.a)>1)return drop(b);if(b.c<=0){me.brf=(me.brf||0)+1;X.st('w',1);sfx.no();sub(`珍奶灑光了，第 ${b.k+1} 段重來`,2.4);b.done=9;cut(()=>put(SS[b.k],100))}}
    if((b.st=(b.st||0)-b.v*dt)<0){b.st=1.7;sfx.step(0)}
    if(!b.done&&b.s>=ML[b.k]){b.s=ML[b.k];arrive(b)}}
  const q=at(b.s);me.x=q.x;me.z=Z0()+q.z;me.y=q.y+wob(b.s,T);me.vy=me.kx=me.kz=0;me.ground=true;me.yaw=q.yaw+(b.help&&b.d<0?Math.PI:0);me.imm=Math.max(me.imm,.2)}
const SPL=[1,.52,.42];// 後兩段很長，灑出來的速度跟著調慢
const wdir=()=>((X.host?H[147].x:H[147].tx)<0?-1:1);
function player(dt,z){fade(dt);for(let k=0;k<NP;k++){let v=0;for(const i of[0,1]){const h=monk(i);if(h.on&&h.mode==1&&pil(h)==k)v=held(k)?.35:1}ACT[k]=damp(ACT[k],z==ZI?v:0,7,dt)}
  if(z!=ZI){if(me.br){me.br=null;X.hand()}me.brf=0;return}
  if(flag(D)&&me.z>Z0()+1&&me.z<Z0()+ZE&&!(me.br?.done&&me.br.ok&&me.br.k>1)&&!FD&&!me.br?.fall)cut(()=>{ground(1);sub('珍奶都送到了，去大門集合',2)});
  // 沒走在橋上卻跑到懸崖外：一樣會掉下去
  if(!me.br&&inPit(me.z)&&me.y<.6&&!me.held){me.br={help:1,s:0,a:rnd()<.5?1:-1,v:0,t:0,gnd:me.z>Z0()+ZE/2?2:1};drop(me.br)}
  if(me.br)walk(dt)}
// ======================== 房主計算 ========================
const goHide=(h,t)=>{h.mode=4;h.wr=1.4;h.nr=t};
function sim(i,h,n,ps,dt){if(flag(D)){h.mode=0;h.mv=0;return}const z0=Z0(),on=ps.filter(p=>inPit(p.z)&&p.y>-1),up=on.filter(p=>p.tb),r=good();
  if(i==148){let m=0;for(const p of on)if(!p.tb)MS.forEach((q,k)=>{if(RD(p.x,p.z,q.x,z0+q.z)<3.2)m|=1<<k});h.x=m;h.mode=1;return}
  if(i==147){if(h.mode==0){h.rest=(h.rest??5)-dt;if(!up.length){h.rest=Math.max(h.rest,2.5);return}if(h.rest<=0){h.mode=9;h.wr=2.4;h.x=rnd()<.5?-1:1}}else if((h.wr-=dt)<=0){if(h.mode==9){h.mode=1;h.wr=2.6}else{h.mode=0;h.wr=0;h.rest=5.2-r*.7+rnd()*2.4}}return}
  // 猴子：先倒數 3 秒爬上石柱，再搖橋；被趕走要隔一段時間才會再來
  const k=i-145,o=H[146-k];
  if(h.mode==0){h.mv=0;h.rest=(h.rest??6)-dt;if(!up.length||h.rest>0||k&&!(up.length>1||r>1&&!X.solo))return;let b=-1,bd=99;for(const p of up){const s=sOf(p.x,p.z-z0);PS.forEach((q,j)=>{const d=q-s;if(d<9||d>25||busy(o)&&pil(o)==j)return;if(Math.abs(d-15)<bd){bd=Math.abs(d-15);b=j}})}if(b<0)return;h.pk=b;h.mode=9;h.wr=3;h.x=MS[b].x;h.z=z0+MS[b].z;h.yaw=MS[b].yaw}
  if(h.mode==9||h.mode==1){h.mv=(h.pk||0)+1;h.yaw=MS[h.pk||0].yaw;const bt=X.bait;if(bt&&RD(bt.x,bt.z,h.x,h.z)<9){goHide(h,15);return}if((h.wr-=dt)<=0){if(h.mode==9){h.mode=1;h.wr=4.2-(X.solo?1:0)}else goHide(h,7.5-r)}}
  else if(h.mode==4){h.mv=0;if((h.wr-=dt)<=0){h.mode=0;h.wr=0;h.rest=h.nr||9}}}
function onEv(p,e){if(flag(D))return;if(e[1]==90){const q=bb(),k=e[3]|0;if(k<q.r)return;if(e[2]){setR('bb',{r:Math.max(q.r,k+1),i:q.i||0});if(k>1)setF(D)}else setR('bb',{r:q.r,i:Math.min(3,(q.i||0)+1)})}if(e[1]==91&&(e[2]===0||e[2]===1)){const h=monk(e[2]);if(busy(h))goHide(h,15)}}
// 技能：嚇跑附近的猴子
function onSk(p){if(X.zoneAt(p.z)!=ZI||flag(D))return;for(const k of[0,1]){const h=monk(k);if(busy(h)&&RD(p.x,p.z,h.x,h.z)<11)goHide(h,15)}}
// ======================== 介面 ========================
const front=(t,use)=>({p:[me.x+Math.sin(me.yaw)*.5,me.y+1,me.z+Math.cos(me.yaw)*.5],r:3,ok:()=>true,t:()=>t,use});
function tests(test){if(flag(D)||FD)return;const b=me.br;if(b){if(!b.help||b.fall)return;for(const k of[0,1]){const h=monk(k);if(busy(h)&&RD(h.x,h.z,me.x,me.z)<5.5){test(front('趕走猴子',()=>{ev(91,k);sfx.pop();sfx.bonk();X.st('h',2);confetti(h.x,me.y+1,h.z,14,5);sub('猴子嚇跑了，橋穩了',1.6)}));return}}const j=mesa(b.s);if(j>=0&&good()==j+1)test(front('端珍奶',()=>{TI.cal();put(SS[j+1],100);sub(how(),3)}));return}
  if(me.ride||me.gr||me.y>1)return;test({p:[STALL[0],1,Z0()+STALL[1]],r:3,ok:()=>true,t:()=>'端珍奶',use:()=>board()});if(!X.solo){test({p:[-2.6,1,Z0()+9.6],r:2.6,ok:()=>true,t:()=>'空手過橋',use:()=>assist(.3)});test({p:[0,1,Z0()+ZE+.6],r:2,ok:()=>true,t:()=>'空手過橋',use:()=>assist(TL-.6)})}}
const objective=()=>{const b=me.br;return`送珍奶 ${good()}/3　${'★'.repeat(stars())}${'☆'.repeat(3-stars())}${b&&!b.help&&!b.fall?`　${ceil(b.c)}%`:''}`};
const upN=()=>[...net.peers.values()].some(o=>Array.isArray(o.d?.tb));
const nearP=()=>MS.findIndex(q=>RD(me.x,me.z,q.x,Z0()+q.z)<3.2);
const tip=()=>{const b=me.br;if(b){if(b.fall)return'啊啊啊啊——';if(b.done)return'';if(b.help){if([0,1].some(k=>busy(monk(k))))return'往前跑，趕走猴子！';return nearP()>=0?'扶好了，這裡比較不晃':'停在綠圈旁邊可以扶橋'}if(b.c<OKC)return'低於 50% 會扣星，這段要重送';if(mesa(b.s)>=0||safe(b.s)&&b.s>2)return'這裡不會晃，喘口氣';if(Math.abs(b.a)>.55)return b.a>0?'快往左！':'快往右！';return`第 ${b.k+1} 段，還有 ${Math.max(0,Math.round(ML[b.k]-b.s))} 公尺`}
  if(me.z>Z0()+ZE)return flag(D)?'':'等朋友把珍奶送完';return upN()?'再端一杯，或空手上橋幫忙':'去攤子按「端珍奶」'};
const targets=()=>{if(me.br||FD||me.z>Z0()+ZA)return[];return[[STALL[0],Z0()+STALL[1]]]};
function danger(){const b=me.br;if(!b||b.done||b.fall)return null;for(const k of[0,1]){const h=monk(k),d=PS[Math.max(0,pil(h))]-b.s;if(busy(h)&&(b.help?Math.abs(d)<40:d>-7&&d<24))return{i:145+k,h,k:8,nm:'猴子',im:'monkey',t:h.mode==9?'猴子要來搖橋了！':'猴子在搖橋！',hint:b.help?'跑過去按「趕猴子」':X.solo?'用技能嚇跑牠，或拉下搖桿等牠搖完':'叫朋友去趕，或用技能嚇跑牠',sm:1}}if(b.help)return null;
  const w=H[147];if(w.on&&(w.mode==9||w.mode==1)&&(sec(b.s)||b.k)&&!safe(b.s)){const d=wdir();return{i:147,h:{mode:w.mode,wr:w.wr,x:me.x+Math.cos(me.yaw)*d*5,z:me.z-Math.sin(me.yaw)*d*5},k:8,nm:'側風',im:'wind',t:d>0?'左邊吹來側風！':'右邊吹來側風！',hint:d>0?'身體往左傾，頂住':'身體往右傾，頂住',sm:1,ns:1}}return null}
function help(z){if(z==ZI&&X.host){Object.assign(H[147],{mode:0,wr:0,rest:14});for(const k of[0,1]){const h=monk(k);if(busy(h))goHide(h,15);else h.rest=Math.max(h.rest||0,14)}}}
const gauge=()=>{const b=me.br;return b&&!b.help&&!b.done&&!b.fall?{v:b.a,bad:Math.abs(b.a)>.55}:null};
// ======================== 外觀 ========================
const G={},o3=new THREE.Object3D(),dr=[];let cyaw=0,own=0;
const on=()=>!!me.br;
function cam(c,dt=1/60){const b=me.br;if(!b){own=0;return}
  if(b.fall){const f=b.fall;f.cp??=[c.position.x,c.position.y+.6,c.position.z,c.rotation.x];const dx=me.x-f.cp[0],dy=me.y-f.cp[1],dz=me.z-f.cp[2],k=Math.min(1,f.t*2.4);c.position.set(f.cp[0],f.cp[1],f.cp[2]);c.rotation.set(lerp(f.cp[3],Math.max(-1.35,Math.atan2(dy,hyp(dx,dz))),k),cyaw+Math.PI+angd(cyaw,Math.atan2(dx,dz))*k,0);return}
  const u=b.help?b.d:1,g=at(b.s+4*u),q=at(b.s),yw=Math.atan2(g.x-q.x||q.tx*u,g.z-q.z||q.tz*u);cyaw+=angd(cyaw,yw)*Math.min(1,dt*3.8);own=Math.min(1,own+dt*2.2);const k=own*own*(3-2*own),R=5;c.position.set(lerp(c.position.x,me.x-Math.sin(cyaw)*R,k),lerp(c.position.y,me.y+4.1,k),lerp(c.position.z,me.z-Math.cos(cyaw)*R,k));c.rotation.set(-.43,cyaw+Math.PI,-clamp(b.a||0,-1,1)*.09)}
function tray(){const g=new THREE.Group(),w=lam(0xfffdf5),p=new THREE.Group();g.add(E(C(.62,.55,.07,30),lam(0xe5402f),0,.035,0),E(new THREE.TorusGeometry(.6,.04,8,30).rotateX(Math.PI/2),w,0,.08,0));
  p.add(E(new THREE.CylinderGeometry(.36,.26,.86,26,1,true),lam(0xffffff,{transparent:true,opacity:.36,side:THREE.DoubleSide,depthWrite:false}),0,.5,0),E(C(.38,.38,.05,26),w,0,.95,0));const st=E(C(.05,.05,.75,10),lam(0xff86b3),.08,1.12,0);st.rotation.z=-.16;p.add(st);const t=new THREE.Group();t.add(E(C(.335,.25,.8,26),lam(0xd9a066),0,.4,0));t.position.y=.09;p.add(t);for(let i=0;i<12;i++){const a=i*2.4;p.add(E(S(.062,8,6),lam(0x3a2218),Math.cos(a)*.235,.15+(i%3)*.08,Math.sin(a)*.235))}
  // 杯子上的 50% 線
  p.add(E(new THREE.TorusGeometry(.325,.016,6,30).rotateX(Math.PI/2),glow(0xff3b30),0,.5,0));g.add(p);g.cup=p;g.tea=t;g.set=(c,a)=>{t.visible=c>1;t.scale.y=Math.max(.02,c/100);p.position.x=-a*.24;p.position.y=.07;p.rotation.z=a*.3};return g}
function drip(n){G.dq=(G.dq||0)+n;while(G.dq>1.4&&me.br){G.dq-=1.4;if(dr.length>39)dr.shift();const b=me.br,d=Math.sign(b.a)||1,y=me.yaw;dr.push({x:me.x-Math.cos(y)*d*.9,y:me.y+2.1,z:me.z+Math.sin(y)*d*.9,a:-Math.cos(y)*d*(1+rnd()*1.6),b:1+rnd()*1.6,c:Math.sin(y)*d*(1+rnd()*1.6),t:1.3})}}
function build(){const add=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);G.r.add(m);return m},z0=Z0();G.r=new THREE.Group();G.r.position.z=z0;scene.add(G.r);const w=lam(0xffffff),yl=lam(0xffc928),rd=lam(0xe5402f),cr=X.crowd;
  // 圓木一節一節，晃的時候會跟著動
  const n=ceil(TL/.94);G.ln=n;G.lq=[];G.log=new THREE.InstancedMesh(new THREE.CylinderGeometry(LR,LR,.96,13).rotateX(Math.PI/2),lam(0xffffff),n);G.log.castShadow=G.log.receiveShadow=true;G.log.frustumCulled=false;const cs=[0xb57842,0xa86c38,0xbf844c].map(c=>new THREE.Color(c));G.bd=new THREE.InstancedMesh(new THREE.TorusGeometry(LR+.02,.055,6,16),lam(0xffe3b0),ceil(n/4));G.bd.frustumCulled=false;
  for(let i=0;i<n;i++){G.log.setColorAt(i,cs[i%3]);const s=(i+.5)/n*TL;G.lq.push({s,...at(s)});logAt(i,0)}G.r.add(G.log,G.bd);
  // 猴子搖橋的位置：綠圈和「扶橋」
  G.rg=new THREE.InstancedMesh(new THREE.TorusGeometry(LR+.16,.1,8,24),new THREE.MeshBasicMaterial({color:0x2bd66a,toneMapped:false}),NP);G.rg.frustumCulled=false;PS.forEach((s,k)=>{const q=at(s);o3.position.set(q.x,q.y-LR,q.z);o3.rotation.set(0,q.yaw,0);o3.scale.setScalar(1);o3.updateMatrix();G.rg.setMatrixAt(k,o3.matrix)});G.r.add(G.rg);
  {const m=X.label('扶橋',{w:256,h:110,size:78,bg:'#1f8f4a',fg:'#fff',border:'#fff'});G.tx=PS.map(s=>{const q=at(s),t=new THREE.Sprite(new THREE.SpriteMaterial({map:m,toneMapped:false}));t.scale.set(1.3,.56,1);return add(t,q.x,q.y+2.6,q.z)})}
  // 每個平台：客人、桌子、新的珍奶
  const sg=(t,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.05).rotateY(Math.PI),new THREE.MeshBasicMaterial({map:X.label(t,{w:640,h:146,size:88,bg:'#e02457',fg:'#fff',border:'#ffd23f'}),toneMapped:false}));add(m,x,y,z);for(const s of[-1,1])add(E(C(.08,.08,y+.4,10),w,0,0,0),x+s*2.35,y/2-.1,z+.06)};
  const cup=(x,y,z,s)=>{const g=tray();g.scale.setScalar(s);g.set(100,0);return add(g,x,y,z)},tb=(x,y,z)=>{add(E(C(.85,.85,.1,24),w,0,0,0),x,y+.95,z);add(E(C(.1,.2,.95,10),yl,0,0,0),x,y+.47,z)};
  G.big=[cup(STALL[0],3.1,STALL[1]+1.9,2.5)];G.cu=[];G.sh=[cr.add('beaver',STALL[0]+1.5,z0+STALL[1]+1.6,{own:1,s:1,yaw:Math.PI+.7})];
  const SPC=[['panda','cow','fox'],['koala','deer','monkey'],['panda','beaver','cow']];
  for(const k of[0,1]){const q=at(ML[k]),y=q.y-.42;tb(2.7,y,q.z+.5);G.big.push(cup(2.7,y+1,q.z+.5,1.25));G.sh.push(cr.add('beaver',3.3,z0+q.z+1.9,{own:1,s:.85,y,yaw:Math.PI+.9}));G.cu.push(SPC[k].map((sp,i)=>cr.add(sp,-2.4-(i==1?.9:0),z0+q.z-1.9+i*1.9,{own:1,s:.85,y,yaw:Math.PI/2})))}
  G.cu.push(SPC[2].map((sp,i)=>cr.add(sp,[-2.6,3.4,2.4][i],z0+ZE+[3,4,2.6][i],{own:1,s:.95,yaw:Math.PI+[-.3,.5,.4][i]})));sg('外送請放這裡',0,4.3,ZE+6);
  {const q=at(ML[0]),p=at(ML[1]);for(const[t,z,y]of[['第 2 段',q.z+MR+.2,q.y],['第 3 段',p.z+MR+.2,p.y]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.95).rotateY(Math.PI),new THREE.MeshBasicMaterial({map:X.label(t,{w:480,h:134,size:92,bg:'#23324a',fg:'#ffd23f',border:'#fff'}),toneMapped:false}));add(m,0,y+4,z);for(const s of[-1,1])add(E(C(.08,.08,4.9,10),s>0?rd:yl,0,0,0),s*1.75,y+1.95,z)}}
  G.mk=[0,1].map(()=>cr.add('monkey',0,0,{own:1,s:1.05,vis:false}));
  // 在下面飛的鳥，看得出有多高
  {const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.35,0,0,-.3,1.5,.35,-.35],3));gm.computeVertexNormals();const m=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,toneMapped:false});G.bi=[...Array(6)].map((_,i)=>{const g=new THREE.Group(),a=new THREE.Mesh(gm,m),b=new THREE.Mesh(gm,m);b.scale.x=-1;g.add(a,b);g.w=[a,b];g.scale.setScalar(.9+i%3*.25);return add(g)})}
  G.ws=new THREE.InstancedMesh(new THREE.BoxGeometry(2.6,.045,.045),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,toneMapped:false}),30);G.ws.frustumCulled=false;G.ws.visible=false;scene.add(G.ws);G.wp=[...Array(30)].map(()=>[rnd(),rnd()*6-1.5,rnd()*13-2,.7+rnd()*.7]);
  G.dm=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,10,8),lam(0xc98a4e),40);G.dm.frustumCulled=false;G.dm.count=0;scene.add(G.dm);
  G.tr=tray()}
function logAt(i,y){const q=G.lq[i];o3.position.set(q.x,q.y-LR+y,q.z);o3.rotation.set(0,0,0);o3.scale.set(1,1,1);o3.lookAt(q.x+q.tx,q.y-LR+y+q.ty,q.z+q.tz);o3.updateMatrix();G.log.setMatrixAt(i,o3.matrix);if(i%4==0)G.bd.setMatrixAt(i/4,o3.matrix)}
const qz=new THREE.Quaternion(),V3Z=new THREE.Vector3(0,0,1);
function vis(dt,mzn){const n=Math.abs(mzn-ZI)<=1&&me.z>Z0()-70&&me.z<Z0()+W.ZL+70,T=X.clock,dn=flag(D),z0=Z0();G.r.visible=n;const nz=(z,d=75)=>n&&Math.abs(z-me.z)<d;for(const a of[...G.cu.flat(),...G.sh])a.vis=nz(a.z);
  const b=me.br;
  // 自己
  const my=!!b;if(my&&(G.sp!==X.sp()||G.pc!==X.myN())){G.sp=X.sp();G.pc=X.myN();if(G.me){G.me.remove(G.tr);scene.remove(G.me);G.me.free?.()}G.me=X.mkHero();G.tr.position.y=G.me.top-.03;G.me.add(G.tr);scene.add(G.me)}if(G.me)G.me.visible=my;if(my){X.hands.visible=false;const m=G.me,mv=!b.done&&Math.abs(b.v)>.5;m.position.set(me.x,me.y,me.z);m.rotation.set(0,me.yaw,0);m.quaternion.multiply(qz.setFromAxisAngle(V3Z,b.fall?b.fall.r:clamp(b.a,-1.1,1.1)*.72));m.pose(b.fall?'run':b.done&&b.ok?'dance':mv?(b.help||b.v>5.6?'run':'walk'):'idle',T*(b.fall?2.4:b.help?1.4:1.7));G.tr.visible=!b.help&&!(b.fall&&b.fall.t>.25);G.tr.set(b.c,clamp(b.a,-1,1))}
  me.tb=my&&!b.help&&!b.fall?[Math.round(b.c),+clamp(b.a,-1,1).toFixed(2)]:null;
  if(n){for(let i=0;i<G.ln;i++)if(Math.abs(G.lq[i].z+z0-me.z)<48)logAt(i,wob(G.lq[i].s,T));G.log.instanceMatrix.needsUpdate=G.bd.instanceMatrix.needsUpdate=true;
    G.rg.visible=!X.solo&&!dn;G.tx.forEach((t,k)=>{t.visible=!X.solo&&!dn&&nz(MS[k].z+z0,40);t.material.color.setHex(held(k)?0xffe26a:0xffffff)});
    G.cu.flat().forEach(a=>{a.a=dn?'dance':'idle'});G.big.forEach(g=>g.rotation.y=T*.5);A.clf.forEach(q=>q.g.visible=Math.abs(q.cz-me.z)<98);A.mist?.forEach((m,i)=>{m.offset.y=T*(.006+i*.003);m.offset.x=Math.sin(T*.05+i)*.1});
    G.bi.forEach((g,i)=>{const a=T*(.32+i*.04)*(i%2?1:-1)+i*1.9,R=6+i*1.6;g.position.set(Math.cos(a)*R+(i%2?5:-5),-8-i*3.2,clamp(me.z-z0,20,ZE-20)+14+Math.sin(a)*R);g.rotation.y=-a+(i%2?0:Math.PI);const f=Math.sin(T*7+i)*.5;g.w[0].rotation.z=f;g.w[1].rotation.z=-f})}
  // 猴子
  G.mk.forEach((a,k)=>{const h=monk(k);if(!X.host&&h.on){h.x=h.tx;h.z=h.tz;h.wr=Math.max(0,(h.wr||0)-dt)}a.vis=n&&!dn&&h.on&&h.mode>0;if(!a.vis){a.pm=h.mode;return}if(h.mode!=4){a.k=Math.max(0,pil(h));a.x=h.x;a.z=h.z;a.up=h.mode==9?clamp((3-(h.wr||0))/1.6,0,1):1;a.fy=0}else{a.fy=(a.fy||0)+dt;a.up=1-a.fy*a.fy*1.1;}const Q=MS[a.k||0];a.yaw=Q.yaw;const by=Q.y-(1-a.up)*7.5;a.a=h.mode==1?'gesture-positive':'run';a.rate=h.mode==1?3:1.5;a.y=by+(h.mode==1?Math.abs(Math.sin(T*15))*.28:h.mode==4?Math.sin(Math.min(1,a.fy*3)*Math.PI)*.9:0);if(h.mode!==a.pm){const p=[h.x,h.z];if(mzn==ZI&&X.playing){if(h.mode==9){au.cry('monkey',p);bubble(a,'搖搖樂時間～')}if(h.mode==1){au.cry('monkey',p);bubble(a,pick(rnd,['嘿咻！嘿咻！','掉下來！掉下來！','我要喝珍奶！']))}if(h.mode==4){au.cry('monkey',p);bubble(a,pick(rnd,['嚇死猴了！','好啦不搖了','快溜！']))}}a.pm=h.mode}if(h.mode==1&&mzn==ZI&&(a.sn=(a.sn||0)-dt)<0){a.sn=.22;sfx.rumble([h.x,h.z])}});
  // 側風
  {const h=H[147];if(!X.host&&h.on)h.wr=Math.max(0,(h.wr||0)-dt);const bl=my&&h.on&&(h.mode==1||h.mode==9)&&!b.help&&!b.fall;G.ws.visible=bl;if(bl){const d=wdir(),st=h.mode==1,y=me.yaw,rx=-Math.cos(y),rz=Math.sin(y),fx=Math.sin(y),fz=Math.cos(y);G.ws.material.opacity=st?.85:.3;G.wp.forEach((p,i)=>{p[0]=(p[0]+dt*(st?1.7:.6)*p[3])%1;const u=(p[0]*2-1)*9*d;o3.position.set(me.x+rx*u+fx*p[2],me.y+p[1],me.z+rz*u+fz*p[2]);o3.rotation.set(0,Math.atan2(-rz,rx),0);o3.scale.set(st?p[3]*1.3:.5,1,1);o3.updateMatrix();G.ws.setMatrixAt(i,o3.matrix)});G.ws.instanceMatrix.needsUpdate=true}if(h.mode!==G.wm){G.wm=h.mode;if(bl){if(h.mode==1)au.nz(2.6,{f:500,to:1500,ft:'bandpass',q:1.2,v:.75});else au.nz(1.4,{f:300,to:700,ft:'bandpass',q:2,v:.28})}}}
  // 灑出來的奶茶
  for(let i=dr.length-1;i>=0;i--){const p=dr[i];p.t-=dt;p.b-=11*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;if(p.t<0)dr.splice(i,1)}dr.forEach((p,i)=>{o3.position.set(p.x,p.y,p.z);o3.rotation.set(0,0,0);o3.scale.setScalar(1);o3.updateMatrix();G.dm.setMatrixAt(i,o3.matrix)});G.dm.count=dr.length;G.dm.instanceMatrix.needsUpdate=true;
  // 進度變化的提示（隊友送到也會看到）
  const k=good();if(k!==G.k){const o=G.k;G.k=k;if(o!==undefined&&k>o&&mzn==ZI&&X.playing&&!dn){if(!me.tb)sub(`朋友送到一杯，${k}/3`,2.2);const q=[,['第 2 段！','橋長 3 倍，小心猴子和側風'],['第 3 段！','最長最晃，送到就過關']][k];if(q)setTimeout(()=>{if(X.playing&&!flag(D))big(q[0],q[1])},1500)}}}
// 朋友頭上的托盤和歪掉的身體
function av(v,d){const t=Array.isArray(d.tb)&&d.tb.every(Number.isFinite)?d.tb:null;if(t&&!v.tray){v.tray=tray();v.tray.position.y=v.ol.top-.03;v.ol.add(v.tray)}if(v.tray){v.tray.visible=!!t;if(t){v.ba=damp(v.ba||0,clamp(t[1],-1,1),12,1/60);v.tray.set(clamp(t[0],0,100),v.ba);v.ol.quaternion.multiply(qz.setFromAxisAngle(V3Z,v.ba*.72))}}}
function reset(){evN=me.nx?.at(-1)?.[0]||evN;for(let i=145;i<149;i++)Object.assign(H[i],{x:0,z:Z0()+30,tx:0,tz:Z0()+30,mode:0,wr:0,mv:0,yaw:0,ti:null,rest:i==147?5:6,nr:0,pk:0,pm:undefined});me.br=null;me.brf=0;me.tb=null;if(FD){FD=null;if(fe)fe.style.opacity=0}G.k=undefined;ACT.fill(0)}
return{on,sim,onEv,onSk,player,tests,objective,tip,targets,danger,help,gauge,cam,av,vis,build,reset,inPit,at,TL,ML,SS,RP,PS,MS,safe,good,board,assist,put,STALL,get fd(){return FD}}};
