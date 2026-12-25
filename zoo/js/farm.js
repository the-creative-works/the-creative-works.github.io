// 第 1 關：抓動物回圈。分四批：蛋 4 → 小雞 8 → 小豬 3 → 狐狸 2
// 拖太久，食物鏈更上面的動物會來叼走圈裡的：浣熊偷蛋、狐狸咬小雞、老虎咬小豬、獅子咬狐狸
export const ANI=[0,1,2,3,4,5,121,122,123,124,125,126,127,128,129,130,131],PRED=132;
const T=[
 {k:'egg',n:'蛋',c:'顆',ids:[128,129,130,131],p:'panda',pn:'浣熊',ps:.95,pv:4.3},
 {k:'chick',n:'小雞',c:'隻',s:.62,v:4.4,f:1,ids:[0,1,2,3,4,5,121,122],p:'fox',pn:'狐狸',ps:1.1,pv:4.6},
 {k:'pig',n:'小豬',c:'隻',s:.8,v:4.8,f:1.3,run:5,rs:1.8,ids:[123,124,125],p:'tiger',pn:'老虎',ps:1.35,pv:4.9},
 {k:'fox',n:'狐狸',c:'隻',s:.82,v:6.4,f:1.45,run:2.6,rs:2.4,ids:[126,127],p:'lion',pn:'獅子',ps:1.5,pv:5.1}];
