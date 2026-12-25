"use strict";
(()=>{
const D=SS,n=D.n,TM=640,P=DZ.p,ME=DZ.m,G=D.g,NG=G.length,O=D.o;
// —— 拆包 ——
const raw=inflate(D.b);let o=0;const cut=i=>{const b=raw.subarray(o,o+D.len[i]);o+=D.len[i];return b};
const und=b=>{const a=new Uint16Array(n);let v=0;for(let i=0;i<n;i++){v=(v+(b[i]|b[n+i]<<8))&65535;a[i]=v}return a};
const X=Float32Array.from(und(cut(0)),v=>v/65535*1000),Yy=Float32Array.from(und(cut(1)),v=>v/65535*1000),F=Float32Array.from(und(cut(2)),v=>v/65535*TM),L=Float32Array.from(und(cut(3)),v=>v/65535*TM),Oi=und(cut(4)),Nm=new TextDecoder().decode(cut(5)).split('\n');
const Gi=new Uint8Array(n);for(let i=0;i<n;i++)Gi[i]=O[Oi[i]][0];
const ix=new Map(Nm.map((v,i)=>[v,i])),ZH=D.zh;
// 干涉色：米歇尔–列维色谱上的颜色，相邻的类群错开
const COL='#f5d94a #3f7fe0 #56c271 #b89cf0 #e8568f #f0a13c #35c3bd #d9e27a #ff7a4d #7ab8ff #c95fd0 #e7c3a0 #ffb02e #8ee0a0 #ff5a5f #6fe3ff #a3b1c9 #4f93ff #2fb7e8 #9bd84a #c7a34a #ff8c1a #ffe97a #f0709c #ff9fd0 #4fc06a #9aa7ff #b5b9b4'.split(' ').map(hex);
let T=0,Ts=0,mode='g',lit='t',sel=-1,hot=-1,gs=-1;
const cv=$('main .ov'),glc=$('main .gl'),g=GL(glc,{antialias:true});
// —— 晶粒的边界：沃罗诺伊图 ——
const GH=520,pts=new Float64Array((n+GH)*2);for(let i=0;i<n;i++){pts[i*2]=X[i];pts[i*2+1]=Yy[i]}
let rm=0;for(let i=0;i<n;i++)rm=Math.max(rm,Math.hypot(X[i]-500,Yy[i]-500));
for(let i=0;i<GH;i++){const a=i/GH*Math.PI*2;pts[(n+i)*2]=500+(rm+3.2)*Math.cos(a);pts[(n+i)*2+1]=500+(rm+3.2)*Math.sin(a)}
const Del=new Delaunator(pts),tri=Del.triangles,he=Del.halfedges,nt=tri.length/3,cx=new Float32Array(nt),cy=new Float32Array(nt);
for(let t=0;t<nt;t++){const a=tri[t*3]*2,b=tri[t*3+1]*2,c=tri[t*3+2]*2,ax=pts[a],ay=pts[a+1],dx=pts[b]-ax,dy=pts[b+1]-ay,ex=pts[c]-ax,ey=pts[c+1]-ay,bl=dx*dx+dy*dy,cl=ex*ex+ey*ey,d=.5/(dx*ey-dy*ex);let x=ax+(ey*bl-dy*cl)*d,y=ay+(dx*cl-ex*bl)*d;if(!(Math.hypot(x-500,y-500)<rm+6)){x=ax+(dx+ex)/3;y=ay+(dy+ey)/3}cx[t]=x;cy[t]=y}
const inE=new Int32Array(n+GH).fill(-1);for(let e=0;e<tri.length;e++){const p=tri[e%3===2?e-2:e+1];if(he[e]===-1||inE[p]===-1)inE[p]=e}
const cell=i=>{const R=[];let e=inE[i],s=e;do{R.push(Math.floor(e/3));const nx=e%3===2?e-2:e+1;e=he[nx]}while(e!==-1&&e!==s&&R.length<40);return R};
let P1,vao,cnt=0,tex;const AW=512,AH=Math.ceil(n/AW);
if(g){let k=0;const V=new ArrayBuffer(n*8*3*12),f=new Int16Array(V),u16=new Uint16Array(V),u=new Uint32Array(V);
  for(let i=0;i<n;i++){const R=cell(i),m=R.length;if(m<3)continue;for(let j=0;j<m;j++){if(k+3>n*24)break;const a=R[j],b=R[(j+1)%m],ex=cx[b]-cx[a],ey=cy[b]-cy[a],h=Math.abs(ex*(Yy[i]-cy[a])-ey*(X[i]-cx[a]))/(Math.hypot(ex,ey)||1e-6);
    for(const[x,y,d]of[[X[i],Yy[i],h],[cx[a],cy[a],0],[cx[b],cy[b],0]]){f[k*6]=Math.round((x-500)*60);f[k*6+1]=Math.round((y-500)*60);u16[k*6+2]=Math.min(65535,d*4000);u[k*3+2]=i;k++}}}
  cnt=k;
  P1=g.prog(`in vec2 a;in float d;in uint i;uniform vec3 u_v;uniform vec2 u_s;uniform highp sampler2D u_t;out float e;out vec2 p;flat out vec4 A;flat out uint id;void main(){p=a/60.;e=d/4000.;id=i;A=texelFetch(u_t,ivec2(int(i)%${AW},int(i)/${AW}),0);vec2 q=((p+500.)*u_v.x+u_v.yz)/u_s*2.-1.;gl_Position=vec4(q.x,-q.y,0,1);}`,
  `in float e;in vec2 p;flat in vec4 A;flat in uint id;uniform float u_T,u_rot,u_px,u_all,u_mode,u_g,u_w;uniform vec3 u_c[28];uniform int u_sel;out vec4 o;
  float h(float n){return fract(sin(n*12.9898)*43758.5453);}
  void main(){float F=A.x,L=A.y;int gi=int(A.z+.5);float r=A.w,r2=h(r*91.7),r3=h(r*37.1);
   float born=smoothstep(F+u_w*.6,F-u_w*.1,u_T),dead=1.-smoothstep(L-u_w*2.6,L,u_T);if(L<=0.)dead=0.;
   if(u_all>.5){born=1.;dead=0.;}
   float a=r*3.14159;vec2 q=vec2(cos(a),sin(a));
   float tw=0.;if(r2<.42){float s=dot(p,q)*(2.2+4.*r3);tw=step(.5,fract(s))*smoothstep(.9,.25,u_px*(2.2+4.*r3));}   // 双晶纹
   float ph=a+tw*.55,I=pow(sin(2.*(ph+u_rot)),2.);
   vec3 c=u_c[gi];if(u_mode>.5){float l=clamp(log2(max(F-L,.6)/1.5)/7.,0.,1.);c=l<.5?mix(vec3(.36,.30,.78),vec3(.16,.75,.72),l*2.):mix(vec3(.16,.75,.72),vec3(1.,.90,.35),l*2.-1.);}
   c=mix(c,c.gbr,(r3-.5)*.16);
   float far=smoothstep(.12,.45,u_px);vec3 k=c*(mix(.34,.62,far)+.78*I)+pow(I,6.)*.12;
   k*=.90+.2*h(r*7.+floor(p.x*1.3)+floor(p.y*1.3)*57.)*smoothstep(1.,.2,u_px);
   vec3 un=vec3(.030,.034,.040)+c*.012,ex=vec3(.050,.040,.036)+c*.030;
   float fl=exp(-pow((F-u_T)/(u_w*.7),2.))*step(L,u_T)*(1.-u_all),em=dead*exp(-max(0.,L-u_T)/(u_w*1.6))*(1.-u_all);
   vec3 z=mix(un,k,born);z=mix(z,ex,dead);z+=vec3(1.,.96,.85)*fl*.55*(1.-dead);z+=vec3(1.,.16,.05)*em*.75;
   if(u_g>=0.&&abs(float(gi)-u_g)>.5)z*=.22;
   float w=.07+.05*r2;z*=mix(mix(.42,.72,far),1.,smoothstep(0.,w+u_px*.55,e));
   if(int(id)==u_sel)z=mix(vec3(1),z,smoothstep(.12+u_px,.12+u_px*2.2,e));
   o=vec4(z,1);}`);
  const buf=g.createBuffer();vao=g.createVertexArray();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Uint8Array(V,0,cnt*12),g.STATIC_DRAW);
  let a=P1.a('a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.SHORT,false,12,0);a=P1.a('d');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,1,g.UNSIGNED_SHORT,false,12,4);a=P1.a('i');g.enableVertexAttribArray(a);g.vertexAttribIPointer(a,1,g.UNSIGNED_INT,12,8);
  const A=new Float32Array(AW*AH*4);for(let i=0;i<n;i++){A[i*4]=F[i];A[i*4+1]=L[i];A[i*4+2]=Gi[i];A[i*4+3]=h01(i)}
  tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,AW,AH,0,g.RGBA,g.FLOAT,A);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST)}
