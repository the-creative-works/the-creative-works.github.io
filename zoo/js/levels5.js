// 第 18 關：端珍奶過獨木橋（傾斜手機保持平衡）
// H 的編號：145-146 搖橋的猴子、147 側風、148 哪幾根柱子有人扶
export default X=>{
const{THREE,scene,me,H,A,ZONES,sfx,au,rnd,pick,E,S,C,lam,glow,clamp,lerp,damp,angd,flag,setF,reg,setR,sub,big,confetti,bubble,net,avs,TI}=X;
const ZI=17,D='d'+ZI,Z0=()=>ZONES[ZI].z0,hyp=Math.hypot,ceil=Math.ceil,RD=(x,z,a,b)=>hyp(x-a,z-b),shake=v=>X.shake(v);
let evN=0;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
// ---- 橋的路線 ----
const HH=5.2,LR=.4,PTS=[[0,HH,11],[-7,HH+.1,12.2],[-12.6,HH+.35,17],[-12,HH+.5,23.4],[-4.6,HH+.3,28],[4.6,HH+.3,30.4],[12.2,HH+.55,34],[12.4,HH+.5,40],[6.6,HH+.2,44.2],[0,HH,47.6]];
const crv=new THREE.CatmullRomCurve3(PTS.map(p=>new THREE.Vector3(...p)),false,'centripetal'),N=260,TL=crv.getLength(),TP=crv.getSpacedPoints(N),TT=TP.map((p,i)=>{const a=TP[Math.max(0,i-1)],b=TP[Math.min(N,i+1)],l=a.distanceTo(b);return[(b.x-a.x)/l,(b.y-a.y)/l,(b.z-a.z)/l]});
const at=s=>{const u=clamp(s/TL,0,1)*N,i=Math.min(N-1,Math.floor(u)),f=u-i,a=TP[i],b=TP[i+1],t=TT[i],q=TT[i+1],tx=lerp(t[0],q[0],f),ty=lerp(t[1],q[1],f),tz=lerp(t[2],q[2],f);return{x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),z:lerp(a.z,b.z,f),tx,ty,tz,yaw:Math.atan2(tx,tz)}};
const RP=[TL*.36,TL*.68],SAFE=1.5,safe=s=>s<1.4||s>TL-1.6||RP.some(p=>Math.abs(s-p)<SAFE),sec=s=>s<RP[0]?0:s<RP[1]?1:2;
const PS=[.18,.52,.79,.92].map(k=>k*TL),PP=PS.map(s=>{const q=at(s);return[q.x,q.z,q.y]}),NP=PS.length;
// ---- 進度：r 送到幾杯、i 灑太多幾次 ----
const bb=()=>reg('bb',{r:0,i:0}),good=()=>bb().r,bad=()=>Math.min(3,bb().i||0),need=()=>3+bad(),stars=()=>3-bad(),OKC=50;
const monk=k=>H[145+k],busy=h=>h.on&&(h.mode==9||h.mode==1),pil=h=>(h.mv|0)-1,held=k=>((X.host?H[148].x:H[148].tx)|0)>>k&1;
const ACT=PS.map(()=>0);// 每根柱子現在搖得多大（畫面和手感共用）
const wob=(s,T)=>{if(safe(s))return 0;let y=Math.sin(T*1.7+s*.5)*.035*(1+sec(s)*.5);for(let k=0;k<NP;k++)if(ACT[k]>.01){const f=Math.max(0,1-Math.abs(s-PS[k])/8);y+=Math.sin(T*24+s)*.075*f*ACT[k]}return y};
// ======================== 自己走在橋上 ========================
const STALL=[4.6,6.4];
function board(){me.br={s:.2,v:0,a:0,av:0,c:100,p:rnd()*9,t:0};me.kx=me.kz=me.vy=0;me.yaw=at(.2).yaw;me.pitch=0;me.spin=me.slip=0;cyaw=me.yaw;TI.cal();sfx.whee();sfx.blip(900);sub(TI.on?'傾斜手機保持平衡，會自己往前走':X.MOBILE?'搖桿左右推保持平衡，會自己往前走':'按 A、D 保持平衡，會自己往前走',3.2)}
function home(){me.x=2.4;me.z=Z0()+5;me.y=0;me.vy=me.kx=me.kz=0;me.yaw=.9;me.pitch=0;me.ground=true;me.imm=1.5}
function fail(t,drop){const b=me.br;me.brf=(me.brf||0)+1;X.st('w',1);me.hits++;sfx.no();if(drop){const q=at(b.s),d=Math.sign(b.a)||1;me.br=null;me.brt=2.3;me.y=q.y;me.kx=-Math.cos(q.yaw)*d*3.4;me.kz=Math.sin(q.yaw)*d*3.4;me.vy=2.4;me.ground=false;me.spin=1.1;me.imm=3;sfx.whee();shake(.35);X.hand()}else{b.back=0;b.c=0}sub(t,2.6)}
function walk(dt){const b=me.br,q0=at(b.s),T=X.clock;me.slip=0;me.wk=0;me.spin=0;me.flat=0;b.t+=dt;
  if(b.back!==undefined){// 搭滑索回攤子
    b.back+=dt/1.5;const u=clamp(b.back,0,1),a=at(b.bs??=b.s);me.x=lerp(a.x,2.4,u);me.z=lerp(Z0()+a.z,Z0()+5,u);me.y=lerp(a.y+.4,0,u*u)+Math.sin(u*Math.PI)*2.2;me.vy=me.kx=me.kz=0;me.ground=true;me.imm=Math.max(me.imm,.3);b.a=Math.sin(T*9)*.2;if(u>=1){me.br=null;home();X.hand()}return}
  if(flag(D)){me.br=null;me.x=0;me.z=Z0()+54;me.y=0;me.yaw=0;X.hand();return}
  if(b.done){b.done-=dt;b.a=damp(b.a,0,8,dt);if(b.done<=0){b.back=0;b.c=0}}
  else{const K=X.K,m=X.modal?0:1,u=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(X.mv.x||0)+TI.value(),-1,1)*m,f=((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+(X.mv.y||0))*m,r=Math.min(3,good()),sf=safe(b.s),sc=sec(b.s),ez=(1-.12*Math.min(4,me.brf||0))*(X.solo?.86:1)*[.75,.96,1.12,1.12][r];
    b.v=damp(b.v,!m||f<-.35?0:f>.6?3.4:2.45,5,dt);b.s+=b.v*dt;
    if(sf){b.a=damp(b.a,0,5,dt);b.av=damp(b.av,0,6,dt)}
    else{let F=(Math.sin(b.t*1.25+b.p)*.62+Math.sin(b.t*2.15+b.p*2)*.38)*[.95,1.25,1.5][sc]*(1+.14*r),jo=0;const w=H[147];
      if(w.on&&w.mode==1&&(sc||r))F+=wdir()*(2.3+.35*r)*Math.sin(clamp(w.wr/2.6,0,1)*Math.PI)**.6*(sc?1:.6);
      for(let k=0;k<NP;k++){const g=Math.max(0,1-Math.abs(b.s-PS[k])/7.5);if(g>0&&ACT[k]>.02){F+=Math.sin(T*3.3+k)*2.3*g*ACT[k];jo+=g*ACT[k]}if(g>0&&held(k))F*=1-.6*g}
      b.av+=(b.a*(1.15+.75*ez)+u*5.8+F*ez*1.12)*dt;b.av*=Math.exp(-(2.3+2*Math.max(0,1-ez))*dt);b.a+=b.av*dt;if(jo>.2)shake(.1*jo);
      const x=Math.abs(b.a)-.3;if(x>0||jo>.35){const o=b.c;b.c=Math.max(0,b.c-(x>0?(x*x*85+x*8)*(b.v>3?1.4:1):0)*dt-(jo>.35?1.6*jo*dt:0));drip(o-b.c)}
      if(Math.abs(b.a)>1)return fail(pick(rnd,['失去平衡，掉進河裡了！','撲通！珍奶請河裡的魚喝了','河：「謝謝招待」']),1);if(b.c<=0)return fail('珍奶灑光了，回去重端一杯')}
    if((b.st=(b.st||0)-b.v*dt)<0){b.st=1.2;sfx.step(0)}
    if(b.s>=TL-.7){b.s=TL-.7;b.v=0;b.done=1.9;const ok=b.c>=OKC,c=Math.round(b.c);ev(90,ok?1:0);me.brf=ok?Math.floor((me.brf||0)/2):(me.brf||0)+1;const a=G.cu?.[Math.floor(rnd()*3)];if(ok){X.st('h',3);sfx.ding();sfx.big();confetti(me.x,me.y+1.5,me.z+1,46,8);sub(`送到了！還剩 ${c}%`,2.2);if(a)bubble(a,pick(rnd,c>84?['滿滿一杯！','你是走路用飄的嗎？','五星好評！']:['有喝到就好','好喝！','下次可以滿一點']))}else{X.st('w',1);sfx.no();shake(.25);sub(`只剩 ${c}%，灑太多了！扣 1 顆星，多送一趟`,3);if(a)bubble(a,pick(rnd,['我點的是空氣嗎？','我的珍奶呢？','只剩珍珠？']))}}}
  const q=at(b.s);me.x=q.x;me.z=Z0()+q.z;me.y=q.y+wob(b.s,T);me.vy=me.kx=me.kz=0;me.ground=true;me.yaw=q.yaw;me.imm=Math.max(me.imm,.2)}
