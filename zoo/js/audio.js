// 動物叫聲、配樂全部用程式合成，沒有外部音檔
let ac,out,comp,nb,ds,lp;export let ready=false;const G={};
export const opt={vol:.9,tts:true};
export function init(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}comp=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=opt.vol;out.connect(comp);comp.connect(ac.destination);
  nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // 殘響
  const ir=ac.createBuffer(2,ac.sampleRate*1.8,ac.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3)}G.rev=ac.createConvolver();G.rev.buffer=ir;G.rg=ac.createGain();G.rg.gain.value=.25;G.rev.connect(G.rg);G.rg.connect(out);
  ready=true;setInterval(tick,60)}
export function setVol(v){opt.vol=v;if(out)out.gain.value=v}
const now=()=>ac.currentTime;
export const ctx=()=>ac;export function hush(b){if(out)out.gain.value=b?0:opt.vol}
// 播一段錄音；同一個人連按會切掉前一段重播，rate 越高聲音越尖
const CL=new WeakMap(),CP={};export function clip(f,key,o={}){if(!ready||!f?.length)return;let b=CL.get(f);if(!b){b=ac.createBuffer(1,f.length,o.sr);b.getChannelData(0).set(f);CL.set(f,b)}const p=CP[key],n=ac.currentTime;if(p)try{p.g.gain.setValueAtTime(1,n);p.g.gain.linearRampToValueAtTime(0,n+p.t);p.a.stop(n+p.t+.02)}catch(e){}const a=ac.createBufferSource(),g=ac.createGain();CP[key]={a,g,t:o.tail||.03};a.buffer=b;a.playbackRate.value=o.rate||1;a.connect(g);g.connect(dst(o.pos,o.v||1,.5));a.start()}
const SM={};export async function sample(c){const t=SHOUT[c+'_0'],b=await load('shout.mp3');if(!b||!t)return null;return SM[c]??=(()=>{const d=b.getChannelData(0),R=b.sampleRate,q=R/8000,s=t[0]*R,f=new Float32Array(Math.min(3,t[1])*8000|0);let m=.01;for(let k=0;k<f.length;k++){let x=0,n=0;for(let j=s+k*q|0;j<s+(k+1)*q;j++){x+=d[j]||0;n++}f[k]=x/n;m=Math.max(m,Math.abs(f[k]))}return f.map(x=>x/m*.9)})()}
let me={x:0,z:0,yaw:0};export function listener(x,z,yaw){me.x=x;me.z=z;me.yaw=yaw}
function dst(pos,vol,rev=1){const g=ac.createGain();g.gain.value=vol;if(pos){const dx=pos[0]-me.x,dz=pos[1]-me.z,d=Math.hypot(dx,dz);g.gain.value=vol/(1+d*d*.012);const p=ac.createStereoPanner();const rx=-Math.cos(me.yaw)*dx+Math.sin(me.yaw)*dz;p.pan.value=Math.max(-.9,Math.min(.9,rx/(d+1.5)));g.connect(p);p.connect(out);if(rev)p.connect(G.rev)}else{g.connect(out)}return g}
export function tone(f,t,o={}){if(!ready)return;const a=ac.createOscillator(),g=ac.createGain(),s=now()+(o.at||0);a.type=o.w||'sine';a.frequency.setValueAtTime(f,s);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,s+t);g.gain.setValueAtTime(0.0001,s);g.gain.linearRampToValueAtTime(1,s+(o.a||.005));g.gain.exponentialRampToValueAtTime(.001,s+t);a.connect(g);g.connect(o.bus||dst(o.pos,o.v||.2));a.start(s);a.stop(s+t+.05);return a}
export function nz(t,o={}){if(!ready)return;const a=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter(),s=now()+(o.at||0);a.buffer=nb;f.type=o.ft||'lowpass';f.frequency.setValueAtTime(o.f||800,s);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,s+t);f.Q.value=o.q||1;g.gain.setValueAtTime(1,s);g.gain.exponentialRampToValueAtTime(.001,s+t);a.connect(f);f.connect(g);g.connect(o.bus||dst(o.pos,o.v||.2));a.start(s,Math.random());a.stop(s+t)}
const AN={
  dog:p=>{for(const a of[0,.17]){tone(520,.11,{to:210,w:'sawtooth',v:.3,pos:p,at:a});nz(.07,{f:1200,v:.2,pos:p,at:a})}},cat:p=>{tone(620,.16,{to:980,w:'sawtooth',v:.13,pos:p});tone(980,.32,{to:480,w:'sawtooth',v:.13,pos:p,at:.15})},
  cow:p=>{tone(150,.95,{to:112,w:'sawtooth',v:.32,pos:p,a:.12});tone(302,.9,{to:220,w:'triangle',v:.16,pos:p,a:.12})},chick:p=>{for(let i=0;i<3;i++)tone(2300,.07,{to:3300,v:.14,pos:p,at:i*.11})},
  pig:p=>{for(let i=0;i<3;i++){tone(190+i*20,.12,{to:120,w:'sawtooth',v:.24,pos:p,at:i*.15});nz(.1,{f:700,ft:'bandpass',q:4,v:.3,pos:p,at:i*.15})}},elephant:p=>{tone(330,.75,{to:640,w:'sawtooth',v:.24,pos:p,a:.05});tone(338,.7,{to:655,w:'square',v:.08,pos:p})},
  monkey:p=>{for(let i=0;i<4;i++)tone(700+i*90,.09,{to:1300,w:'triangle',v:.2,pos:p,at:i*.12})},penguin:p=>{tone(420,.3,{to:330,w:'square',v:.1,pos:p});tone(430,.35,{to:300,w:'square',v:.1,pos:p,at:.3})},bunny:p=>{tone(1200,.08,{to:1800,v:.15,pos:p});tone(1500,.1,{to:2100,v:.15,pos:p,at:.12})},
  lion:p=>{tone(110,.9,{to:70,w:'sawtooth',v:.4,pos:p,a:.1});nz(.9,{f:500,to:200,v:.3,pos:p})},bee:p=>tone(210,.3,{to:250,w:'sawtooth',v:.07,pos:p})};AN.tiger=AN.lion;AN.hog=AN.pig;AN.fox=AN.dog;AN.parrot=AN.chick;AN.polar=AN.lion;