// —— 统计：每个时刻、每个类群亮着几粒 ——
const TS=[];for(let t=TM-5;t>=0;t-=1)TS.push(t);TS[TS.length-1]=.005;const CN=TS.map(()=>new Uint16Array(NG)),TOT=new Uint32Array(TS.length);
{const st=TS.map(()=>new Int32Array(NG));const at=t=>clamp(Math.ceil(TM-5-t-1e-6),0,TS.length);for(let i=0;i<n;i++){const a=at(F[i]),b=L[i]<=0?TS.length:at(L[i]-1e-4);const z=Math.max(b,a+1);if(a<TS.length)st[a][Gi[i]]++;if(z<TS.length)st[z][Gi[i]]--}const c=new Int32Array(NG);for(let k=0;k<TS.length;k++){for(let q=0;q<NG;q++){c[q]+=st[k][q];CN[k][q]=c[q];TOT[k]+=c[q]}}}
const alive=(i,t=T)=>F[i]>=t&&(L[i]<=0||L[i]<=t);
const counts=t=>{const c=new Int32Array(NG);for(let i=0;i<n;i++)if(alive(i,t))c[Gi[i]]++;return c};
const cen=Array.from({length:NG},()=>[0,0,0]),oc=O.map(()=>[0,0,0]);for(let i=0;i<n;i++){const a=cen[Gi[i]],b=oc[Oi[i]];a[0]+=X[i];a[1]+=Yy[i];a[2]++;b[0]+=X[i];b[1]+=Yy[i];b[2]++}for(const a of[...cen,...oc]){a[0]/=a[2];a[1]/=a[2]}
const stars=Object.keys(ZH).map(k=>ix.get(k)).filter(i=>i!==undefined);
// —— 画 ——
function xf(S){const r0=Math.min(S.w,S.h)/2-5,z=r0/(rm+9);return{z:z*S.k,ox:S.x+(S.w/2-500*z)*S.k,oy:S.y+(S.h/2-500*z)*S.k,r0}}
// 光晕：缩小的一份叠在上面，由样式表去模糊
const blc=$('main .bl'),blx=blc.getContext('2d');function bloom(S){if(!g)return;const w=Math.round(S.w/5),h=Math.round(S.h/5);if(blc.width!==w||blc.height!==h){blc.width=w;blc.height=h}blx.imageSmoothingQuality='high';blx.drawImage(glc,0,0,w,h);blc.style.opacity=((lit==='a'?.12:.95)*smooth(8,2.5,S.k)).toFixed(2)}
const FL=COL.flat();let cur=null;
function draw(S){const t=xf(S),c=S.ctx,d=S.dpr,PX=v=>t.ox+v*t.z,PZ=v=>t.oy+v*t.z;
  if(g){if(glc.width!==cv.width||glc.height!==cv.height){glc.width=cv.width;glc.height=cv.height}g.viewport(0,0,glc.width,glc.height);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(P1);g.bindVertexArray(vao);const u=P1.u;g.uniform3f(u.u_v,t.z*d,t.ox*d,t.oy*d);g.uniform2f(u.u_s,glc.width,glc.height);g.uniform1f(u.u_T,Ts);g.uniform1f(u.u_rot,Ts*.021);g.uniform1f(u.u_px,1/(t.z*d));g.uniform1f(u.u_all,lit==='a'?1:0);g.uniform1f(u.u_mode,mode==='l'?1:0);g.uniform1f(u.u_g,gs);g.uniform1f(u.u_w,play.on||Math.abs(T-Ts)>.4?2.4:.02);g.uniform1i(u.u_sel,sel>=0?sel:hot);g.uniform3fv(u.u_c,FL);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tex);g.uniform1i(u.u_t,0);g.drawArrays(g.TRIANGLES,0,cnt)}
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,S.w,S.h);bloom(S);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const k=lit==='a'?null:CN[clamp(Math.round(TM-5-Ts),0,TS.length-1)],box=[],hit=(x,y,w,h)=>{for(const b of box)if(Math.abs(x-b[0])<(w+b[2])/2&&Math.abs(y-b[1])<(h+b[3])/2)return true;box.push([x,y,w,h]);return false};
  const txt=(s,x,y,f,a,ink='#fff')=>{c.font=f;c.globalAlpha=a;c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.85)';c.strokeText(s,x,y);c.fillStyle=ink;c.fillText(s,x,y);c.globalAlpha=1};
  for(let i=0;i<NG;i++){const a=cen[i],v=k?k[i]/a[2]:1,y=PZ(a[1]);let x=PX(a[0]);if(x<-80||x>S.w+80||y<-30||y>S.h+30)continue;const al=k?smooth(0,.03,v)*(.55+.45*smooth(0,.35,v)):1;if(al<.05||(k&&k[i]<3))continue;const z=clamp(Math.sqrt(a[2])*.16*Math.sqrt(S.k)*(S.w<520?.72:1)+7,10,34),nm=G[i][0],w=z*tw(nm)+6;x=nudge(S,t.r0,x,y,w);if(hit(x,y,w,z*1.3))continue;txt(nm,x,y,`400 ${z}px ${YUAN}`,gs>=0&&gs!==i?.3:al)}
  if(S.k>2.2)for(let i=0;i<O.length;i++){const a=oc[i],x=PX(a[0]),y=PZ(a[1]);if(x<-60||x>S.w+60||y<-20||y>S.h+20||!O[i][1])continue;const sz=Math.sqrt(a[2])*t.z*2;if(sz<60)continue;const s=O[i][2]||O[i][1],z=12.5;if(hit(x,y,z*tw(s)+8,z*1.4))continue;txt(s,x,y,O[i][2]?`500 ${z}px ${SANS}`:`italic ${z+2}px ${LAT}`,.92,'#e8efec')}
  // 名角
  for(const i of stars){if(i===sel)continue;if(lit!=='a'&&!alive(i,Ts))continue;if(gs>=0&&Gi[i]!==gs)continue;const x=PX(X[i]),y=PZ(Yy[i]);if(x<0||x>S.w||y<0||y>S.h)continue;const s=ZH[Nm[i]],z=S.w<520?11:12,tx=nudge(S,t.r0,x,y-11-z/2,z*tw(s)+6);if(hit(tx,y-11,z*tw(s)+8,z*2))continue;c.beginPath();c.arc(x,y,2.4,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=1.5;c.strokeStyle='#000';c.stroke();txt(s,tx,y-11,`500 ${z}px ${SANS}`,1,'#fff2c0')}
  if(t.z*3.4>30){const r=1.75*t.z,fs=clamp(r*.42,8,16);c.font=`italic ${fs}px ${LAT}`;for(let i=0;i<n;i++){const x=PX(X[i]),y=PZ(Yy[i]);if(x<-20||x>S.w+20||y<-10||y>S.h+10)continue;if(lit!=='a'&&!alive(i,Ts)&&t.z<14)continue;txt(Nm[i],x,y,`italic ${fs}px ${LAT}`,1)}}
  for(const i of[hot,sel])if(i>=0){const x=PX(X[i]),y=PZ(Yy[i]);c.beginPath();c.arc(x,y,Math.max(7,2.2*t.z),0,7);c.lineWidth=2.4;c.strokeStyle='#fff';c.stroke();if(i===sel)txt(ZH[Nm[i]]||Nm[i],x,y-Math.max(7,2.2*t.z)-11,ZH[Nm[i]]?`700 14px ${SANS}`:`italic 17px ${LAT}`,1)}
  field(c,S,t.r0)}
