"use strict";
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const yr=y=>y<0?'前'+(-y):''+y,yrn=y=>yr(y)+'年';
const pct=x=>x>=9.95?Math.round(x)+'%':x>=.95?x.toFixed(1)+'%':x>=.01?x.toFixed(2)+'%':x>0?'不到 0.01%':'0';
const zi=n=>n>=1e8?(n/1e8).toFixed(n>=1e10?0:1)+' 亿':n>=1e6?Math.round(n/1e4)+' 万':n>=1e4?(n/1e4).toFixed(1)+' 万':Math.round(n).toLocaleString('en-US');
const YUAN='"Yuan","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif',SANS='"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif',LAT='"Latin","EB Garamond",Georgia,serif';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pw=P=>({f(y){if(y<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(y<=P[i][0]){const[a,u]=P[i-1],[b,v]=P[i];return u+(v-u)*(y-a)/(b-a)}return P[P.length-1][1]},g(x){if(x<=P[0][1])return P[0][0];for(let i=1;i<P.length;i++)if(x<=P[i][1]){const[a,u]=P[i-1],[b,v]=P[i];return a+(b-a)*(x-u)/(v-u)}return P[P.length-1][0]}});
const h01=n=>((Math.imul(n+11,2654435761)>>>0)%4096)/4096;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),rgb=(c,a=1)=>`rgba(${c.map(v=>Math.round(v*255)).join()},${a})`,mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const RM=/[\u0370-\u03ffA-Za-z0-9.&'’-]+|[^A-Za-z0-9]/g;
// 字体装好以后重画
const onFonts=f=>{if(document.fonts){Promise.all(['400 20px Yuan','400 14px "Noto Sans SC"','700 14px "Noto Sans SC"','italic 16px Latin'].map(s=>document.fonts.load(s,'生物Ab').catch(()=>0))).then(f)}};
// 提示框
const tipEl=document.createElement('div');tipEl.id='tip';tipEl.hidden=true;document.body.append(tipEl);
function tip(h,x,y){if(!h){tipEl.hidden=true;return}tipEl.innerHTML=h;tipEl.hidden=false;const w=tipEl.offsetWidth,hh=tipEl.offsetHeight;tipEl.style.left=clamp(x+16,6,innerWidth-w-6)+'px';tipEl.style.top=(y+18+hh>innerHeight?Math.max(6,y-hh-12):y+18)+'px'}
// 画布：缩放、平移、点选。o:{draw,hover,leave,click,max,size,moved,still}
function Stage(cv,o){const S={k:1,x:0,y:0,w:0,h:0,dpr:1,ctx:cv.getContext('2d')};let raf=0;
  S.draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(S.w)o.draw(S)})};
  S.now=()=>{if(raf){cancelAnimationFrame(raf);raf=0}if(S.w)o.draw(S)};
  const size=()=>{const r=cv.getBoundingClientRect();S.dpr=Math.min(devicePixelRatio||1,2);if(!r.width||!r.height)return;S.w=r.width;S.h=r.height;cv.width=Math.round(S.w*S.dpr);cv.height=Math.round(S.h*S.dpr);o.size&&o.size(S);S.now()};
  new ResizeObserver(size).observe(cv);
  const lim=()=>{S.k=clamp(S.k,1,o.max||12);S.x=clamp(S.x,S.w*(1-S.k),0);S.y=clamp(S.y,S.h*(1-S.k),0)};
  const zm=()=>{cv.parentNode.classList.toggle('zoomed',S.k>1.25);o.moved&&o.moved(S)};
  S.zoom=(f,px=S.w/2,py=S.h/2)=>{const k=clamp(S.k*f,1,o.max||12);f=k/S.k;S.k=k;S.x=px-(px-S.x)*f;S.y=py-(py-S.y)*f;lim();zm();S.draw()};
  let an=0;const go=(k,x,y)=>{cancelAnimationFrame(an);const a=[S.k,S.x,S.y],t0=performance.now(),D=calm||document.hidden?0:420;
    // 缩放按对数走，中心点按直线走
    const c0=[(S.w/2-a[1])/a[0],(S.h/2-a[2])/a[0]],c1=[(S.w/2-x)/k,(S.h/2-y)/k];
    const f=n=>{const u=D?clamp((n-t0)/D,0,1):1,e=u<.5?4*u*u*u:1-(-2*u+2)**3/2;S.k=a[0]*(k/a[0])**e;const m=Math.abs(k-a[0])<1e-6?e:(1/a[0]-1/S.k)/((1/a[0]-1/k)||1);const cx=lerp(c0[0],c1[0],m),cy=lerp(c0[1],c1[1],m);S.x=S.w/2-cx*S.k;S.y=S.h/2-cy*S.k;lim();zm();S.now();if(u<1)an=requestAnimationFrame(f)};f(t0)};
  S.home=()=>go(1,0,0);S.fly=(k,x,y)=>{k=clamp(k,1,o.max||12);go(k,clamp(S.w/2-x*k,S.w*(1-k),0),clamp(S.h/2-y*k,S.h*(1-k),0))};S.stop=()=>cancelAnimationFrame(an);
  if(o.still)cv.style.touchAction='auto';const P=new Map();let mv=0,last=null;const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  if(!o.still)cv.addEventListener('wheel',e=>{e.preventDefault();S.stop();const p=at(e);S.zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),...p)},{passive:false});
  cv.addEventListener('pointerdown',e=>{S.stop();cv.setPointerCapture(e.pointerId);P.set(e.pointerId,at(e));mv=0;last=null});
  cv.addEventListener('pointermove',e=>{const p=at(e);if(P.has(e.pointerId)){const q=P.get(e.pointerId);P.set(e.pointerId,p);if(P.size===1){const dx=p[0]-q[0],dy=p[1]-q[1];mv+=Math.abs(dx)+Math.abs(dy);if(mv>4&&!o.still){if(S.k===1&&e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx))scrollBy(0,-dy);S.x+=dx;S.y+=dy;lim();S.draw();tip()}}else if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);mv=99;if(last)S.zoom(d/last,(a[0]+b[0])/2,(a[1]+b[1])/2);last=d}}else if(e.pointerType!=='touch')o.hover&&o.hover(p[0],p[1],e.clientX,e.clientY)});
  const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);last=null;if(mv<=4&&e.type==='pointerup'){const p=at(e);o.click&&o.click(p[0],p[1])}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{tip();o.leave&&o.leave()});
  return S}