const wdir=()=>((X.host?H[147].x:H[147].tx)<0?-1:1);
function player(dt,z){for(let k=0;k<NP;k++){let v=0;for(const i of[0,1]){const h=monk(i);if(h.on&&h.mode==1&&pil(h)==k)v=held(k)?.35:1}ACT[k]=damp(ACT[k],z==ZI?v:0,7,dt)}
  if(z!=ZI){if(me.br){me.br=null;X.hand()}me.brt=0;me.brf=0;return}
  if(me.brt>0){if(me.y<.5&&!me.brs){me.brs=1;sfx.splat();sfx.boom();X.splash(me.x,.5,me.z,rnd()*6,80);X.splash(me.x,.5,me.z,rnd()*6,40)}if((me.brt-=dt)<=0){me.brs=0;me.spin=0;home();confetti(me.x,1.2,me.z,16)}}
  if(me.br)walk(dt)}
// ======================== 房主計算 ========================
const goHide=(h,t)=>{h.mode=4;h.wr=1.6;h.nr=t};
function sim(i,h,n,ps,dt){if(flag(D)){h.mode=0;h.mv=0;return}const z0=Z0(),up=ps.filter(p=>p.y>3.6&&p.z>z0+9.5&&p.z<z0+49),r=Math.min(3,good());
  if(i==148){let m=0;for(const p of ps)if(p.y<1.2)PP.forEach((q,k)=>{if(RD(p.x,p.z,q[0],z0+q[1])<2.4)m|=1<<k});h.x=m;h.mode=1;return}
  if(i==147){if(h.mode==0){h.rest=(h.rest??5)-dt;if(!up.length){h.rest=Math.max(h.rest,2.5);return}if(h.rest<=0){h.mode=9;h.wr=2.4;h.x=rnd()<.5?-1:1}}else if((h.wr-=dt)<=0){if(h.mode==9){h.mode=1;h.wr=2.6}else{h.mode=0;h.wr=0;h.rest=5.2-r*.8+rnd()*2.4}}return}
  // 猴子：先倒數 3 秒再搖，被趕走要隔一段時間才會再來
  const k=i-145,o=H[146-k];const near=ps.filter(p=>p.y<1.6).some(p=>p.sa>=0&&RD(p.x,p.z,h.x,h.z)<3);
  if(h.mode==0){h.mv=0;h.rest=(h.rest??6)-dt;if(!up.length||h.rest>0||k&&!(up.length>1||r>1&&!X.solo))return;let b=-1,bd=15;for(const p of up)PP.forEach((q,j)=>{if(j<(r?1:2)||busy(o)&&pil(o)==j)return;const d=RD(p.x,p.z,q[0],z0+q[1]);if(d<bd){bd=d;b=j}});if(b<0)return;h.pk=b;h.mode=9;h.wr=3;const q=PP[b],s=q[0]<0?-1:1;h.x=q[0]+s*9;h.z=z0+q[1]+(rnd()-.5)*5}
  const q=PP[h.pk||0],s=q[0]<0?-1:1,tx=q[0]+s*1.15,tz=z0+q[1];
  if(h.mode==9||h.mode==1){h.mv=(h.pk||0)+1;const dx=tx-h.x,dz=tz-h.z,l=hyp(dx,dz);if(l>.1){const v=Math.min(l,4.4*dt);h.x+=dx/l*v;h.z+=dz/l*v;h.yaw=Math.atan2(dx,dz)}else h.yaw=-s*Math.PI/2;const bt=X.bait;if(near||bt&&RD(bt.x,bt.z,h.x,h.z)<9){goHide(h,15);return}if((h.wr-=dt)<=0){if(h.mode==9){h.mode=1;h.wr=4.6-(X.solo?1:0)}else goHide(h,8.5-r*1.2)}}
  else if(h.mode==4){h.mv=0;h.x+=s*7.5*dt;h.yaw=s*Math.PI/2;if((h.wr-=dt)<=0||Math.abs(h.x)>29){h.mode=0;h.wr=0;h.rest=h.nr||9}}}