// 豬叫：用聲帶脈衝＋鼻腔共鳴直接算出波形。sq=true 會先哼兩聲再尖叫
const pigB={};function pigBuf(sq){if(pigB[sq])return pigB[sq];const R=ac.sampleRate,L=sq?1.25:.42,b=ac.createBuffer(1,R*L|0,R),d=b.getChannelData(0),seg=sq?[[0,.17,0],[.21,.17,0],[.42,.8,1]]:[[0,.17,0],[.2,.19,0]];
  for(const[s0,len,scr]of seg){let ph=0,z=[0,0,0,0,0,0];const F=scr?[[1150,9,1],[2500,10,.75],[3700,9,.4]]:[[430,5,1],[1080,7,.8],[2350,8,.35]];for(let i=0;i<len*R;i++){const t=i/R,u=t/len,f0=scr?620+520*Math.sin(Math.PI*Math.min(1,u*1.25))+38*Math.sin(t*2*Math.PI*27)-180*u:105+70*Math.sin(Math.PI*u)+(Math.random()-.5)*46;ph+=f0/R;const p=ph%1,am=scr?.72+.28*Math.sin(t*2*Math.PI*34):.55+.45*Math.sign(Math.sin(t*2*Math.PI*46))*.9;let x=((p<.35?Math.sin(p/.35*Math.PI):-.25)+(Math.random()-.5)*(scr?.35:.9))*am;let y=0;F.forEach(([f,q,g],k)=>{const w=2*Math.PI*f/R,r=1-w/(2*q),o=x*(1-r)*2+2*r*Math.cos(w)*z[k*2]-r*r*z[k*2+1];z[k*2+1]=z[k*2];z[k*2]=o;y+=o*g});const e=Math.min(1,u*14)*Math.min(1,(1-u)*(scr?5:7));const j=(s0*R+i)|0;if(j<d.length)d[j]+=y*e}}
  let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]/m*1.9)*.95;return pigB[sq]=b}
