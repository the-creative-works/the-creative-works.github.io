// 錄自己的聲音：壓成很小的片段存在這台裝置，連線時傳給同房間的朋友（做法沿用同作者的「綿綿派對」）
import * as au from './audio.js?v=b24e5998';
export const SLOTS=['開心','生氣','難過','大笑'],MAXS=3;const VR=8000,CH=2000,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const IX=[-1,-1,-1,-1,2,4,6,8],ST=[];for(let i=0,v=7;i<89;i++){ST.push(Math.min(32767,Math.floor(v)));v=v*1.1+.6}
const nib=(st,n)=>{const s=ST[st.i];let d=s>>3;if(n&4)d+=s;if(n&2)d+=s>>1;if(n&1)d+=s>>2;st.p=cl(st.p+(n&8?-d:d),-32768,32767);st.i=cl(st.i+IX[n&7],0,88);return st.p};
export const enc=f=>{const o=new Uint8Array(f.length>>1),st={p:0,i:0};for(let k=0;k<o.length*2;k++){let d=f[k]*32767-st.p,n=0;if(d<0){n=8;d=-d}let s=ST[st.i];if(d>=s){n|=4;d-=s}s>>=1;if(d>=s){n|=2;d-=s}s>>=1;if(d>=s)n|=1;nib(st,n);o[k>>1]|=k&1?n<<4:n}return o};
export const dec=b=>{const f=new Float32Array(b.length*2),st={p:0,i:0};for(let k=0;k<f.length;k++)f[k]=nib(st,k&1?b[k>>1]>>4:b[k>>1]&15)/32768;return f};
const b64=b=>{let s='';for(const v of b)s+=String.fromCharCode(v);return btoa(s)},un64=c=>{const s=atob(c),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b};
// 轉成 8000 Hz、切掉頭尾安靜的部分、音量拉到一樣大
export function down(ch,sr){const n=ch.reduce((a,c)=>a+c.length,0),a=new Float32Array(n);let o=0;for(const c of ch){a.set(c,o);o+=c.length}const q=sr/VR,m=Math.min(VR*MAXS,Math.floor(n/q)),f=new Float32Array(m);let pk=0;for(let i=0;i<m;i++){let s=0,k=0;for(let j=Math.floor(i*q);j<(i+1)*q&&j<n;j++){s+=a[j];k++}f[i]=s/(k||1);pk=Math.max(pk,Math.abs(f[i]))}
  if(pk<.012)return null;const th=pk*.09;let s=0,e=m-1;while(s<e&&Math.abs(f[s])<th)s++;while(e>s&&Math.abs(f[e])<th)e--;s=Math.max(0,s-240);e=Math.min(m,e+500);if(e-s<800)return null;return f.slice(s,e).map(v=>v/pk*.9)}
export const clips=[];const far=new Map(),inQ=new Map(),ships=[];let cur=null,timer=null,known=new Set(),net=null;
try{(JSON.parse(localStorage.getItem('zoo_clips'))||[]).slice(0,4).forEach((c,i)=>{if(typeof c=='string'&&c.length<20000)clips[i]={c,f:dec(un64(c))}})}catch(e){}
const save=()=>{try{localStorage.setItem('zoo_clips',JSON.stringify([0,1,2,3].map(i=>clips[i]?.c||null)))}catch(e){}};
export function store(slot,f){const c=b64(enc(f));clips[slot]={c,f:dec(un64(c))};save();ship(slot)}
export function remove(slot){delete clips[slot];save()}
// ---- 麥克風 ----
export let mic='unknown';
export async function state(){const ok=!!navigator.mediaDevices?.getUserMedia;if(!window.claude?.use)return mic=ok?'ok':'none';try{const p=await window.claude.use('permissions'),s=p&&ok?await p.state('microphone'):'unavailable';return mic=s=='unavailable'||s=='denied'?'none':'ok'}catch(e){return mic='none'}}
let rec=null;export const recording=()=>rec?.slot??-1;
export async function start(slot,say,done){if(rec)return;au.init();const ac=au.ctx();if(!ac)return say('這台裝置不能錄音');const r=rec={ch:[],slot,on:true,done};say('準備麥克風…');let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){rec=null;done();return say('沒有拿到麥克風權限。到瀏覽器的網站設定打開麥克風，再試一次')}
  if(!r.on){st.getTracks().forEach(t=>t.stop());rec=null;return done()}au.hush(true);const s=ac.createMediaStreamSource(st),p=ac.createScriptProcessor(2048,1,1),g=ac.createGain();g.gain.value=0;p.onaudioprocess=e=>r.ch.push(new Float32Array(e.inputBuffer.getChannelData(0)));s.connect(p);p.connect(g);g.connect(ac.destination);r.t0=Date.now();r.off=()=>{s.disconnect();p.disconnect();st.getTracks().forEach(t=>t.stop());au.hush(false)};r.to=setTimeout(()=>stop(say),MAXS*1000);say('錄音中，再按一次就停（最長 3 秒）');done()}