function onEv(p,e){if(flag(D))return;if(e[1]==90){const q=bb();if(e[2]){setR('bb',{r:q.r+1,i:q.i||0});if(q.r+1>=need())setF(D)}else setR('bb',{r:q.r,i:Math.min(3,(q.i||0)+1)})}if(e[1]==91&&(e[2]===0||e[2]===1)){const h=monk(e[2]);if(busy(h))goHide(h,15)}}
// 技能：在橋上或橋下都能嚇跑附近的猴子
function onSk(p){if(X.zoneAt(p.z)!=ZI||flag(D))return;for(const k of[0,1]){const h=monk(k);if(busy(h)&&RD(p.x,p.z,h.x,h.z)<9.5)goHide(h,15)}}
// ======================== 介面 ========================
function tests(test){if(flag(D)||me.br||me.brt>0)return;for(const k of[0,1]){const h=monk(k);if(busy(h))test({p:[h.x,.8,h.z],r:3,ok:()=>true,t:()=>'趕走猴子',use(){ev(91,k);sfx.pop();sfx.bonk();X.st('h',2);confetti(h.x,1,h.z,14,5);sub('猴子嚇跑了，橋穩了',1.6)}})}
  test({p:[STALL[0],1,Z0()+STALL[1]],r:3,ok:()=>!me.ride&&!me.gr&&me.y<1,t:()=>'端珍奶',use:board})}