// 时间轴。o:{draw(ctx,w,h),set(u),step(±1)}
function Track(el,o){const cv=document.createElement('canvas');el.append(cv);const T={w:0,h:0};el.tabIndex=0;el.setAttribute('role','slider');
  T.draw=()=>{const r=el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;T.w=r.width;T.h=r.height;if(cv.width!==Math.round(T.w*d)||cv.height!==Math.round(T.h*d)){cv.width=Math.round(T.w*d);cv.height=Math.round(T.h*d)}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,T.w,T.h);o.draw(c,T.w,T.h)};
  let on=0;const go=e=>{const r=el.getBoundingClientRect();o.set(clamp((e.clientX-r.left)/r.width,0,1))};
  el.addEventListener('pointerdown',e=>{on=1;el.setPointerCapture(e.pointerId);go(e)});el.addEventListener('pointermove',e=>on&&go(e));['pointerup','pointercancel'].forEach(t=>el.addEventListener(t,()=>on=0));
  el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();o.step(d)}});new ResizeObserver(T.draw).observe(el);return T}
function Player(btn,tick,done){let on=false,t=0;const I=['<svg viewBox="0 0 20 20"><path d="M6 3.2a1 1 0 0 1 1.5-.87l10 6.8a1 1 0 0 1 0 1.74l-10 6.8A1 1 0 0 1 6 16.8z"/></svg>','<svg viewBox="0 0 20 20"><rect x="4" y="2.5" width="4.6" height="15" rx="1.6"/><rect x="11.4" y="2.5" width="4.6" height="15" rx="1.6"/></svg>'];
  const P={get on(){return on},set(v){if(v===on)return;on=v;btn.innerHTML=I[+on];btn.setAttribute('aria-label',on?'暂停':'播放');if(on){t=performance.now();requestAnimationFrame(f)}else done&&done()}};
  const f=n=>{if(!on)return;const d=Math.min(.1,(n-t)/1000);t=n;if(tick(d)===false)P.set(false);else requestAnimationFrame(f)};
  btn.innerHTML=I[0];btn.setAttribute('aria-label','播放');btn.onclick=()=>P.set(!on);addEventListener('keydown',e=>{if(e.key===' '&&!/INPUT|BUTTON|A|SELECT/.test(e.target.tagName)){e.preventDefault();P.set(!on)}});return P}
