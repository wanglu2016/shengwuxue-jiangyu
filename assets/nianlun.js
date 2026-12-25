"use strict";
(()=>{
const D=NL,C=D.cities,N=D.nations,n=C.length,RX=1000,Y0=-600,Y1=2026;
const STAIN={番红:'#c8235a',苏木精:'#6a48b0',固绿:'#0d8f7f',阿利新蓝:'#2474c4',橙黄:'#e07a10',银染:'#5f564c'},GS=Object.keys(STAIN);
const TITLE={番红:'分子与细胞',苏木精:'遗传与演化',固绿:'草木与微生物',阿利新蓝:'身体',橙黄:'群与环境',银染:'工具'};
const GCOL=N.map(a=>STAIN[a[3]]);
const MC={'人':'#d6336c','鼠与兔':'#e8590c','别的兽':'#a3580f','鸟鱼蛙':'#1c7ed6','虫与海里的小动物':'#e0a800','植物':'#2f9e44','真菌与原虫':'#8f5bd0','细菌':'#0c9aa8','病毒':'#212b38','化石':'#7d8b87','不靠哪一种':'#c9d2ce'};
const KC={见:'#1c7ed6',理:'#c8235a',法:'#2f9e44',争:'#e8890c',错:'#5b473a'},KN=D.kinds;
C.forEach((c,i)=>{c.i=i;c.a=c.a||[];c.b=c.b||[];c.w=c.w||'';c.dn=[];c.ob=[]});C.forEach(c=>{c.a.forEach(x=>C[x].dn.push(c.i));c.b.forEach(x=>C[x].ob.push(c.i))});
// 年份与半径
const[B,RB]=D.rings,[RP,ra,rb]=D.pith;const rad=y=>y>=B[0]?pw(B.map((b,i)=>[b,RB[i]])).f(y):ra+(RP-34)*pw([[-600,0],[0,.62],[1600,1]]).f(y)+(rb-(RP-34));
const Rof=y=>y>=Y1?RX+3:Math.min(RX+3,rad(y+1)+1);
const PX=pw([[Y0,0],[1,.05],[1600,.12],[1700,.19],[1800,.28],[1850,.37],[1900,.5],[1950,.67],[2000,.88],[Y1,1]]);
let Y=Y1,mode='c',sel=-1,hot=-1,gsel=null,nsel=-1,way=-1,step=0,Rs=Rof(Y1),dim=0,dimT=0;
const cv=$('main .ov'),glc=$('main .gl');
// —— 细胞网 ——
const g=GL(glc);let P1,P2,vao,cnt=0,colT;
if(g){const raw=inflate(D.mesh),L=D.geo.len,nc=D.geo.nc;let o=0;const cut=i=>{const b=raw.slice(o,o+L[i]);o+=L[i];return b.buffer};
  const V=new Int16Array(cut(0)),K=new Uint8Array(cut(1)),I=new Uint16Array(cut(2)),T=new Uint8Array(cut(3)),A=new Uint8Array(cut(4));
  let tri=0;for(const k of K)tri+=k*2;const F=new Float32Array(tri*3*4),Q=new Uint32Array(tri*3);let p=0,f=0,q=0;
  for(let c=0;c<nc;c++){const k=K[c],ids=I.subarray(p,p+k);p+=k;if(!k)continue;let cx=0,cy=0,ar=0;const X=[],Z=[];for(const v of ids){X.push(V[v*2]/30);Z.push(V[v*2+1]/30)}
    for(let i=0,j=k-1;i<k;j=i++){const w=X[j]*Z[i]-X[i]*Z[j];ar+=w;cx+=(X[j]+X[i])*w;cy+=(Z[j]+Z[i])*w}if(Math.abs(ar)<1e-6){cx=X[0];cy=Z[0]}else{cx/=3*ar;cy/=3*ar}
    if(c<n){cx=C[c].x;cy=C[c].Y}const ty=T[c]>>5,se=T[c]&31,id=(c<n?c:4095)|se<<12|ty<<17|(A[c]>>2)<<19;const rd=Math.sqrt(Math.abs(ar/2)/Math.PI);
    for(let i=0;i<k;i++){const j=(i+1)%k,mx=(X[i]+X[j])/2,my=(Z[i]+Z[j])/2,ex=X[j]-X[i],ey=Z[j]-Z[i],el=Math.hypot(ex,ey)||1e-6,h=Math.abs(ex*(cy-Z[i])-ey*(cx-X[i]))/el;
      const cor=s=>{const d=Math.hypot(X[s]-cx,Z[s]-cy);return -Math.max(0,Math.min(d-rd,rd*.6))*.55};
      for(const[a,b,da,db]of[[[X[i],Z[i]],[mx,my],cor(i),0],[[mx,my],[X[j],Z[j]],0,cor(j)]]){for(const[u,dv]of[[[cx,cy],h],[a,da],[b,db]]){F[f++]=u[0];F[f++]=u[1];F[f++]=dv;F[f++]=rd;Q[q++]=id}}}}
  cnt=q;
  P1=g.prog(`in vec4 a;in uint b;uniform vec3 u_v;uniform vec2 u_s;out float d;out float r;out vec2 p;flat out uint id;void main(){p=a.xy;d=a.z;r=a.w;id=b;vec2 q=(a.xy*u_v.x+u_v.yz)/u_s*2.-1.;gl_Position=vec4(q.x,-q.y,0,1);}`,
  `in float d;in float r;in vec2 p;flat in uint id;uniform float u_R,u_dim,u_px;uniform vec3 u_c[22];uniform sampler2D u_t;uniform float u_sec,u_gy;out vec4 o;
  float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  vec2 vor(vec2 x){vec2 n=floor(x),f=fract(x);float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 c=g+vec2(h(n+g),h(n+g+7.3))*.8+.1-f;float e=dot(c,c);if(e<a){b=a;a=e;}else if(e<b)b=e;}return vec2(sqrt(a),sqrt(b));}
  void main(){float R=length(p);if(R>u_R)discard;int v=int(id&4095u),s=int((id>>12u)&31u),t=int((id>>17u)&3u);float l=float(id>>19u)/63.;
   vec3 c=u_c[s];float age=clamp((u_R-R)/900.,0.,1.);
   vec3 W=mix(c,c*vec3(.72,.6,.55),age*.55);float w=t==1?2.3+r*.035:t==2?.85:t==3?.7:1.05+1.25*l;
   float px=max(u_px*.75,fwidth(d)*.6);float k=1.-smoothstep(w-px,w+px,d);
   vec3 paper=vec3(.975,.972,.962);float n=h(vec2(float(v)+floor(p.x*.2)*.0,float(s)));
   vec3 L=mix(paper,c,t==0?.10+.16*l:t==2?.30:t==3?.05:.03);if(t==3)W=mix(W,vec3(.86,.55,.62),.55);
   W*=1.-.33*(1.-smoothstep(0.,.55+px,abs(d)));
   if(t==1){vec4 q=texelFetch(u_t,ivec2(v,0),0);float ed=smoothstep(w,w+r*.55,d);vec3 f=mix(q.rgb*.93,q.rgb,ed);L=mix(L,f,q.a);
     if(q.a>.98&&q.a<.995){vec2 z=vor(p/6.5);float m=1.-smoothstep(.05,.16+px*.1,z.y-z.x);L=mix(mix(vec3(.80,.70,.60),vec3(.93,.87,.80),smoothstep(.1,.6,z.y-z.x)),vec3(.42,.29,.22),m);}
     W=mix(W,W*.82,.6);}
   vec3 e=mix(L,W,k);e+=.05*exp(-pow((d-w-1.1)/.7,2.))*(1.-k)*step(px,.8);
   if(t!=1)e=mix(e,vec3(dot(e,vec3(.3,.45,.25)))*.42+.57,u_gy);float g=1.-u_dim*(t==1?.55:.72);if(u_sec>=0.){g=float(s)==u_sec?1.:.3;}
   e=mix(vec3(.955,.965,.96),e,g);
   float cam=smoothstep(u_R-16.,u_R,R);e=mix(e,mix(e,vec3(.93,.97,.93),.5),cam);
   o=vec4(e,1);}`);
  vao=g.createVertexArray();g.bindVertexArray(vao);let bf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,bf);g.bufferData(g.ARRAY_BUFFER,F,g.STATIC_DRAW);g.enableVertexAttribArray(P1.a('a'));g.vertexAttribPointer(P1.a('a'),4,g.FLOAT,false,0,0);
  bf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,bf);g.bufferData(g.ARRAY_BUFFER,Q,g.STATIC_DRAW);g.enableVertexAttribArray(P1.a('b'));g.vertexAttribIPointer(P1.a('b'),1,g.UNSIGNED_INT,0,0);g.bindVertexArray(null);
  // 形成层以外：韧皮、皮层、表皮，用极坐标现算；背景也在这里
  P2=g.prog(`void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`,
  `uniform vec3 u_v;uniform vec2 u_s;uniform float u_R,u_dim,u_sec,u_gy;uniform vec3 u_c[22];uniform float u_tb[23];out vec4 o;const float PI=6.2831853;
  float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  vec3 vor(vec2 x,float per){vec2 n=floor(x),f=fract(x);float a=9.,b=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 m=n+g;m.x=mod(m.x,per);vec2 c=g+vec2(h(m),h(m+7.3))*.62+.19-f;float e=dot(c,c);if(e<a){b=a;a=e;id=h(m+3.1);}else if(e<b)b=e;}return vec3(sqrt(a),sqrt(b),id);}
  void main(){vec2 q=vec2(gl_FragCoord.x,u_s.y-gl_FragCoord.y);vec2 p=(q-u_v.yz)/u_v.x;float r=length(p)/u_R,th=mod(atan(p.y,p.x)-u_tb[0],PI);
   vec2 z=q/u_s-.5;vec3 bg=vec3(.965,.972,.966)-dot(z,z)*.05;float gr=h(floor(q/1.5));bg+= (gr-.5)*.012;
   int s=21;for(int i=0;i<22;i++)if(th<u_tb[i+1]-u_tb[0]){s=i;break;}
   vec3 c=u_c[s];float px=1./(u_v.x*u_R);// 一个像素有多宽（以半径计）
   float f=th/PI;vec3 e=bg;float ed=1.198+.004*sin(th*17.)+.003*sin(th*41.);
   if(r>.985&&r<ed+.01){
     if(r<1.026){float K=720.;vec2 u=vec2(f*K,(r-.985)/.0052);u.x+=.5*mod(floor(u.y),2.);vec2 a=fract(u);float w=min(min(a.x,1.-a.x)*PI/K,min(a.y,1.-a.y)*.0052);float k=1.-smoothstep(0.,.0009+px*.8,w);e=mix(vec3(.96,.975,.955),mix(vec3(.45,.68,.55),c,.35),k*.8);}
     else{
      float loc=(th-(u_tb[s]-u_tb[0]))/(u_tb[s+1]-u_tb[s]),nb=max(2.,floor((u_tb[s+1]-u_tb[s])/.085+.5)),t=abs(fract(loc*nb)-.5)*2.;float cap=.052*(1.-pow(t,2.6))+.008*h(vec2(floor(f*900.),1.));
      float v=r-1.026;
      if(v<cap&&t<.93){vec3 y=vor(vec2(f*900.,v/.0072),900.);float k=1.-smoothstep(.10,.34+px*30.,y.y-y.x);e=mix(mix(c,vec3(1),.62),c*.86,max(k,.42));}
      else if(v<.075){vec3 y=vor(vec2(f*560.,v/.0115),560.);float k=1.-smoothstep(.03,.15+px*40.,y.y-y.x);e=mix(vec3(.965,.98,.965),mix(vec3(.30,.62,.52),c,.3),k*.8);}
      else if(r<ed-.012){vec3 y=vor(vec2(f*330.,v/.0195),330.);float k=1.-smoothstep(.02,.095+px*22.,y.y-y.x);vec3 lu=mix(vec3(.985,.99,.98),c,.06+.10*y.z);if(y.z>.93)lu=mix(lu,vec3(.2,.55,.35),.35*smoothstep(.5,.1,y.x));e=mix(lu,mix(vec3(.36,.62,.52),c,.45),k*.72);}
      else{vec3 y=vor(vec2(f*760.,v/.0062),760.);float k=1.-smoothstep(.05,.3+px*30.,y.y-y.x);e=mix(vec3(.90,.80,.70),vec3(.40,.24,.18),max(k,.45));}
     }
     e=mix(e,vec3(dot(e,vec3(.3,.45,.25)))*.42+.57,u_gy*.7);float ga=1.-u_dim*.6;if(u_sec>=0.)ga=float(s)==u_sec?1.:.35;e=mix(vec3(.955,.965,.96),e,ga);
     e=mix(e,bg,smoothstep(ed-px,ed+px,r));
   }
   else if(r>=ed)e=mix(e,vec3(.80,.86,.84),.5*exp(-(r-ed)/.012));
   if(r<.985)discard;o=vec4(e,1);}`);
  colT=g.createTexture()}
