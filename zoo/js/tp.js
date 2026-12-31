// 全部關卡共用的第三人稱視角：從背後看到自己的動物（跟動物餐廳同一種看法）
// 用第三人稱的關卡（從 0 算）：要看腳下、看四周、閃東西的。其他要看字、認動物、在室內的維持第一人稱
export const TPZ=new Set([0,2,5,8,9,11,12,13,15,16,17,18,19]);
export default X=>{const{THREE,scene,me,phys,clamp,lerp,damp,angd}=X,hyp=Math.hypot;
 const HU=1.25,R=4.7;let mz=0,orb=0,k=TPZ.has(0)?1:0,rr=R,uu=3.1,body=null,bsp='',bpc=-1,my=0,lx=0,lz=0,sp=0,rx=0,sl=0,fl=0,near=false,hs=null;
 const anchor=new THREE.Group();scene.add(anchor);
 const rideH=()=>me.ride?1.1*me.ride.a.s:0;
 // 這些情況由關卡自己畫（保齡球、牆洞、餐廳），或房子正在翻轉
 const own=()=>!!me.bw||X.L3.tpOn()||X.L4.tpOn()||X.L5.on()||X.L6.cine(),rolling=()=>!!X.L2.roll?.in;
 function cam(c,dt){const z=X.zoneAt(me.z),want=rolling()||!TPZ.has(z)?0:1;k=damp(k,want,want?6:16,dt);if(k<.004)return;
  const sz=clamp(X.size(),.55,1.9),big=.55+.45*sz,up0=clamp(3.1-me.pitch*1.7,1.1,4.7)*big+rideH(),Y=me.yaw+(orb=damp(orb,X.pull()?1.12:0,X.pull()?4:7,dt)),s=Math.sin(Y),co=Math.cos(Y),hy=me.y+HU*Math.min(sz,1.2)+rideH();
  mz=damp(mz,X.L6.hi()?1:0,3,dt);const fx=X.far?X.far(dt):0;let D=(R-mz*.5-Math.min(1,orb)*.3+fx*4.6)*big,U=up0-Math.min(1,orb)*.75+fx*3.7+mz*3.7;const top=X.roof(z,me);if(top!==null)U=Math.min(U,top-.35-me.y);
  // 背後有牆就把鏡頭往前收，牆壁不會擋住自己
  const px=co*.28,pz=-s*.28;let t=1;for(const q of[0,1,-1])t=Math.min(t,phys.ray(me.x+px*q,hy,me.z+pz*q,me.x-s*D+px*q,me.y+U,me.z-co*D+pz*q,1.5,1.3));
  if(t<1)t=Math.max(.12,t-.3/D);
  // 進了冷藏室，鏡頭也要在門裡面
  if(z==16&&me.x<-12.5&&X.L4.FR.inside(me)&&me.x-s*D*t>-12)t=clamp((me.x+12)/(s*D),.12,t);const d=D*t,u=lerp(top!==null?Math.min(3.7*big+rideH(),top-.35-me.y):3.7*big+rideH()+mz*3,U,t);
  rr=damp(rr,d,d<rr?22:5,dt);uu=damp(uu,u,u<uu?14:7,dt);if(Math.abs(rr-d)>9)rr=d;
  const f=k*k*(3-2*k);near=rr*f<1.05&&uu*f<2.5*sz;
  c.position.set(lerp(c.position.x,me.x-s*rr,f),lerp(c.position.y,me.y+uu+(me.sink>0?-.3:0),f),lerp(c.position.z,me.z-co*rr,f));
  const w=Math.max(0,1-rr/D),tilt=lerp(-.3-fx*.15-mz*.46,-Math.atan2(uu-.9-rideH(),rr+1),w)+me.pitch*.62;c.rotation.x=lerp(c.rotation.x,clamp(tilt,-1.35,1.1),f);
  // 滑倒、翻滾演在動物身上，鏡頭只跟著晃一點
  c.rotation.z=lerp(c.rotation.z,X.sway(),f);
  // 拉扯時鏡頭繞到旁邊，兩邊都看得到
  if(orb>.01)c.rotation.y=lerp(c.rotation.y,Y+Math.PI-orb*.12,f)}
 function drop(h){if(h){h.removeFromParent();h.s0=undefined}}
 function self(dt,T){const on=X.playing&&!own()&&k>.25&&!near,tp=X.playing&&k>.25;document.body.classList.toggle('tp',tp);if(!tp&&hs){drop(hs);hs=null;if(X.playing)X.hand()}if(tp)X.hands.visible=false;
  const pc=X.pc();if(on&&(bsp!==X.sp()||bpc!==pc)){bsp=X.sp();bpc=pc;if(body){scene.remove(body);body.free?.()}body=X.mkHero();scene.add(body)}
  if(body){const cw=X.L4.FR.all();if(cw&&!body.cw){body.cw=X.L4.FR.crown(body.top);body.add(body.cw)}if(body.cw)body.cw.visible=cw;const o=me.ok>0;if(o&&!body.pt)body.pt=X.patch(body,bsp);if(body.pt)body.pt.visible=o}
  const vx=(me.x-lx)/Math.max(dt,.001),vz=(me.z-lz)/Math.max(dt,.001);let v=hyp(vx,vz);if(v>24)v=0;lx=me.x;lz=me.z;sp=damp(sp,v,14,dt);
  if(!body)return;body.visible=on;anchor.visible=on;if(!on){my=me.yaw;return}
  const face=me.swA>0||me.sat>0&&X.ci()!==4||me.cast>0,tg=!face&&sp>.6&&X.input()?Math.atan2(vx,vz):me.yaw;my+=angd(my,tg)*Math.min(1,dt*(sp>.6&&X.input()||face?13:4));
  const b=body,sa=me.sat>0?X.ci():-1,S=X.size()*(sa===5?.72:1),spin=me.spin>0,belly=sa===7;let piv=0;
  if(spin){rx+=dt*11;piv=.65}else if(belly){rx=1.35;piv=.45}else rx=me.sink>0?Math.sin(T*9)*.12:X.pull()?-.3-X.tap()*.22+Math.sin(T*9)*.05:0;
  fl=damp(fl,me.flat>0?1:0,14,dt);const q=me.squ>0?1-me.squ*.5:1;b.scale.set(S*(2-q)*(1+fl*.5),S*q*(1-fl*.78),S*(2-q)*(1+fl*.5));
  const g=me.slip>0?me.sls:0;sl=damp(sl,g*1.45,g?13:7,dt);const Yb=me.y+rideH()-(me.sink>0?.55:0)+Math.abs(Math.sin(sl))*.5;
  b.position.set(me.x,Yb,me.z);if(piv){b.position.y=Yb+piv-Math.cos(rx)*piv;b.position.x-=Math.sin(my)*Math.sin(rx)*piv;b.position.z-=Math.cos(my)*Math.sin(rx)*piv}
  b.rotation.order='YXZ';b.rotation.set(rx,my,sl);
  const dn=me.win||me.dance>0,air=!me.ride&&!me.ground&&me.y>.35;b.pose(dn?'dance':me.held||spin?'run':belly||me.ride?'idle':X.pull()||sp>4.8?'run':sp>.4?'walk':'idle',T*(X.pull()?1.25:1),air||sa===3||belly?1:0,0);
  // 手上的東西：食物、小動物頂在頭上，枕頭球棒拿在旁邊
  const h=X.hold();if(h!==hs){drop(hs);hs=h;if(h)h.s0=h.scale.x}if(h){if(h.parent!==anchor)anchor.add(h);anchor.position.copy(b.position);anchor.rotation.y=my;const w=Math.sin((me.swA||0)*Math.PI);
   if(h.pil){h.scale.setScalar(h.s0*1.75);h.position.set((.82-w*.7)*S,(1+w*.35)*S,(.35+w*.75)*S);h.rotation.set(w*1.5,-w*.6,-.25)}
   else{h.scale.setScalar(h.s0*(me.cy>=0?h.egg?3.4:2.6:me.an>=0?1.9:2.2));h.position.set(0,b.top*S+.02+Math.abs(Math.sin(T*9))*(sp>.6?.07:0),0);h.rotation.set(0,me.cy>=0||me.an>=0?0:T*.4,Math.sin(T*9)*(sp>.6?.06:0))}}}
 // 離鏡頭太近的動物先不畫，免得整個畫面被擋住
 const hide=(a,cx,cy,cz)=>!X.L6.cine()&&X.playing&&k>.5&&hyp(a.x-cx,a.z-cz)<.95*a.s+.25&&cy<a.y+2.1*a.s;
 return{cam,self,hide,get on(){return k>.25},jump(){k=1;rr=R;uu=3.1;my=me.yaw;lx=me.x;lz=me.z}}};