function Tabs(show){const B=$$('.tabs button');const go=k=>{B.forEach(b=>b.setAttribute('aria-selected',b.dataset.t===k));$('.body').scrollTop=0;Tabs.cur=k;show(k)};B.forEach(b=>b.onclick=()=>go(b.dataset.t));return go}
function Finder(look){const inp=$('.find input'),box=$('.sug');let R=[],i=0;const paint=()=>{box.hidden=!R.length;box.innerHTML=R.map((r,j)=>`<button class="${j===i?'on':''}" data-j="${j}">${esc(r.t)}<span>${r.h||esc(r.s||'')}</span></button>`).join('')};
  const pick=r=>{box.hidden=true;inp.blur();r.go()};inp.oninput=()=>{const q=inp.value.trim();R=q?look(q.toLowerCase()).slice(0,30):[];i=0;paint()};
  inp.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();i=clamp(i+(e.key==='ArrowDown'?1:-1),0,R.length-1);paint()}else if(e.key==='Enter'&&R[i])pick(R[i]);else if(e.key==='Escape')box.hidden=true};
  box.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();pick(R[+b.dataset.j])}});inp.onblur=()=>setTimeout(()=>box.hidden=true,150);inp.onfocus=()=>inp.oninput()}
const getHash=()=>Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
let hT=0;function setHash(o){clearTimeout(hT);hT=setTimeout(()=>{const s=Object.entries(o).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');history.replaceState(null,'','#'+s)},250)}
const seg=(el,cb)=>$$('button',el).forEach(b=>b.onclick=()=>{$$('button',el).forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v)});
const setSeg=(el,v)=>$$('button',el).forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));
// 名字分行；fitName 找半径 r 的圆里能放的最大字号
const zw=c=>c.charCodeAt(0)<0x2e80?.56:1,toks=n=>n.match(/[A-Za-z0-9.&φα@]+|[^A-Za-z0-9.&φα@]/g)||[],tw=t=>[...t].reduce((a,c)=>a+zw(c),0);
function splitN(n,L){const T=toks(n),tot=tw(n);if(L<2)return[n];const o=[];let cur='',w=0,left=tot,k=L;for(const t of T){const x=tw(t),goal=left/k;if(cur&&k>1&&(w+x>goal+.51||(w>=goal-.01))&&!/^[，–·）”]$/.test(t)){o.push(cur.trim());left-=w;k--;cur='';w=0}cur+=t;w+=x}if(cur)o.push(cur.trim());return o}
const fitCache=new Map();function fitName(n,r){let q=fitCache.get(n);if(!q){q=[1,2,3].map(L=>{const l=splitN(n,L);return[l,Math.max(...l.map(tw)),l.length]});fitCache.set(n,q)}let b=[0,q[0][0]];for(const[l,w,L]of q){const f=Math.min(1.8*r*(L>1?.96:1)/w,1.6*r/(L*1.16));if(f>b[0]*1.04)b=[f,l]}return b}
// 解压 deflate
function inflate(s){const b=atob(s),n=b.length,I=new Uint8Array(n);for(let i=0;i<n;i++)I[i]=b.charCodeAt(i);let O=new Uint8Array(n*5),o=0,p=0,bb=0,bc=0;
  const bits=k=>{while(bc<k){bb|=I[p++]<<bc;bc+=8}const v=bb&((1<<k)-1);bb>>>=k;bc-=k;return v};const need=k=>{if(o+k>O.length){const q=new Uint8Array(Math.max(O.length*2,o+k));q.set(O);O=q}};
  const tab=L=>{const c=new Uint16Array(16),t=new Uint16Array(L.length),f=new Uint16Array(17);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)f[i+1]=f[i]+c[i];for(let i=0;i<L.length;i++)if(L[i])t[f[L[i]]++]=i;return[c,t]};
  const sym=([c,t])=>{let code=0,first=0,ix=0;for(let l=1;l<16;l++){if(!bc){bb=I[p++];bc=8}code|=bb&1;bb>>>=1;bc--;const k=c[l];if(code-k<first)return t[ix+code-first];ix+=k;first+=k;first<<=1;code<<=1}throw 0};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  let fin=0;while(!fin){fin=bits(1);const t=bits(2);if(t===0){bb=bc=0;const l=I[p]|I[p+1]<<8;p+=4;need(l);O.set(I.subarray(p,p+l),o);o+=l;p+=l;continue}let A,B;if(t===1){const L=new Uint8Array(288).fill(8,0,144).fill(9,144,256).fill(7,256,280).fill(8,280);A=tab(L);B=tab(new Uint8Array(30).fill(5))}else{const a=bits(5)+257,d=bits(5)+1,c=bits(4)+4,L=new Uint8Array(19);[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15].slice(0,c).forEach(i=>L[i]=bits(3));const H=tab(L),M=new Uint8Array(a+d);let i=0;while(i<a+d){const s=sym(H);if(s<16)M[i++]=s;else{const v=s===16?M[i-1]:0,r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);M.fill(v,i,i+r);i+=r}}A=tab(M.subarray(0,a));B=tab(M.subarray(a))}
    for(;;){const s=sym(A);if(s===256)break;if(s<256){need(1);O[o++]=s;continue}const l=LB[s-257]+bits(LE[s-257]),q=sym(B),d=DB[q]+bits(DE[q]);need(l);for(let i=0;i<l;i++,o++)O[o]=O[o-d]}}
  return O.subarray(0,o)}