const nearest=(x,y)=>{const t=xf(S),u=(x-t.ox)/t.z,v=(y-t.oy)/t.z;if(Math.hypot(u-500,v-500)>rm+3)return-1;let e=nearest.l||0,b=e;// 沿三角网走到最近的点
  for(let q=0;q<4000;q++){let bd=(X[b]-u)**2+(Yy[b]-v)**2,nb=b;const s=inE[b];let k=s;do{const j=tri[k];if(j<n){const d=(X[j]-u)**2+(Yy[j]-v)**2;if(d<bd){bd=d;nb=j}}const nx=k%3===2?k-2:k+1;k=he[nx];if(k===-1)break}while(k!==s);if(nb===b)break;b=nb}nearest.l=b;return b};
const ma=v=>v<=0?'今天':v<.02?'约 1 万年':v<1?+(v*100).toFixed(v<.1?0:-0)+' 万年':v>=100?(v/100).toFixed(2)+' 亿年':v>=10?Math.round(v)*100+' 万年':Math.round(v*100)+' 万年';
const range=i=>L[i]<=0?`${ma(F[i])}前到今天`:`${ma(F[i])}前到 ${ma(L[i])}前`;
const nameH=i=>ZH[Nm[i]]?`${ZH[Nm[i]]} <i class="la">${Nm[i]}</i>`:`<i class="la">${Nm[i]}</i>`;
const oname=i=>{const q=O[Oi[i]];return G[q[0]][0]+(q[1]?'，'+(q[2]||q[1]):'')};
const S=Stage(cv,{max:46,draw,hover(x,y,cx_,cy_){const i=nearest(x,y);if(i!==hot){hot=i;cv.classList.toggle('hit',i>=0);S.draw()}if(i>=0)tip(`<b>${nameH(i)}</b><br>${oname(i)}<br><em>${range(i)}${lit==='t'?alive(i)?'，此时活着':F[i]<T?'，还没有出现':'，此时已经灭绝':''}</em>`,cx_,cy_);else tip()},leave(){hot=-1;S.draw()},click(x,y){const i=nearest(x,y);if(i>=0)open(i);else{gs=-1;sel=-1;S.draw();hash()}}});
// —— 时间 ——
const PXx=pw([[TM-5,0],[540,.07],[66,.86],[0,1]]),U=t=>PXx.f(t),IU=u=>PXx.g(u);
// pw 要求自变量递增，这里时间倒着走，自己写
function ut(t){return t>=540?(TM-5-t)/(TM-5-540)*.06:t>=66?.06+(540-t)/474*.80:.86+(66-t)/66*.14}
function tu(u){return u<=.06?TM-5-u/.06*(TM-5-540):u<=.86?540-(u-.06)/.8*474:66-(u-.86)/.14*66}
const KG=[['海底的无脊椎动物',[0,1,4,5,6,7,8,9,10,11,12,13,14,26],'#6d8fd6'],['鱼与牙形石',[15,16,17,18],'#35b6d6'],['陆上有脊椎的',[19,20,21,22,23],'#f08a3c'],['虫与蛛',[2,3],'#e9b83a'],['草木',[24,25],'#57b56a'],['其他',[27],'#8b9490']];
const Tk=Track($('.track'),{set(u){play.set(false);setT(u>.997?0:tu(u))},step(d){setT(clamp(Math.round(T)-d,0,TM-5))},
  draw(c,w,h){const x0=8,W=w-22,b=h-22,top=h>70?14:4,mx=8600,XX=u=>x0+u*W;for(let q=KG.length-1;q>=0;q--){c.beginPath();const S_=(k,m)=>{let s=0;for(let j=0;j<m;j++)for(const z of KG[j][1])s+=CN[k][z];return s};for(let k=0;k<TS.length;k++){const y=b-Math.min(1,S_(k,q+1)/mx)*(b-top);k?c.lineTo(XX(ut(TS[k])),y):c.moveTo(XX(0),y)}for(let k=TS.length-1;k>=0;k--)c.lineTo(XX(ut(TS[k])),b-Math.min(1,S_(k,q)/mx)*(b-top));c.closePath();c.fillStyle=KG[q][2];c.fill()}
    const xc=XX(ut(Math.max(T,0)));c.fillStyle='rgba(30,34,33,.62)';c.fillRect(xc,top-2,x0+W-xc+1,b-top+2);
    c.textAlign='center';c.textBaseline='middle';for(const p of P){const a=XX(ut(p[0])),z=XX(ut(Math.max(p[1],0)));c.fillStyle=p[5];c.fillRect(a,b+1,Math.max(z-a-.8,.8),16);const f=w<520?9.5:11.5;c.font=`500 ${f}px ${SANS}`;const s=p[2].replace('埃迪卡拉纪','埃迪').replace(/纪$/,'');if(z-a>f*s.length+2){c.fillStyle='#1a1a1a';c.fillText(s,(a+z)/2,b+9.5)}}
    for(const m of ME){const x=XX(ut(m[0]));c.fillStyle='#ff6a4d';c.beginPath();c.moveTo(x-5,top-9);c.lineTo(x+5,top-9);c.lineTo(x,top-1);c.fill();c.fillRect(x-.5,top-2,1,b-top+2)}
    c.fillStyle='#fff';c.fillRect(xc-.75,top-4,1.5,b-top+6);c.beginPath();c.arc(xc,b+1,5.5,0,7);c.fill();$('.track').setAttribute('aria-valuetext',ma(T))}});
