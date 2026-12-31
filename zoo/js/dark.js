// 枕頭迷宮的畫面：變暗、換色調、膠片顆粒、手電筒。整張畫面算好之後再處理一次，別的關卡完全不受影響
// 手電筒的光會被枕頭牆擋住：每支手電筒先往前方掃 25 條線，量出多遠會碰到牆
export const NR=25,NL=4,HALF=.68;
export default({THREE,R,scene,cam,hi})=>{let rt=null,bad=false;const sz=new THREE.Vector2(),vp=new THREE.Matrix4();
const u={tC:{value:null},tD:{value:null},uI:{value:new THREE.Matrix4()},k:{value:0},t:{value:0},ch:{value:0},sg:{value:0},ct:{value:0},amb:{value:.11},px:{value:1},L:{value:[...Array(NL)].map(()=>new THREE.Vector4())},I:{value:new Float32Array(NL)},ry:{value:new Float32Array(NL*NR)}};
const mat=new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,fog:false,blending:THREE.NoBlending,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
precision highp float;varying vec2 v;uniform sampler2D tC;uniform highp sampler2D tD;uniform mat4 uI;uniform float k,t,ch,amb,px,sg,ct;uniform vec4 L[${NL}];uniform float I[${NL}];uniform float ry[${NL*NR}];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 // 收訊不良：畫面一條一條左右撕開、一條雜訊帶慢慢往下滾
 float t9=floor(t*11.),rb=fract(v.y*.9+t*.23),bar=smoothstep(.86,.93,rb)*(1.-smoothstep(.955,.985,rb));vec2 w0=v;float sl=floor(v.y*34.),bk=floor(v.y*7.+t9*.37);
 float tr=step(1.-.2*sg,h(vec2(bk,t9)))*(h(vec2(sl,t9+3.))-.5)*.11*sg+(h(vec2(floor(v.y*160.),t9))-.5)*.05*bar*sg+sin(v.y*24.+t*7.)*.0016*sg;w0.x=clamp(w0.x+tr,0.,1.);
 vec2 c=v-.5;vec4 s=texture2D(tC,w0);vec3 o=s.rgb;float ab=((.0012+ch*.0045)*dot(c,c)*4.+sg*.0045+abs(tr)*.22)*k;o.r=texture2D(tC,w0+c*ab*2.+vec2(ab*.8*sg,0.)).r;o.b=texture2D(tC,w0-c*ab*2.-vec2(ab*.8*sg,0.)).b;
 vec3 q=pow(o,vec3(2.2));float d=texture2D(tD,w0).x,li=0.;
 if(d<.99999){vec4 w=uI*vec4(vec3(w0,d)*2.-1.,1.);vec3 P=w.xyz/w.w;
  for(int i=0;i<${NL};i++){if(I[i]<=0.)continue;vec2 e=P.xz-L[i].xz;float r=length(e),a=atan(e.x,e.y)-L[i].w;a=atan(sin(a),cos(a));float aa=abs(a);
   float bd=.42*(1.-smoothstep(.4,3.6,r));float cn=0.;
   if(aa<${HALF}&&r<21.){float f=(a/${HALF.toFixed(2)}+1.)*.5*float(${NR-1});int j=int(f)+i*${NR};float g=fract(f),A=1.-smoothstep(ry[j]+.7,ry[j]+1.5,r),B=1.-smoothstep(ry[j+1]+.7,ry[j+1]+1.5,r);
    float n=max(0.,1.-r/21.);cn=mix(A,B,g)*(1.-smoothstep(.34,.62,aa))*n*(1.05+.75*exp(-aa*aa*22.))*smoothstep(.2,1.6,r)*(1.-smoothstep(2.6,4.6,abs(P.y-L[i].y)));}
   li+=(bd+cn)*I[i];}}
 li=max(li,ct*.62*(1.-smoothstep(.12,.6,length(c))));li=min(li,1.7);float gl=1.-s.a;li=max(li,gl*1.5);
 float y=dot(q,vec3(.2126,.7152,.0722)),m=clamp(li,0.,1.);vec3 b=mix(vec3(y),q,mix(.5,.86,max(m,gl)));
 vec3 z=b*(amb*vec3(.55,.86,1.25)+li*mix(vec3(1.18,1.02,.74),vec3(1.),gl));z+=vec3(.0015,.003,.0055);z.r+=ch*.012*(1.-m);
 z*=1.-.55*smoothstep(.28,.78,length(c));{float yy=dot(z,vec3(.3,.6,.1));z=mix(z,yy*vec3(2.3,.3,.2)+li*q*vec3(.5,.1,.07),.72*ct);z*=1.-.75*ct*smoothstep(.2,.62,length(c));}q=mix(q,z,k);vec3 f=pow(max(q,0.),vec3(1./2.2));
 vec2 gp=floor(gl_FragCoord.xy/px);float tt=floor(t*14.),n=h(gp+vec2(tt*37.,tt*17.))+h(gp*.5+vec2(tt*11.,tt*53.))-1.;// 顆粒只在螢幕四周，中間保持乾淨
 float eg=smoothstep(.27,.62,length(c*vec2(1.,.92)));f+=n*(.1+.05*ch)*k*eg;
 float sn=h(gp*vec2(.5,1.)+vec2(t9*13.,t9*7.));float am=sg*(.05+.3*eg+.55*bar)+step(.0001,abs(tr)-.012)*.2*sg;f=mix(f,vec3(sn)*vec3(.72,.8,.86),clamp(am*step(.35,sn),0.,.75)*k);f*=1.-.13*sg*k*(.5+.5*sin(gl_FragCoord.y/px*2.1));f*=1.+(h(vec2(tt,3.))-.5)*.05*k;
 gl_FragColor=vec4(f,1.);}`});
const tri=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),mat);tri.frustumCulled=false;const s2=new THREE.Scene();s2.add(tri);const c2=new THREE.Camera();
// 這種材質會在透明度頻道留下記號，變暗時照樣發亮（視線扇形、符號、鎖）
const lit=m=>{m.transparent=true;m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;return m};
function draw(){if(u.k.value<.004||bad){R.render(scene,cam);return}R.getDrawingBufferSize(sz);const n=hi()?4:2;if(!rt||rt.samples!==n){rt?.dispose();const dt=new THREE.DepthTexture(sz.x,sz.y,THREE.UnsignedInt248Type);dt.format=THREE.DepthStencilFormat;rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{samples:n,stencilBuffer:true,depthBuffer:true,depthTexture:dt,colorSpace:THREE.SRGBColorSpace,generateMipmaps:false});rt.isXRRenderTarget=true;rt.texture.internalFormat='RGBA8';u.tC.value=rt.texture;u.tD.value=dt}
 if(rt.width!==sz.x||rt.height!==sz.y)rt.setSize(sz.x,sz.y);u.px.value=Math.max(1,sz.y/Math.max(1,innerHeight)*.9);
 try{R.setRenderTarget(rt);R.render(scene,cam)}catch(e){bad=true}R.setRenderTarget(null);if(bad){R.render(scene,cam);return}u.uI.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();R.render(s2,c2)}
return{u,draw,lit}};