export function pig(pos,sq=false,v=.85){if(!ready)return;const a=ac.createBufferSource();a.buffer=pigBuf(sq);a.playbackRate.value=.95+Math.random()*.12;a.connect(dst(pos,v,.6));a.start()}
AN.pig=p=>pig(p,false,.5);AN.hog=p=>{if(!ready)return;pig(p,false,.55)};
export const cry=(sp,p)=>ready&&(AN[sp]||AN.bunny)(p);
export const sfx={
  step(k,pos,v=.08){if(k==1)nz(.16,{f:1400,to:400,v:v*2,pos,ft:'bandpass'});else nz(.05,{f:k?900:500,v,pos})},ding(){[880,1174,1568].forEach((f,i)=>tone(f,.4,{v:.16,at:i*.08}))},big(){[523,659,784,1046,1318,1568].forEach((f,i)=>tone(f,.7,{v:.16,w:'triangle',at:i*.09}))},
  no(){tone(300,.18,{to:220,w:'square',v:.1});tone(220,.35,{to:130,w:'square',v:.1,at:.17})},blip(f=700){tone(f,.08,{w:'triangle',v:.14})},coin(){tone(1320,.09,{w:'square',v:.08});tone(1760,.35,{w:'square',v:.08,at:.08})},
  boing(pos){tone(180,.4,{to:720,v:.4,pos});tone(260,.3,{to:900,w:'triangle',v:.15,pos,at:.04})},bonk(){tone(220,.16,{to:70,v:.6});nz(.12,{f:1800,v:.4});tone(1300,.9,{to:300,v:.12,at:.1})},whee(){tone(500,.9,{to:1500,w:'triangle',v:.14})},
  thr(){nz(.18,{f:900,to:2500,ft:'bandpass',v:.25})},splat(pos){nz(.14,{f:900,to:200,v:.5,pos})},door(pos){nz(1,{f:250,to:600,v:.4,pos});tone(90,.9,{to:160,w:'sawtooth',v:.12,pos})},pop(pos){tone(500,.08,{to:1400,v:.3,pos})},boom(pos){nz(.8,{f:1600,to:120,v:.5,pos});for(let i=0;i<5;i++)tone(900+Math.random()*1500,.25,{v:.05,pos,at:.1+i*.05})},
  honk(pos){for(const f of[440,554])tone(f,.18,{w:'square',v:.1,pos});for(const f of[440,554])tone(f,.3,{w:'square',v:.1,pos,at:.24})},rumble(pos){nz(.22,{f:160,v:.6,pos})},
  note(sp,i,pos){const f=[262,392,523,784][i];tone(f,.5,{w:'triangle',v:.28,pos});tone(f*2,.3,{v:.08,pos});cry(sp,pos)}
};
export const st={scare:0,near:0,chase:0,party:0,on:false,music:.55};
// 大熊：聲帶脈衝＋喉嚨共鳴＋氣音＋破音，直接算波形。0 大吼 1 低吼 2 追逐短吼 3 喘氣
const bearB=[];function bearBuf(k){if(bearB[k])return bearB[k];const R=ac.sampleRate,L=[1.9,1.2,.62,.5][k],b=ac.createBuffer(1,R*L|0,R),d=b.getChannelData(0),F=[[[430,4,1],[880,4,1.7],[1650,4,2.1],[2700,4,1.7]],[[300,4,1],[640,4,1.6],[1200,4,1.6]],[[480,4,1],[980,4,1.9],[1900,4,2.2]],[[700,2,.7],[1500,2,.5]]][k],z=new Float64Array(8);let ph=0,n1=0,jt=0;
  for(let i=0;i<d.length;i++){const t=i/R,u=t/L;if(i%180==0)jt=(Math.random()-.5)*2;const f0=[92+70*Math.sin(Math.PI*Math.min(1,u*1.3))**.7-38*u,58+10*Math.sin(u*9),120-46*u,60][k]*(1+jt*.09);ph+=f0/R;const p=ph%1,w=Math.random()*2-1;n1+=(w-n1)*.35;const gl=(p<.4?Math.sin(p/.4*Math.PI):-.32)+(((ph*.5)%1)<.5?.28:-.28),am=.62+.38*Math.sin(t*6.283*[31,22,36,9][k]+jt),br=[.75,.5,.8,1.5][k];let x=(k==3?0:gl*am)+n1*br*(k==3?1:am),y=k==3?0:x*.35;
    F.forEach(([f,q,g],m)=>{const s=k==0?1+.22*Math.sin(Math.PI*u):1,o=6.283*f*s/R,r=1-o/(2*q),v=x*(1-r)*2+2*r*Math.cos(o)*z[m*2]-r*r*z[m*2+1];z[m*2+1]=z[m*2];z[m*2]=v;y+=v*g*2.4});const e=Math.min(1,u*[9,5,16,4][k])*Math.min(1,(1-u)*[2.6,3,4,2.4][k]);d[i]=y*e}
  // 手機喇叭放不出很低的聲音：把低頻減弱，兇的感覺留在中頻
  {const c=1-6.283*(k==1?170:260)/R;for(let q=0;q<2;q++){let px=0,py=0;for(let i=0;i<d.length;i++){const x=d[i],y=c*(py+x-px);px=x;py=y;d[i]=y+x*(k==1?.16:.1)}}}
  let m=0;for(const v of d)m=Math.max(m,Math.abs(v));const D=[3.4,2.2,3.6,1.2][k];for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]/m*D)*.95;return bearB[k]=b}