const objective=()=>{const b=me.br;return`送珍奶 ${Math.min(need(),good())}/${need()}　${'★'.repeat(stars())}${'☆'.repeat(3-stars())}${b&&b.back===undefined?`　${ceil(b.c)}%`:''}`};
const upN=()=>[...net.peers.values()].some(o=>Array.isArray(o.d?.tb));
const tip=()=>{const b=me.br;if(b){if(b.back!==undefined)return'搭滑索回攤子';if(b.done)return'';if(b.c<OKC)return'低於 50% 會扣星';if(safe(b.s)&&b.s>2)return'休息平台，這裡不會晃';if(Math.abs(b.a)>.55)return b.a>0?'快往左！':'快往右！';return TI.on?'杯子倒哪邊，就往反邊傾':X.MOBILE?'杯子倒哪邊，就推反邊':'杯子倒哪邊，就按反邊'}
  if(me.brt>0)return'';if([0,1].some(k=>busy(monk(k))))return'去橋下趕走猴子！';if(PP.some((q,k)=>RD(me.x,me.z,q[0],Z0()+q[1])<2.4))return upN()?'扶好了，橋比較不晃':'有人在橋上時，站這裡可以扶橋';return upN()?'站進綠圈扶橋，或再端一杯':'去攤子按「端珍奶」'};
const targets=()=>{if(me.br||me.brt>0)return[];const l=[0,1].filter(k=>busy(monk(k))).map(k=>[monk(k).x,monk(k).z]);return l.length?l:[[STALL[0],Z0()+STALL[1]]]};
function danger(){const b=me.br;if(!b||b.done||b.back!==undefined)return null;for(const k of[0,1]){const h=monk(k);if(busy(h)&&Math.abs(PS[Math.max(0,pil(h))]-b.s)<13)return{i:145+k,h,k:8,nm:'猴子',im:'monkey',t:h.mode==9?'猴子要來搖橋了！':'猴子在搖橋！',hint:upN()||!X.solo?'叫朋友去趕，或用技能嚇跑牠':'用技能嚇跑牠，或拉下搖桿站穩',sm:1}}
  const w=H[147];if(w.on&&(w.mode==9||w.mode==1)&&(sec(b.s)||good())&&!safe(b.s)){const d=wdir();return{i:147,h:{mode:w.mode,wr:w.wr,x:me.x+Math.cos(me.yaw)*d*5,z:me.z-Math.sin(me.yaw)*d*5},k:8,nm:'側風',im:'wind',t:d>0?'左邊吹來側風！':'右邊吹來側風！',hint:d>0?'身體往左傾，頂住':'身體往右傾，頂住',sm:1,ns:1}}return null}
