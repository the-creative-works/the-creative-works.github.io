// 第 1 關：抓動物回圈。分四批：蛋 4 → 小雞 8 → 小豬 3 → 狐狸 4
// 拖太久，食物鏈更上面的動物會來叼走圈裡的：浣熊偷蛋、狐狸咬小雞、老虎咬小豬、獅子咬狐狸
export const ANI=[0,1,2,3,4,5,121,122,123,124,125,126,127,128,129,130,131,140,141],PRED=132;
const T=[
 {k:'egg',n:'蛋',c:'顆',ids:[128,129,130,131],p:'cat',pn:'浣熊',ps:.95,pv:4.3},
 {k:'chick',n:'小雞',c:'隻',s:.62,v:4.4,f:1,ids:[0,1,2,3,4,5,121,122],p:'fox',pn:'狐狸',ps:1.1,pv:4.6},
 {k:'pig',n:'小豬',c:'隻',s:.8,v:5.2,f:1.3,run:5,rs:1.8,ids:[123,124,125],p:'tiger',pn:'老虎',ps:1.35,pv:4.9},
 {k:'fox',n:'狐狸',c:'隻',s:.82,v:7.1,f:1.7,run:3.5,rs:1.75,ids:[126,127,140,141],p:'lion',pn:'獅子',ps:1.5,pv:5.1}];
