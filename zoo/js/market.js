// 第 2 關：肚子餓市集。三段：一次點 1 樣 → 2 樣 → 3 樣（還會改口味）
// 送得快加評價；送錯、太慢扣評價。錯兩次客人就走，補來一位出新題目的。最後評價要 3 顆星
// H[133..137] 五個座位；H[138] 整關進度（x 這段餵飽幾位、yaw 第幾段、mv 目標、z 評價、wr 走掉幾位）
// 客人 mode：0 空位、1 等吃、2 搖頭、3 氣走、4 吃飽
export default(X,{FN,FQ})=>{const{THREE,scene,me,A,sfx,au,rnd,pick,flag,setF,sub,big,confetti,hand,bubble,clamp}=X,CU=133,ST=138,KS=Object.keys(FN),H=()=>X.H,G={};
 let evN=0;const ev=(...a)=>{me.nx=[...(me.nx||[]),[evN=(me.nx?.at(-1)?.[0]||evN)+1,...a]].slice(-5)};
 const v=(h,k)=>Math.round(X.host?h[k]:h['t'+k])||0,stg=()=>clamp(Math.round(H()[ST].yaw||0),0,2),its=h=>{const x=v(h,'x');return[x%10,Math.floor(x/10)%10,Math.floor(x/100)]},NEED=3,star=()=>{const s=H()[ST];return s.on?clamp(X.host?s.z:s.tz,0,5):3},GOAL=(n,k)=>[3,2,2][k]+(n>1?Math.floor(n/2):0);
 // ======================== 房主 ========================
 function sim(i,h,n,ps,dt){const s=H()[ST];if(flag('d1')){h.mode=0;return}
  if(i==ST){s.goal=Math.max(s.x,GOAL(ps.length,s.yaw));s.mv=s.goal;s.wr=s.walk||0;if(s.x>=s.goal){if(s.yaw<2){s.yaw++;s.x=0;s.goal=s.mv=GOAL(ps.length,s.yaw)}else if(s.z>=NEED)setF('d1')}return}
  const cs=[133,134,135,136,137].map(k=>H()[k]);h.mv=h.pt||1;
  if(h.mode==0){h.cdn=(h.cdn??rnd()*2)-dt;const act=cs.filter(c=>c.mode>0&&c.mode<3).length;if(h.cdn>0||act>=Math.min(5,ps.length<2?2:ps.length+1)||(s.goal||3)-s.x-act<=0&&!(s.yaw>1&&s.x>=s.goal&&s.z<NEED&&act<1))return;
   // 從離大家近一點的空位開始坐
   const e=cs.filter(c=>c.mode==0&&!(c.cdn>0));if(e.length>1&&rnd()<.5)return;const used=cs.flatMap(c=>c.mode?dg(c.x):[]),l=KS.map((_,q)=>q+1).filter(q=>!used.includes(q)&&q!==s.la),o=X.shuffle(rnd,l),rec=s.yaw>1&&s.x>=s.goal,m=rec?1:s.yaw+1,a=o[0],b=m>1?o[1]||0:0,c=m>2?o[2]||0:0;s.la=a;
   h.x=a+b*10+c*100;h.z=Math.floor(rnd()*8)+8*Math.floor(rnd()*2);h.yaw=0;h.bad=0;h.half=0;h.pt=(rec?90:[80,115,158][s.yaw]-(ps.length>1?10:0))+Math.max(0,(s.walk||0)-1)*12;h.wr=h.pt;h.mode=1;return}
  if(h.mode==2){h.wr-=dt;if((h.sh-=dt)<=0)h.mode=1;return}
  if(h.mode==1){h.wr-=dt;if(s.yaw==2&&!h.yaw&&(h.half||h.wr<h.pt*.6)){const d=dg(h.x),used=cs.flatMap(c=>c.mode?dg(c.x):[]),q=pick(rnd,KS.map((_,q)=>q+1).filter(q=>!used.includes(q))),w=d.findIndex(q=>q);d[w]=q||d[w];h.x=d[0]+d[1]*10+d[2]*100;h.z^=1<<w;h.yaw=1;h.wr=Math.min(h.pt,h.wr+22)}
   if(h.wr<=0)leave(h,s);return}
  if((h.wr-=dt)<=0){h.mode=0;h.x=0;h.half=0;h.cdn=.6+rnd()*1.5}}
 const dg=x=>[x%10,Math.floor(x/10)%10,Math.floor(x/100)],rate=(s,d)=>s.z=clamp(s.z+d,.5,5);
 function leave(h,s){h.mode=3;h.wr=2.6;h.half=0;s.walk=Math.min(9,(s.walk||0)+1);rate(s,-1)}
 function onEv(p,e){if(e[1]!=60)return;const h=H()[CU+e[2]],f=e[3],s=H()[ST];if(!h||e[2]<0||e[2]>4||h.mode!=1&&h.mode!=2)return;const d=dg(h.x),w=d.indexOf(f);if(!f||w<0){h.bad++;h.wr-=h.pt*.2;if(h.bad>1||h.wr<=0)leave(h,s);else{rate(s,-.5);h.mode=2;h.sh=1.3}return}
  d[w]=0;h.x=d[0]+d[1]*10+d[2]*100;h.half=1;if(!h.x){const u=h.wr/h.pt;h.mode=4;h.wr=2.4;s.x=Math.min(s.goal,s.x+1);rate(s,u>.45?.5:u>.18?.25:0)}else{h.mode=1;h.wr=Math.min(h.pt,h.wr+14)}}
 // ======================== 玩家 ========================
 const told={},key=k=>{const h=H()[CU+k];return v(h,'x')+'_'+v(h,'z')};
 function tests(test){if(flag('d1')||!me.item)return;A.seats.forEach(([x,z],k)=>{const h=H()[CU+k];if(h.on&&(h.mode==1||h.mode==2))test({p:[x,1,z],r:2.8,ok:()=>true,t:()=>`請牠吃${FN[me.item]}`,use(){const f=KS.indexOf(me.item)+1,l=its(h);me.item=null;hand();ev(60,k,f);if(l.includes(f)){sfx.ding();X.st('h',2);confetti(x,1.6,z,14,5);const n=l.filter(q=>q).length-1;if(n)sub(`對了！還差 ${n} 樣`,1.8)}else{sfx.no();X.st('w',1);sub(pick(rnd,['「不是這個！」再錯一次牠就走人','「你有在聽嗎？」評價下降了']),2.2)}}})})}
 const objective=()=>{const s=H()[ST];return`第 ${stg()+1}/3 段　客人 ${s.on?v(s,'x'):0}/${s.on&&s.mv?s.mv|0:3}　★${Math.floor(star()*2)/2}`},tip=()=>stg()==2&&v(H()[ST],'x')>=H()[ST].mv&&star()<NEED&&!me.item?`評價要 ${NEED} 顆星，再服務幾位`:me.item?`把${FN[me.item]}給想吃的客人`:['看謎語猜食物，去攤子拿','一次要 2 樣，一樣一樣送','一次 3 樣，中途還會改口味'][stg()];
 const targets=()=>A.seats.filter((_,k)=>{const h=H()[CU+k];return h.on&&(h.mode==1||h.mode==2)}).map(q=>[q[0],q[1]]);
 // 幫手珍奶：偷聽最急的那位想吃什麼
 function tell(){const l=[0,1,2,3,4].filter(k=>{const h=H()[CU+k];return h.on&&(h.mode==1||h.mode==2)&&told[k]!==key(k)}).sort((a,b)=>H()[CU+a].wr-H()[CU+b].wr);if(l.length)told[l[0]]=key(l[0])}
 // ======================== 外觀 ========================
 const walk=()=>Math.round(H()[ST].wr||0),FT='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
 const face=(h,k)=>{const l=its(h).filter(q=>q),z=v(h,'z'),nm=walk()>=3||told[k]===key(k),ch=h.yaw>.5;return X.tex(760,460,g=>{g.fillStyle=ch?'#fff0f4':'#ffffff';g.fillRect(0,0,760,460);g.strokeStyle=ch?'#ff5f8f':'#ffd23f';g.lineWidth=16;g.strokeRect(8,8,744,444);g.textAlign='center';g.textBaseline='middle';const rows=l.map((q,i)=>nm?[`我要${FN[KS[q-1]]}！`]:FQ[KS[q-1]][(z>>i)&1].split('，').map((t,j,a)=>j<a.length-1?t+'，':t));if(ch)rows.unshift(['改變主意了！']);const n=rows.flat().length,big=rows.flat().reduce((m,t)=>Math.max(m,t.length),0),fs=Math.min(68,Math.floor(690/big),Math.floor(400/(n*1.22+(rows.length-1)*.4)));let y=230-((n-1)*1.22+(rows.length-1)*.4)*fs/2;rows.forEach((r,i)=>{r.forEach(t=>{g.font=`900 ${fs}px ${FT}`;g.fillStyle=ch&&!i?'#e02457':'#23324a';g.fillText(t,380,y);y+=fs*1.22});if(i<rows.length-1){g.strokeStyle='#d5dde6';g.lineWidth=4;g.beginPath();g.moveTo(90,y-fs*.42);g.lineTo(670,y-fs*.42);g.stroke()}y+=fs*.4})})};
 function build(){const SP=[['bear','koala'],['panda','deer'],['elephant','cow'],['fox','beaver'],['polar','lion']].map(l=>l.map(s=>s=='bear'?'dog':s));G.sb=X.starBoard(0,7.4,A.seats[4][1]+13.4,7.6);G.c=A.seats.map(([x,z,y],k)=>{const g=new THREE.Group(),pl=(w,h,m)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({toneMapped:false,...m}));const m=pl(3.7,2.24,{}),bk=pl(3.7,.3,{color:0x23324a}),fl=pl(3.54,.18,{color:0x2bd46a});m.position.y=1.3;fl.geometry.translate(1.77,0,0);fl.position.set(-1.77,0,.02);g.add(m,bk,fl);g.position.set(x,2.55,z);scene.add(g);return{g,m,fl,k:'',ac:SP[k].map(s=>X.crowd.add(s,x,z,{own:1,s:1.15,yaw:y,solid:true}))}})}
 let ps=-1;function vis(dt,mz){const on=Math.abs(mz-1)<=1,T=X.clock,s=H()[ST],here=mz==1&&X.playing;G.sb.set(star(),on,here,dt);
  if(s.on&&here){const k=stg();if(k!==ps){if(ps>=0&&k>ps)big(`第 ${k+1} 段`,k==1?'客人一次要 2 樣':'一次要 3 樣，還會改口味',3);ps=k}}
  G.c.forEach((c,k)=>{const h=H()[CU+k],md=h.on?h.mode:0,sp=v(h,'z')>7?1:0;if(!X.host&&h.on)h.wr=Math.max(0,h.wr-dt);c.t=(c.t||0)+dt;
   if(h.on&&c.pm!==md){const a=c.ac[sp],[x,z]=A.seats[k];c.t=0;if(here&&c.pm!==undefined){if(md==1&&c.pm!=2){confetti(x,1,z,16,4);sfx.pop([x,z])}if(md==2)bubble(a,'不是這個！');if(md==3){bubble(a,pick(rnd,['不吃了！','我去吃別家！','負評！']));sfx.no();sub('客人氣走了！評價少 1 顆星',2.2)}if(md==4){bubble(a,pick(rnd,['好吃！','讚讚讚！','我還要來！']));sfx.big();confetti(x,2,z,30,7)}}c.pm=md}
   c.ac.forEach((a,q)=>{a.vis=on&&md>0&&q==sp;a.solid=a.vis;if(!a.vis)return;a.a=md==4?'dance':md==3||md==2||h.wr<14&&md==1?'gesture-negative':'idle';a.rate=md==1&&h.wr<14?1.7:1;a.y=md==3?Math.abs(Math.sin(c.t*11))*.5:md==1?Math.max(0,.5-c.t)*2:0;a.rz=md==1&&h.wr<10?Math.sin(T*30)*.05:0});
   const sh=on&&(md==1||md==2);c.g.visible=sh;if(!sh){c.k='';return}const ky=key(k)+'_'+(h.yaw>.5?1:0)+(told[k]===key(k)?'t':'')+(walk()>2?'n':'');if(ky!==c.k){if(h.yaw>.5&&c.k&&here&&c.ch!==ky.split('_')[0]){bubble(c.ac[sp],'等等，我改變主意了！');sfx.blip(900)}c.ch=ky.split('_')[0];c.k=ky;c.m.material.map?.dispose();c.m.material.map=face(h,k);c.m.material.needsUpdate=true}
   {const n=its(h).filter(q=>q).length;c.m.scale.setScalar(n>2?1.28:n>1?1.12:1);c.m.position.y=n>2?1.62:n>1?1.44:1.3}c.g.rotation.y=Math.atan2(X.cam.position.x-c.g.position.x,X.cam.position.z-c.g.position.z);const u=clamp(h.wr/(h.mv||80),0,1);c.fl.scale.x=Math.max(.01,u);c.fl.material.color.setHex(u>.5?0x2bd46a:u>.22?0xffc928:0xff2a20);c.g.position.y=2.55+(u<.2?Math.abs(Math.sin(T*8))*.12:0)})}
 function reset(){evN=me.nx?.at(-1)?.[0]||evN;ps=-1;for(const k in told)delete told[k];for(let i=CU;i<=ST;i++)Object.assign(H()[i],{x:0,z:0,tx:0,tz:0,yaw:0,mode:0,wr:0,mv:0,pt:0,bad:0,half:0,cdn:undefined,goal:undefined,la:0,walk:0,pm:undefined});Object.assign(H()[ST],{z:3,tz:3});G.c?.forEach(c=>{c.pm=undefined;c.k=''})}
 return{sim,onEv,tests,objective,tip,targets,tell,build,vis,reset,KS,its,CU}};