function help(z){if(z==ZI&&X.host){Object.assign(H[147],{mode:0,wr:0,rest:14});for(const k of[0,1]){const h=monk(k);if(busy(h))goHide(h,15);else h.rest=Math.max(h.rest||0,14)}}}
const gauge=()=>{const b=me.br;return b&&b.back===undefined&&!b.done?{v:b.a,bad:Math.abs(b.a)>.55}:null};
// ======================== 外觀 ========================
const G={},o3=new THREE.Object3D(),dr=[];let cyaw=0,own=0;
const on=()=>!!me.br;
function cam(c,dt=1/60){const b=me.br;if(!b){own=0;return}const g=at(b.s+3),q=at(b.s),yw=b.back!==undefined?at(1).yaw+.4:Math.atan2(g.x-q.x||q.tx,g.z-q.z||q.tz);cyaw+=angd(cyaw,yw)*Math.min(1,dt*3.2);own=Math.min(1,own+dt*2.2);const k=own*own*(3-2*own),R=4.9;c.position.set(lerp(c.position.x,me.x-Math.sin(cyaw)*R,k),lerp(c.position.y,me.y+3.3,k),lerp(c.position.z,me.z-Math.cos(cyaw)*R,k));c.rotation.set(-.3+(rnd()-.5)*(b.sh||0),cyaw+Math.PI,-clamp(b.a||0,-1,1)*.09)}
function tray(){const g=new THREE.Group(),w=lam(0xfffdf5),p=new THREE.Group();g.add(E(C(.62,.55,.07,30),lam(0xe5402f),0,.035,0),E(new THREE.TorusGeometry(.6,.04,8,30).rotateX(Math.PI/2),w,0,.08,0));
  p.add(E(new THREE.CylinderGeometry(.36,.26,.86,26,1,true),lam(0xffffff,{transparent:true,opacity:.36,side:THREE.DoubleSide,depthWrite:false}),0,.5,0),E(C(.38,.38,.05,26),w,0,.95,0));const st=E(C(.05,.05,.75,10),lam(0xff86b3),.08,1.12,0);st.rotation.z=-.16;p.add(st);const t=new THREE.Group();t.add(E(C(.335,.25,.8,26),lam(0xd9a066),0,.4,0));t.position.y=.09;p.add(t);for(let i=0;i<12;i++){const a=i*2.4;p.add(E(S(.062,8,6),lam(0x3a2218),Math.cos(a)*.235,.15+(i%3)*.08,Math.sin(a)*.235))}
  // 杯子上的 50% 線
  p.add(E(new THREE.TorusGeometry(.325,.016,6,30).rotateX(Math.PI/2),glow(0xff3b30),0,.5,0));g.add(p);g.cup=p;g.tea=t;g.set=(c,a)=>{t.visible=c>1;t.scale.y=Math.max(.02,c/100);p.position.x=-a*.24;p.position.y=.07;p.rotation.z=a*.3};return g}
