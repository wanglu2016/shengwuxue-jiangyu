// 染色体 → 带 → 基因，三层加权沃罗诺伊图，离线算好。用法：node jiyin-layout.js 输入.json 输出.json
const A=require('./atlas.js'),fs=require('fs');const I=JSON.parse(fs.readFileSync(process.argv[2]));
let sd=12345;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
const cells=[];I.bands.forEach(b=>cells.push({g:b.c}));
const M=A.make(1000,1000,I.chr.map((c,i)=>({id:i,x:c.x,y:c.y})),cells,{exp:2,amp:13,seed:21,eps:1e-7,min:1e-6});
// 带沿染色体排：短臂头 → 长臂尾，给个初位
I.chr.forEach((c,ci)=>{const L=M.C.filter((_,i)=>I.bands[i].c===ci);L.forEach((q,k)=>{const a=(k/L.length-.5)*2.6;q.x=c.x*1000+Math.sin(a*2.1+ci)*26;q.y=c.y*1000+a*34})});
M.set(I.bands.map(b=>b.v),0);for(let k=0;k<5;k++)M.solve(30);
const tot=I.bands.reduce((a,b)=>a+b.v,0),out=[];let worst=0,emp=0;
const V=new Map(),VV=[],vid=(x,y)=>{const k=Math.round(x*200)+','+Math.round(y*200);let i=V.get(k);if(i===undefined){i=VV.length;V.set(k,i);const q=M.W.f(x,y);VV.push(q)}return i};
I.bands.forEach((b,bi)=>{const P=M.C[bi].poly,g=b.g;if(!P||P.length<3){g.forEach(()=>{out.push([]);emp++});return}const c=A.centroid(P),ar=Math.abs(A.area(P)),s=Math.sqrt(ar)*.32;
  const S=g.map((v,i)=>{let x,y,k=0;do{const a=R()*6.283,r=Math.sqrt(R())*s*(1+k*.0);x=c.x+r*Math.cos(a);y=c.y+r*Math.sin(a)}while(!A.inside(P,x,y)&&k++<50);return{x,y,w:0,t:v,poly:[],a:0}});
  const n=S.length;let e=1;
  // 先一样大，再慢慢过渡到真实大小，免得一开始就有空格
  const t1=g.slice(),m=t1.reduce((a,x)=>a+x,0)/n;for(const u of n<3?[1]:[0,.35,.65,.85,1]){S.forEach((q,i)=>q.t=Math.exp((1-u)*Math.log(m)+u*Math.log(t1[i])));e=A.relax(S,P,n>400?2:n>150?4:8,u===1?.15:.45,0)}
  worst=Math.max(worst,e);if(e>.02)console.log('不准',b.id,n,e.toFixed(3));
  S.forEach(q=>{if(!q.poly||q.poly.length<3){out.push([]);emp++;return}const o=[];for(const p of q.poly){const i=vid(p.x,p.y);if(o[o.length-1]!==i)o.push(i)}if(o[0]===o[o.length-1])o.pop();out.push(o.length>2?o:[]);if(o.length<3)emp++})});
console.log('最大相对误差',worst.toFixed(4),'空',emp,'顶点',VV.length);
fs.writeFileSync(process.argv[3],JSON.stringify({v:VV.map(q=>[+q[0].toFixed(3),+q[1].toFixed(3)]),c:out}));