// WebGL2 小工具
function GL(cv,opt){const g=cv.getContext('webgl2',Object.assign({antialias:true,alpha:false,preserveDrawingBuffer:true},opt));if(!g)return null;
  g.prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;\n'+s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));const U={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);U[a.name.replace('[0]','')]=g.getUniformLocation(p,a.name)}p.u=U;p.a=k=>g.getAttribLocation(p,k);return p};
  return g}
// 视场：一圈圆的亮处，放大时光阑打开
// 没放大时，把字往视野里挪，免得被边框切掉
function nudge(S,r0,x,y,w){if(S.k>1.05)return x;const R=r0-9,h=Math.sqrt(Math.max(0,R*R-(y-S.h/2)**2))-w/2;return h<=0?x:clamp(x,S.w/2-h,S.w/2+h)}
function field(c,S,r0,fill='#000'){const o=smooth(1.02,1.7,S.k),R=lerp(r0,Math.hypot(S.w,S.h)/2+4,o);if(o>=1)return;const Q=2*Math.PI,mx=S.w/2,my=S.h/2;c.save();c.beginPath();c.rect(0,0,S.w,S.h);c.moveTo(mx+R,my);c.arc(mx,my,R,0,Q,true);c.fillStyle=fill;c.fill();const g=c.createRadialGradient(S.w/2,S.h/2,R-7,S.w/2,S.h/2,R+1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,fill);c.fillStyle=g;c.beginPath();c.arc(mx,my,R+1,0,Q);c.moveTo(mx+R-7,my);c.arc(mx,my,R-7,0,Q,true);c.fill();c.restore()}