function drip(n){G.dq=(G.dq||0)+n;while(G.dq>1.4&&me.br){G.dq-=1.4;if(dr.length>39)dr.shift();const b=me.br,d=Math.sign(b.a)||1,y=me.yaw;dr.push({x:me.x-Math.cos(y)*d*.9,y:me.y+2.1,z:me.z+Math.sin(y)*d*.9,a:-Math.cos(y)*d*(1+rnd()*1.6),b:1+rnd()*1.6,c:Math.sin(y)*d*(1+rnd()*1.6),t:1.3})}}
function build(){const add=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);G.r.add(m);return m},z0=Z0();G.r=new THREE.Group();G.r.position.z=z0;scene.add(G.r);const w=lam(0xffffff),yl=lam(0xffc928),rd=lam(0xe5402f),bl=lam(0x1f6fe5),wd=lam(0xb0713a);
  // 圓木一節一節，晃的時候會跟著動
  const n=ceil(TL/.86);G.ln=n;G.log=new THREE.InstancedMesh(new THREE.CylinderGeometry(LR,LR,.84,18).rotateX(Math.PI/2),lam(0xffffff),n);G.log.castShadow=G.log.receiveShadow=true;G.log.frustumCulled=false;const cs=[0xb57842,0xa86c38,0xbf844c].map(c=>new THREE.Color(c));for(let i=0;i<n;i++)G.log.setColorAt(i,cs[i%3]);G.r.add(G.log);
  G.bd=new THREE.InstancedMesh(new THREE.TorusGeometry(LR+.02,.055,8,22),lam(0xffe3b0),ceil(n/4));G.bd.frustumCulled=false;G.r.add(G.bd);
  // 起點、休息平台、終點
  const plat=(s,R,c,h)=>{const q=at(s);add(E(C(R,R-.15,.34,34),c,0,0,0),q.x,q.y-.17,q.z);add(E(new THREE.TorusGeometry(R,.12,10,38).rotateX(Math.PI/2),w,0,0,0),q.x,q.y-.05,q.z);const H1=q.y-.3;add(E(C(.42,.62,H1,18),h,0,0,0),q.x,H1/2,q.z);for(let i=1;i<4;i++)add(E(new THREE.TorusGeometry(.56,.1,8,22).rotateX(Math.PI/2),w,0,0,0),q.x,H1*i/4,q.z)};
  plat(.2,1.9,rd,yl);for(const s of RP)plat(s,SAFE+.05,yl,bl);{const q=at(TL);add(E(C(3.3,3,.36,40),bl,0,0,0),0,q.y-.19,q.z+1.7);add(E(new THREE.TorusGeometry(3.3,.13,10,44).rotateX(Math.PI/2),w,0,0,0),0,q.y-.05,q.z+1.7);const h=q.y-.3;add(E(C(.8,1.1,h,22),rd,0,0,0),0,h/2,q.z+1.7);for(let i=1;i<4;i++)add(E(new THREE.TorusGeometry(1,.12,8,26).rotateX(Math.PI/2),w,0,0,0),0,h*i/4,q.z+1.7);const t=add(E(C(.95,.95,.1,28),w,0,0,0),0,q.y+.95,q.z+2.3);add(E(C(.12,.2,.95,12),yl,0,0,0),0,q.y+.47,q.z+2.3);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(5,1.15).rotateY(Math.PI),new THREE.MeshBasicMaterial({map:X.label('外送請放這裡',{w:640,h:148,size:92,bg:'#e02457',fg:'#fff',border:'#ffd23f'}),toneMapped:false}));add(m,0,q.y+3.9,q.z+4.6);for(const s of[-1,1])add(E(C(.09,.09,4.4,10),w,0,0,0),s*2.55,q.y+2.2,q.z+4.65)}
  // 橋柱：站進綠圈可以扶橋
  G.pl=PP.map(([x,z,y],k)=>{const g=new THREE.Group();g.add(E(C(.3,.44,y-.5,18),[yl,rd,bl,yl][k],0,(y-.5)/2,0),E(S(.5,18,12),w,0,y-.75,0,[1,.5,1]));for(let i=1;i<4;i++)g.add(E(new THREE.TorusGeometry(.42,.075,8,20).rotateX(Math.PI/2),w,0,(y-.5)*i/4,0));add(g,x,0,z);g.rg=add(new THREE.Mesh(new THREE.RingGeometry(2,2.4,46).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2bd66a,transparent:true,opacity:.75,depthWrite:false,toneMapped:false})),x,.14,z);g.rg.renderOrder=3;const t=new THREE.Sprite(new THREE.SpriteMaterial({map:X.label('扶橋',{w:256,h:110,size:78,bg:'#1f8f4a',fg:'#fff',border:'#fff'}),toneMapped:false}));t.scale.set(1.5,.64,1);g.tx=add(t,x,2.7,z);return g});
  const cr=X.crowd;{const q=at(TL);G.cu=[['panda',-1.7,2.6],['cow',0,3.7],['fox',1.7,2.6]].map(([sp,x,z])=>cr.add(sp,x,z0+q.z+z,{own:1,s:.95,y:q.y,yaw:Math.PI+x*.25}))}
  G.mk=[0,1].map(()=>cr.add('monkey',0,0,{own:1,s:1.05,vis:false}));G.sh=cr.add('beaver',STALL[0]+1.5,z0+STALL[1]+1.6,{own:1,s:1,yaw:Math.PI+.7});
  G.ws=new THREE.InstancedMesh(new THREE.BoxGeometry(2.6,.045,.045),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,toneMapped:false}),30);G.ws.frustumCulled=false;G.ws.visible=false;scene.add(G.ws);G.wp=[...Array(30)].map(()=>[rnd(),rnd()*6-1.5,rnd()*13-2,.7+rnd()*.7]);
  G.dm=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,10,8),lam(0xc98a4e),40);G.dm.frustumCulled=false;G.dm.count=0;scene.add(G.dm);
  G.tr=tray();{const g=tray();g.scale.setScalar(2.5);g.set(100,0);add(g,STALL[0],3.1,STALL[1]+1.9);G.big=g}}