export const isA=i=>i<6||i>120&&i<132||i==140||i==141,ty=i=>T.find(t=>t.ids.includes(i));
const OUT=[[27,5],[27,54],[-27,6],[-26,55],[4,57]],TL=14;
import {RGRAY,raccoonFace,faceMat,tailMat,tailGeo} from './raccoon.js?v=0650ae44';
export default X=>{const{THREE,scene,me,A,sfx,au,rnd,pick,E,S,lam,clamp,flag,setF,sub,confetti,bubble}=X,hyp=Math.hypot,RD=(x,z,a,b)=>hyp(x-a,z-b),G={};
 let evN=0;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
 // 抓到、被叼走都只加記號，不會消失，這樣大家連線才會一致
 const hk=(i,n)=>n?`h${i}_${n}`:'h'+i,nC=i=>{let n=0;while(flag(hk(i,n)))n++;return n},got=i=>{const n=nC(i);return n>0&&!flag(`l${i}_${n}`)};
 const put=i=>{if(!got(i))setF(hk(i,nC(i)))},lose=i=>{const n=nC(i);if(got(i))setF(`l${i}_${n}`)};
 const left=t=>t.ids.filter(i=>!got(i)).length,stage=()=>{if(flag('d0'))return 4;const k=T.findIndex(t=>left(t)>0);return k<0?4:k},cur=()=>T[Math.min(3,stage())],H=()=>X.H[PRED];
 const start=()=>X.solo?(stage()==3?30:21):17;
 // ======================== 房主：掠食動物 ========================
 // mode：0 還沒來、9 倒數、1 衝向動物圈、2 叼著跑、3 逃走
 // 咬走哪一隻記在 pr，最後放進 mv 傳給大家（移動會改掉 mv）
 function pred(h,n,ps,dt){if(h.pr===undefined&&(h.mode==1||h.mode==2||h.mode==9)){h.mode=3;h.wr=2}pred0(h,n,ps,dt);h.mv=h.pr||0}
 function pred0(h,n,ps,dt){const s=stage(),t=T[s];h.tug=Math.max(0,(h.tug||0)-dt);h.stun=0;if(!t){h.mode=0;return}if(h.sg!==s){h.sg=s;if(h.mode!=2)h.mode=0;h.rest=start()}
  const cu=t.ids.filter(got),[px,pz]=A.pen,far=l=>l.slice().sort((a,b)=>RD(b[0],b[1],px,pz)-RD(a[0],a[1],px,pz));
  if(h.mode==0){if(!cu.length||!ps.length)return;h.rest-=dt*(1+.12*(ps.length-1));if(h.rest>0)return;const q=pick(rnd,[OUT[1],OUT[4],OUT[2],OUT[3]]),c=n.pos(n.free(n.idx(q[0],q[1])));h.x=c[0];h.z=c[1];h.gx=null;h.pr=pick(rnd,cu);h.mode=9;h.wr=3;h.yaw=Math.atan2(px-h.x,pz-h.z);return}
  if(h.mode==9){if((h.wr-=dt)<=0){h.mode=1;h.wr=16}return}
  if(h.mode==1){h.wr-=dt;X.go(h,n,px,pz,h.tug>0?1.5:6.6,dt);if(RD(h.x,h.z,px,pz)<4.6||h.wr<=0){const p=got(h.pr)?h.pr:cu[0];if(p===undefined){h.mode=3;h.wr=3;return}h.pr=p;h.mode=2;h.wr=TL+(X.solo?2:0);h.gx=null;const l=far(OUT);h.ex=l[Math.floor(rnd()*3)]}return}
  if(h.mode==2){h.wr-=dt;if(RD(h.x,h.z,h.ex[0],h.ex[1])<2){h.ex=pick(rnd,OUT.filter(o=>RD(o[0],o[1],h.x,h.z)>18))}if(h.tug>0&&h.tp){h.yaw+=X.angd(h.yaw,Math.atan2(h.tp.x-h.x,h.tp.z-h.z))*Math.min(1,dt*12)}else{h.tp=null;X.go(h,n,h.ex[0],h.ex[1],t.pv*(h.tug>0?.3:1),dt)}const q=X.H[h.pr];q.x=h.x+Math.sin(h.yaw)*.9;q.z=h.z+Math.cos(h.yaw)*.9;q.by=null;
   if(h.wr<=0){const c=n.pos(n.free(n.idx(clamp(h.x,-28,28),clamp(h.z,3,56))));q.x=c[0];q.z=c[1];q.mode=0;q.gx=null;lose(h.pr);h.mode=3;h.wr=2.6;h.rest=start()+9}return}
  if(h.mode==3){h.wr-=dt;const o=OUT.slice().sort((a,b)=>RD(a[0],a[1],h.x,h.z)-RD(b[0],b[1],h.x,h.z))[0];X.go(h,n,o[0],o[1],7,dt);if(h.wr<=0){h.mode=0;h.rest=Math.max(h.rest,start())}}}
 function onEv(p,e){const h=H();if(e[1]>52){const q=X.H[e[2]];if(!q||!isA(e[2])||got(e[2]))return;if(e[1]==53&&!(q.bo>0))q.gr=.8;if(e[1]==54){q.gr=0;q.bo=1.3}if(e[1]==55){q.gr=0;q.bo=2.4}return}
  if(h.mode!=2||RD(p.x,p.z,h.x,h.z)>9)return;if(e[1]==52){h.tug=.85;h.tp={x:p.x,z:p.z}}if(e[1]==51){const q=X.H[h.pr];q.x=A.pen[0];q.z=A.pen[1];h.mode=3;h.wr=3;h.rest=start()+9}}
 // 技能：還沒咬到就趕走，已經叼走就讓牠停一下
 function onSk(p,c){const h=H(),R={0:4.7,8:5.3,2:11,6:7,9:4}[c];if(!R||!X.inR(p,h.x,h.z,R))return;if(h.mode==9||h.mode==1){h.mode=3;h.wr=3;h.rest=start()+4}else if(h.mode==2){h.tug=1.6;h.tp=null}}
 // 老虎衝刺、大象噴水：碰到就放棄這次，叼走的也會放下
 function give(p,R){const h=H();if(!h.on||!X.inR(p,h.x,h.z,R))return;if(h.mode==9||h.mode==1){h.mode=3;h.wr=3;h.rest=start()+4}else if(h.mode==2){const q=X.H[h.pr];q.x=A.pen[0];q.z=A.pen[1];h.mode=3;h.wr=3;h.rest=start()+9}}
 const biting=i=>H().mode==2&&Math.round(H().mv)==i;
 // ======================== 玩家 ========================
 // 搶回來的難度：越後面的掠食者力氣越大（每下加多少、每秒掉多少）
 const TG=[.135,.115,.1,.088],TD=[.24,.27,.3,.32],TM=[.81,.86,.91,.95],lvl=()=>Math.min(3,stage());
 // 小豬：抓住後死命掙扎，要連點把進度條點滿；停手就滑走
 // 狐狸：越跑越快還會甩彎；抱著牠每滿 10 秒有一半機率噴白霧逃走
 const PG=.09,PD=.34,MIST=10;let gw=0,gp=0,gi=-1,gT=0,gA=0,cf=0,cfi=-1,nc=0,nci=-1,bl=0,mist=0,cn=0;
 const slip=()=>{gw=0;gp=0;if(gi>=0)ev(54,gi);gi=-1};
 function grab(i,test){const k=ty(i).k;if(k=='fox')return nc>0&&nci==i;if(k!='pig')return false;if(gw>0&&gi!=i)return true;
  test({p:[X.H[i].x,.5,X.H[i].z],r:gw>0?3.6:2.3,ok:()=>true,t:()=>X.MOBILE?'狂按，抓小豬':'狂按 E，抓小豬',use(){if(gw<=0){gi=i;gp=.12;gA=0;gT=0;au.cry('pig');sub('抓住了！狂按別放手',1.4)}gw=1;tap=1;gp=Math.min(1.02,gp+PG);au.tone(300+gp*560,.06,{w:'square',v:.16});X.shake(.05);if(gT<=0){gT=.25;ev(53,i)}
   if(gp>=1){gw=0;gp=0;gi=-1;me.cy=i;X.hand();sfx.big();au.cry('pig');confetti(me.x,1,me.z,16,5);sub('抓到了！抱回動物圈',2)}}});return true}
 function catching(dt,z){nc=Math.max(0,nc-dt);bl=stage()==3?bl+dt:0;
  if(gw>0){const h=X.H[gi];gA+=dt;gT-=dt;gw-=dt;gp-=PD*dt;let o=got(gi);for(const p of X.net.peers.values())if(p.d.cy===gi)o=1;if(o||z||me.spin>0||me.held){gw=0;gp=0;gi=-1}
   else if(gw<=0||gp<=0){slip();sfx.no();sub('小豬滑走了！點快一點',2)}
   else{const dx=me.x-h.x,dz=me.z-h.z,d=hyp(dx,dz)||1;me.x+=(h.x+dx/d*1.75-me.x)*Math.min(1,dt*9);me.z+=(h.z+dz/d*1.75-me.z)*Math.min(1,dt*9);me.yaw+=X.angd(me.yaw,Math.atan2(-dx,-dz))*Math.min(1,dt*10)}}
  const fx=me.cy>=0&&!z&&ty(me.cy)?.k=='fox';if(!fx||cfi!==me.cy){cf=0;cfi=fx?me.cy:-1}
  if(fx){cf+=dt;if(cf%1.1<dt){me.stg=.95;X.shake(.06);if(cf>.5&&rnd()<.4)au.cry('fox')}const c=Math.ceil(MIST-cf);if(c<4&&c>0&&c!==cn)au.tone(880,.08,{w:'square',v:.16});cn=c;if(cf>=MIST){cf=0;if(rnd()<.5){const i=me.cy;me.cy=-1;X.hand();nc=2.6;nci=i;mist=3.6;me.hits++;ev(55,i);sfx.splat();au.cry('fox');sub('被噴白霧，狐狸跑了！',2.4)}else sub('好險，牠這次沒噴',1.6)}}}
 // 房主：被抓住的、剛掙脫的
 function aniSim(h,dt){if(h.gr>0){h.gr-=dt;h.mode=12;h.mv=0;h.gx=null;return true}if(h.bo>0){h.bo-=dt;h.pt=0;h.sm=0}return false}
 const vel=(h,t,dt)=>{const c=X.clock;if(c-(h.lt??-9)>.5)h.ft=0;h.lt=c;h.ft=(h.ft||0)+dt;if(h.bo>0)h.mode=13;if(t.k!='fox')return t.v*(h.bo>0?1.5:1);const k=Math.min(1,h.ft/1.5);return h.bo>0?10.5:5.5+4.5*k*k};
 const weave=(h,t,a,n)=>{if(t.k!='fox')return a;const b=a+Math.sin(X.clock*5.2+h.tx)*.6;return n.clear(h.x,h.z,h.x+Math.sin(b)*2.2,h.z+Math.cos(b)*2.2)?b:a};
 let gb=0,tgT=0,pm0=0,gone=0,tw=0,tap=0,bt=0;const S1={s:1.15,vis:true},pulling=()=>tw>0||gw>0,cbar=()=>gw>0?Math.max(.01,Math.min(1,gp)):0;
 function player(dt,z){const h=H();catching(dt,z);gb=Math.max(0,gb-dt*(tw>0?TD[lvl()]:.45));tgT-=dt;tap=Math.max(0,tap-dt*5);tw=Math.max(0,tw-dt);if(!h.on||h.mode!=2||z){gb=0;tw=0}
  // 拉扯中：兩邊隔著被叼走的動物對拉，自己站定
  if(tw>0){const dx=me.x-h.x,dz=me.z-h.z,d=hyp(dx,dz)||1,R=2.2+cur().ps*.75;me.x+=(h.x+dx/d*R-me.x)*Math.min(1,dt*9);me.z+=(h.z+dz/d*R-me.z)*Math.min(1,dt*9);me.yaw+=X.angd(me.yaw,Math.atan2(-dx,-dz))*Math.min(1,dt*10);if((bt-=dt)<0){bt=1.3;const t=ty(Math.round(h.mv))||cur();Object.assign(S1,{x:me.x,y:me.y+.35,z:me.z});if(rnd()<.55)bubble(S1,pick(rnd,['還給我！','放開牠！','嘿咻！','用力！']));else{const a=G.pr[Math.min(3,stage())];bubble(a,pick(rnd,['不給不給！','是我的！','你放手！']))}}if(S1.bub)Object.assign(S1,{x:me.x,y:me.y+.35,z:me.z})}if(z==0&&X.playing&&h.on&&pm0!==h.mode){const t=cur(),q=ty(Math.round(h.mv))||t;if(h.mode==2){sfx.no();au.cry(t.p,[h.x,h.z]);sub(`${t.pn}叼走${q.n}了，快追！`,2)}if(pm0==2&&h.mode==3){const l=Math.round(h.mv);gone=.3;G.lp=l}if(pm0==1&&h.mode==3)sub(`${t.pn}被趕跑了`,1.8);pm0=h.mode}if(z)pm0=h.mode;
  if(gone>0&&(gone-=dt)<=0&&got(G.lp)){sfx.big();confetti(h.x,1.4,h.z,30,7);sub('搶回來了！',2)}}
 function tests(test){const h=H();if(h.on&&h.mode==2)test({p:[h.x,.8,h.z],r:3.7,ok:()=>true,t:()=>{const q=(ty(Math.round(h.mv))||cur()).n;return X.MOBILE?`狂按「搶回來」，救回${q}！`:`狂按 E，救回${q}！`},use(){tw=1.15;tap=1;const mx=(me.x+h.x)/2,mz=(me.z+h.z)/2;confetti(mx,1,mz,3,3);confetti(me.x,.1,me.z,2,2);gb=Math.min(1.02,gb+TG[lvl()]*(X.solo?1:TM[lvl()]));au.tone(360+gb*620,.07,{w:'square',v:.18});X.shake(.05);if(tgT<=0){tgT=.28;ev(52)}if(gb>=1){gb=0;ev(51);X.st('h',2);h.mode==2&&X.host&&0}}})}
 const free=()=>!(H().on&&H().mode==2);
 function objective(){const k=Math.min(3,stage()),t=T[k];return`第 ${k+1}/4 批　${t.k=='egg'?'撿蛋':'抓'+t.n} ${t.ids.length-left(t)}/${t.ids.length}`}
 function tip(cy){const h=H();if(h.on&&h.mode==2)return tw>0?`拉住了！狂按搶回來 ${Math.ceil(h.wr)} 秒`:`追${cur().pn}，剩 ${Math.ceil(h.wr)} 秒`;if(cy>=0)return ty(cy)?.k=='fox'?'快送回圈，抱太久會噴霧逃走':'送到黃色光柱的動物圈';if(gw>0)return'小豬在掙扎，狂按不要停';return['撿起草地上的蛋','靠近小雞，按「抓小雞」','追到小豬喘，抓住後狂按到滿',lit()?'狐狸越跑越快，趁牠喘再抓':`黃光 ${Math.ceil(40-bl%40)} 秒後再出現`][Math.min(stage(),3)]}
 function danger(){const h=H();if(cfi>=0&&MIST-cf<3)return{i:cfi,h:{x:me.x,z:me.z,mode:9,wr:MIST-cf,on:true},k:8,nm:'狐狸',im:'fox',t:'狐狸想噴霧！',hint:'快送進動物圈',sm:1};if(!h.on||![1,2,9].includes(h.mode)||tw>0||h.mode==2&&RD(h.x,h.z,me.x,me.z)<7.5)return null;const t=cur(),q=ty(Math.round(h.mv))||t;return{i:PRED,h,k:8,nm:t.pn,im:X.thumbOf(t.p),t:h.mode==9?`${t.pn}盯上圈裡的${q.n}了！`:h.mode==1?`${t.pn}衝向動物圈！`:`${t.pn}叼走${q.n}了！`,hint:h.mode==2?`剩 ${Math.ceil(h.wr)} 秒，靠近後狂按「搶回來」`:h.mode==9?'準備去追，或靠近用技能趕走':'快回動物圈',sm:1}}
 // 抓狐狸時黃光亮 20 秒、暗 20 秒
 const lit=()=>bl%40<20,targets=()=>{const h=H();return h.on&&(h.mode==1||h.mode==2)?[[h.x,h.z]]:stage()==3&&me.cy<0&&!lit()?[]:null};
 // ======================== 外觀 ========================
 const eggM=(c=0)=>{const g=new THREE.Group(),m=E(new THREE.SphereGeometry(.42,26,20),lam([0xfff4dc,0xffe3c2,0xeaf6ff,0xfff0f3][c%4]),0,.52,0);m.scale.set(1,1.27,1);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=y>0?1-y*.42:1;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}m.geometry.computeVertexNormals();g.add(m);for(let i=0;i<9;i++){const a=i*2.4,y=-.6+i*.15,r=.42*Math.sqrt(1-y*y)*(y>0?1-y*.18:1);const s=E(S(.055,8,6),lam([0xd9a066,0xe08a5a,0x7fb3d9,0xe58aa5][c%4]),Math.cos(a)*r,.52+y*.53,Math.sin(a)*r);s.scale.set(1,1,1);g.add(s)}return g};
 const holdM=i=>{const g=eggM(i);g.scale.setScalar(1);const o=new THREE.Group();g.scale.setScalar(1.35);o.add(g);o.egg=1;return o};
 function build(){const w=lam(0xc89a55),w2=lam(0xa87a3c);
  G.eg=T[0].ids.map((id,i)=>{const g=eggM(i);scene.add(g);return g});
  G.ne=A.eggs.map(([x,z],k)=>{const g=new THREE.Group();for(let i=0;i<26;i++){const a=i*.2417*6.283,m=E(new THREE.CylinderGeometry(.035,.035,.85,5),i%2?w:w2,Math.cos(a)*.52,.12+(i%3)*.07,Math.sin(a)*.52);m.rotation.set(Math.PI/2+(i%5-2)*.12,0,-a+(i%3-1)*.25);m.rotation.order='YXZ';m.rotation.y=-a;m.rotation.z=0;g.add(m)}g.position.set(x,0,z);scene.add(g);return g});
  G.pr=T.map(t=>X.crowd.add(t.p,0,0,{own:1,s:t.ps}));{for(const q of G.pr[0].i)X.crowd.m.setColorAt(q,RGRAY)}
  {G.tl=new THREE.Mesh(tailGeo(),tailMat(X.tex));G.tl.add(new THREE.Mesh(raccoonFace(),faceMat()));scene.add(G.tl)}const bar=new THREE.Group(),pl=(w,h,c)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,toneMapped:false,depthTest:false,transparent:true}));const a=pl(2.5,.46,0x23324a),b=pl(2.34,.3,0xffffff);G.fl=pl(2.34,.3,0xff5a3c);G.fl.geometry.translate(1.17,0,0);G.fl.position.x=-1.17;a.renderOrder=20;b.renderOrder=21;G.fl.renderOrder=22;bar.add(a,b,G.fl);scene.add(bar);G.bar=bar;
  G.pf=[];G.pfm=new THREE.Group();{const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.82,depthWrite:false});for(let i=0;i<12;i++)G.pfm.add(new THREE.Mesh(new THREE.SphereGeometry(.6,14,10),m));G.pfm.visible=false;scene.add(G.pfm)}G.rp=new THREE.Group();for(let i=0;i<10;i++)G.rp.add(new THREE.Mesh(new THREE.TetrahedronGeometry(.13),new THREE.MeshBasicMaterial({color:[0xffd23f,0xffffff,0xff7a5c][i%3],toneMapped:false})));scene.add(G.rp);G.rp.visible=false}
 // 被搶的動物卡在中間，誰用力就往誰那邊跑
 const tugP=(a,h,p,Tm)=>{const dx=me.x-h.x,dz=me.z-h.z,d=hyp(dx,dz)||1,u=clamp(.36+gb*.3+tap*.09+Math.sin(Tm*8)*.03,.2,.8);a.x=h.x+dx*u;a.z=h.z+dz*u;a.y=.5+Math.abs(Math.sin(Tm*13))*.12;a.yaw=Math.atan2(dx,dz)+Math.PI/2;a.rz=Math.sin(Tm*19)*.28;a.rx=0;a.rate=3.2};
 let pk=0;const mel=document.getElementById('mist');function vis(dt,mz){const on=mz<=1,h=H(),Tm=X.clock;
  mist=Math.max(0,mist-dt);mel.hidden=!(mist>0&&X.playing);if(mist>0)mel.style.opacity=Math.min(1,mist/1.4);
  for(const i of [...T[2].ids,...T[3].ids]){const q=X.H[i],a=me.hv[i];if(!a)continue;if(q.mode==12&&!got(i)){a.a='run';a.rate=3.4;a.rz=Math.sin(Tm*27+i)*.3;a.y=Math.abs(Math.sin(Tm*17))*.16;q.sg=1;if((q.bt=(q.bt||0)-dt)<0&&on){q.bt=1.1;bubble(a,pick(rnd,['放開我！','救命啊～','我不要！','齁齁齁！']));au.cry('pig',[q.x,q.z])}}else if(q.sg){q.sg=0;a.rz=0;a.y=0}
   if(q.mode==13&&q.vm!==13&&i!=123&&i!=124&&i!=125&&on)G.pf.push({x:q.x,z:q.z,t:0});q.vm=q.mode}
  {const f=G.pf[0];G.pfm.visible=!!f;if(f){f.t+=dt/1.6;G.pfm.position.set(f.x,.9,f.z);G.pfm.children.forEach((m,k)=>{const a=k*2.4,r=(.3+f.t*2.1)*(k%3*.3+.5);m.position.set(Math.cos(a)*r,(k%4)*.35+f.t*.8,Math.sin(a)*r);m.scale.setScalar((.5+f.t*1.5)*(1-Math.max(0,f.t-.6)*2))});if(f.t>=1)G.pf.shift()}}
  T[0].ids.forEach((id,i)=>{const q=X.H[id],g=G.eg[i],me_=me.cy===id;let o=null;if(!me_&&!got(id))for(const p of X.net.peers.values())if(p.d.cy===id)o=p;const b=biting(id);g.visible=on&&q.on!==false&&!me_&&!!q.on;if(!g.visible)return;
   if(o){g.position.set(o.d.p[0],o.d.p[1]+1.55,o.d.p[2]);g.rotation.z=0}else if(b){g.position.set(q.x,.75,q.z);g.rotation.z=1.2;if(tw>0){const o={};tugP(o,h,T[0].ps,Tm);g.position.set(o.x,o.y+.1,o.z);g.rotation.z=Math.sin(Tm*21)*.35}}else if(got(id)){const a=i*1.57;g.position.set(A.pen[0]+Math.cos(a)*.75-1.6,0,A.pen[1]+Math.sin(a)*.75+1.6);g.rotation.z=0}else{g.position.set(q.x,.12,q.z);g.rotation.z=Math.sin(Tm*3+i)*.06}});G.ne.forEach(g=>g.visible=on);
  const s=Math.min(3,stage()),md=h.on?h.mode:0;G.pr.forEach((a,i)=>{a.vis=on&&i==s&&md>0;if(!a.vis)return;a.x=h.x;a.z=h.z;a.yaw+=X.angd(a.yaw,h.yaw)*Math.min(1,dt*10);a.a=md==9?'gesture-negative':'run';a.rate=md==9?1.7:h.tug>0?2.4:1.25;a.y=md==9?Math.abs(Math.sin(Tm*10))*.18:0;{const p=md==2&&tw>0&&i==s;a.rz=p?Math.sin(Tm*17)*.09:0;a.rx=p?-.2-Math.sin(Tm*9)*.09+tap*.24:0;if(p){a.rate=1.9;const f=tap*.28*(1+gb);a.x+=Math.sin(h.yaw)*f;a.z+=Math.cos(h.yaw)*f;a.yaw=h.yaw}}
   if(a.pm!==md){if(mz==0&&X.playing&&a.pm!==undefined){if(md==9){bubble(a,pick(rnd,['肚子好餓…','聞到香味了','開飯時間！']));au.cry(T[i].p,[h.x,h.z])}if(md==2)bubble(a,'嘿嘿，抓到了！');if(md==3)bubble(a,got(Math.round(h.mv))?'嗚嗚我的晚餐':'謝謝招待！')}a.pm=md}});if(!md)G.pr.forEach(a=>a.pm=0);{const a=G.pr[0];G.tl.visible=!!a.vis;if(a.vis){G.tl.position.set(a.x,a.y,a.z);G.tl.rotation.y=a.yaw;G.tl.scale.setScalar(a.s)}}
  const pi=Math.round(h.mv);if(md==2&&on&&!(pi>127&&pi<132)&&me.hv[pi]){const a=me.hv[pi],p=T[s].ps;a.x=h.x+Math.sin(h.yaw)*.85*p;a.z=h.z+Math.cos(h.yaw)*.85*p;a.y=.55*p;a.yaw=h.yaw+1.57;a.a='run';a.rate=2.6;a.rz=.35;a.sq=0;if(tw>0){tugP(a,h,p,Tm)}pk=pi}else if(pk&&me.hv[pk]){me.hv[pk].rz=0;me.hv[pk].rx=0;pk=0}{const v=on&&tw>0&&md==2;G.rp.visible=v;if(v){const dx=me.x-h.x,dz=me.z-h.z,d=hyp(dx,dz)||1;G.rp.position.set((me.x+h.x)/2,.1,(me.z+h.z)/2);G.rp.rotation.y=Math.atan2(dx,dz);G.rp.children.forEach((m,i)=>{const s=i%2?1:-1,k=(Tm*2.6+i*.17)%1;m.position.set((i%3-1)*.55,.3+k*1.5,s*(d*.28+k*.5));m.scale.setScalar(.5+.8*(1-k));m.rotation.z=Tm*7+i})}}
  const bv=on&&mz==0&&md==2&&RD(h.x,h.z,me.x,me.z)<9;G.bar.visible=bv;if(bv){G.bar.position.set(h.x,1.9*T[s].ps+1.35,h.z);if(tw>0){G.bar.position.set((h.x+me.x)/2,2.75,(h.z+me.z)/2);G.bar.scale.setScalar(1.15+tap*.12)}else G.bar.scale.setScalar(1);G.bar.quaternion.copy(X.cam.quaternion);G.fl.scale.x=Math.max(.001,Math.min(1,gb))}}
 function reset(){gw=gp=cf=mist=bl=nc=0;gi=cfi=-1;for(const i of ANI)Object.assign(X.H[i],{gr:0,bo:0,ft:0,vm:0});evN=me.nx?.at(-1)?.[0]||evN;gb=0;pm0=0;gone=0;Object.assign(H(),{mode:0,wr:0,mv:0,pr:0,rest:start(),sg:undefined,tug:0,x:27,z:54,tx:27,tz:54,gx:null,ex:OUT[0]})}
 return{grab,aniSim,vel,weave,cbar,lit,T,left,stage,got,put,lose,biting,active:i=>T.indexOf(ty(i))<=stage(),free,objective,tip,pred,onEv,onSk,give,player,tests,danger,targets,build,vis,reset,holdM,pulling,get tap(){return tap},get gb(){return gb}}};