export function stop(say){const r=rec;if(!r)return;r.on=false;if(!r.off)return;clearTimeout(r.to);r.off();rec=null;const f=down(r.ch,au.ctx().sampleRate);if(!f)say('沒聽到聲音，靠近一點大聲講');else{store(r.slot,f);say(`存好了，這是${FX[fx][0]}版的你`);setTimeout(()=>playMine(au,r.slot),150)}r.done()}
// ---- 傳給朋友：切成小塊，每塊送三輪 ----
export const bind=n=>net=n;
function pump(){if(timer)return;timer=setInterval(()=>{if(!net?.chan){clearInterval(timer);timer=cur=null;ships.length=0;known.clear();return}if(!cur){const s=ships.shift();if(s===undefined){clearInterval(timer);timer=null;net.send({vo:null});return}const c=clips[s]?.c;if(!c)return;cur={c,s,k:0,id:Math.random()*1e9|0,n:Math.ceil(c.length/CH)}}const q=cur.k++%cur.n;net.send({vo:{id:cur.id,n:cur.n,k:q,s:cur.s,c:cur.c.slice(q*CH,q*CH+CH)}});if(cur.k>=cur.n*3)cur=null},130)}
function ship(s){if(!net?.chan||!net.peers.size||!clips[s]||ships.includes(s))return;ships.push(s);pump()}
export function sync(){if(!net?.chan)return;let nu=false;for(const k of net.peers.keys())if(!known.has(k)){known.add(k);nu=true}for(const k of[...known])if(!net.peers.has(k)){known.delete(k);far.delete(k);inQ.delete(k)}if(nu)setTimeout(()=>[0,1,2,3].forEach(ship),500);
  for(const[id,o]of net.peers){const v=o.d.vo;if(!v||typeof v.c!='string'||v.c.length>CH||!(v.n>0&&v.n<=10)||!(Number.isInteger(v.k)&&v.k>=0&&v.k<v.n)||!(Number.isInteger(v.s)&&v.s>=0&&v.s<4))continue;let q=inQ.get(id);if(!q||q.id!==v.id)inQ.set(id,q={id:v.id,c:[],done:0});if(q.done)continue;q.c[v.k]=v.c;let n=0;for(let i=0;i<v.n;i++)if(q.c[i]!=null)n++;if(n==v.n){q.done=1;try{const a=far.get(id)||[];a[v.s]=dec(un64(q.c.join('')));far.set(id,a)}catch(e){}q.c=[]}}}
export const farClip=(id,s)=>far.get(id)?.[s];

