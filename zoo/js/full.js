// 全螢幕：安卓、電腦、iPad 直接切換；iPhone 的瀏覽器不開放時，教玩家加到主畫面
const d=document,el=d.documentElement,cur=()=>d.fullscreenElement||d.webkitFullscreenElement||null,req=el.requestFullscreen||el.webkitRequestFullscreen,out=d.exitFullscreen||d.webkitExitFullscreen;
const app=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,inapp=/Line\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
const HOW=inapp?`這裡是 App 裡面的瀏覽器，不能全螢幕。請先用 ${ios?'Safari':'Chrome'} 打開這個網頁。`:ios?'iPhone 的瀏覽器不能直接全螢幕，請這樣做：按 Safari 的分享按鈕 → 加入主畫面 → 從主畫面的圖示打開，上面的網址列就不見了。':'這個瀏覽器不能直接全螢幕。請用 Chrome 打開，或從瀏覽器選單選「加到主畫面」，再從圖示打開。';
// 遊戲中選單最上面的大按鈕
export function fullBtn(b,p){if(app()&&!req){b.hidden=true;return}p.textContent=HOW;const f=()=>b.textContent=cur()?'關掉全螢幕':'全螢幕（藏起網址列）';f();b.onclick=async()=>{p.hidden=true;try{if(cur())await out.call(d);else{if(!req)throw 0;await req.call(el,{navigationUI:'hide'})}}catch(e){p.hidden=false}f()};for(const e of['fullscreenchange','webkitfullscreenchange'])d.addEventListener(e,f)}
export function fullRow(box,resize){if(app()&&!req)return;const l=d.createElement('label'),b=d.createElement('button'),p=d.createElement('p');b.type='button';b.className='tlb fsb';p.className='fsp';p.hidden=true;p.setAttribute('role','status');p.textContent=HOW;
  const f=()=>{b.textContent=cur()?'關掉':'打開'};f();
  b.onclick=async()=>{p.hidden=true;try{if(cur())await out.call(d);else{if(!req)throw 0;await req.call(el,{navigationUI:'hide'})}}catch(e){p.hidden=false}f()};
  for(const e of['fullscreenchange','webkitfullscreenchange'])d.addEventListener(e,()=>{f();resize();setTimeout(resize,350)});
  l.append('全螢幕（藏起網址列）',b);box.append(l,p)}
