// 最後一關：領先距離＋岔路。撞到東西，後面的大隊就追近；被追上退回檢查點
export default X=>{const{me,A,ZONES,sfx,pick,rnd,sub,confetti,shake}=X,LZ=ZONES.length-1,Z0=()=>ZONES[LZ].z0;
 let evN=0,lh=0,sT=1,cg=0,said=-1;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
 const fork=z=>A.forks.find(f=>z>f.a&&z<f.b),fast=(x,z)=>{const f=fork(z);return!!f&&x*f.s>.2},safe=(x,z)=>{const f=fork(z);return!!f&&x*f.s<-.2};

 // 後半段：暴走牛從後面沿著紅線衝過來，先倒數 3 秒；最後一段一次來兩條
 const LN=[-4.6,0,4.6],bl=[];let bT=1.5,bG=null;const mid=()=>Z0()+172;
 function bulls(dt,on){if(!bG){if(!on)return;bG=[0,1].map(()=>({m:new X.THREE.Mesh(new X.THREE.PlaneGeometry(3.3,60).rotateX(-Math.PI/2),new X.THREE.MeshBasicMaterial({color:0xff2a20,transparent:true,opacity:.4,depthWrite:false,toneMapped:false})),a:X.crowd.add('cow',0,0,{own:1,s:1.7,vis:false})}));for(const g of bG){g.m.renderOrder=3;g.m.visible=false;X.scene.add(g.m)}}
  if(!on){bl.length=0;bT=1.5}
  const ok=on&&me.z>mid()&&me.z<ZONES[LZ].z1-16&&!(ko>0)&&!(X.sp()=='elephant'&&A.hur.some(h=>h.z>me.z-1&&h.z-me.z<13&&inF(h,me.x)))&&!A.forks.some(f=>me.z>f.a-22&&me.z<f.b-2)&&!A.blocks.some(b=>!b.open&&b.z>me.z-1&&b.z-me.z<12);
  if(ok&&!bl.length&&(bT-=dt)<0){const late=part(me.z)==2,i=me.x<-2.3?0:me.x>2.3?2:1,cat=X.sp()=='cat',o=1+Math.floor(rnd()*2),l=[cat?(i+o)%3:i];if(late)l.push(cat?(i+3-o)%3:(i+o)%3);for(const k of l)bl.push({x:LN[k],t:0,z:0,hit:0});bT=late?1:2.2;X.au.cry('cow',[me.x,me.z-12])}
  for(let i=bl.length-1;i>=0;i--){const b=bl[i];b.t+=dt;if(b.t>=3){if(!b.go){b.go=1;b.z=me.z-17;sfx.rumble([b.x,b.z])}b.z+=25*dt;if(!b.hit&&Math.abs(b.x-me.x)<1.75&&Math.abs(b.z-me.z)<1.7&&me.y<1.7){b.hit=1;X.knock(me.x-b.x||.5,1,9,pick(rnd,['被牛頂出去了','牛：「借過！」','你站在牛的專用道']))}if(b.z>me.z+34)bl.splice(i,1)}else if(!ok&&b.t<2){bl.splice(i,1)}}
  bG.forEach((g,i)=>{const b=bl[i];g.m.visible=!!b&&b.t<3.5;g.a.vis=!!b&&b.t>=3;if(!b)return;g.m.position.set(b.x,.13,me.z+12);g.m.material.opacity=.25+.3*Math.abs(Math.sin(b.t*(b.t>2?16:8)));if(b.t>=3){g.a.x=b.x;g.a.z=b.z;g.a.yaw=0;g.a.a='run';g.a.rate=1.8;g.a.y=Math.abs(Math.sin(b.t*14))*.5}})}
 const danger=()=>{const b=bl.find(b=>b.t<3.4&&Math.abs(b.x-me.x)<2);return b&&me.imm<=0?{i:19,h:{mode:b.t<3?9:1,wr:Math.max(0,3-b.t),x:b.x,z:me.z-8},k:8,nm:'暴走牛',im:'cow',t:'牛要從後面衝過來！',hint:'離開紅線，往旁邊閃',sm:1}:null};
 // 連點：搔醒大象、大象踩扁柵欄，越後面要點越多下
 const pg={};let pk='',pt=-9;const part=z=>z>Z0()+342?2:z>Z0()+172?1:0,bar=()=>X.clock-pt<1.3?pg[pk]||0:0,inF=(h,x)=>h.cs.some(c=>c.on&&x+1>c.x0&&x-1<c.x1),fence=()=>X.sp()=='elephant'?A.hur.find(h=>h.z-me.z>-.6&&h.z-me.z<2.5&&inF(h,me.x)):null;
 const mash=(k,need,x,y,z,done)=>{const v=pg[k]=Math.min(1,(pg[k]||0)+1/need);pk=k;pt=X.clock;me.squ=.14;X.au.tone(320+v*560,.07,{w:'square',v:.16});if(rnd()<.6)sfx.pop();confetti(x,y,z,3,3);if(v>=1){pg[k]=0;done()}};
 function tests(test){if(me.win||ko>0)return;A.blocks.forEach((b,i)=>{if(!X.flag('s'+i))test({p:[clampX(me.x),1.2,b.z-1.7],r:2.8,ok:()=>true,t:()=>'狂按，搔牠癢',use(){b.tk=X.clock+.25;mash('b'+i,8+i,clampX(me.x),1.8,b.z-1.6,()=>{X.setF('s'+i);sfx.big();sfx.whee()})}})});
  const h=fence();if(h)test({p:[me.x,.7,h.z],r:2.8,ok:()=>true,t:()=>'狂按，踩扁柵欄',use(){shake(.12);mash('f'+Math.round(h.z),4+part(me.z),me.x,.7,h.z,()=>{X.smash(h,me.x);me.sk=[(me.sk?.[0]||0)+1,10,0];shake(.3);sfx.bonk();sfx.splat();sub('踩扁了，衝！',1.2)})}})}
 const clampX=x=>Math.max(-6.5,Math.min(6.5,x));
 const cps=()=>[Z0()+9,...A.blocks.filter(b=>b.open).map(b=>b.z+3),...A.forks.map(f=>f.b+2)].filter(z=>z<=me.z-4).sort((a,b)=>b-a)[0]??Z0()+9;
 function player(dt,z){bulls(dt,z==LZ&&!me.win);if(ko>0){if(z!=LZ||me.win)ko=0;else if((ko-=dt)<=0){back();return}}if(z!=LZ||me.win){lh=me.hits;return}if(me.hits>lh&&me.imm>0){ev(81);sub('撞到了！後面追近了',1.6)}lh=me.hits;
  const f=A.forks.find(f=>me.z>f.a-15&&me.z<f.a),i=A.forks.indexOf(f);if(f&&said!==i){said=i;X.big('岔路！',f.s>0?'左邊近路有珍珠，右邊遠路安全':'右邊近路有珍珠，左邊遠路安全',2.6)}if(!f&&i<0&&me.z<A.forks[0].a-20)said=-1;if(me.z>mid()&&!half){half=1;X.big('第二段！','會有牛從後面衝過來，看到紅線就閃',3)}if(half==1&&part(me.z)==2){half=2;X.big('最後一段！','牛一次來兩隻，後面也追得更快',3)}if(me.z<mid()-20)half=0;
  if(fast(me.x,me.z)&&me.y<.6&&(cg-=dt)<0){cg=.12;confetti(me.x,.2,me.z-.6,1,2)}
  // 近路上的珍珠比較密
  if(fast(me.x,me.z)){sT-=dt;const f=fork(me.z);if(sT<0&&f.b-me.z>7){sT=1.35;X.newPearl(f.s*(1.6+Math.floor(rnd()*3)*2.1),Math.min(me.z+24,f.b-1),7.5)}}else sT=.5}
 // 被追上：先被整群撞飛上天（豬和大象太重，改成被踩扁拖著走），落地再退回檢查點
 let ko=0,half=0;const heavy=()=>['pig','elephant'].includes(X.sp());
 function caught(g){if(ko>0||me.imm>0||me.win)return true;if(X.shielded()||me.fx=='big'||me.ride)return false;ko=1.75;me.hits++;lh=me.hits;me.imm=6;sfx.boom();sfx.bonk();shake(.7);confetti(me.x,1.2,me.z,34,9);
  if(heavy()){me.flat=1.8;me.kz=9;X.big('被踩過去了！',pick(rnd,['整群從你身上跑過去','你現在是一張地毯']),1.7)}else{me.vy=12.5;me.ground=false;me.spin=1.7;me.kz=7;me.kx=(rnd()-.5)*5-me.x*.6;sfx.whee();X.big('被撞飛了！',pick(rnd,['你飛得比屋頂還高','免費飛一趟','牠們連煞車都沒踩']),1.7)}return true}
 function back(){const g=X.H[19],c=cps();ev(80,Math.round(c));Object.assign(me,{x:0,z:c,y:0,vy:0,kx:0,kz:0,yaw:0,imm:3.2,spin:0,flat:0,slip:0});if(X.host)g.z=Math.min(g.z,c-24);else g.z=g.tz=c-24;confetti(0,1.4,c,20,6);sub('退回檢查點，再跑一次！',2.2)}
 const gap=()=>{const g=X.H[19];return g.on?me.z-g.z:99};let ex=0;const far=dt=>{const on=X.zoneAt(me.z)==LZ&&!me.win,w=on?ko>0?1:.45+.55*Math.min(1,Math.max(0,(19-gap())/8)):0;return ex+=(w-ex)*Math.min(1,dt*2.6)};
 function onEv(p,e){const g=X.H[19];if(e[1]==80&&Number.isFinite(e[2]))g.z=Math.min(g.z,e[2]-24);if(e[1]==81)g.z=Math.max(g.z,Math.min(g.z+6,p.z-8))}
 const lead=()=>{const g=X.H[19];return g.on?Math.max(0,Math.round(me.z-g.z-2)):null};
 const tip=()=>{if(fence())return'一直點「踩扁」，把柵欄踩爛';const f=fork(me.z);return f?fast(me.x,me.z)?'近路會加速，閃開珍珠':'遠路繞過樹籬，很安全':null};
 function reset(){for(const k in pg)delete pg[k];pt=-9;ko=0;evN=me.nx?.at(-1)?.[0]||evN;lh=0;said=-1}
 return{tests,bar,fence,danger,lanes:bl,far,gap,player,caught,onEv,lead,tip,fast,safe,fork,reset}};
