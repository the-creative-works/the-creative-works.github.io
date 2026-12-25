// 第 1 關：抓動物回圈。分三批出來，一批比一批難抓：小雞 8 → 小豬 3 → 狐狸 2
export const ANI=[0,1,2,3,4,5,121,122,123,124,125,126,127];
const T=[
 {k:'chick',n:'小雞',s:.62,v:4.4,f:1,ids:[0,1,2,3,4,5,121,122]},
 {k:'pig',n:'小豬',s:.8,v:4.8,f:1.3,run:5,rs:1.8,ids:[123,124,125]},
 {k:'fox',n:'狐狸',s:.82,v:6.4,f:1.45,run:2.6,rs:2.4,ids:[126,127]}];
export const isA=i=>i<6||i>120&&i<128,ty=i=>T.find(t=>t.ids.includes(i)),HOLD=i=>ty(i).k;
export default flag=>{const left=t=>t.ids.filter(i=>!flag('h'+i)).length,stage=()=>{const k=T.findIndex(t=>left(t)>0);return k<0?T.length:k};
 return{T,left,stage,active:i=>T.indexOf(ty(i))<=stage(),total:()=>ANI.filter(i=>flag('h'+i)).length,
  objective(){const k=stage(),t=T[Math.min(k,2)];return`第 ${Math.min(k,2)+1} 批　抓${t.n}回圈 ${t.ids.length-left(t)}/${t.ids.length}`},
  tip(cy){if(cy>=0)return'抱進黃色光柱的動物圈';const k=stage();return['靠近小雞，按「抓小雞」','小豬很機警，追到牠喘再抓','狐狸跑一下會喘，趁喘抓'][Math.min(k,2)]}}};