const colBuf=new Uint8Array(4096*4);
function paint(){for(let i=0;i<n;i++){const c=C[i];let q=null,a=0;
    if(mode==='g'){q=MC[c.g];a=.92}else if(mode==='k'){q=KC[c.k];a=.85}else if(mode==='n'){if(c.nb){q='#f2b807';a=.96}}else{q=GCOL[c.c];a=.13+.02*Math.min(8,Math.sqrt(c.f))}
    if(gsel&&mode==='g'&&c.g!==gsel){q='#ffffff';a=.5}if(gsel&&mode==='k'&&c.k!==gsel){q='#ffffff';a=.5}
    if(c.k==='错'&&mode!=='g'&&mode!=='n'&&!(gsel&&gsel!=='错')){q='#8a6a55';a=.988}
    const v=hex(q||'#ffffff');colBuf[i*4]=v[0]*255;colBuf[i*4+1]=v[1]*255;colBuf[i*4+2]=v[2]*255;colBuf[i*4+3]=Math.round((a||.35)*255)}
  if(!g)return;g.bindTexture(g.TEXTURE_2D,colT);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,4096,1,0,g.RGBA,g.UNSIGNED_BYTE,colBuf);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST)}
// 同一色组里的学科，深浅略有不同
const SC=N.map((a,i)=>{const v=hex(GCOL[i]),k=N.slice(0,i).filter(b=>b[3]===a[3]).length;return mixc(v,k%2?[1,1,1]:[0,0,0],k%2?.13:.05)});
// 视野：茎小的时候，镜头也近一些
const viewR=()=>{const q=Rs/RX;return RX*1.215*Math.pow(q,.72)};
function xf(S){const r0=Math.min(S.w,S.h)/2-5,z=r0/viewR();return{z:z*S.k,ox:S.x+S.w/2*S.k,oy:S.y+S.h/2*S.k,r0}}
function drawGL(S,t){if(!g){return}const d=S.dpr;if(glc.width!==cv.width||glc.height!==cv.height){glc.width=cv.width;glc.height=cv.height}
  g.viewport(0,0,glc.width,glc.height);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);const flat=SC.flat(),se=nsel>=0?nsel:-1;
  g.useProgram(P1);g.bindVertexArray(vao);g.uniform3f(P1.u.u_v,t.z*d,t.ox*d,t.oy*d);g.uniform2f(P1.u.u_s,glc.width,glc.height);g.uniform1f(P1.u.u_R,Rs);g.uniform1f(P1.u.u_dim,dim);g.uniform1f(P1.u.u_px,1/(t.z*d));g.uniform1f(P1.u.u_sec,se);g.uniform1f(P1.u.u_gy,mode==='c'?0:.88);g.uniform3fv(P1.u.u_c,flat);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,colT);g.uniform1i(P1.u.u_t,0);g.drawArrays(g.TRIANGLES,0,cnt);
  g.useProgram(P2);g.bindVertexArray(null);g.uniform3f(P2.u.u_v,t.z*d,t.ox*d,t.oy*d);g.uniform2f(P2.u.u_s,glc.width,glc.height);g.uniform1f(P2.u.u_R,Rs);g.uniform1f(P2.u.u_dim,dim);g.uniform1f(P2.u.u_sec,se);g.uniform1f(P2.u.u_gy,mode==='c'?0:.88);g.uniform3fv(P2.u.u_c,flat);g.uniform1fv(P2.u.u_tb,D.tb);g.drawArrays(g.TRIANGLES,0,3)}