export const isA=i=>i<6||i>120&&i<132,ty=i=>T.find(t=>t.ids.includes(i));
const OUT=[[27,5],[27,54],[-27,6],[-26,55],[4,57]],TL=14;
export default X=>{const{THREE,scene,me,A,sfx,au,rnd,pick,E,S,lam,clamp,flag,setF,sub,confetti,bubble}=X,hyp=Math.hypot,RD=(x,z,a,b)=>hyp(x-a,z-b),G={};
 let evN=0;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
 // 抓到、被叼走都只加記號，不會消失，這樣大家連線才會一致
 const hk=(i,n)=>n?`h${i}_${n}`:'h'+i,nC=i=>{let n=0;while(flag(hk(i,n)))n++;return n},got=i=>{const n=nC(i);return n>0&&!flag(`l${i}_${n}`)};
 const put=i=>{if(!got(i))setF(hk(i,nC(i)))},lose=i=>{const n=nC(i);if(got(i))setF(`l${i}_${n}`)};
 const left=t=>t.ids.filter(i=>!got(i)).length,stage=()=>{if(flag('d0'))return 4;const k=T.findIndex(t=>left(t)>0);return k<0?4:k},cur=()=>T[Math.min(3,stage())],H=()=>X.H[PRED];
 const start=()=>(X.solo?21:17);
 // ======================== 房主：掠食動物 ========================
 // mode：0 還沒來、9 倒數、1 衝向動物圈、2 叼著跑、3 逃走
 // 咬走哪一隻記在 pr，最後放進 mv 傳給大家（移動會改掉 mv）
 function pred(h,n,ps,dt){if(h.pr===undefined&&(h.mode==1||h.mode==2||h.mode==9)){h.mode=3;h.wr=2}pred0(h,n,ps,dt);h.mv=h.pr||0}
 function pred0(h,n,ps,dt){const s=stage(),t=T[s];h.tug=Math.max(0,(h.tug||0)-dt);h.stun=0;if(!t){h.mode=0;return}if(h.sg!==s){h.sg=s;if(h.mode!=2)h.mode=0;h.rest=start()}
  const cu=t.ids.filter(got),[px,pz]=A.pen,far=l=>l.slice().sort((a,b)=>RD(b[0],b[1],px,pz)-RD(a[0],a[1],px,pz));
  if(h.mode==0){if(!cu.length||!ps.length)return;h.rest-=dt*(1+.12*(ps.length-1));if(h.rest>0)return;const q=pick(rnd,[OUT[1],OUT[4],OUT[2],OUT[3]]),c=n.pos(n.free(n.idx(q[0],q[1])));h.x=c[0];h.z=c[1];h.gx=null;h.pr=pick(rnd,cu);h.mode=9;h.wr=3;h.yaw=Math.atan2(px-h.x,pz-h.z);return}
  if(h.mode==9){if((h.wr-=dt)<=0){h.mode=1;h.wr=16}return}
  if(h.mode==1){h.wr-=dt;X.go(h,n,px,pz,h.tug>0?1.5:6.6,dt);if(RD(h.x,h.z,px,pz)<4.6||h.wr<=0){const p=got(h.pr)?h.pr:cu[0];if(p===undefined){h.mode=3;h.wr=3;return}h.pr=p;h.mode=2;h.wr=TL+(X.solo?2:0);h.gx=null;const l=far(OUT);h.ex=l[Math.floor(rnd()*3)]}return}
  if(h.mode==2){h.wr-=dt;if(RD(h.x,h.z,h.ex[0],h.ex[1])<2){h.ex=pick(rnd,OUT.filter(o=>RD(o[0],o[1],h.x,h.z)>18))}X.go(h,n,h.ex[0],h.ex[1],t.pv*(h.tug>0?.22:1),dt);const q=X.H[h.pr];q.x=h.x+Math.sin(h.yaw)*.9;q.z=h.z+Math.cos(h.yaw)*.9;q.by=null;
   if(h.wr<=0){const c=n.pos(n.free(n.idx(clamp(h.x,-28,28),clamp(h.z,3,56))));q.x=c[0];q.z=c[1];q.mode=0;q.gx=null;lose(h.pr);h.mode=3;h.wr=2.6;h.rest=start()+9}return}
  if(h.mode==3){h.wr-=dt;const o=OUT.slice().sort((a,b)=>RD(a[0],a[1],h.x,h.z)-RD(b[0],b[1],h.x,h.z))[0];X.go(h,n,o[0],o[1],7,dt);if(h.wr<=0){h.mode=0;h.rest=Math.max(h.rest,start())}}}
 function onEv(p,e){const h=H();if(h.mode!=2||RD(p.x,p.z,h.x,h.z)>9)return;if(e[1]==52)h.tug=.5;if(e[1]==51){const q=X.H[h.pr];q.x=A.pen[0];q.z=A.pen[1];h.mode=3;h.wr=3;h.rest=start()+9}}
 // 技能：還沒咬到就趕走，已經叼走就讓牠停一下
 function onSk(p,c){const h=H(),R={0:7,8:8,2:11,6:9,9:6}[c];if(!R||RD(h.x,h.z,p.x,p.z)>R)return;if(h.mode==9||h.mode==1){h.mode=3;h.wr=3;h.rest=start()+4}else if(h.mode==2)h.tug=1.6}
 const biting=i=>H().mode==2&&Math.round(H().mv)==i;
 // ======================== 玩家 ========================
 let gb=0,tgT=0,pm0=0,gone=0;
 function player(dt,z){const h=H();gb=Math.max(0,gb-dt*.2);tgT-=dt;if(!h.on||h.mode!=2){gb=0}if(z==0&&X.playing&&h.on&&pm0!==h.mode){const t=cur(),q=ty(Math.round(h.mv))||t;if(h.mode==2){sfx.no();au.cry(t.p,[h.x,h.z]);sub(`${t.pn}叼走${q.n}了，快追！`,2)}if(pm0==2&&h.mode==3){const l=Math.round(h.mv);gone=.3;G.lp=l}if(pm0==1&&h.mode==3)sub(`${t.pn}被趕跑了`,1.8);pm0=h.mode}if(z)pm0=h.mode;
  if(gone>0&&(gone-=dt)<=0&&got(G.lp)){sfx.big();confetti(h.x,1.4,h.z,30,7);sub('搶回來了！',2)}}
 function tests(test){const h=H();if(h.on&&h.mode==2)test({p:[h.x,.8,h.z],r:3.7,ok:()=>true,t:()=>'搶回來',use(){gb=Math.min(1.02,gb+(X.solo?.135:.11));au.tone(360+gb*620,.07,{w:'square',v:.18});me.swA=.5;X.shake(.06);if(tgT<=0){tgT=.3;ev(52)}if(gb>=1){gb=0;ev(51);X.st('h',2);h.mode==2&&X.host&&0}}})}
 const free=()=>!(H().on&&H().mode==2);
 function objective(){const k=Math.min(3,stage()),t=T[k];return`第 ${k+1}/4 批　${t.k=='egg'?'撿蛋':'抓'+t.n} ${t.ids.length-left(t)}/${t.ids.length}`}
 function tip(cy){const h=H();if(h.on&&h.mode==2)return`追${cur().pn}，狂按！剩 ${Math.ceil(h.wr)} 秒`;if(cy>=0)return'送到黃色光柱的動物圈';return['撿起草地上的蛋','靠近小雞，按「抓小雞」','小豬很機警，追到牠喘再抓','狐狸跑一下會喘，趁喘抓'][Math.min(stage(),3)]}
 function danger(){const h=H();if(!h.on||![1,2,9].includes(h.mode)||h.mode==2&&RD(h.x,h.z,me.x,me.z)<7.5)return null;const t=cur(),q=ty(Math.round(h.mv))||t;return{i:PRED,h,k:8,nm:t.pn,im:X.thumbOf(t.p),t:h.mode==9?`${t.pn}盯上圈裡的${q.n}了！`:h.mode==1?`${t.pn}衝向動物圈！`:`${t.pn}叼走${q.n}了！`,hint:h.mode==2?`剩 ${Math.ceil(h.wr)} 秒，追上去狂按「搶回來」`:h.mode==9?'準備去追，或靠近用技能趕走':'快回動物圈',sm:1}}
 const targets=()=>{const h=H();return h.on&&(h.mode==1||h.mode==2)?[[h.x,h.z]]:null};
 // ======================== 外觀 ========================
 const eggM=(c=0)=>{const g=new THREE.Group(),m=E(new THREE.SphereGeometry(.42,26,20),lam([0xfff4dc,0xffe3c2,0xeaf6ff,0xfff0f3][c%4]),0,.52,0);m.scale.set(1,1.27,1);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=y>0?1-y*.42:1;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}m.geometry.computeVertexNormals();g.add(m);for(let i=0;i<9;i++){const a=i*2.4,y=-.6+i*.15,r=.42*Math.sqrt(1-y*y)*(y>0?1-y*.18:1);const s=E(S(.055,8,6),lam([0xd9a066,0xe08a5a,0x7fb3d9,0xe58aa5][c%4]),Math.cos(a)*r,.52+y*.53,Math.sin(a)*r);s.scale.set(1,1,1);g.add(s)}return g};
 const holdM=i=>{const g=eggM(i);g.scale.setScalar(1);const o=new THREE.Group();g.scale.setScalar(1.35);o.add(g);o.egg=1;return o};
 function build(){const w=lam(0xc89a55),w2=lam(0xa87a3c);
  G.eg=T[0].ids.map((id,i)=>{const g=eggM(i);scene.add(g);return g});
  G.ne=A.eggs.map(([x,z],k)=>{const g=new THREE.Group();for(let i=0;i<26;i++){const a=i*.2417*6.283,m=E(new THREE.CylinderGeometry(.035,.035,.85,5),i%2?w:w2,Math.cos(a)*.52,.12+(i%3)*.07,Math.sin(a)*.52);m.rotation.set(Math.PI/2+(i%5-2)*.12,0,-a+(i%3-1)*.25);m.rotation.order='YXZ';m.rotation.y=-a;m.rotation.z=0;g.add(m)}g.position.set(x,0,z);scene.add(g);return g});
  G.pr=T.map(t=>X.crowd.add(t.p,0,0,{own:1,s:t.ps}));{const c=new THREE.Color(.62,.56,.54);for(const q of G.pr[0].i)X.crowd.m.setColorAt(q,c)}
  {const t=X.tex(8,64,c=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#3a3436':'#a79c98';c.fillRect(0,i*8,8,8)}});G.tl=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.8,6,14).rotateX(-1).translate(0,.62,-.86),lam(0xffffff,{map:t}));scene.add(G.tl)}const bar=new THREE.Group(),pl=(w,h,c)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,toneMapped:false,depthTest:false,transparent:true}));const a=pl(2.5,.46,0x23324a),b=pl(2.34,.3,0xffffff);G.fl=pl(2.34,.3,0xff5a3c);G.fl.geometry.translate(1.17,0,0);G.fl.position.x=-1.17;a.renderOrder=20;b.renderOrder=21;G.fl.renderOrder=22;bar.add(a,b,G.fl);scene.add(bar);G.bar=bar}
 let pk=0;function vis(dt,mz){const on=mz<=1,h=H(),Tm=X.clock;
  T[0].ids.forEach((id,i)=>{const q=X.H[id],g=G.eg[i],me_=me.cy===id;let o=null;if(!me_&&!got(id))for(const p of X.net.peers.values())if(p.d.cy===id)o=p;const b=biting(id);g.visible=on&&q.on!==false&&!me_&&!!q.on;if(!g.visible)return;
   if(o){g.position.set(o.d.p[0],o.d.p[1]+1.55,o.d.p[2]);g.rotation.z=0}else if(b){g.position.set(q.x,.75,q.z);g.rotation.z=1.2}else if(got(id)){const a=i*1.57;g.position.set(A.pen[0]+Math.cos(a)*.75-1.6,0,A.pen[1]+Math.sin(a)*.75+1.6);g.rotation.z=0}else{g.position.set(q.x,.12,q.z);g.rotation.z=Math.sin(Tm*3+i)*.06}});G.ne.forEach(g=>g.visible=on);
  const s=Math.min(3,stage()),md=h.on?h.mode:0;G.pr.forEach((a,i)=>{a.vis=on&&i==s&&md>0;if(!a.vis)return;a.x=h.x;a.z=h.z;a.yaw+=X.angd(a.yaw,h.yaw)*Math.min(1,dt*10);a.a=md==9?'gesture-negative':'run';a.rate=md==9?1.7:h.tug>0?2.4:1.25;a.y=md==9?Math.abs(Math.sin(Tm*10))*.18:0;a.rz=md==2&&gb>.02?Math.sin(Tm*30)*.1:0;
   if(a.pm!==md){if(mz==0&&X.playing&&a.pm!==undefined){if(md==9){bubble(a,pick(rnd,['肚子好餓…','聞到香味了','開飯時間！']));au.cry(T[i].p,[h.x,h.z])}if(md==2)bubble(a,'嘿嘿，抓到了！');if(md==3)bubble(a,got(Math.round(h.mv))?'嗚嗚我的晚餐':'謝謝招待！')}a.pm=md}});if(!md)G.pr.forEach(a=>a.pm=0);{const a=G.pr[0];G.tl.visible=!!a.vis;if(a.vis){G.tl.position.set(a.x,a.y,a.z);G.tl.rotation.y=a.yaw;G.tl.scale.setScalar(a.s)}}
  const pi=Math.round(h.mv);if(md==2&&on&&pi<128&&me.hv[pi]){const a=me.hv[pi],p=T[s].ps;a.x=h.x+Math.sin(h.yaw)*.85*p;a.z=h.z+Math.cos(h.yaw)*.85*p;a.y=.55*p;a.yaw=h.yaw+1.57;a.a='run';a.rate=2.6;a.rz=.35;pk=pi}else if(pk&&me.hv[pk]){me.hv[pk].rz=0;pk=0}
  const bv=on&&mz==0&&md==2&&RD(h.x,h.z,me.x,me.z)<9;G.bar.visible=bv;if(bv){G.bar.position.set(h.x,1.9*T[s].ps+1.35,h.z);G.bar.quaternion.copy(X.cam.quaternion);G.fl.scale.x=Math.max(.001,Math.min(1,gb))}}
 function reset(){evN=me.nx?.at(-1)?.[0]||evN;gb=0;pm0=0;gone=0;Object.assign(H(),{mode:0,wr:0,mv:0,pr:0,rest:start(),sg:undefined,tug:0,x:27,z:54,tx:27,tz:54,gx:null,ex:OUT[0]})}
 return{T,left,stage,got,put,lose,biting,active:i=>T.indexOf(ty(i))<=stage(),free,objective,tip,pred,onEv,onSk,player,tests,danger,targets,build,vis,reset,holdM,get gb(){return gb}}};
