// 錄自己的聲音：壓成很小的片段存在這台裝置，連線時傳給同房間的朋友（做法沿用同作者的「綿綿派對」）
import * as au from './audio.js?v=d7c140a1';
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

// ---- 變聲器 ----  [名稱, 音高倍率, 先拉長幾倍（免得變尖之後講太快）]
export const FX=[['花栗鼠',1.8,1.35],['小倉鼠',2.3,1.6],['大熊',.66,.82],['機器人',1,1]];
export let fx=0;try{fx=cl(+localStorage.getItem('zoo_fx')||0,0,3)|0}catch(e){}
export const setFx=i=>{fx=i;try{localStorage.setItem('zoo_fx',i)}catch(e){}};
function stretch(f,q){const W=320,H=160,S=70,n=Math.max(1,Math.floor(f.length*q/H)),o=new Float32Array(n*H+W);let last=0;for(let k=0;k<n;k++){let at=Math.min(Math.round(k*H/q),Math.max(0,f.length-W));if(k){let best=-1e9,b=at;const ref=last+H;for(let d=-S;d<=S;d+=2){const s=at+d;if(s<0||s+W>f.length)continue;let c=0;for(let j=0;j<H;j+=2)c+=f[s+j]*(f[ref+j]||0);if(c>best){best=c;b=s}}at=b}last=at;for(let j=0;j<W;j++)o[k*H+j]+=(f[at+j]||0)*(.5-.5*Math.cos(2*Math.PI*(j+.5)/W))}return o}
const FC=new WeakMap();
export function voiced(f,i){i=FX[i]?i:0;let m=FC.get(f);if(!m)FC.set(f,m=[]);if(!m[i]){const q=FX[i][2];let o=q==1?f.slice():stretch(f,q);if(i==3){const e=new Float32Array(o.length);for(let k=0;k<o.length;k++){const t=k/VR;e[k]=cl((o[k]*(Math.sin(t*2*Math.PI*85)>0?1:-.35)+(e[k-72]||0)*.45)*.95,-1,1)}o=e}m[i]=o}return{f:m[i],rate:FX[i][1]}}
export const playMine=(au,s,k=1,o={})=>{const c=clips[s];if(!c)return false;const x=voiced(c.f,fx);au.clip(x.f,'me',{...o,rate:x.rate*(1+Math.min(k-1,14)*.03)});return true};