const alive=c=>c.y<=Y;
const order=C.slice().sort((a,b)=>b.f-a.f||a.y-b.y);
function halo(c,s,x,y,w,ink,pa){c.lineWidth=w;c.strokeStyle=pa;c.lineJoin='round';c.strokeText(s,x,y);c.fillStyle=ink;c.fillText(s,x,y)}
function draw(S){const t=xf(S),c=S.ctx,X=v=>t.ox+v*t.z,Z=v=>t.oy+v*t.z;drawGL(S,t);c.setTransform(S.dpr,0,0,S.dpr,0,0);c.clearRect(0,0,S.w,S.h);
  if(!g){c.fillStyle='#f6f8f6';c.fillRect(0,0,S.w,S.h);for(const q of C)if(alive(q)){c.beginPath();c.arc(X(q.x),Z(q.Y),q.s*t.z,0,7);c.fillStyle=GCOL[q.c];c.globalAlpha=.4;c.fill();c.globalAlpha=1}}
  c.textAlign='center';c.textBaseline='middle';
  // 年轮的年份：放大以后标在射线上
  if(t.z>1.1&&sel<0&&way<0){c.font=`500 11px ${SANS}`;for(let i=1;i<B.length-1;i++)if(B[i]<=Y&&B[i]%10===0){const r=RB[i];for(const k of[0,5,11,17]){const a=D.tb[k],x=X(r*Math.cos(a)),y=Z(r*Math.sin(a));if(x>20&&x<S.w-20&&y>14&&y<S.h-14)halo(c,B[i],x,y,4,'#39433f','rgba(255,255,255,.92)')}}}
  // 连线
  const F=way>=0?null:(sel>=0?sel:hot>=0&&dimT?hot:-1);
  if(way>=0)trail(c,X,Z,t);else if(F>=0)links(c,C[F],X,Z,t);
  // 名字
  const boxes=[],hit=(x,y,w,h)=>{for(const b of boxes)if(Math.abs(x-b[0])<(w+b[2])/2&&Math.abs(y-b[1])<(h+b[3])/2)return true;boxes.push([x,y,w,h]);return false};
  let foc=null;if(way>=0)foc=new Set(D.trails[way][2]);else if(F>=0){const q=C[F];foc=new Set([F,...q.a,...q.b,...q.dn,...q.ob])}
  // 学科名，写在皮层上
  const nf=clamp(15*Math.sqrt(S.k)*(S.w<520?.8:1),11,30);c.font=`400 ${nf}px ${YUAN}`;
  for(let i=0;i<N.length;i++){const a=(D.tb[i]+D.tb[i+1])/2,r=Rs*1.142,nw=nf*tw(N[i][1])/2+4,y=Z(r*Math.sin(a));let x=X(r*Math.cos(a));if(S.k<1.1)x=clamp(x,nw,S.w-nw);if(x<-40||y<-20||x>S.w+40||y>S.h+20)continue;if(Rs*t.z*.16<nf*.9&&S.k<1.2&&Rs*t.z<140)continue;c.globalAlpha=nsel>=0&&nsel!==i?.35:1;halo(c,N[i][1],x,y,nf*.34,rgb(mixc(SC[i],[0,0,0],.45)),'rgba(255,255,255,.9)');c.globalAlpha=1;boxes.push([x,y,nf*tw(N[i][1]),nf])}
  const list=foc?[...foc].map(i=>C[i]).filter(alive).sort((a,b)=>(b.i===F)-(a.i===F)||b.f-a.f):order;let m=0;const cap=S.w<520?16:30;
  for(const q of list){if(!alive(q))continue;if(nsel>=0&&q.c!==nsel)continue;if(gsel&&!foc&&(mode==='g'?q.g:q.k)!==gsel)continue;const x=X(q.x),y=Z(q.Y),r=q.s*t.z;if(x<-60||y<-40||x>S.w+60||y>S.h+40)continue;if(Math.hypot(q.x,q.Y)>Rs)continue;
    const[fs,ls]=fitName(q.n,r-2.4*t.z);const dark=(mode==='g'&&!['不靠哪一种','虫与海里的小动物'].includes(q.g))||(mode==='k'&&q.k!=='错'&&q.k!=='争'),on=!gsel||(mode==='g'?q.g:q.k)===gsel;
    if(fs>=9.5){const z=Math.min(fs,S.w<520?17:22);c.font=`${z>14?400:500} ${z}px ${z>14?YUAN:SANS}`;const ink=dark&&on?'#fff':'#17201d';ls.forEach((l,i)=>{const yy=y+(i-(ls.length-1)/2)*z*1.16;if(q.k==='错'&&!dark)halo(c,l,x,yy,z*.3,'#2b1d14','rgba(255,246,236,.85)');else{c.fillStyle=ink;c.fillText(l,x,yy)}});boxes.push([x,y,r*1.6,r*1.5]);continue}
    if(!foc&&m>=cap*S.k**1.6)continue;const z=foc?(q.i===F?15:12.5):clamp(11+q.f*.09,11,14.5),w=z*tw(q.n)+4;c.font=`${q.i===F?700:500} ${z}px ${SANS}`;
    let yy=y,xx=clamp(x,w/2+2,S.w-w/2-2);if(foc){yy=y-r-z*.75;if(hit(xx,yy,w,z*1.15)){yy=y+r+z*.8;if(hit(xx,yy,w,z*1.15)&&q.i!==F)continue}}else if(hit(xx,yy,w+6,z*1.5))continue;m++;halo(c,q.n,xx,yy,3.6,'#121a17','rgba(255,255,255,.93)')}
  for(const[i,w]of[[hot,2.2],[sel,3.4]])if(i>=0&&alive(C[i])){c.beginPath();c.arc(X(C[i].x),Z(C[i].Y),C[i].s*t.z+1.5,0,7);c.strokeStyle='#fff';c.lineWidth=w+2.4;c.stroke();c.strokeStyle='#111';c.lineWidth=w;c.stroke()}
  field(c,S,t.r0);
}
const BLUE='#1550b8',RED='#d3350c';
function curve(c,A,B_,X,Z,z,bend=.17){let x1=X(A.x),y1=Z(A.Y),x2=X(B_.x),y2=Z(B_.Y);const mx=(x1+x2)/2,my=(y1+y2)/2,l=Math.hypot(x2-x1,y2-y1)||1;let nx=-(y2-y1)/l,ny=(x2-x1)/l;if(nx*(X(0)-mx)+ny*(Z(0)-my)<0){nx=-nx;ny=-ny}const px=mx+nx*l*bend,py=my+ny*l*bend;const e=(x,y,r)=>{const d=Math.hypot(px-x,py-y)||1,k=Math.min(r,d*.8)/d;return[x+(px-x)*k,y+(py-y)*k]};[x1,y1]=e(x1,y1,A.s*z+2);[x2,y2]=e(x2,y2,B_.s*z+2);c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(px,py,x2,y2)}
function links(c,q,X,Z,t){const L=[];q.a.forEach(x=>L.push([C[x],q,BLUE,0]));q.b.forEach(x=>L.push([C[x],q,BLUE,1]));q.dn.forEach(x=>L.push([C[x],q,RED,0]));q.ob.forEach(x=>L.push([C[x],q,RED,1]));
  for(const w of[5,2.2])for(const[a,b,k,da]of L){if(!alive(a)||!alive(b))continue;curve(c,a,b,X,Z,t.z);c.setLineDash(da&&w<5?[7,5]:[]);c.strokeStyle=w===5?'rgba(255,255,255,.9)':k;c.lineWidth=w;c.stroke()}c.setLineDash([]);
  for(const[a,,k]of L)if(alive(a)){c.beginPath();c.arc(X(a.x),Z(a.Y),a.s*t.z+1,0,7);c.strokeStyle='#fff';c.lineWidth=4;c.stroke();c.strokeStyle=k;c.lineWidth=2.4;c.stroke()}}