export function bear(k,pos,v=1,rate=1){if(!ready)return;const a=ac.createBufferSource();a.buffer=bearBuf(k);a.playbackRate.value=rate*(.94+Math.random()*.12);a.connect(dst(pos,v,.7));a.start()}
// 大熊奔跑：四隻腳兩下一組，低頻加上手機喇叭聽得到的拍擊聲
export function gallop(pos,v=1){for(const[a,g]of[[0,1],[.085,.72]]){tone(190,.15,{to:52,v:.8*v*g,pos,at:a});tone(330,.06,{to:120,w:'triangle',v:.4*v*g,pos,at:a});nz(.1,{f:1100,to:300,v:1.3*v*g,pos,at:a});nz(.04,{f:1900,ft:'bandpass',v:.8*v*g,pos,at:a})}}
export const warm=()=>{if(ready)for(let k=0;k<4;k++)setTimeout(()=>bearBuf(k),k*120)};
// 枕頭迷宮配樂：原本的遊戲主題曲改成小調，再加走音和突然的轉調。1 躲藏（音樂盒） 2 最後階段（加心跳、滴答、半音疊聲） 3 被追（快板重鼓）
let sL=0,sK=0;const MIN={2:2,4:3,9:8,11:10},mi=m=>m<0?m:MIN[m]??m,SH=[0,0,0,1,0,0,-1,0],KEY=[0,-1,1,-2,0,3,-1,1],RISE=[0,0,1,1,2,2,3,6];
function scareTick(t){const m=st.scare,N=st.near,sp=m==3?.108:m==2?.18:.235-.045*N;if(m!==sL){if(!sL){step=0;sK=0}sL=m;bt=Math.max(t,Math.min(bt,t+.05));if(m==3){nz(1.1,{f:300,to:4200,ft:'bandpass',v:.4*st.music});for(const f of[311,330,466,494])tone(f,1,{w:'sawtooth',v:.1*st.music,to:f*1.05})}}if(bt<t-.5)bt=t;
  while(bt<t+.14){const at=Math.max(0,bt-t),s=step%8,bar=(step>>3)%8,v=st.music*(t<duckT?.45:1);if(step%64==0)sK++;const r=CH[bar],up=KEY[(sK-1+8)%8]+(m==3?RISE[bar]:SH[bar]),M=mi(MEL[bar][s]);
    // 像快沒電的卡帶：音高慢慢飄，越靠近大熊飄越多
    const wow=2**((Math.sin(step*.37)*.22+Math.sin(step*1.9)*.1)*(m==3?.5:1+N)/12),n=(k,f)=>f*2**((k+up)/12)*wow,last=s==4&&MEL[bar][5]<0&&MEL[bar][6]<0;
    if(m==3){if(s%2==0)tone(150,.15,{to:42,v:(s%4==0?.6:.34)*v,at});if(s%4==0)nz(.05,{f:1500,v:.5*v,at});if(s%4==2)nz(.13,{f:1900,ft:'bandpass',v:.9*v,at});if(s%2)nz(.025,{f:7500,ft:'highpass',v:.14*v,at});
      for(const f of[131,262])tone(n(r+(s%4==3?1:0),f),.1,{w:'sawtooth',v:.13*v,at});if(s%4==2)for(const c of[3,6,7])tone(n(r+c,262),.12,{w:'sawtooth',v:.08*v,at});
      if(M>=0){tone(n(M,523),.14,{w:'square',v:.1*v,at});tone(n(M+12,523),.1,{w:'triangle',v:.09*v,at});if(bar%2)tone(n(M-1,523),.12,{w:'sawtooth',v:.04*v,at})}}
    else{if(s%4==0)tone(n(r+(s?-5:0),131),.5,{w:'triangle',v:.27*v,at});if(s%4==2)for(const c of bar==5?[3,6]:[3,7])tone(n(r+c,262),.16,{w:'square',v:.035*v,at});
      if(M>=0){const f=n(M,523);tone(f,last?1.1:.7,{v:.17*v,at,to:last?f*.944:undefined});tone(f*2.006,.4,{v:.05*v,at});if(m==2||N>.5)tone(f*1.0595,.45,{w:'triangle',v:(m==2?.055:.04)*v,at:at+.03})}
      if(s==0&&bar%4==0)for(const k of[0,.35])tone(n(r+k,65.4*2),4,{w:'triangle',v:.09*v,a:1.4,at});if(s%2==1)nz(.03,{f:5200,ft:'bandpass',q:4,v:(m==2?.3:.1)*v,at});
      if(m==2||N>.35){if(s%4==0){tone(105,.16,{to:46,v:(m==2?.5:.42*N)*v,at});tone(95,.15,{to:42,v:(m==2?.36:.3*N)*v,at:at+.15})}}
      if(bar==7&&s==4)tone(n(6,262),1.6,{w:'sawtooth',v:.035*v,a:.5,at,to:n(5,262)})}
    step++;bt+=sp}}
