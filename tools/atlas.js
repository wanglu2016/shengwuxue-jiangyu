"use strict";
/* 疆域图引擎：加权（幂）沃罗诺伊图，面积严格按数据。
   边界用一串剪切变换弄弯。剪切不改变面积，所以弯过以后面积仍然准确。 */
const Atlas=(()=>{
  const area=p=>{let a=0;for(let i=0,n=p.length,j=n-1;i<n;j=i++)a+=p[j].x*p[i].y-p[i].x*p[j].y;return a/2};
  const centroid=p=>{let a=0,x=0,y=0;for(let i=0,n=p.length,j=n-1;i<n;j=i++){const c=p[j].x*p[i].y-p[i].x*p[j].y;a+=c;x+=(p[j].x+p[i].x)*c;y+=(p[j].y+p[i].y)*c}if(Math.abs(a)<1e-9){x=y=0;for(const q of p){x+=q.x;y+=q.y}return{x:x/p.length,y:y/p.length}}return{x:x/3/a,y:y/3/a}};
  // 用 a*x+b*y<=c 裁凸多边形；每个顶点记它“出发边”的邻居 k
  function clip(P,a,b,c,k){
    const n=P.length;let any=false;const d=new Array(n);
    for(let i=0;i<n;i++){d[i]=a*P[i].x+b*P[i].y-c;if(d[i]>1e-9)any=true}
    if(!any)return P;const R=[];
    for(let i=0;i<n;i++){const j=(i+1)%n,u=d[i]<=1e-9,v=d[j]<=1e-9;
      if(u&&v)R.push(P[i]);
      else if(u){R.push(P[i]);const t=d[i]/(d[i]-d[j]);R.push({x:P[i].x+(P[j].x-P[i].x)*t,y:P[i].y+(P[j].y-P[i].y)*t,k})}
      else if(v){const t=d[i]/(d[i]-d[j]);R.push({x:P[i].x+(P[j].x-P[i].x)*t,y:P[i].y+(P[j].y-P[i].y)*t,k:P[i].k})}}
    return R.length>2?R:[]}
  function diagram(S,poly){for(let i=0;i<S.length;i++){const s=S[i];let P=poly.map(p=>({x:p.x,y:p.y,k:-1}));const si=s.x*s.x+s.y*s.y;
    for(let j=0;j<S.length&&P.length;j++){if(j===i)continue;const t=S[j];P=clip(P,2*(t.x-s.x),2*(t.y-s.y),t.x*t.x+t.y*t.y-si+s.w-t.w,j)}
    s.poly=P;s.a=P.length?Math.abs(area(P)):0}}
  function inside(P,x,y){for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n];if((b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x)<0)return false}return true}
  // 求权重使每格面积等于目标：阻尼牛顿法（Kitagawa–Mérigot–Thibert），只要起步时没有空格就保证收敛
  function newton(S,poly,A,max){
    const n=S.length,norm=()=>{let e=0;for(const s of S)e=Math.max(e,Math.abs(s.a-s.t*A));return e/A};
    const mina=()=>{let m=1e18;for(const s of S)m=Math.min(m,s.poly.length?s.a:0);return m};
    diagram(S,poly);let mt=1e18;for(const s of S)mt=Math.min(mt,s.t*A);
    if(mina()<mt*.02){for(const s of S)s.w=0;diagram(S,poly);max=Math.max(max,60)}
    const eps=.5*Math.min(mina(),mt);let err=norm();
    for(let q=0;q<max&&err>2e-6;q++){
      const H=[],r=[];for(let i=0;i<n;i++){H.push(new Float64Array(n));r.push(S[i].t*A-S[i].a)}
      for(let i=0;i<n;i++){const s=S[i],P=s.poly;for(let k=0;k<P.length;k++){const j=P[k].k;if(j<0)continue;const o=S[j],e=P[(k+1)%P.length],h=Math.hypot(e.x-P[k].x,e.y-P[k].y)/(2*Math.hypot(s.x-o.x,s.y-o.y));H[i][i]+=h/2;H[j][j]+=h/2;H[i][j]-=h/2;H[j][i]-=h/2}}
      // 固定最后一个，解 n-1 元方程（乔列斯基）
      const m=n-1,L=[],y=new Float64Array(m),d=new Float64Array(n);for(let i=0;i<m;i++){L.push(new Float64Array(m));for(let j=0;j<=i;j++){let v=H[i][j]+(i===j?1e-9:0);for(let k=0;k<j;k++)v-=L[i][k]*L[j][k];L[i][j]=i===j?Math.sqrt(Math.max(v,1e-12)):v/L[j][j]}let v=r[i];for(let k=0;k<i;k++)v-=L[i][k]*y[k];y[i]=v/L[i][i]}
      for(let i=m-1;i>=0;i--){let v=y[i];for(let k=i+1;k<m;k++)v-=L[k][i]*d[k];d[i]=v/L[i][i]}
      const w0=S.map(s=>s.w);let f=1,ok=false,e2=err;for(let k=0;k<26;k++){for(let i=0;i<n;i++)S[i].w=w0[i]+f*d[i];diagram(S,poly);e2=norm();if(mina()>=eps&&e2<=(1-f*.25)*err){ok=true;break}f*=.5}
      if(!ok){for(let i=0;i<n;i++)S[i].w=w0[i];diagram(S,poly);break}
      err=e2}
    let m=0;for(const s of S)m+=s.w;m/=n;for(const s of S)s.w-=m;return err}
  // 走 it 轮：各点向自己那一格的重心挪一步（home 是回老家的拉力），再把面积解准
  function relax(S,poly,it,move,home){
    const A=Math.abs(area(poly)),c0=centroid(poly);
    if(S.length===1){S[0].poly=poly.map(p=>({x:p.x,y:p.y,k:-1}));S[0].a=A;S[0].x=c0.x;S[0].y=c0.y;S[0].w=0;return 0}
    let z=0;for(const s of S)z+=s.t;for(const s of S)s.t/=z;
    const fix=()=>{for(const s of S)for(let k=0;k<20&&!inside(poly,s.x,s.y);k++){s.x+=(c0.x-s.x)*.2;s.y+=(c0.y-s.y)*.2}
      for(let q=0;q<4;q++)for(let i=0;i<S.length;i++)for(let j=0;j<i;j++){const u=S[i],v=S[j],d=Math.hypot(u.x-v.x,u.y-v.y);if(d<.5){const g=i*2.4+j;u.x+=.6*Math.cos(g);u.y+=.6*Math.sin(g);if(!inside(poly,u.x,u.y)){u.x+=(c0.x-u.x)*.1;u.y+=(c0.y-u.y)*.1}}}};
    fix();let err=newton(S,poly,A,40);
    for(let q=0;q<it;q++){for(const s of S)if(s.poly.length){const c=centroid(s.poly);s.x+=(c.x-s.x)*move+(home?(s.hx-s.x)*home:0);s.y+=(c.y-s.y)*move+(home?(s.hy-s.y)*home:0)}fix();err=newton(S,poly,A,40)}
    return err}
  // 面积不变的弯曲
  const mk=(amp,seed)=>{const K=[];const r=i=>{const v=Math.sin(seed*91.7+i*47.3)*43758.5;return v-Math.floor(v)};
    [[.0105,1],[.023,.5],[.047,.26],[.098,.13]].forEach(([f,a],i)=>{K.push([f*(.9+.3*r(i)),amp*a,r(i+9)*6.28,0],[f*(.9+.3*r(i+20)),amp*a,r(i+30)*6.28,1])});
    return{f:(x,y)=>{for(const[f,a,p,q]of K){if(q)y+=a*Math.sin(f*x+p);else x+=a*Math.sin(f*y+p)}return[x,y]},
      inv:(x,y)=>{for(let i=K.length-1;i>=0;i--){const[f,a,p,q]=K[i];if(q)y-=a*Math.sin(f*x+p);else x-=a*Math.sin(f*y+p)}return[x,y]}}};
  // 弯曲后的路径点，角磨圆
  function path(P,W,r,seg){
    const n=P.length,O=[];if(n<3)return O;const add=(x,y)=>{const q=W.f(x,y);O.push(q[0],q[1])};
    for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];
      const l1=Math.hypot(a.x-b.x,a.y-b.y)||1e-6,l2=Math.hypot(c.x-b.x,c.y-b.y)||1e-6,r1=Math.min(r,l1*.45),r2=Math.min(r,l2*.45);
      const p={x:b.x+(a.x-b.x)*r1/l1,y:b.y+(a.y-b.y)*r1/l1},q={x:b.x+(c.x-b.x)*r2/l2,y:b.y+(c.y-b.y)*r2/l2};
      if(r>0)for(let t=0;t<=3;t++){const u=t/3,v=1-u;add(v*v*p.x+2*u*v*b.x+u*u*q.x,v*v*p.y+2*u*v*b.y+u*u*q.y)}else add(b.x,b.y);
      const l3=Math.min(r,l2*.45),e={x:c.x+(b.x-c.x)*l3/l2,y:c.y+(b.y-c.y)*l3/l2},m=Math.floor(Math.hypot(e.x-q.x,e.y-q.y)/seg);
      for(let t=1;t<m;t++)add(q.x+(e.x-q.x)*t/m,q.y+(e.y-q.y)*t/m)}
    return O}
  function land(w,h,e=2.5,n=72,m=.04){const P=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);P.push({x:w/2+(w/2)*(1-m)*Math.sign(c)*Math.abs(c)**(2/e),y:h/2+(h/2)*(1-m)*Math.sign(s)*Math.abs(s)**(2/e)})}return P}
  // 两层：国 → 城。goal(国份额数组, 城份额)；tick() 走一帧
  function make(w,h,nations,cells,o={}){
    const L=land(w,h,o.exp||2.5),A=Math.abs(area(L)),W=mk(o.amp||9,o.seed||3),EPS=o.eps||4e-5;
    const N=nations.map((n,i)=>({i,id:n.id,x:n.x*w,y:n.y*h,hx:n.x*w,hy:n.y*h,w:0,t:0,on:false,C:[]}));
    const C=cells.map((c,i)=>{const n=N.find(q=>q.id===c.g),k=n.C.length,ang=k*2.39996,r=Math.sqrt(k+.5)*6;const s={i,n,x:n.x+Math.cos(ang)*r,y:n.y+Math.sin(ang)*r,w:0,t:0,cur:0,from:0,to:0,on:false};n.C.push(s);return s});
    let T=1,dur=1,t0=0,settle=0;
    function set(v,ms){const s=v.reduce((a,b)=>a+b,0)||1;C.forEach((c,i)=>{c.from=c.cur;c.to=v[i]/s});dur=ms;t0=performance.now();T=0;if(!ms){T=1;C.forEach(c=>c.cur=c.to);solve(30)}settle=ms?26:6}
    const ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;
    function solve(it){
      for(const n of N){n.t=0;for(const c of n.C){n.t+=c.cur}}
      const S=N.filter(n=>n.t>EPS);let s=0;S.forEach(n=>s+=n.t);S.forEach(n=>n.t/=s);
      N.forEach(n=>{const was=n.on;n.on=n.t>EPS&&S.includes(n);if(n.on&&!was){n.x=n.hx;n.y=n.hy;n.w=0}if(!n.on)n.poly=[]});
      let e=relax(S,L,it,.35,.05);
      for(const n of N){if(!n.on){n.C.forEach(c=>{c.on=false;c.poly=[]});continue}
        const c=centroid(n.poly),a=Math.abs(area(n.poly)),k=n.pa?Math.sqrt(a/n.pa):1;
        for(const q of n.C){if(n.pc){q.x=c.x+(q.x-n.pc.x)*k;q.y=c.y+(q.y-n.pc.y)*k;q.w*=k*k}else{q.x+=c.x-n.hx;q.y+=c.y-n.hy}}
        n.pc=c;n.pa=a;let m=0;for(const q of n.C)m+=q.cur;let fresh=false;const Q=n.C.filter(q=>q.cur>EPS&&q.cur/m>(o.min||4e-4));let z=0;Q.forEach(q=>z+=q.cur);
        n.C.forEach(q=>{const on=Q.includes(q);if(on&&!q.on)fresh=true;q.on=on;if(on)q.t=q.cur/z;else q.poly=[]});
        
        e=Math.max(e,relax(Q,n.poly,fresh?Math.max(it,3):it,.3,0)*a/A)}
      return e}
    function tick(now){if(T<1){T=Math.min(1,(now-t0)/dur);const u=ease(Math.max(0,T));C.forEach(c=>c.cur=c.from+(c.to-c.from)*u);solve(1);return true}
      if(settle>0){settle--;solve(1);return true}return false}
    const at=(x,y)=>{const[u,v]=W.inv(x,y);for(const n of N)if(n.on&&inside(n.poly,u,v))for(const c of n.C)if(c.on&&c.poly.length&&inside(c.poly,u,v))return c;return null};
    return{N,C,L,W,A,set,tick,at,w,h,solve,busy:()=>T<1||settle>0}}
  const inr=(P,x,y)=>{let r=1e9;for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(b.x-a.x,b.y-a.y);if(l<1e-6)continue;r=Math.min(r,((b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x))/l)}return r};
  // 在重心附近找离边最远的点
  function pole(P){let c=centroid(P),b={x:c.x,y:c.y,r:inr(P,c.x,c.y)},s=Math.sqrt(Math.abs(area(P)))*.25;for(let k=0;k<4;k++){const o=b;for(let i=0;i<8;i++){const x=o.x+Math.cos(i*.785)*s,y=o.y+Math.sin(i*.785)*s,r=inr(P,x,y);if(r>b.r+.2)b={x,y,r}}s*=.5}return b}
  // 过点(x,y)的水平可用宽度
  const span=(P,x,y,h)=>{let lo=-1e9,hi=1e9;for(const yy of[y-h/2,y+h/2]){for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n];if((a.y-yy)*(b.y-yy)<0){const X=a.x+(b.x-a.x)*(yy-a.y)/(b.y-a.y);if(X<=x)lo=Math.max(lo,X);else hi=Math.min(hi,X)}}if(yy<Math.min(...P.map(p=>p.y))||yy>Math.max(...P.map(p=>p.y)))return[0,0]}return[lo,hi]};
  return{relax,make,path,area,centroid,pole,inside,span,inr}
})();
if(typeof module!=='undefined')module.exports=Atlas;
