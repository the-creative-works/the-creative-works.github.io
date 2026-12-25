// 第 3 關：坐好以後會叫兩個同伴來，三隻一起吃東西
export default(X,{LURE,food})=>{const{A,scene,rnd,pick,sfx,bubble,confetti,flag,clamp}=X,G=[],S=[1,1.35,1.55,1.2];
 function build(){for(let k=0;k<4;k++){const s=S[k],a=[-1,1].map(()=>X.crowd.add(LURE[k][0],0,0,{own:1,s:s*.88,vis:false})),f=[0,1,2].map(()=>{const m=food(A.FOOD[LURE[k][1]],.8);scene.add(m);m.visible=false;return m});G.push({a,f,t:0,on:false,mt:rnd()*2})}}
 function vis(dt,mz){const near=Math.abs(mz-2)<=1,T=X.clock;G.forEach((g,k)=>{const q=flag('q'+k),i=X.P.spot.indexOf(k),p=A.plates[i],s=S[k];if(!q||!near||!p){g.on=false;g.a.forEach(a=>a.vis=false);g.f.forEach(f=>f.visible=false);if(!q)g.t=0;return}
   g.t+=dt;const u=clamp((g.t-.7)/1.3,0,1),w=1.35*s+.35;g.a.forEach((a,j)=>{const d=j?1:-1;a.vis=g.t>.7;a.x=p.x+d*(w+(1-u)*6);a.z=p.z+.15;a.y=u<1?Math.abs(Math.sin(g.t*10))*.35:0;a.yaw=u<1?-d*1.57:Math.PI-d*.22;a.a=u<1?'run':'eat';a.rate=u<1?1.4:1.25+j*.2;a.solid=false});
   // 每隻面前一份食物，被咬的時候會縮一下
   g.f.forEach((f,j)=>{const d=j-1;f.visible=g.t>(j==1?.3:2);const b=Math.max(0,Math.sin(T*5.2+j*2.1));f.scale.setScalar((f.b0??=f.scale.x)*(1-b*.16));f.position.set(p.x+d*w*.95,.32+b*.03,p.z-.95*s-.25);f.rotation.y=T*.3+j});
   if(!g.on){g.on=true;if(g.t<1&&mz==2&&X.playing)sfx.whee()}if(u>=1&&mz==2&&X.playing&&(g.mt-=dt)<0){g.mt=2.6+rnd()*3;const a=pick(rnd,g.a);if(!a.bub)bubble(a,pick(rnd,['好吃好吃','三隻一起才好吃','再來一碗！','嚼嚼嚼']));confetti(p.x+(rnd()-.5)*w,.6,p.z-s,5,2)}})}
 return{build,vis}};