let bt=0,step=0,duckT=0;const MEL=[[7,-1,4,7,9,-1,7,-1],[5,-1,4,2,0,-1,-1,-1],[4,4,5,7,9,7,5,4],[2,-1,7,-1,4,-1,-1,-1],[7,-1,4,7,12,-1,9,-1],[11,-1,9,7,5,-1,-1,-1],[4,5,7,4,2,4,5,2],[0,-1,0,-1,0,-1,-1,-1]],CH=[0,5,0,7,0,5,7,0];
function tick(){if(!ready)return;const t=now();if(!st.on||st.hold){bt=t;return}if(st.scare){scareTick(t);return}if(sL){sL=0;step=0}const fast=st.chase>.3||st.party,sp=fast?.115:.16;if(bt<t-.5)bt=t;while(bt<t+.14){const at=Math.max(0,bt-t),s=step%8,bar=(step>>3)%8,v=st.music*(t<duckT?.35:1),r=CH[bar],up=fast?2:0;
    if(s%4==0)tone(131*2**((r+up)/12)*(s?.75:1),.2,{w:'triangle',v:.3*v,at});if(s%4==2)for(const c of[4,7])tone(262*2**((r+c+up)/12),.08,{w:'square',v:.035*v,at});const m=MEL[bar][s];if(m>=0)tone(523*2**((m+up)/12),.15,{w:'triangle',v:.17*v,at});if(s%2==1)nz(.03,{f:7000,ft:'highpass',v:.07*v,at});if(fast&&s%2==0)tone(120,.1,{to:45,v:.32*v,at});if(fast&&s%4==2)nz(.08,{f:2200,ft:'bandpass',v:.2*v,at});step++;bt+=sp}}
// ---------- 旁白與喊話：預先錄好的自然人聲 ----------
import {NARR,SHOUT,AWARD,MORE,EXTRA,LAST,FIN,COOK} from './voice-data.js?v=16955828';
const RATE=[1.1,.97,1.04,1.24,.93,1.06,.84,1.1],buf={};let nar=0,cur=null,sh=null;
const load=f=>buf[f]||(buf[f]=fetch('voice/'+f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).catch(()=>{delete buf[f];return null}));
function play(b,t,o){const a=ac.createBufferSource();a.buffer=b;a.playbackRate.value=o.rate||1;a.connect(dst(o.pos,o.v,0));a.start(0,t[0],t[1]+.05);return a}
const duck=s=>{duckT=Math.max(duckT,now()+s)};
const find=k=>COOK[nar]?.[k]?[`cook${nar+1}.mp3`,COOK[nar][k]]:FIN[nar]?.[k]?[`fin${nar+1}.mp3`,FIN[nar][k]]:LAST[nar]?.[k]?[`last${nar+1}.mp3`,LAST[nar][k]]:EXTRA[nar][k]?[`extra${nar+1}.mp3`,EXTRA[nar][k]]:MORE[nar][k]?[`more${nar+1}.mp3`,MORE[nar][k]]:AWARD[nar][k]?[`award${nar+1}.mp3`,AWARD[nar][k]]:[`narrator${nar+1}.mp3`,NARR[nar][k]];
export const len=k=>find(k)[1]?.[1]||0;
export async function say(k){if(!ready||!opt.tts)return;const[f,t]=find(k),id=say.n=(say.n||0)+1,b=await load(f);if(!b||!t||id!==say.n||!opt.tts)return;try{cur?.stop()}catch(e){}cur=play(b,t,{v:1.15});duck(t[1])}
export function narrator(i,demo){nar=Math.max(0,Math.min(2,i|0));if(!ready)return;load(`narrator${nar+1}.mp3`);load(`award${nar+1}.mp3`);load(`more${nar+1}.mp3`);load(`extra${nar+1}.mp3`);load(`last${nar+1}.mp3`);load(`fin${nar+1}.mp3`);load(`cook${nar+1}.mp3`);load('shout.mp3');if(demo)say('z4')}
export async function shout(c,i,pos){if(!ready||!opt.tts)return;const b=await load('shout.mp3'),t=SHOUT[c+'_'+i];if(!b||!t)return;if(!pos)try{sh?.stop()}catch(e){}const a=play(b,t,{v:pos?1.5:1,pos,rate:RATE[c]});if(!pos)sh=a}
