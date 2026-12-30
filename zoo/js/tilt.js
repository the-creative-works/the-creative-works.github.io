// 平衡儀：把手機左右傾斜換成 -1～1（往右傾是正的），直拿、橫拿、躺著拿都算得對
// iPhone 一定要玩家自己按按鈕才能授權，所以進到有平衡儀的關卡會先問一次
export default ({$,MOBILE,store,clamp,damp,sfx,sub,setModal,zones})=>{
 const DO=window.DeviceOrientationEvent,can=MOBILE&&!!DO,needAsk=typeof DO?.requestPermission=='function',SPAN=[30,21,14],D=Math.PI/180;
 let on=false,got=false,raw=0,zero=0,val=0,asked=false,open=false,wl=null,wantCal=false,sens=clamp(store.get('tlS',1)|0,0,2);const subs=[];
 const ang=()=>(screen.orientation?.angle??window.orientation??0)*D;
 function ori(e){if(e.beta==null||e.gamma==null)return;const b=e.beta*D,g=e.gamma*D,a=ang();raw=Math.asin(clamp(Math.cos(a)*Math.cos(b)*Math.sin(g)+Math.sin(a)*Math.sin(b),-1,1))/D;if(!got||wantCal){zero=raw;wantCal=false;got=true}}
 const awake=async()=>{try{if(on&&!document.hidden)wl=await navigator.wakeLock?.request('screen')}catch(e){}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)awake()});
 const turn=()=>{if(on)setTimeout(()=>{zero=raw;val=0},450)};(screen.orientation?.addEventListener?screen.orientation:window).addEventListener(screen.orientation?.addEventListener?'change':'orientationchange',turn);
 const tell=()=>subs.forEach(f=>f());
 function off(){on=false;val=0;removeEventListener('deviceorientation',ori);try{wl?.release()}catch(e){}wl=null;tell()}
 // 一定要在點擊事件裡直接呼叫，iPhone 才會跳出授權視窗
 async function enable(){let ok=true;if(!can)return false;if(needAsk)try{ok=await DO.requestPermission()=='granted'}catch(e){ok=false}if(!ok)return false;got=false;val=0;removeEventListener('deviceorientation',ori);addEventListener('deviceorientation',ori);on=true;for(let i=0;i<16&&!got;i++)await new Promise(r=>setTimeout(r,100));if(!got){off();return false}awake();tell();return true}
 const why=()=>needAsk?'沒有拿到授權，先用搖桿玩。想再開：關掉這個分頁重開一次':'這裡讀不到平衡儀，先用搖桿玩。用 Chrome 或 Safari 開公開網址就可以';
 function close(){open=false;$('tgd').hidden=true;setModal(false)}
 $('tgy').onclick=async()=>{$('tgy').disabled=true;const ok=await enable();$('tgy').disabled=false;store.set('tl',ok?1:null);close();if(ok){sfx.ding();sub('平衡儀打開了，現在的角度就是水平',2.6)}else sub(why(),4.5)};
 $('tgn').onclick=()=>{store.set('tl',0);close();sub('用搖桿玩。想改用平衡儀：選單 → 設定',3)};
 $('tg').onclick=()=>{if(on){cal();sfx.blip(900);sub('校正好了，現在的角度就是水平',1.6)}};
 function cal(){if(got){zero=raw;val=0}else wantCal=true}
 // 進到要用平衡儀的關卡：第一次會問，之後記住選擇
 function step(dt,z,free){if(on)val=damp(val,(()=>{const v=(raw-zero)/SPAN[sens],a=Math.abs(v);return a<.05?0:Math.sign(v)*Math.min(1,(a-.05)/.95)})(),15,dt);if(!can||on||asked||open||!free||!zones.has(z))return;asked=true;const s=store.get('tl',null);if(s===0)return;if(s===1&&!needAsk){enable();return}open=true;$('tgd').hidden=false;setModal(true);$('tgy').focus()}
 // 畫面上的小水平儀：v 目前傾斜、t 目標角度、w 容許範圍、bad 快出事了
 let gk='';function gauge(o){const e=$('tg');if(!o){if(gk){gk='';e.hidden=true}return}const v=clamp(o.v,-1,1),k=[v.toFixed(2),o.t?.toFixed(2),o.bad|0,o.ok|0,on|0].join();if(k===gk)return;if(!gk)e.hidden=false;gk=k;e.className=(o.bad?'bad ':'')+(o.ok?'ok ':'')+(on?'on':'');const[t,b]=e.children;b.style.left=50+v*43+'%';t.hidden=o.t==null;if(o.t!=null){t.style.left=50+clamp(o.t,-1,1)*43+'%';t.style.width=(o.w||.2)*86+'%'}}
 function settings(el){if(!can)return;const l=document.createElement('label'),s=document.createElement('select'),b=document.createElement('button'),l2=document.createElement('label');['遲鈍一點','普通','靈敏一點'].forEach((t,i)=>s.add(new Option(t,i)));s.value=sens;s.onchange=()=>{sens=+s.value;store.set('tlS',sens);document.querySelectorAll('.tls').forEach(x=>x.value=sens)};s.className='tls';b.type='button';b.className='tlb';const f=()=>b.textContent=on?'關掉':'打開';f();subs.push(f);b.onclick=async()=>{if(on){store.set('tl',0);off();return}asked=true;b.textContent='打開中…';const ok=await enable();store.set('tl',ok?1:null);if(!ok){f();b.textContent='讀不到'}};l.append('平衡儀（傾斜手機）',b);l2.append('平衡儀靈敏度',s);el.append(l,l2)}
 return{step,cal,gauge,settings,value:()=>on?val:0,get on(){return on},get can(){return can},get open(){return open},_set:v=>{on=true;got=true;zero=0;raw=v*21}}};