function trail(c,X,Z,t){const L=D.trails[way][2].map(i=>C[i]);for(const w of[7,3])for(let i=1;i<L.length;i++){if(i>step&&w<7)c.globalAlpha=.28;curve(c,L[i-1],L[i],X,Z,t.z,.12);c.strokeStyle=w===7?'rgba(255,255,255,.9)':'#111';c.lineWidth=w;c.stroke();c.globalAlpha=1}
  L.forEach((q,i)=>{c.beginPath();c.arc(X(q.x),Z(q.Y),q.s*t.z+1,0,7);c.strokeStyle='#fff';c.lineWidth=5;c.stroke();c.strokeStyle=i===step?RED:'#111';c.lineWidth=i===step?4:2.2;c.stroke()})}
const pick=(x,y)=>{const t=xf(S),u=(x-t.ox)/t.z,v=(y-t.oy)/t.z;let b=-1,bd=1e9;for(const q of C){if(!alive(q)||Math.hypot(q.x,q.Y)>Rs)continue;const d=Math.hypot(q.x-u,q.Y-v)-q.s;if(d<3/t.z+1&&d<bd){bd=d;b=q.i}}return b};
const secAt=(x,y)=>{const t=xf(S),u=(x-t.ox)/t.z,v=(y-t.oy)/t.z,r=Math.hypot(u,v)/Rs;if(r<1.02||r>1.21)return-1;let a=Math.atan2(v,u);while(a<D.tb[0])a+=Math.PI*2;while(a>=D.tb[22])a-=Math.PI*2;for(let i=0;i<22;i++)if(a<D.tb[i+1])return i;return-1};
const S=Stage(cv,{max:14,draw,hover(x,y,cx,cy){const i=pick(x,y),k=i<0?secAt(x,y):-1;cv.classList.toggle('hit',i>=0||k>=0);if(i!==hot){hot=i;S.draw()}if(i>=0){const q=C[i];tip(`<b>${esc(q.n)}</b> <em>${yrn(q.y)}　${esc(q.w)}</em><br>${esc(q.d)}`,cx,cy)}else if(k>=0)tip(`<b>${N[k][1]}</b><br>${N[k][2]}`,cx,cy);else tip()},leave(){hot=-1;S.draw()},
  click(x,y){const i=pick(x,y);if(i>=0){way=-1;open(i)}else{const k=secAt(x,y);if(k>=0)openN(k);else if(sel>=0||nsel>=0||way>=0)clear()}}});