// ---- 變聲器 ----  先把 8 kHz 錄音補成 16 kHz，再各自加工成整段聲音
const HR=16000;
export const FX=[['花栗鼠',chip],['神聖回音',holy],['怪腔怪調',weird],['跳針 DJ',dj],['里長廣播',horn],['電音歌手',tune],['沒電玩具',dying],['水底泡泡',water],['山羊顫音',goat],['尖叫雞',squawk],['外星密語',alien],['越講越急',rush]];
export let fx=0;try{fx=cl(+localStorage.getItem('zoo_fx2')||0,0,FX.length-1)|0}catch(e){}
export const setFx=i=>{fx=i;try{localStorage.setItem('zoo_fx2',i)}catch(e){}};
const HB=[];for(let i=-15;i<=15;i++){const x=i/2;HB.push((i?Math.sin(Math.PI*x)/(Math.PI*x):1)*(.5+.5*Math.cos(Math.PI*i/16)))}
const up2=f=>{const o=new Float32Array(f.length*2);for(let k=0;k<o.length;k++){if(!(k&1)){o[k]=f[k>>1];continue}let s=0;for(let i=-15;i<=15;i+=2)s+=(f[(k+i)>>1]||0)*HB[i+15];o[k]=s}return o};
const norm=(o,p=.9)=>{let m=1e-6;for(const x of o)m=Math.max(m,Math.abs(x));for(let k=0;k<o.length;k++)o[k]*=p/m;return o};
const at=(f,x)=>{const i=Math.floor(x),t=x-i;return(f[i]||0)*(1-t)+(f[i+1]||0)*t};
// 音高 p(秒) 和速度 v(秒) 可以隨時間變：先依音高拉長，再用同樣的倍率讀回來
function bend(f,p,v=()=>1){const W=640,H=320,S=150,n=f.length,D=80,map=[0];for(let x=0;x<n;x+=D){const t=x/HR;map.push(map[map.length-1]+D*p(t)/v(t))}const T=map[map.length-1],K=Math.max(1,Math.ceil(T/H)),o=new Float32Array(K*H+W*2);let j=0,last=0;
  for(let k=0;k<K;k++){const y=k*H;while(j<map.length-2&&map[j+1]<y)j++;let a=Math.max(0,Math.min(n-W,Math.round((j+(y-map[j])/(map[j+1]-map[j]))*D)));if(k){let be=-1e9,b=a;const ref=last+H;for(let d=-S;d<=S;d+=3){const s=a+d;if(s<0||s+W>n)continue;let c=0,e=1e-6;for(let q=0;q<W;q+=3){c+=f[s+q]*(f[ref+q]||0);e+=f[s+q]*f[s+q]}c/=Math.sqrt(e);if(c>be){be=c;b=s}}a=b}last=a;for(let q=0;q<W;q++)o[y+q]+=(f[a+q]||0)*(.5-.5*Math.cos(2*Math.PI*(q+.5)/W))}
  const r=[];let y=0,x=0;j=0;while(y<T){while(j<map.length-2&&map[j+1]<y)j++;x=(j+(y-map[j])/(map[j+1]-map[j]))*D;r.push(at(o,y+W/2>0?y:0));y+=p(x/HR)}return Float32Array.from(r)}
const pitch=(f,p,v=1)=>bend(f,()=>p,()=>v);
function chip(f){return norm(pitch(f,1.85,1.3))}
// 大教堂：八度與五度的和聲＋一聲一聲往後傳的回音＋很長的殘響
const hp=(f,c)=>{const a=Math.exp(-2*Math.PI*c/HR),o=new Float32Array(f.length);let y=0,p=0;for(let k=0;k<f.length;k++){y=a*(y+f[k]-p);p=f[k];o[k]=y}return o};
function holy(f0){const f=hp(f0,110),T=2.6*HR,N=f.length+T,d=new Float32Array(N),hi=pitch(f,2),fi=pitch(f,1.5),lo=pitch(f,.5);for(let k=0;k<f.length;k++)d[k]=f[k]+(fi[k]||0)*.28+(hi[k]||0)*.22+(lo[k]||0)*.3;
  const E=Math.round(.36*HR),e=d.slice();for(let k=E;k<N;k++)e[k]+=e[k-E]*.62;const w=new Float32Array(N);
  for(const[L,q]of[[1781,.93],[1873,.927],[2011,.922],[2153,.917],[2269,.913],[2411,.908]]){const b=new Float32Array(L);let i=0,l=0;for(let k=0;k<N;k++){const y=b[i];l=y*.72+l*.28;b[i]=e[k]*.3+(hi[k]||0)*.12+l*q;w[k]+=y;if(++i==L)i=0}}
  for(const L of[556,441,341,225]){const b=new Float32Array(L);let i=0;for(let k=0;k<N;k++){const y=b[i],x=w[k];w[k]=y-x*.5;b[i]=x+y*.5;if(++i==L)i=0}}
  const v=hp(hp(w,190),190),rm=x=>{let q=0;for(let k=0;k<f.length;k++)q+=x[k]*x[k];return Math.sqrt(q/f.length)||1},a=rm(e),z=rm(v),o=new Float32Array(N);for(let k=0;k<N;k++)o[k]=(e[k]/a+v[k]/z*.75)*Math.min(1,(N-k)/(HR*.9));return norm(o)}
