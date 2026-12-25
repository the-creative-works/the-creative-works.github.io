// 最後一關：領先距離＋岔路。撞到東西，後面的大隊就追近；被追上退回檢查點
export default X=>{const{me,A,ZONES,sfx,pick,rnd,sub,confetti,shake}=X,LZ=ZONES.length-1,Z0=()=>ZONES[LZ].z0;
 let evN=0,lh=0,sT=1,cg=0,said=-1;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
 const fork=z=>A.forks.find(f=>z>f.a&&z<f.b),fast=(x,z)=>{const f=fork(z);return!!f&&x*f.s>.2},safe=(x,z)=>{const f=fork(z);return!!f&&x*f.s<-.2};
 const cps=()=>[Z0()+9,...A.blocks.filter(b=>b.open).map(b=>b.z+3),...A.forks.map(f=>f.b+2)].filter(z=>z<=me.z-4).sort((a,b)=>b-a)[0]??Z0()+9;
 function player(dt,z){if(ko>0){if(z!=LZ||me.win)ko=0;else if((ko-=dt)<=0){back();return}}if(z!=LZ||me.win){lh=me.hits;return}if(me.hits>lh&&me.imm>0){ev(81);sub('撞到了！後面追近了',1.6)}lh=me.hits;
  const f=A.forks.find(f=>me.z>f.a-15&&me.z<f.a),i=A.forks.indexOf(f);if(f&&said!==i){said=i;X.big('岔路！',f.s>0?'左邊近路有珍珠，右邊遠路安全':'右邊近路有珍珠，左邊遠路安全',2.6)}if(!f&&i<0&&me.z<A.forks[0].a-20)said=-1;
  if(fast(me.x,me.z)&&me.y<.6&&(cg-=dt)<0){cg=.12;confetti(me.x,.2,me.z-.6,1,2)}
  // 近路上的珍珠比較密
  if(fast(me.x,me.z)){sT-=dt;const f=fork(me.z);if(sT<0&&f.b-me.z>7){sT=1.35;X.newPearl(f.s*(1.6+Math.floor(rnd()*3)*2.1),Math.min(me.z+24,f.b-1),7.5)}}else sT=.5}
 // 被追上：先被整群撞飛上天（豬和大象太重，改成被踩扁拖著走），落地再退回檢查點
 let ko=0;const heavy=()=>['pig','elephant'].includes(X.sp());
 function caught(g){if(ko>0||me.imm>0||me.win)return true;if(X.shielded()||me.fx=='big'||me.ride)return false;ko=1.75;me.hits++;lh=me.hits;me.imm=6;sfx.boom();sfx.bonk();shake(.7);confetti(me.x,1.2,me.z,34,9);
  if(heavy()){me.flat=1.8;me.kz=9;X.big('被踩過去了！',pick(rnd,['整群從你身上跑過去','你現在是一張地毯']),1.7)}else{me.vy=12.5;me.ground=false;me.spin=1.7;me.kz=7;me.kx=(rnd()-.5)*5-me.x*.6;sfx.whee();X.big('被撞飛了！',pick(rnd,['你飛得比屋頂還高','免費飛一趟','牠們連煞車都沒踩']),1.7)}return true}
 function back(){const g=X.H[19],c=cps();ev(80,Math.round(c));Object.assign(me,{x:0,z:c,y:0,vy:0,kx:0,kz:0,yaw:0,imm:3.2,spin:0,flat:0,slip:0});if(X.host)g.z=Math.min(g.z,c-24);else g.z=g.tz=c-24;confetti(0,1.4,c,20,6);sub('退回檢查點，再跑一次！',2.2)}
 const gap=()=>{const g=X.H[19];return g.on?me.z-g.z:99};let ex=0;const far=dt=>{const on=X.zoneAt(me.z)==LZ&&!me.win,w=on?ko>0?1:.45+.55*Math.min(1,Math.max(0,(19-gap())/8)):0;return ex+=(w-ex)*Math.min(1,dt*2.6)};
 function onEv(p,e){const g=X.H[19];if(e[1]==80&&Number.isFinite(e[2]))g.z=Math.min(g.z,e[2]-24);if(e[1]==81)g.z=Math.max(g.z,Math.min(g.z+6,p.z-8))}
 const lead=()=>{const g=X.H[19];return g.on?Math.max(0,Math.round(me.z-g.z-2)):null};
 const tip=()=>{const f=fork(me.z);return f?fast(me.x,me.z)?'近路會加速，閃開珍珠':'遠路繞過樹籬，很安全':null};
 function reset(){ko=0;evN=me.nx?.at(-1)?.[0]||evN;lh=0;said=-1}
 return{far,gap,player,caught,onEv,lead,tip,fast,safe,fork,reset}};