const per=()=>P.find(p=>T<=p[0]&&T>p[1])||P[P.length-1];
let raf=0,last=0;function run(){if(!raf){last=performance.now();raf=requestAnimationFrame(anim)}}
function anim(now){raf=0;const dt=Math.min(.05,(now-last)/1000);last=now;if(play.on)Ts=T;else if(Math.abs(T-Ts)>.02&&!calm)Ts+=(T-Ts)*(1-Math.exp(-dt*9));else Ts=T;S.now();if(Ts!==T)raf=requestAnimationFrame(anim)}
function stat(){let c=0;if(lit==='a')c=n;else c=TOT[clamp(Math.round(TM-5-T),0,TS.length-1)];$('.when b').textContent=T<.02?'今天':T>=100?(T/100).toFixed(2)+' 亿年前':T>=1?Math.round(T)*100+' 万年前':Math.round(T*100)+' 万年前';$('.when p').innerHTML=lit==='a'?`${n.toLocaleString()} 个属，全部点亮`:`${per()[2]}<br>亮着 ${c.toLocaleString()} 个属`}
function setT(t){T=clamp(t,0,TM-5);if(lit==='a'){lit='t';setSeg($('#lit'),'t')}stat();Tk.draw();run();if(Tabs.cur==='now')show('now');hash()}
let pk='';const play=Player($('.play'),d=>{const v=T>540?14:T>66?17:7;T-=d*v/(calm?2:1);const near=ME.some(m=>T<m[0]+2&&T>m[0]-5);if(near)T+=d*v*.62;if(T<=0){T=0;stat();Tk.draw();run();return false}stat();Tk.draw();run();const k=per()[2]+Math.floor(T/12);if(k!==pk){pk=k;if(Tabs.cur==='now')show('now')}},()=>{setT(T)});
$('.play').addEventListener('click',()=>{if(play.on){if(lit==='a'){lit='t';setSeg($('#lit'),'t')}if(T<=.02){T=TM-5;Ts=T}if(Tabs.cur!=='now')tab('now')}});
const hash=()=>setHash({t:T>.02?T.toFixed(T<10?2:0):null,c:sel>=0?Nm[sel]:null,g:gs>=0?gs:null,m:mode==='l'?'l':null,a:lit==='a'?1:null});
// —— 右栏 ——
const li=(i,x)=>`<li class="${i===sel?'now':''}"><button data-c="${i}"><i class="d f" style="--c:${rgb(COL[Gi[i]])}"></i><b>${nameH(i)}</b><s>${x||(L[i]<=0?'今天还在':ma(L[i])+'前')}</s></button></li>`;
const bar=(a)=>{const m=Math.max(...a.map(x=>x[1]));return`<div class="bars">${a.map(([k,v,cc,t])=>`<span>${k}</span><i style="width:${v/m*100}%;background:${cc}"></i><s>${t===undefined?v.toLocaleString():t}</s>`).join('')}</div>`};
function toll(E){const lost=new Int32Array(NG),was=new Int32Array(NG);let a=0,b=0;for(let i=0;i<n;i++){if(F[i]>E+.3&&(L[i]<=0||L[i]<E+3.2)){was[Gi[i]]++;a++;if(L[i]>=E-.6){lost[Gi[i]]++;b++}}}return{a,b,was,lost}}
const V={
 now(){const p=per(),c=counts(T),tot=c.reduce((a,b)=>a+b,0);const top=[...c].map((v,i)=>[G[i][0],v,rgb(COL[i])]).sort((a,b)=>b[1]-a[1]).slice(0,10).filter(x=>x[1]);const st=stars.filter(i=>alive(i)).sort((a,b)=>F[a]-F[b]);
  let gone=[];if(T>0){for(let i=0;i<n;i++)if(L[i]>T&&L[i]<=T+4)gone.push(i)}const gc=new Int32Array(NG);gone.forEach(i=>gc[Gi[i]]++);
  return`<p class="q">${ma(p[0])}前到${p[1]<0?'今天':' '+ma(p[1])+'前'}</p><h2>${p[2]}：${p[3]}</h2><p>${p[4]}</p><h3>此时亮着的<em>${tot.toLocaleString()} 个属</em></h3>${bar(top)}${st.length?`<h3>此时的名角</h3><ul class="list">${st.slice(0,16).map(i=>li(i)).join('')}</ul>`:''}${gone.length>40?`<h3>刚刚暗下去<em>四百万年里 ${gone.length.toLocaleString()} 个属</em></h3>${bar([...gc].map((v,i)=>[G[i][0],v,'#d8553c']).sort((a,b)=>b[1]-a[1]).slice(0,6).filter(x=>x[1]))}`:''}`},
 grp(){if(gs>=0){let a=0,b=0,ex=0;const D_=[];let pk=0,pt=0;for(let k=0;k<TS.length;k++)if(CN[k][gs]>pk){pk=CN[k][gs];pt=TS[k]}for(let i=0;i<n;i++)if(Gi[i]===gs){a++;if(L[i]<=0)ex++;else D_.push(F[i]-L[i])}D_.sort((x,y)=>x-y);const os=O.map((q,i)=>[q,oc[i][2],i]).filter(q=>q[0][0]===gs&&q[0][1]).sort((x,y)=>y[1]-x[1]).slice(0,14);const st=stars.filter(i=>Gi[i]===gs);
   return`<p><button class="btn" data-back>全部类群</button></p><h2>${G[gs][0]}</h2><p class="q"><i class="la">${G[gs][1]}</i></p><p>共 ${a.toLocaleString()} 个属，${ex?`今天还在 ${ex.toLocaleString()} 个（${pct(ex/a*100)}）`:'今天一个也没有了'}。最多的时候是${pt<1?'今天':ma(pt)+'前'}，同时亮着 ${pk.toLocaleString()} 个。灭绝了的那些，一个属活过的时间，中位数是 ${D_.length?ma(D_[D_.length>>1]):'—'}。</p>${curve(gs)}${os.length?`<h3>最大的目</h3>${bar(os.map(q=>[q[0][2]||`<i class="la">${q[0][1]}</i>`,q[1],rgb(COL[gs])]))}`:''}${st.length?`<h3>名角</h3><ul class="list">${st.map(i=>li(i)).join('')}</ul>`:''}`}
  return`<h2>二十八个类群</h2><p>灰条是从古到今所有的属，亮的那一截今天还在。</p><ul class="list">${G.map((q,i)=>[q,i,cen[i][2]]).sort((a,b)=>b[2]-a[2]).map(([q,i,m])=>{const e=ext[i]/m;return`<li><button data-g="${i}"><i class="d f" style="--c:${rgb(COL[i])}"></i><b>${q[0]}</b><em></em><s>${m.toLocaleString()} 属，${e?pct(e*100)+' 还在':'全灭'}</s></button></li>`}).join('')}</ul>`},
 five(){return`<h2>五次大灭绝</h2><p>三角标着的五次，是海里的动物记下来的。百分比按本图算：那之前三百来万年内还亮着的属，有多少到那条线为止再没有出现。</p>${ME.map((m,k)=>{const r=toll(m[0]);const w=[...r.was].map((v,i)=>[i,v,r.lost[i]/v]).filter(x=>x[1]>=25).sort((a,b)=>b[2]-a[2]).slice(0,5);return`<h3 style="font-size:17px;margin-top:26px">${m[1]}<em>${ma(m[0])}前</em></h3><p>${m[2]}</p><p>${r.a.toLocaleString()} 个属里，<b>${pct(r.b/r.a*100)}</b> 到此为止。</p>${bar(w.map(x=>[G[x[0]][0],x[2]*100,'#d8553c',pct(x[2]*100)]))}<p><button class="btn" data-e="${k}">看它熄灭</button></p>`}).join('')}`},
 one(){if(sel<0)return`<h2>点一粒晶体</h2><p>一粒是一个属。点开看它活在什么时候。</p><p><button class="btn" data-r>随便看一粒</button></p>`;const i=sel,mt=F[i]-Math.max(L[i],0);const sib=[];for(let j=0;j<n;j++)if(Oi[j]===Oi[i]&&j!==i&&(ZH[Nm[j]]||L[j]<=0&&sib.length<60))sib.push(j);sib.sort((a,b)=>(!!ZH[Nm[b]])-(!!ZH[Nm[a]]));let same=0;for(let j=0;j<n;j++)if(alive(j,(F[i]+Math.max(L[i],0))/2))same++;
  return`<p class="q">${oname(i)}</p><h2>${nameH(i)}</h2>${life(i)}<p>${range(i)}，前后 ${ma(mt)}。${L[i]<=0?'今天还在。':''}</p><p class="q">照化石所在地层的上下限算，真正的日子多半短些。</p><p>它活到一半的时候，图上同时亮着 ${same.toLocaleString()} 个属。</p><p><button class="btn" data-t="${F[i]}">去它出现的时候</button>${L[i]>0?`<button class="btn" data-t="${L[i]}">去它最后的时候</button>`:''}</p><p class="q"><a href="https://paleobiodb.org/classic/basicTaxonInfo?taxon_name=${encodeURIComponent(Nm[i])}" target="_blank" rel="noopener">在古生物学数据库里看</a></p>${sib.length?`<h3>同一目里的亲戚</h3><ul class="list">${sib.slice(0,10).map(j=>li(j)).join('')}</ul>`:''}<p><button class="btn" data-r>随便看一粒</button></p>`},
 about(){return $('#about').innerHTML}};