// 音高忽高忽低、講話忽快忽慢
function weird(f){const s=.7;return norm(bend(f,t=>Math.pow(2,(9*Math.sin(2*Math.PI*1.9*t+s)+5*Math.sin(2*Math.PI*3.3*t+1.4)+1)/12),t=>1+.5*Math.sin(2*Math.PI*1.3*t+2.4)))}
// 開頭卡住狂跳、中間倒帶、結尾越跳越快
function dj(f){const o=[],n=f.length,F=60,put=(a,b,p=1,g=1)=>{const L=Math.floor(Math.abs(b-a)/p),s=b>a?p:-p;for(let k=0;k<L;k++)o.push(at(f,a+k*s)*g*Math.min(1,k/F,(L-k)/F))},gap=s=>{for(let k=0;k<s*HR;k++)o.push(0)};let i=0,m=0;for(const x of f)m=Math.max(m,Math.abs(x));while(i<n&&Math.abs(f[i])<m*.2)i++;i=Math.max(0,i-160);const c=Math.min(Math.round(.15*HR),n*.3|0),mid=Math.min(n,i+Math.max(c*2,(n-i)*.55|0));
  for(const p of[1,1,1,1.12])put(i,i+c,p),gap(.025);put(i,mid);const q=Math.min(mid,Math.round(.3*HR));put(mid,mid-q,2.3,.9);put(mid-q,mid,2.3,.9);put(mid,mid-q,2.9,.9);put(mid-q,n);let e=n;while(e>mid&&Math.abs(f[e-1])<m*.2)e--;const t=Math.min(Math.round(.13*HR),e);[1,1,.75,.55,.42,.32,.25,.2].forEach((k,j)=>put(e-t,e-t+(t*k|0),1+j*.09,1-j*.05));return norm(Float32Array.from(o))}