// 动画：半径和变淡都慢慢走
let raf=0,last=0;function run(){if(!raf){last=performance.now();raf=requestAnimationFrame(anim)}}
function anim(now){raf=0;const dt=Math.min(.05,(now-last)/1000);last=now;const R=Rof(Y),k=calm?1:1-Math.exp(-dt*(play.on?14:7));let go=false;if(Math.abs(R-Rs)>.3){Rs+=(R-Rs)*k;go=true}else Rs=R;const d=calm?1:1-Math.exp(-dt*9);if(Math.abs(dimT-dim)>.01){dim+=(dimT-dim)*d;go=true}else dim=dimT;S.now();if(go)raf=requestAnimationFrame(anim)}
function look(){dimT=way>=0||sel>=0?1:0;run()}
const hash=()=>setHash({c:sel>=0&&way<0?C[sel].n:null,l:way>=0?way+'.'+step:null,y:Y<Y1?Math.round(Y):null,m:mode!=='c'?mode:null,g:gsel,x:nsel>=0?N[nsel][0]:null});
function clear(){sel=-1;nsel=-1;way=-1;look();if(Tabs.cur==='one'||Tabs.cur==='way')tab('now');hash();S.draw()}
function setY(y,quiet){Y=clamp(y,Y0,Y1);stat();T.draw();run();if(!quiet&&Tabs.cur==='now')show('now');hash()}
function stat(){let a=0,b=0;for(const c of C)if(alive(c)){a++;for(const x of c.a)b++;b+=c.b.length}const y=Math.round(Y);$('.when b').textContent=yr(y);$('.when p').innerHTML=`${a} 个发现，${b} 处承接`}
// —— 时间轴 ——
const hist=(()=>{const m=64,H=Array.from({length:m},()=>GS.map(()=>0));for(const c of C)H[Math.min(m-1,Math.floor(PX.f(c.y)*m))][GS.indexOf(N[c.c][3])]++;return H})(),hm=Math.max(...hist.map(h=>h.reduce((a,b)=>a+b)));
const T=Track($('.track'),{set(u){play.set(false);setY(u>.995?Y1:PX.g(u))},step(d){const y=Math.round(Y);setY(d>0?(y<1500?y+100:y<1800?y+10:y+1):(y<=1500?y-100:y<=1800?y-10:y-1))},
  draw(c,w,h){const b=h-17,L=10,W=w-26,bw=W/hist.length,top=h>70?15:3,X=u=>L+u*W,u0=PX.f(Y);for(let i=0;i<hist.length;i++){let y=b;hist[i].forEach((v,j)=>{if(!v)return;const q=v/hm*(b-top);c.fillStyle=mixcss(STAIN[GS[j]],.28);c.globalAlpha=(i+.5)/hist.length<=u0+.004?1:.28;c.fillRect(X(i/hist.length)+1,y-q,bw-2,q-.6);y-=q})}c.globalAlpha=1;
    c.fillStyle='#6d7875';c.fillRect(L,b,W,1);c.font=`400 11.5px ${SANS}`;c.textAlign='center';c.textBaseline='top';c.fillStyle='#b9c4c0';for(const y of w<420?[1,1700,1800,1900,1950,2000]:[-500,1,1600,1700,1800,1850,1900,1925,1950,1975,2000,2026])c.fillText(y===1?'公元1':yr(y),clamp(X(PX.f(y)),18,w-16),b+4);
    if(h>70){c.fillStyle='#dfe7e4';for(const[y,s]of[[-340,'亚里士多德'],[1670,'显微镜'],[1753,'双名法'],[1859,'物种起源'],[1903,'孟德尔重现'],[1953,'双螺旋'],[1977,'测序'],[2001,'人类基因组'],[2018,'CRISPR']]){const x=X(PX.f(y));if(w>700||[1859,1953,2001].includes(y))c.fillText(s,clamp(x,30,w-24),0)}}
    const x=X(u0);c.fillStyle='#fff';c.fillRect(x-.75,top-2,1.5,b-top+2);c.beginPath();c.arc(x,b,5.5,0,7);c.fill()}});
