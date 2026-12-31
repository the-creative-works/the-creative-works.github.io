// 枕頭迷宮的恐怖配樂。樂器（弦樂、銅管、人聲、鋼琴、音樂盒、大鼓）都先算好波形再播放，手機比較省力
// 1 躲藏 2 最後階段 3 被追 4 被抓住。每一輪只有「副歌」那段是原本遊戲配樂的小調版，其他都是新寫的
const R=32000,TAU=6.2832,rnd=Math.random;
const MEL=[[7,-1,4,7,9,-1,7,-1],[5,-1,4,2,0,-1,-1,-1],[4,4,5,7,9,7,5,4],[2,-1,7,-1,4,-1,-1,-1],[7,-1,4,7,12,-1,9,-1],[11,-1,9,7,5,-1,-1,-1],[4,5,7,4,2,4,5,2],[0,-1,0,-1,0,-1,-1,-1]],CH=[0,5,0,7,0,5,7,0],MN={4:3,9:8,11:10},mi=m=>m<0?null:MN[m]??m;
// 新主題（以 C5 為 0）：[第幾拍, 音, 長度]；和弦 Cm、Ab、Fm、G，兩小節換一次
const TH=[[[0,3,3],[3,2,1],[4,0,4]],[[4,-5,4]],[[0,-4,4],[4,0,3]],[[0,-4,2],[2,-5,5]],[[0,5,3],[3,3,1],[4,2,2],[6,0,2]],[[0,-4,6]],[[0,2,3],[3,0,1],[4,-1,4]],[[0,-1,3],[4,6,4]]],
 PR=[[0,[0,3,7]],[-4,[0,4,7]],[-7,[0,3,7]],[-5,[0,4,8]]];