// 巷口破喇叭：只剩中間的音、爆音、遠處第二支喇叭慢半拍，講完嘰一聲
function horn(f){const N=f.length+.75*HR|0,x=hp(hp(f,650),650),o=new Float32Array(N);let l=0,l2=0;norm(x,1);for(let k=0;k<x.length;k++){let y=Math.tanh(x[k]*9);y=Math.round(y*14)/14;l+=(y-l)*.62;l2+=(l-l2)*.62;o[k]=l2}const D=.21*HR|0;for(let k=N-1;k>=D;k--)o[k]+=o[k-D]*.38;let e=f.length;while(e>1&&Math.abs(f[e-1])<.12)e--;let ph=0;const L=.5*HR;for(let k=0;k<L&&e+k<N;k++){const u=k/L;ph+=2*Math.PI*(1500+900*Math.min(1,u*2.2)+25*Math.sin(k/HR*2*Math.PI*11))/HR;o[e+k]+=Math.sin(ph)*.3*Math.min(1,u*5)*Math.min(1,(1-u)*4)}for(let k=0;k<N;k++)o[k]*=Math.min(1,(N-k)/800);return norm(o,.75)}
// 把講話的音高硬拉到一段旋律上，講什麼都像在唱歌
function track(f){const D=320,W=720,F=[],V=[];for(let a=0;a+W+230<f.length;a+=D){let e=0;for(let j=0;j<W;j+=2)e+=f[a+j]**2;let m=0,l=0;if(e>.8)for(let L=36;L<230;L++){let c=0,q=1e-6;for(let j=0;j<W;j+=2){c+=f[a+j]*f[a+j+L];q+=f[a+j+L]**2}c=c/Math.sqrt(e*q)-L*.0007;if(c>m){m=c;l=L}}F.push(m>.5?HR/l:0);if(m>.5)V.push(HR/l)}V.sort((a,b)=>a-b);const md=V[V.length>>1]||180;let h=md;for(let i=0;i<F.length;i++){if(!F[i]||F[i]>md*1.9||F[i]<md*.55)F[i]=h;h=F[i]}return{F,md}}
function tune(f){const{F,md}=track(f),D=320,M=[0,4,7,12,7,9,5,4,7,2,4,0],S=.17;const x=bend(f,t=>cl(md*1.12*Math.pow(2,M[Math.floor(t/S)%12]/12)/(F[Math.min(F.length-1,t*HR/D|0)]||md),.45,2.8),()=>.72),N=x.length+.8*HR|0,o=new Float32Array(N),y=pitch(x,1.5),E=.25*HR|0;for(let k=0;k<x.length;k++)o[k]=x[k]+(y[k]||0)*.3;for(let k=E;k<N;k++)o[k]+=o[k-E]*.32;return norm(o)}
// 電池快沒了：越講越慢、越低，最後垮掉
function dying(f){const T=f.length/HR,u=t=>cl(t/T,0,1);return norm(bend(f,t=>1.35*Math.pow(.24,Math.pow(u(t),1.3))*(1+.07*Math.sin(t*2*Math.PI*5)*u(t)),t=>1.15-.8*Math.pow(u(t),1.2)))}
// 悶在水裡講話，一直冒泡泡
function water(f){const x=bend(f,t=>.92+.13*Math.sin(2*Math.PI*4.6*t),()=>.88),N=x.length+.45*HR|0,o=new Float32Array(N);let a=0,b=0;for(let k=0;k<x.length;k++){const t=k/HR,q=.16+.09*Math.sin(2*Math.PI*6.3*t);a+=(x[k]-a)*q;b+=(a-b)*q;o[k]=b*(.62+.38*Math.sin(2*Math.PI*(10.5*t+.6*Math.sin(2*Math.PI*1.7*t))))}norm(o,.8);let z=7;const R=()=>(z=(z*16807)%2147483647)/2147483647;for(let t=.02;t<N/HR-.1;t+=.05+R()*.16){const L=(.04+R()*.05)*HR|0,f0=260+R()*420,s=t*HR|0,g=.16+R()*.2;let ph=0;for(let k=0;k<L&&s+k<N;k++){const u=k/L;ph+=2*Math.PI*f0*(1+u*u*1.6)/HR;o[s+k]+=Math.sin(ph)*g*Math.sin(Math.PI*u)}}return norm(o)}
// 每個字都抖成咩～
function goat(f){const x=hp(bend(f,t=>1.3*Math.pow(2,2.6*Math.sin(2*Math.PI*12.5*t)/12),()=>.68),380);for(let k=0;k<x.length;k++)x[k]=Math.tanh(x[k]*2.2)*(.58+.42*Math.sin(2*Math.PI*8.5*k/HR));return norm(x)}
// 用你講話的節奏和音調去捏一隻橡膠尖叫雞，最後漏氣
function squawk(f){const{F,md}=track(f),n=f.length,N=n+.55*HR|0,o=new Float32Array(N);let m=0;const E=new Float32Array(n);{let e=0;for(let k=0;k<n;k++){const a=Math.abs(f[k]);e+=(a-e)*(a>e?.02:.0014);E[k]=e;m=Math.max(m,e)}}let en=n-1;while(en>0&&E[en]<m*.12)en--;let ph=0,fr=700,y1=0,y2=0,z1=0,z2=0;const bq=(c,q)=>{const w=2*Math.PI*c/HR,R=1-w/(2*q);return[2*R*Math.cos(w),-R*R,1-R]},A=bq(1500,3),B=bq(3100,4);
  for(let k=0;k<N;k++){const t=k/HR,w=(k-en)/(.5*HR);let g,tg;if(w<0){const e=Math.min(1,E[k]/m*1.5);g=e<.07?0:Math.pow(e,.5);tg=(620+780*Math.pow(e,.8))*Math.pow((F[Math.min(F.length-1,k/320|0)]||md)/md,1.4)}else{g=w<1?.55*(1-w):0;tg=1150*Math.pow(.38,w)}fr+=(tg-fr)*.006;ph+=fr*(1+.035*Math.sin(2*Math.PI*27*t)+.02*Math.sin(2*Math.PI*71*t))/HR;const p=ph%1,x=((p<.28?Math.sin(p/.28*Math.PI)*1.6:-.35)+(Math.random()-.5)*.22)*g;const a=x*A[2]*6+A[0]*y1+A[1]*y2;y2=y1;y1=a;const b=x*B[2]*6+B[0]*z1+B[1]*z2;z2=z1;z1=b;o[k]=Math.tanh((x*.35+a+b*.55)*1.3)}for(let k=0;k<n;k++)o[k]+=f[k]*.12;return norm(o,.7)}