function mixcss(h,t){return rgb(mixc(hex(h),[1,1,1],t))}
const play=Player($('.play'),d=>{let r=PX.f(Y)+d/(calm?14:26);if(r>=1){setY(Y1);return false}Y=PX.g(r);stat();T.draw();run();const e=era();if(e!==play.e){play.e=e;if(Tabs.cur==='now')show('now')}},()=>{setY(Math.round(Y));play.e=null});
$('.play').addEventListener('click',()=>{if(play.on&&Y>=Y1){Y=Y0;Rs=Rof(Y0);if(Tabs.cur!=='now')tab('now')}});
const era=()=>D.eras.find(e=>Y>=e[0]&&Y<e[1]+1)||D.eras[D.eras.length-1];
// —— 右栏 ——
const dot=c=>`<i class="d${mode==='c'?'':' f'}" style="--c:${mode==='g'?MC[c.g]:mode==='k'?KC[c.k]:mode==='n'?(c.nb?'#f2b807':'#cfd8d4'):GCOL[c.c]}"></i>`;
const row=(c,x)=>`<li class="${c.i===sel?'now':''}"><button data-c="${c.i}">${dot(c)}<b>${esc(c.n)}</b><em>${esc(x!==undefined?x:c.w)}</em><s>${yr(c.y)}</s></button></li>`;
const list=(a,f)=>`<ul class="list">${a.map(c=>row(c,f?f(c):undefined)).join('')}</ul>`;
const bars=(a,col)=>{const m=Math.max(...a.map(x=>x[1]),1);return`<div class="bars">${a.map(([k,v,cc,t])=>`<span>${k}</span><i style="width:${v/m*100}%;background:${cc||col}"></i><s>${t===undefined?v:t}</s>`).join('')}</div>`};
const V={
 now(){const e=era(),L=C.filter(alive),y=Math.round(Y),w=y<1600?500:y<1800?60:y<1900?20:10,R=L.filter(c=>c.y>y-w).sort((a,b)=>b.y-a.y);
  const A=new Map();for(const c of L){let s=0;const seen=new Set([c.i]);let cur=[c.i],k=1;for(let q=0;q<3;q++){const nx=[];for(const i of cur)for(const j of[...C[i].dn,...C[i].ob])if(!seen.has(j)&&alive(C[j])){seen.add(j);nx.push(j);s+=k}cur=nx;k/=2}A.set(c,s)}
  const top=[...A].sort((a,b)=>b[1]-a[1]).slice(0,8).filter(x=>x[1]>0);const m={};R.forEach(c=>m[c.g]=(m[c.g]||0)+1);
  return`<p class="q">${yr(e[0])}–${e[1]===0?'公元前':e[1]>=2026?'今天':e[1]}</p><h2>${e[2]}</h2><p>${e[3]}</p>${R.length?`<h3>形成层<em>最近 ${w} 年长出来的 ${R.length} 个</em></h3>${list(R.slice(0,14))}`:''}${top.length?`<h3>此时撑着最多的</h3>${list(top.map(x=>x[0]))}`:''}${R.length>4?`<h3>这些发现用了谁的身体</h3>${bars(Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k,v,MC[k]]))}`:''}`},
 nat(){if(nsel>=0){const a=N[nsel],L=C.filter(c=>c.c===nsel).sort((x,y)=>x.y-y.y);return`<p><button class="btn" data-back>全部学科</button></p><h2>${a[1]}</h2><p class="ask">${a[2]}</p><p class="q">${L.length} 个发现，${L.filter(c=>c.nb).length} 个得过诺贝尔奖</p>${list(L)}`}
  return`<h2>二十二门学科</h2><p>每门学科追着一个问题。颜色是它在切片里的染色。</p>`+GS.map(s=>`<h3>${TITLE[s]}<em>${s}</em></h3><ul class="list">${N.map((a,i)=>a[3]!==s?'':`<li><button data-n="${i}"><i class="d" style="--c:${STAIN[s]}"></i><b>${a[1]}</b><em>${a[2]}</em><s>${C.filter(c=>c.c===i).length}</s></button></li>`).join('')}</ul>`).join('')},
 way(){if(way>=0){const w=D.trails[way],L=w[2],q=C[L[step]];return`<p><button class="btn" data-back>全部线索</button></p><h2>${w[0]}</h2><p class="q">第 ${step+1} 站，共 ${L.length} 站</p><h3 style="font-size:18px;margin-top:10px">${esc(q.n)}<em>${yrn(q.y)}　${esc(q.w)}</em></h3><p style="font-size:16px">${esc(q.d)}</p><p><button class="btn" data-s="-1"${step?'':' disabled'}>上一站</button><button class="btn" data-s="1"${step<L.length-1?'':' disabled'}>下一站</button></p><ul class="list">${L.map((i,j)=>`<li class="${j===step?'now':''}"><button data-j="${j}">${dot(C[i])}<b>${esc(C[i].n)}</b><s>${yr(C[i].y)}</s></button></li>`).join('')}</ul>`}
  return`<h2>十二条线索</h2><p>一条线索是一个问题。顺着它，从髓走到最外一圈。</p><ul class="list">${D.trails.map((w,i)=>`<li><button data-w="${i}" style="display:block;padding:9px 0"><b style="font:400 18px/1.5 var(--yuan)">${w[0]}</b><br><span class="q">${w[1]}</span></button></li>`).join('')}</ul>`},
 one(){if(sel<0)return`<h2>点一个孔</h2><p>每个孔是一个发现。点开看它说了什么，接着谁长出来，后来又撑起了谁。</p><p><button class="btn" data-r>随便看一个</button></p>`;const c=C[sel],A=N[c.c],P=(t,L,h)=>L.length?`<h3>${t}${h?`<em>${h}</em>`:''}</h3>${list(L.map(i=>C[i]).sort((a,b)=>a.y-b.y))}`:'';
  const same=C.filter(q=>q.m===c.m&&q!==c);return`<p class="q">${A[1]}　${yrn(c.y)}</p><h2>${esc(c.n)}</h2>${c.w?`<p style="margin-top:-4px">${esc(c.w)}</p>`:''}<p style="font-size:16px;line-height:1.85">${esc(c.d)}</p><p>${c.m==='无'?'':`<button class="tag" data-m="${esc(c.m)}">材料：${esc(c.m)}${same.length?`，另有 ${same.length} 个`:''}</button>`}<span class="tag${c.k==='错'?' bad':''}">${KN[c.k]}</span>${c.nb?`<span class="tag gold">${c.nb} 年诺贝尔奖</span>`:''}</p>${P('接着谁',c.a,'蓝线')}${P('反对谁',c.b,'蓝虚线')}${P('谁接着它',c.dn.filter(i=>alive(C[i])),'红线')}${P('谁反对它',c.ob.filter(i=>alive(C[i])),'红虚线')}<p style="margin-top:18px"><button class="btn" data-r>随便看一个</button></p>`},
 mat(){const L=C.filter(c=>c.m===V.mat.m);return`<p><button class="btn" data-t="one">回去</button></p><h2>${esc(V.mat.m)}</h2><p>从这种材料上看出来的 ${L.length} 个发现。</p>${list(L.sort((a,b)=>a.y-b.y))}`},
 about(){return $('#about').innerHTML}};