const qz=new THREE.Quaternion(),V3Z=new THREE.Vector3(0,0,1);
function vis(dt,mzn){const n=Math.abs(mzn-ZI)<=1,T=X.clock,dn=flag(D),z0=Z0();G.r.visible=n;for(const a of[...G.cu,G.sh])a.vis=n;
  const b=me.br;
  // 自己
  const my=!!b;if(my&&(G.sp!==X.sp()||G.pc!==X.myN())){G.sp=X.sp();G.pc=X.myN();if(G.me){G.me.remove(G.tr);scene.remove(G.me);G.me.free?.()}G.me=X.mkHero();G.tr.position.y=G.me.top-.03;G.me.add(G.tr);scene.add(G.me)}if(G.me)G.me.visible=my;if(my){X.hands.visible=false;const m=G.me,mv=b.back===undefined&&!b.done&&b.v>.5;m.position.set(me.x,me.y,me.z);m.rotation.set(0,me.yaw,0);m.quaternion.multiply(qz.setFromAxisAngle(V3Z,clamp(b.a,-1.1,1.1)*.72));m.pose(b.back!==undefined?'run':b.done?'dance':mv?'walk':'idle',T*(b.v>3?1.5:1));G.tr.set(b.c,clamp(b.a,-1,1))}
  me.tb=my&&b.back===undefined?[Math.round(b.c),+clamp(b.a,-1,1).toFixed(2)]:null;
  if(n){for(let i=0;i<G.ln;i++){const s=(i+.5)/G.ln*TL,q=at(s);o3.position.set(q.x,q.y-LR+wob(s,T),q.z);o3.rotation.set(0,0,0);o3.scale.set(1,1,1);o3.lookAt(q.x+q.tx,q.y-LR+wob(s,T)+q.ty,q.z+q.tz);o3.updateMatrix();G.log.setMatrixAt(i,o3.matrix);if(i%4==0)G.bd.setMatrixAt(i/4,o3.matrix)}G.log.instanceMatrix.needsUpdate=G.bd.instanceMatrix.needsUpdate=true;
    G.pl.forEach((g,k)=>{const h=held(k)&&!dn;g.rotation.z=ACT[k]*Math.sin(T*24)*.035;g.rg.visible=g.tx.visible=!X.solo&&!dn;g.rg.material.color.setHex(h?0xffd23f:0x2bd66a);g.rg.scale.setScalar(h?1:1+Math.sin(T*4+k)*.05);g.tx.position.y=2.7+Math.sin(T*2.4+k)*.08});
    G.cu.forEach((a,i)=>{a.a=dn?'dance':'idle'});G.big.rotation.y=T*.5}
  // 猴子
  G.mk.forEach((a,k)=>{const h=monk(k);if(!X.host&&h.on){if(RD(h.x,h.z,h.tx,h.tz)>5){h.x=h.tx;h.z=h.tz}h.x=damp(h.x,h.tx,14,dt);h.z=damp(h.z,h.tz,14,dt);h.wr=Math.max(0,(h.wr||0)-dt)}a.vis=n&&!dn&&h.on&&h.mode>0;if(!a.vis){a.pm=h.mode;return}a.x=h.x;a.z=h.z;a.yaw+=angd(a.yaw,h.yaw)*Math.min(1,dt*12);a.a=h.mode==1?'gesture-positive':'run';a.rate=h.mode==1?3:1.5;a.y=h.mode==1?Math.abs(Math.sin(T*15))*.28:0;if(h.mode!==a.pm){const p=[h.x,h.z];if(mzn==ZI&&X.playing){if(h.mode==9){au.cry('monkey',p);bubble(a,'搖搖樂時間～')}if(h.mode==1){au.cry('monkey',p);bubble(a,pick(rnd,['嘿咻！嘿咻！','掉下來！掉下來！','我要喝珍奶！']))}if(h.mode==4){au.cry('monkey',p);bubble(a,pick(rnd,['嚇死猴了！','好啦不搖了','快溜！']))}}a.pm=h.mode}if(h.mode==1&&mzn==ZI&&(a.sn=(a.sn||0)-dt)<0){a.sn=.22;sfx.rumble([h.x,h.z])}});
  // 側風
  {const h=H[147];if(!X.host&&h.on)h.wr=Math.max(0,(h.wr||0)-dt);const bl=my&&h.on&&(h.mode==1||h.mode==9)&&b.back===undefined;G.ws.visible=bl;if(bl){const d=wdir(),st=h.mode==1,y=me.yaw,rx=-Math.cos(y),rz=Math.sin(y),fx=Math.sin(y),fz=Math.cos(y);G.ws.material.opacity=st?.85:.3;G.wp.forEach((p,i)=>{p[0]=(p[0]+dt*(st?1.7:.6)*p[3])%1;const u=(p[0]*2-1)*9*d;o3.position.set(me.x+rx*u+fx*p[2],me.y+p[1],me.z+rz*u+fz*p[2]);o3.rotation.set(0,Math.atan2(-rz,rx),0);o3.scale.set(st?p[3]*1.3:.5,1,1);o3.updateMatrix();G.ws.setMatrixAt(i,o3.matrix)});G.ws.instanceMatrix.needsUpdate=true}if(h.mode!==G.wm){G.wm=h.mode;if(bl){if(h.mode==1)au.nz(2.6,{f:500,to:1500,ft:'bandpass',q:1.2,v:.75});else au.nz(1.4,{f:300,to:700,ft:'bandpass',q:2,v:.28})}}}
  // 灑出來的奶茶
  for(let i=dr.length-1;i>=0;i--){const p=dr[i];p.t-=dt;p.b-=11*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;if(p.t<0||p.y<0)dr.splice(i,1)}dr.forEach((p,i)=>{o3.position.set(p.x,p.y,p.z);o3.rotation.set(0,0,0);o3.scale.setScalar(1);o3.updateMatrix();G.dm.setMatrixAt(i,o3.matrix)});G.dm.count=dr.length;G.dm.instanceMatrix.needsUpdate=true;
  // 進度變化的提示（隊友送到也會看到）
  const k=good()+'_'+bad();if(k!==G.k){const o=G.k;G.k=k;if(o!==undefined&&mzn==ZI&&X.playing&&!dn){const g=good(),og=+o.split('_')[0];if(g>og&&!my)sub(`朋友送到一杯，${g}/${need()}`,2.2);if(g>og&&g<4){const q=[,['第 2 趟！','中段也會有猴子，風也變強'],['第 3 趟！','晃得更厲害，慢慢走'],['加送一趟！','穩住就過關']][g];if(q)setTimeout(()=>{if(X.playing&&!flag(D))big(q[0],q[1])},2100)}}}}
// 朋友頭上的托盤和歪掉的身體
function av(v,d){const t=Array.isArray(d.tb)&&d.tb.every(Number.isFinite)?d.tb:null;if(t&&!v.tray){v.tray=tray();v.tray.position.y=v.ol.top-.03;v.ol.add(v.tray)}if(v.tray){v.tray.visible=!!t;if(t){v.ba=damp(v.ba||0,clamp(t[1],-1,1),12,1/60);v.tray.set(clamp(t[0],0,100),v.ba);v.ol.quaternion.multiply(qz.setFromAxisAngle(V3Z,v.ba*.72))}}}
function reset(){evN=me.nx?.at(-1)?.[0]||evN;for(let i=145;i<149;i++)Object.assign(H[i],{x:0,z:Z0()+30,tx:0,tz:Z0()+30,mode:0,wr:0,mv:0,yaw:0,ti:null,rest:i==147?5:6,nr:0,pm:undefined});me.br=null;me.brt=0;me.brf=0;me.brs=0;me.tb=null;G.k=undefined;ACT.fill(0)}
return{on,sim,onEv,onSk,player,tests,objective,tip,targets,danger,help,gauge,cam,av,vis,build,reset,at,TL,RP,PS,PP,safe,need,good,bad,board,STALL}};