// 每一小段倒著講，再加上電波的抖動：聽得出語氣，聽不懂內容
function alien(f){const x=pitch(f,1.3,1),C=.17*HR|0,X=240,o=new Float32Array(x.length+.4*HR|0);for(let a=0;a<x.length;a+=C)for(let k=0;k<C+X;k++){const v=x[a+C+X-1-k]||0;o[a+k]+=v*Math.min(1,k/X,(C+X-k)/X)}const D=.09*HR|0;for(let k=0;k<o.length;k++){const t=k/HR;o[k]=o[k]*(.45+.75*Math.sin(2*Math.PI*(150*t+9*Math.sin(2*Math.PI*2.3*t))));if(k>=D)o[k]+=o[k-D]*.45}return norm(o)}
// 同一句連講五次，一次比一次快、一次比一次尖
function rush(f){let a=0,b=f.length-1,m=0;for(const v of f)m=Math.max(m,Math.abs(v));while(a<b&&Math.abs(f[a])<m*.12)a++;while(b>a&&Math.abs(f[b])<m*.12)b--;const c=f.slice(Math.max(0,a-200),Math.min(f.length,b+400)),P=[[1,1.1],[1.18,1.6],[1.42,2.3],[1.75,3.3],[2.15,4.4]].map(([p,v])=>pitch(c,p,v)),G=.03*HR|0,o=new Float32Array(P.reduce((q,x)=>q+x.length+G,0));let at0=0;for(const x of P){for(let k=0;k<x.length;k++)o[at0+k]=x[k]*Math.min(1,k/80,(x.length-k)/80);at0+=x.length+G}return norm(o)}
const FC=new WeakMap();
export function voiced(f,i){i=FX[i]?i:0;let m=FC.get(f);if(!m)FC.set(f,m=[]);return{f:m[i]??=FX[i][1](up2(f)),o:{sr:HR,tail:i==1?1.1:.03}}}
export const bendUp=k=>1+Math.min(k-1,14)*.03;
export const playMine=(au,s,k=1)=>{const c=clips[s];if(!c)return false;const x=voiced(c.f,fx);au.clip(x.f,'me',{...x.o,rate:bendUp(k)});return true};
// 還沒錄音時，用遊戲裡的喊話示範
export async function demo(au,c){const f=await au.sample(c);if(!f)return;const x=voiced(f,fx);au.clip(x.f,'me',x.o)}