const ext=new Int32Array(NG);for(let i=0;i<n;i++)if(L[i]<=0)ext[Gi[i]]++;
function curve(q){const w=360,h=90,m=Math.max(...CN.map(c=>c[q]));let p=`M0 ${h}`;for(let k=0;k<TS.length;k+=2)p+=`L${(ut(TS[k])*w).toFixed(1)} ${(h-CN[k][q]/m*(h-14)).toFixed(1)}`;return`<svg viewBox="0 0 ${w} ${h+16}" width="100%" role="img" aria-label="${G[q][0]}历年的属数"><path d="${p}L${w} ${h}Z" fill="${rgb(mixc(COL[q],[0,0,0],.12))}"/>${P.map(z=>{const a=ut(z[0])*w,b=ut(Math.max(z[1],0))*w;return`<rect x="${a}" y="${h}" width="${Math.max(b-a-.6,.4)}" height="13" fill="${z[5]}"/>${b-a>14?`<text x="${(a+b)/2}" y="${h+10}" font-size="9.5" text-anchor="middle" fill="#222">${z[2][0]}</text>`:''}`}).join('')}${ME.map(z=>`<path d="M${ut(z[0])*w} 0V${h}" stroke="#d8553c" stroke-width=".8" stroke-dasharray="3 3"/>`).join('')}</svg>`}
function life(i){const w=360,a=ut(F[i])*w,b=ut(Math.max(L[i],0))*w;return`<svg viewBox="0 0 ${w} 34" width="100%" aria-hidden="true">${P.map(z=>{const a=ut(z[0])*w,b=ut(Math.max(z[1],0))*w;return`<rect x="${a}" y="18" width="${Math.max(b-a-.6,.4)}" height="13" fill="${z[5]}"/>${b-a>14?`<text x="${(a+b)/2}" y="28" font-size="9.5" text-anchor="middle" fill="#222">${z[2][0]}</text>`:''}`}).join('')}<rect x="${a}" y="4" width="${Math.max(b-a,3)}" height="9" rx="4" fill="#1b2220"/></svg>`}
function show(k){const b=$('.body'),y=b.scrollTop;b.innerHTML=V[k]();if(k===show.k)b.scrollTop=y;show.k=k}
const tab=Tabs(k=>{if(k!=='grp'&&gs>=0){gs=-1;S.draw()}show.k=null;show(k)});
$('.body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.c!==undefined)open(+d.c,1);else if(d.g!==undefined)openG(+d.g);else if('back'in d){gs=-1;show.k=null;show('grp');S.draw();hash()}else if(d.e!==undefined){const m=ME[+d.e];S.home();T=m[0]+7;Ts=T;lit='t';setSeg($('#lit'),'t');play.stop=m[0]-6;play.set(true)}else if(d.r!==undefined)open(Math.random()<.35?stars[Math.floor(Math.random()*stars.length)]:Math.floor(Math.random()*n),1);else if(d.t!==undefined){S.home();setT(+d.t)}});
function open(i,fly){sel=i;gs=-1;tab('one');if(fly){const z=(Math.min(S.w,S.h)/2-5)/(rm+9),k=clamp(Math.min(S.w,S.h)/(90*z),6,14);S.fly(k,S.w/2+(X[i]-500)*z,S.h/2+(Yy[i]-500)*z)}else S.draw();hash()}
function openG(q){gs=q;sel=-1;tab('grp');gs=q;show('grp');S.draw();hash()}
function legend(){$('.legend').innerHTML=mode==='l'?`<span><i class="f" style="--c:#5c4cc7"></i>活得短，一两百万年</span><span><i class="f" style="--c:#29bfb8"></i>一两千万年</span><span><i class="f" style="--c:#ffe659"></i>活得长，两亿年</span>`:''}
seg($('#mode'),v=>{mode=v;legend();S.draw();hash()});seg($('#lit'),v=>{play.set(false);lit=v;stat();S.draw();hash()});$$('#zoom button').forEach(b=>b.onclick=()=>b.dataset.v==='0'?S.home():S.zoom(b.dataset.v==='+'?1.7:1/1.7));
addEventListener('keydown',e=>{if(e.key==='Escape'){sel=gs=-1;S.home();S.draw();hash()}});
Finder(q=>{const R=[];G.forEach((a,i)=>{if(a[0].includes(q)||a[1].toLowerCase().includes(q))R.push([5,{t:a[0],s:'类群',go:()=>openG(i)}])});for(const i of stars){const z=ZH[Nm[i]];if(z.includes(q))R.push([z.startsWith(q)?6:4,{t:z,s:Nm[i],go:()=>open(i,1)}])}if(/^[a-z]{2,}/.test(q)){let m=0;for(let i=0;i<n&&m<60;i++){const l=Nm[i].toLowerCase();if(l.startsWith(q)){m++;R.push([l===q?9:3-l.length*.01,{t:Nm[i],s:(ZH[Nm[i]]||'')+' '+G[Gi[i]][0],go:()=>open(i,1)}])}}}return R.sort((a,b)=>b[0]-a[0]).map(x=>x[1])});
// 单次灭绝：放到头就停
const _t=setInterval(()=>{if(play.on&&play.stop!==undefined&&T<play.stop){play.stop=undefined;play.set(false)}if(!play.on)play.stop=undefined},60);
function boot(){const h=getHash();if(h.m==='l'){mode='l';setSeg($('#mode'),'l')}if(h.a){lit='a';setSeg($('#lit'),'a')}T=Ts=h.t?clamp(+h.t||0,0,TM-5):68;legend();stat();tab('now');Tk.draw();S.now();if(h.c&&ix.has(h.c))setTimeout(()=>open(ix.get(h.c),1),60);else if(h.g)openG(+h.g)}
boot();addEventListener('hashchange',()=>{});onFonts(()=>{Tk.draw();S.draw()});
})();
