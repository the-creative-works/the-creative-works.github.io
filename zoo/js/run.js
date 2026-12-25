// 最後一關：領先距離＋岔路。撞到東西，後面的大隊就追近；被追上退回檢查點
export default X=>{const{me,A,ZONES,sfx,pick,rnd,sub,confetti,shake}=X,LZ=ZONES.length-1,Z0=()=>ZONES[LZ].z0;
 let evN=0,lh=0,sT=1,cg=0,said=-1;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
 const fork=z=>A.forks.find(f=>z>f.a&&z<f.b),fast=(x,z)=>{const f=fork(z);return!!f&&x*f.s>.2},safe=(x,z)=>{const f=fork(z);return!!f&&x*f.s<-.2};
 const cps=()=>[Z0()+9,...A.blocks.filter(b=>b.open).map(b=>b.z+3),...A.forks.map(f=>f.b+2)].filter(z=>z<=me.z-4).sort((a,b)=>b-a)[0]??Z0()+9;
 function player(dt,z){if(z!=LZ||me.win){lh=me.hits;return}if(me.hits>lh&&me.imm>0){ev(81);sub('撞到了！後面追近了',1.6)}lh=me.hits;
  const f=A.forks.find(f=>me.z>f.a-15&&me.z<f.a),i=A.forks.indexOf(f);if(f&&said!==i){said=i;X.big('岔路！',f.s>0?'左邊近路有珍珠，右邊遠路安全':'右邊近路有珍珠，左邊遠路安全',2.6)}if(!f&&i<0&&me.z<A.forks[0].a-20)said=-1;
  if(fast(me.x,me.z)&&me.y<.6&&(cg-=dt)<0){cg=.12;confetti(me.x,.2,me.z-.6,1,2)}
  // 近路上的珍珠比較密
  if(fast(me.x,me.z)){sT-=dt;const f=fork(me.z);if(sT<0&&f.b-me.z>7){sT=1.35;X.newPearl(f.s*(1.6+Math.floor(rnd()*3)*2.1),Math.min(me.z+24,f.b-1),7.5)}}else sT=.5}
 function caught(g){if(me.imm>0||me.win)return true;if(X.shielded()||me.fx=='big'||me.ride)return false;const c=cps();ev(80,Math.round(c));Object.assign(me,{x:0,z:c,y:0,vy:0,kx:0,kz:0,yaw:0,imm:3.2,spin:.6,flat:0,slip:0});me.hits++;lh=me.hits;if(X.host)g.z=Math.min(g.z,c-24);else g.z=g.tz=c-24;sfx.boom();shake(.5);confetti(0,1.4,c,30,7);X.big('被追上了！','退回檢查點，再跑一次',2.4);return true}
 function onEv(p,e){const g=X.H[19];if(e[1]==80&&Number.isFinite(e[2]))g.z=Math.min(g.z,e[2]-24);if(e[1]==81)g.z=Math.max(g.z,Math.min(g.z+6,p.z-8))}
 const lead=()=>{const g=X.H[19];return g.on?Math.max(0,Math.round(me.z-g.z-2)):null};
 const tip=()=>{const f=fork(me.z);return f?fast(me.x,me.z)?'近路會加速，閃開珍珠':'遠路繞過樹籬，很安全':null};
 function reset(){evN=me.nx?.at(-1)?.[0]||evN;lh=0;said=-1}
 return{player,caught,onEv,lead,tip,fast,safe,fork,reset}};