function show(k){const b=$('.body'),y=b.scrollTop;b.innerHTML=V[k]();if(k===show.k)b.scrollTop=y;show.k=k}
const tab=Tabs(k=>{if(k!=='way'&&way>=0){way=-1;look()}show.k=null;show(k);S.draw()});
$('.body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.c!==undefined){way=-1;open(+d.c,1)}else if(d.n!==undefined)openN(+d.n);else if(d.w!==undefined)openW(+d.w,0);else if(d.j!==undefined)openW(way,+d.j);else if(d.s!==undefined)openW(way,step+ +d.s);else if('back'in d){nsel=-1;way=-1;look();show.k=null;show(Tabs.cur);S.home();hash()}else if(d.r!==undefined){const L=C.filter(alive);open(L[Math.floor(Math.random()*L.length)].i,1)}else if(d.m!==undefined){V.mat.m=d.m;show.k=null;show('mat')}else if(d.t==='one')show('one')});
function toCity(c,k){const t=xf(S);k=k||clamp(Math.min(S.w,S.h)/ (c.s*2*t.z/S.k*7),2.2,6);const wx=(t.ox+c.x*t.z-S.x)/S.k,wy=(t.oy+c.Y*t.z-S.y)/S.k;S.fly(k,wx,wy)}
function fit(L){// 让这些城都在视野里
  const v=viewRat(),z=(Math.min(S.w,S.h)/2-5)/v,xs=L.map(c=>S.w/2+c.x*z),ys=L.map(c=>S.h/2+c.Y*z),x0=Math.min(...xs)-30,x1=Math.max(...xs)+30,y0=Math.min(...ys)-34,y1=Math.max(...ys)+34;S.fly(clamp(Math.min(S.w/(x1-x0),S.h/(y1-y0)),1,5),(x0+x1)/2,(y0+y1)/2)}
const viewRat=()=>RX*1.215*Math.pow(Rof(Y)/RX,.72);
function open(i,fly){sel=i;nsel=-1;const c=C[i];if(c.y>Y)setY(Y1,1);look();tab('one');if(fly){const L=[c,...[...c.a,...c.b,...c.dn,...c.ob].map(j=>C[j]).filter(alive)];if(L.length>1)fit(L);else toCity(c)}hash();S.draw();if(innerWidth<=860&&!fly)$('aside').scrollIntoView({behavior:calm?'auto':'smooth'})}
function openN(k){nsel=k;sel=-1;way=-1;look();tab('nat');hash();S.draw()}
function openW(w,s){way=w;step=clamp(s,0,D.trails[w][2].length-1);sel=-1;nsel=-1;if(Y<Y1)setY(Y1,1);look();if(Tabs.cur!=='way'){$$('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t==='way'));Tabs.cur='way'}show.k=null;show('way');fit(D.trails[w][2].map(i=>C[i]));hash()}
function legend(){const L=$('.legend');const it=mode==='c'?GS.map(s=>`<span><i style="--c:${STAIN[s]}"></i>${TITLE[s]}</span>`):mode==='g'?Object.keys(MC).map(k=>`<button data-g="${k}" aria-pressed="${gsel===k}"><i class="f" style="--c:${MC[k]}"></i>${k}</button>`):mode==='k'?Object.keys(KC).map(k=>`<button data-g="${k}" aria-pressed="${gsel===k}"><i class="f" style="--c:${KC[k]}"></i>${KN[k]}</button>`):[`<span><i class="f" style="--c:#f2b807"></i>得过诺贝尔奖，${C.filter(c=>c.nb).length} 个</span>`];L.innerHTML=it.join('');$$('button',L).forEach(b=>b.onclick=()=>{gsel=gsel===b.dataset.g?null:b.dataset.g;legend();paint();S.draw();hash()})}
function setMode(m){mode=m;gsel=null;legend();paint();S.draw();if(Tabs.cur!=='about')show(Tabs.cur);hash()}
seg($('#mode'),setMode);$$('#zoom button').forEach(b=>b.onclick=()=>b.dataset.v==='0'?S.home():S.zoom(b.dataset.v==='+'?1.6:1/1.6));
addEventListener('keydown',e=>{if(e.key==='Escape'){clear();S.home()}});
Finder(q=>{const R=[];const W=new Map();C.forEach(c=>{const m=c.n.toLowerCase().includes(q)?3:c.w.toLowerCase().includes(q)?2:c.m.toLowerCase().includes(q)?1.5:c.d.includes(q)?1:0;if(m)R.push([m*100+c.f,{t:c.n,s:`${c.w||c.m}　${yr(c.y)}`,go:()=>open(c.i,1)}])});N.forEach((a,i)=>{if(a[1].includes(q))R.push([999,{t:a[1],s:'学科',go:()=>openN(i)}])});D.trails.forEach((w,i)=>{if(w[0].includes(q))R.push([500,{t:w[0],s:'线索',go:()=>openW(i,0)}])});const ms=[...new Set(C.map(c=>c.m))].filter(m=>m.includes(q)&&m!=='无');ms.slice(0,6).forEach(m=>{const k=C.filter(c=>c.m===m).length;if(k>1)R.push([800+k,{t:m,s:`材料，${k} 个发现`,go:()=>{V.mat.m=m;tab('one');show.k=null;show('mat')}}])});return R.sort((a,b)=>b[0]-a[0]).map(x=>x[1])});
// —— 开场 ——
function boot(){const h=getHash();if(h.m&&'cgkn'.includes(h.m)){mode=h.m;setSeg($('#mode'),mode)}if(h.g)gsel=h.g;paint();legend();if(h.y)Y=clamp(+h.y||Y1,Y0,Y1);Rs=Rof(Y);stat();tab('now');T.draw();S.now();
  if(h.c){const c=C.find(c=>c.n===h.c);if(c)setTimeout(()=>open(c.i,1),60)}else if(h.l){const[a,b]=h.l.split('.');if(D.trails[+a])setTimeout(()=>openW(+a,+b||0),60)}else if(h.x){const k=N.findIndex(a=>a[0]===h.x);if(k>=0)openN(k)}}
boot();addEventListener('hashchange',boot);onFonts(()=>{fitCache.clear();T.draw();S.draw()});
})();