export default(ac,out)=>{const B={},bus=ac.createGain(),lp=ac.createBiquadFilter(),wet=ac.createConvolver(),wg=ac.createGain();lp.type='lowpass';lp.frequency.value=15000;lp.Q.value=.4;bus.connect(lp);lp.connect(out);wg.gain.value=.55;wet.connect(wg);wg.connect(lp);
 // 又長又暗的殘響，像空蕩蕩的大房間
 {const Q=ac.sampleRate,L=Q*3.2|0,b=ac.createBuffer(2,L,Q);for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<L;i++){const u=i/L;y+=((rnd()*2-1)-y)*(.55-.42*u);d[i]=y*(1-u)**2.6*(i<Q*.012?i/(Q*.012):1)}}wet.buffer=b}
 const mk=(L,f)=>{const b=ac.createBuffer(1,R*L|0,R),d=b.getChannelData(0);f(d);let m=.001;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]=d[i]/m*.9*Math.min(1,(d.length-i)/300);return b};
 // 好幾把琴一起拉：每把音準差一點點、抖音快慢也不同
 const saws=(d,f,n,cents,vib,vd)=>{for(let k=0;k<n;k++){let p=rnd();const F=f*2**((k/(n-1||1)*2-1)*cents/1200),v=vib*(.85+rnd()*.3),q=rnd()*6;for(let i=0;i<d.length;i++){const s=F/R*(1+vd*Math.sin(i/R*TAU*v+q));p+=s;if(p>=1)p--;let y=2*p-1;if(p<s){const t=p/s;y-=t+t-t*t-1}else if(p>1-s){const t=(p-1)/s;y-=t*t+t+t+1}d[i]+=y/n}}};
 const low=(d,fn)=>{let a=0,b=0;for(let i=0;i<d.length;i++){const c=1-Math.exp(-TAU*fn(i/R)/R);a+=(d[i]-a)*c;b+=(a-b)*c;d[i]=b}};
 const form=(d,F)=>{const z=new Float64Array(F.length*2),s=d.slice();d.fill(0);for(let i=0;i<s.length;i++)F.forEach(([f,q,g],m)=>{const o=TAU*f/R,r=1-o/(2*q),v=s[i]*(1-r)+2*r*Math.cos(o)*z[m*2]-r*r*z[m*2+1];z[m*2+1]=z[m*2];z[m*2]=v;d[i]+=v*g})};
 const env=(d,f)=>{for(let i=0;i<d.length;i++)d[i]*=f(i/R)},C4=261.6;
 const MK={
  str:()=>mk(4.6,d=>{saws(d,C4,6,13,5.2,.0035);low(d,()=>2600);env(d,t=>Math.min(1,t/.7)*Math.min(1,(4.6-t)/1.4))}),
  stk:()=>mk(.34,d=>{saws(d,C4,4,10,5,.001);for(let i=0;i<d.length;i++)d[i]+=(rnd()-.5)*.5*Math.exp(-i/R*70);low(d,t=>900+4200*Math.exp(-t*18));env(d,t=>Math.min(1,t/.006)*Math.exp(-t*11))}),
  trm:()=>mk(3.4,d=>{saws(d,C4,5,22,6.5,.006);low(d,()=>5200);env(d,t=>Math.min(1,t/.5)*Math.min(1,(3.4-t)/.7)*(.55+.45*Math.sin(t*TAU*12.5+Math.sin(t*9)*.8)))}),
  brs:()=>mk(2.8,d=>{saws(d,C4/4,5,16,4,.002);low(d,t=>320+3600*Math.min(1,t/.16)*Math.exp(-t*1.1));env(d,t=>Math.min(1,t/.05)*Math.min(1,(2.8-t)/1.2)*Math.exp(-t*.5));let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]/m*3.2)}),
  cho:()=>mk(4.4,d=>{saws(d,C4,7,20,5,.007);for(let i=0;i<d.length;i++)d[i]+=(rnd()-.5)*.12;form(d,[[640,5,1],[1080,8,.7],[2650,10,.25],[330,4,.6]]);env(d,t=>Math.min(1,t/.9)*Math.min(1,(4.4-t)/1.5))}),
  pia:()=>mk(3.2,d=>{for(let n=1;n<13;n++)for(const u of[-.0006,.0007]){const f=C4*2*n*Math.sqrt(1+.0007*n*n)*(1+u);if(f>R/2.2)break;const a=n**-1.35*(n%7?1:.3),q=rnd()*6;for(let i=0;i<d.length;i++){const t=i/R;d[i]+=a*Math.sin(TAU*f*t+q)*Math.exp(-t*(1.1+n*.75))}}for(let i=0;i<R*.03;i++)d[i]+=(rnd()-.5)*.8*Math.exp(-i/R*160);env(d,t=>Math.min(1,t/.003))}),
  box:()=>mk(2.4,d=>{for(const[r,a,k]of[[1,1,2.2],[2.003,.22,3.5],[4.1,.18,7],[6.7,.12,11],[9.9,.06,18]])for(let i=0;i<d.length;i++){const t=i/R;d[i]+=a*Math.sin(TAU*C4*2*r*t)*Math.exp(-t*k)}env(d,t=>Math.min(1,t/.002))}),
  tko:()=>mk(.75,d=>{let p=0,y=0;for(let i=0;i<d.length;i++){const t=i/R;p+=(58+150*Math.exp(-t*26))/R;y+=((rnd()*2-1)-y)*.3;d[i]=Math.tanh((Math.sin(TAU*p)*Math.exp(-t*6.5)+Math.sin(TAU*p*2.3)*.45*Math.exp(-t*13)+y*1.6*Math.exp(-t*32))*2.2)}}),
  tk2:()=>mk(.35,d=>{let p=0;for(let i=0;i<d.length;i++){const t=i/R;p+=(150+260*Math.exp(-t*34))/R;d[i]=Math.tanh((Math.sin(TAU*p)*Math.exp(-t*15)+(rnd()*2-1)*.55*Math.exp(-t*48))*2)}}),
  mtl:()=>mk(3.6,d=>{for(let k=0;k<11;k++){const f=260+rnd()*2300,a=.4+rnd()*.6,w=.5+rnd()*2.2,q=rnd()*6;let p=rnd();for(let i=0;i<d.length;i++){const t=i/R;p+=f*(1+.012*Math.sin(t*w*3+q)-.03*t)/R;d[i]+=a*Math.sin(TAU*p)*Math.max(0,Math.sin(t*w*TAU*.4+q))**2}}env(d,t=>Math.min(1,t/1.1)*Math.min(1,(3.6-t)/1.6))}),
  whi:()=>mk(2.6,d=>{for(let i=0;i<d.length;i++){const t=i/R,s=t*5.3;d[i]=(rnd()*2-1)*Math.max(0,Math.sin(s*Math.PI)*(.6+.4*Math.sin(s*2.7)))}form(d,[[1700,5,1],[2900,7,.9],[4700,8,.6]]);env(d,t=>Math.min(1,t/.3)*Math.min(1,(2.6-t)/.9))}),
  rev:()=>mk(2,d=>{let y=0;for(let i=0;i<d.length;i++){const u=i/d.length;y+=((rnd()*2-1)-y)*(.12+.6*u*u);d[i]=y*u**3.2}}),
  tic:()=>mk(.06,d=>{for(let i=0;i<d.length;i++){const t=i/R;d[i]=(Math.sin(TAU*2300*t)+(rnd()-.5))*Math.exp(-t*110)}})
 };
 const NM=Object.keys(MK),get=n=>B[n]??=MK[n](),load=()=>NM.forEach((n,i)=>setTimeout(()=>get(n),i*70));
 let grp=null;const group=f=>{if(grp){const g=grp,n=ac.currentTime;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.linearRampToValueAtTime(0,n+f);setTimeout(()=>g.disconnect(),f*1000+200)}grp=ac.createGain();grp.connect(bus)};
 // k：離原本音高幾個半音；o.l 彈多久就放掉
 const P=(n,k,at,v,o={})=>{const a=ac.createBufferSource(),g=ac.createGain(),r=2**(k/12);a.buffer=get(n);a.playbackRate.setValueAtTime(r,at);if(o.to!=null)a.playbackRate.exponentialRampToValueAtTime(2**(o.to/12),at+(o.gt||2));g.gain.setValueAtTime(v,at);if(o.l){g.gain.setValueAtTime(v,at+o.l);g.gain.linearRampToValueAtTime(0,at+o.l+(o.f||.25));}a.connect(g);let e=g;if(o.p){e=ac.createStereoPanner();e.pan.value=o.p;g.connect(e)}e.connect(grp);if(o.w!==0){const s=ac.createGain();s.gain.value=o.w??.5;e.connect(s);s.connect(wet)}a.start(at);if(o.l)a.stop(at+o.l+(o.f||.25)+.05);return a};
 // 收訊不良的沙沙聲
 let sn=null,sg=null;const hiss=v=>{if(!sn){if(v<.02)return;const b=ac.createBuffer(1,R*2,R),d=b.getChannelData(0);let c=0;for(let i=0;i<d.length;i++){if(i%900==0)c=rnd()<.3?1:.35+rnd()*.3;d[i]=(rnd()*2-1)*c+(rnd()<.0009?(rnd()*2-1)*3:0)}sn=ac.createBufferSource();sn.buffer=b;sn.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.6;sg=ac.createGain();sg.gain.value=0;sn.connect(f);f.connect(sg);sg.connect(out);sn.start()}sg.gain.setTargetAtTime(v,ac.currentTime,.06)};
 let mode=0,sec=0,step=0,cyc=0,bt=0,ev=6;
 const beat=(at,v)=>{P('tko',-5,at,v,{l:.16,f:.1,w:.15});P('tko',-7,at+.17,v*.7,{l:.16,f:.1,w:.15})};
 function stalk(m,at,N,sp){const S=sec%4,s=step%8,bar=step>>3,c=PR[(bar>>1)%4],fin=m==2,p=()=>rnd()*1.2-.6;
  if(S==2){ // 副歌：原本的旋律，小調、慢板音樂盒
   const M=mi(MEL[bar][s]),r=CH[bar],w=Math.sin(step*.37)*.16+(N>.5?Math.sin(step*1.9)*.14:0);if(M!=null){P('box',M+w,at,.42);P('pia',M-12+w,at,.2);if(fin)P('stk',M,at,.16)}
   if(s==0){const T=sp*8;for(const k of[0,3,7])P('str',r+k-12,at,.09,{l:T,f:.8,p:(k-3)*.12});P('str',r-24,at,.12,{l:T,f:.8});if(bar%4==3)P('cho',r+(bar==7?1:0),at,.16,{l:T*1.2,f:1})}
   if(fin&&s%2==0)P('stk',r-12,at,s?.16:.26,{w:.25})}
  else{const nt=TH[bar].find(q=>q[0]==s);
   if(s==0&&bar%2==0){const T=sp*16;P('str',c[0]-12,at,.16,{l:T,f:1.2});P('str',c[0]-24+7,at,.09,{l:T,f:1.2});if(S==1||S==3||fin)c[1].forEach((k,i)=>P('cho',c[0]+k+(S==3&&i==2?1:0),at,.11,{l:T*.9,f:1.4,p:(i-1)*.5}))}
   if(S==0&&nt){P('pia',nt[1],at,.4);P('pia',nt[1]-12.08,at,.16)}
   if(S==1){if(nt)P('str',nt[1],at,.26,{l:nt[2]*sp,f:.5});if(s%2==1&&rnd()<.7)P('box',c[0]+c[1][(step>>1)%3]+12,at,.09,{p:p()})}
   // 幾乎沒有旋律的一段：只剩遠方的聲音和不和諧的顫音
   if(S==3){if(s==0&&bar%2)for(const k of[12,13,18])P('trm',c[0]+k,at,.075,{p:p()});if(s==4&&bar%2==0)P('pia',c[0]-12,at,.42);if(s==6&&bar%4==3)P('rev',0,at,.3)}
   if(fin){P('stk',c[0]-12+[0,0,1,0,0,3,1,-1][s],at,s%4?.17:.3,{w:.25});if(s==0)P('tko',0,at,.5);if(s==6&&bar%2)P('tko',2,at,.34)}}
  if(fin)P('tic',s%2?-3:0,at,s%4?.12:.2,{w:.2});
  if((N>.3||fin)&&s%(N>.65?2:4)==0)beat(at,.26+.5*N);if(N>.55&&s==2&&bar%2==0)for(const k of[24,25])P('trm',k-12,at,.09*N,{l:sp*7,f:.6})}
 function chase(at,N){const L=16,s=step%L,bar=step>>4,S=sec%3,up=Math.min(5,cyc),lift=[0,0,1,3][bar],v=.85+.15*N;
  if([0,3,6,8,11,14].includes(s))P('tko',[0,-2,1,0,-2,2][[0,3,6,8,11,14].indexOf(s)],at,(s%8?.42:.68)*v,{w:.22});if(bar==3&&s>7||s%4==2)P('tk2',s%3-1,at,.5*v,{w:.2,p:s%2?.3:-.3});
  P('stk',up+lift-12+[0,0,1,0,3,0,1,0,0,0,1,0,6,5,3,1][s],at,(s%4?.5:.78)*v,{w:.12});P('stk',up+lift-24+[0,0,1,0,3,0,1,0,0,0,1,0,6,5,3,1][s],at,.2*v,{w:0});
  if(s==0)P('brs',up+[0,1,0,-1][bar]+(S==2?[0,0,0,7][bar]-0:0),at,.72*v,{l:1.1,f:.4,w:.35});if(s==10&&bar%2)P('brs',up+6,at,.5*v,{l:.4,f:.2,w:.3});
  if(S==2){ // 副歌：同一段旋律，用弦樂和人聲吼出來
   if(s%2==0||1){const b=bar*2+(s>>3),M=mi(MEL[b][s%8]);if(M!=null){P('stk',up+M+12,at,.62*v);P('stk',up+M,at,.7*v);P('pia',up+M,at,.45*v);if(s%8==0)P('cho',up+M,at,.45*v,{l:.5,f:.4})}}}
  else{if([0,3,6,10,12].includes(s))for(const k of[0,1,6])P('stk',up+lift+12+k,at,.38*v);if(s==0)for(const k of S?[0,1,6]:[0,1])P('trm',up+lift+k,at,.27*v,{to:up+lift+k+2,gt:1.6,l:1.4,f:.2});if(S==1&&s==0)P('cho',up+lift,at,.45*v,{l:1.3,f:.3})}
  if(bar==3&&s==0){P('trm',12+up,at,.17,{to:25+up,gt:1.6,l:1.55,f:.05});P('rev',0,at,.38,{l:1.6,f:.02})}}
 function hit(m,at){if(m==3){P('tko',-5,at,1.2);P('brs',1,at,1);P('brs',0,at,.9);for(const k of[12,13,18,19,24])P('trm',k,at,.2,{to:k+5,gt:.9,l:.9,f:.3})}
  if(m==4){P('tko',-9,at,1.5);P('brs',-5,at,1.2);P('brs',-4,at,1.1);for(const k of[6,12,13,14,18,19,25])P('trm',k,at,.24,{to:k+9,gt:2.4,l:2.3,f:.15,p:rnd()-.5});for(const k of[0,1,6])P('cho',k,at,.4,{to:k+5,gt:2.4,l:2.3,f:.2});for(let i=0;i<9;i++)beat(at+.25+i*(.3-i*.012),.7)}}
 function tick(st,duck){const t=ac.currentTime,m=st.scare,N=st.near;bus.gain.setTargetAtTime(st.music*(m>2?1.05:1.15)*(duck?.5:1),t,.12);lp.frequency.setTargetAtTime(st.muf&&m<4?750:15000,t,.15);
  if(m!==mode){const o=mode;if(m>2||o>2||!o)group(m>2?.12:1.2);if(!(o==1&&m==2||o==2&&m==1)){sec=o>2&&m<3?3:0;step=0;cyc=0}mode=m;bt=t+.03;hit(m,bt);if(m==3)bt+=.32;ev=t+7}
  if(!m||m==4)return;if(bt<t-.4)bt=t+.02;
  while(bt<t+.16){const S=sec%4,sp=m==3?.1:(S==2?.27:.36)*(m==2?.72:1)*(1-.1*N);if(m==3)chase(bt,N);else stalk(m,bt,N,sp);step++;bt+=sp;if(step>=(m==3?64:S==3?32:64)){step=0;sec++;if(m==3)cyc++}}
  // 不定時冒出來的怪聲音
  if(m<3&&t>ev){ev=t+(m==2?5:8)+rnd()*7;const p=rnd()<.5?-.8:.8;[()=>P('mtl',-7-rnd()*8,t,.16,{p}),()=>P('whi',rnd()*4-3,t,.2,{p}),()=>P('rev',-6,t,.22,{p}),()=>P('brs',-5,t,.16,{w:1})][rnd()*4|0]()}}
 // 牙齒咬下來
 const bite=()=>{const t=ac.currentTime;if(!grp)group(.1);P('tk2',-6,t,1.3);P('tko',-8,t+.02,1.6);P('tic',-16,t,1);P('tic',-20,t+.035,1)};
 return{tick,load,hiss,bite,stop(){if(mode){mode=0;group(.8)}if(sg)sg.gain.setTargetAtTime(0,ac.currentTime,.1)}}};
