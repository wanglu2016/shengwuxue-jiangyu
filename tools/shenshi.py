"""化石属 → 一属一粒晶体。用法：python3 tools/shenshi.py <pbdb 目录>
输入是古生物学数据库的属表（tools/qushu/pbdb.py 取得），写 assets/d-shenshi.js 与 data/huashi.csv。"""
import sys,os,json,subprocess,base64,zlib,numpy as np,pandas as pd
os.makedirs(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+"/work",exist_ok=True)
from scipy.spatial import cKDTree
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=sys.argv[1];rng=np.random.default_rng(3)
d=pd.concat([pd.read_csv(f'{P}/pbdb_{b}.csv',low_memory=False) for b in('Metazoa','Plantae','Life')])
d=d[d.taxon_no==d.accepted_no].drop_duplicates('accepted_no');d=d[(d.n_occs>0)&d.firstapp_max_ma.notna()].copy()
for c in('kingdom','phylum','class','order','family'): d[c]=d[c].fillna('').str.replace(r'^NO_.*','',regex=True)
G=[('tri','三叶虫','Trilobita',.13,.42),('cru','甲壳、鲎与介形虫','Crustacea',.24,.66),('ins','昆虫','Insecta',.80,.30),('ara','蜘蛛与蜈蚣','Arachnida, Myriapoda',.93,.53),('bra','腕足动物','Brachiopoda',.20,.24),('bry','苔藓虫','Bryozoa',.09,.58),('cor','珊瑚与水母','Cnidaria',.27,.12),('spo','海绵与古杯','Porifera',.40,.05),('cri','海百合等','Crinoidea, Blastoidea',.13,.73),('ech','海胆与海星','Echinoidea, Asteroidea',.24,.86),('biv','双壳贝','Bivalvia',.34,.55),('gas','螺','Gastropoda',.36,.76),('cep','菊石与乌贼','Cephalopoda',.37,.32),('mol','别的软体','Mollusca',.33,.92),('gra','笔石','Graptolithina',.44,.17),('con','牙形石','Conodonta',.50,.10),('arm','甲胄鱼与盾皮鱼','Placodermi, Ostracodermi',.52,.28),('sha','鲨与鳐','Chondrichthyes',.50,.42),('fis','硬骨鱼','Osteichthyes',.52,.58),('amp','两栖','Amphibia',.62,.53),('rep','龟、蜥、鳄、翼龙','Reptilia',.62,.68),('din','恐龙','Dinosauria',.71,.60),('bir','鸟','Aves',.80,.60),('mam','兽与它们的祖先','Mammalia',.80,.78),('flo','开花植物','Angiospermae',.62,.90),('pla','蕨与松柏','Pteridophyta, Gymnospermae',.60,.05),('mic','有孔虫与藻','Foraminifera, Algae',.48,.90),('oth','说不清的','incertae sedis',.68,.10)]
gi={g[0]:i for i,g in enumerate(G)}
def grp(r):
    p,c,k=r.phylum,r['class'],r.kingdom
    if p=='Arthropoda': return 'tri' if c=='Trilobita' else 'ins' if c in('Insecta','Collembola') else 'ara' if c in('Arachnida','Myriapoda','Chilopoda','Diplopoda','Symphyla','Pauropoda') else 'cru'
    if p=='Brachiopoda': return 'bra'
    if p=='Bryozoa': return 'bry'
    if p=='Cnidaria': return 'cor'
    if p=='Porifera': return 'spo'
    if p=='Echinodermata': return 'ech' if c in('Echinoidea','Asteroidea','Ophiuroidea','Holothuroidea') else 'cri'
    if p=='Mollusca': return {'Bivalvia':'biv','Gastropoda':'gas','Cephalopoda':'cep'}.get(c,'mol')
    if p=='Hyolitha': return 'mol'
    if p=='Hemichordata': return 'gra'
    if p=='Chordata':
        if c in('Mammalia','Synapsida'): return 'mam'
        if c=='Reptilia' and r.order in('Galliformes','Hesperornithiformes','Alexornithiformes','Cathayornithiformes','Yanornithiformes','Ichthyornithes','Jeholornithiformes','Eoenantiornithiformes','Colymbiformes'): return 'bir'
        if c=='Reptilia' and r.order=='Avetheropoda': return 'din'
        return {'Reptilia':'rep','Osteichthyes':'fis','Actinopterygii':'fis','Aves':'bir','Chondrichthyes':'sha','Amphibia':'amp','Ornithischia':'din','Saurischia':'din','Conodonta':'con'}.get(c,'arm' if c in('Placodermi','Pteraspidomorpha','Acanthodii','Osteostraci','Galeaspidomorphi','Thelodonti','Anaspida','Galeaspida','Pituriaspididae','Agnatha','Pteraspidomorphi','Cyclostomi','Petromyzontida','Myxini') else 'oth')
    if p in('Angiospermae','Magnoliophyta') or (p=='Spermatophyta' and c in('Magnoliopsida','Liliopsida')): return 'flo'
    if p in('Foraminifera','Radiozoa','Radiolaria','Dinozoa','Haptophyta','Ochrophyta','Rhodophyta','Chlorophyta','Charophyta','Cyanobacteria','Ciliophora','Acritarcha') or k=='Chromista': return 'mic'
    if k=='Plantae': return 'pla'
    return 'oth'
d['g']=d.apply(grp,axis=1)
CL={k:set(v) for k,v in json.load(open(os.path.dirname(P.rstrip('/'))+'/../clades/out/clades.json')).items()};no=d.accepted_no.astype(int);has=lambda *k:no.isin(set().union(*[CL[x] for x in k]))
tet=has('Tetrapoda');d.loc[tet,'g']='amp';d.loc[has('Reptilia','Sauropsida','Eureptilia','Parareptilia'),'g']='rep';d.loc[has('Synapsida'),'g']='mam';d.loc[has('Dinosauria'),'g']='din';d.loc[has('Avialae','Aves'),'g']='bir'
for k,v in (('Theropoda','Theropoda'),('Sauropodomorpha','Sauropodomorpha'),('Ornithischia','Ornithischia')): d.loc[has(k)&(d.g=='din'),'order']=v
d.loc[has('Synapsida')&~has('Mammaliaformes')&d.order.isin(['','Cotylosauria']),'order']='Synapsida';d.loc[(d.g=='rep')&d.order.isin(['Cotylosauria']),'order']='';d.loc[(d.g=='mam')&(d.order==''),'order']=np.where(has('Mammalia')[(d.g=='mam')&(d.order=='')],'Mammalia','Synapsida')
d.loc[d.order=='','class']=d.loc[d.order=='','class'].replace({'Osteichthyes':'','Reptilia':'','Saurischia':'','Ornithischia':''})
# 首现末现：记录的区间过宽（> 20 百万年）时取中点
f1,f2,l1,l2=[d[c].astype(float) for c in('firstapp_max_ma','firstapp_min_ma','lastapp_max_ma','lastapp_min_ma')]
d['F']=np.where(f1-f2>20,(f1+f2)/2,f1);d['L']=np.where(l1-l2>20,(l1+l2)/2,l2);d['ext']=d.is_extant.eq('extant');d.loc[d.ext,'L']=0
d=d[d.F<=640];d['L']=np.minimum(d.L,d.F)
d['o']=d.order.where(d.order!='',d['class'].where((d['class']!='')&~d.g.isin(['rep','amp','din','fis','bir']),''))
vc=d.groupby(['g','o']).size();small={k for k,v in vc.items() if v<14};d['o']=[ '' if (a,b) in small else b for a,b in zip(d.g,d.o)]
print(len(d),'属',d.ext.sum(),'今天还在');print(d.g.value_counts().to_string())
d[['accepted_name','g','class','order','family','F','L','ext','n_occs']].to_csv(R+'/data/huashi.csv',index=False)
ords=[];
for g in G:
    s=d[d.g==g[0]].groupby('o').size().sort_values(ascending=False)
    for o,k in s.items(): ords.append((g[0],o,int(k)))
json.dump(dict(n=[dict(id=g[0],x=g[3],y=g[4]) for g in G],c=[dict(g=a,v=k) for a,o,k in ords]),open(R+'/work/ss-in.json','w'))
subprocess.run(['node','-e','''
const A=require(process.argv[1]+"/tools/atlas.js"),fs=require("fs"),I=JSON.parse(fs.readFileSync(process.argv[1]+"/work/ss-in.json"));global.performance=global.performance||{now:Date.now};
const M=A.make(1000,1000,I.n,I.c,{exp:2,amp:11,seed:5});M.set(I.c.map(c=>c.v),0);for(let k=0;k<4;k++)M.solve(30);
fs.writeFileSync(process.argv[1]+"/work/ss-out.json",JSON.stringify({L:M.L,c:M.C.map(c=>({p:c.poly.map(q=>[q.x,q.y]),a:c.a,on:c.on})),n:M.N.map(n=>({p:n.poly.map(q=>[q.x,q.y])}))}));
// 弯曲
const J=JSON.parse(fs.readFileSync(process.argv[1]+"/work/ss-out.json"));console.log(J.c.filter(c=>!c.on).length,"没画出的目")''',R],check=True)
O=json.load(open(R+'/work/ss-out.json'))
def inpoly(P,X):
    P=np.array(P);ok=np.ones(len(X),bool);s=np.sign(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)];ok&=s*((b[0]-a[0])*(X[:,1]-a[1])-(b[1]-a[1])*(X[:,0]-a[0]))>=0
    return ok
def sample(P,m):
    P=np.array(P);c=P.mean(0);T=[(c,P[i],P[(i+1)%len(P)]) for i in range(len(P))];ar=np.array([abs(np.cross(np.r_[b-a,0],np.r_[e-a,0])[2]) for a,b,e in T]);k=rng.choice(len(T),m,p=ar/ar.sum());u=rng.random((m,2));w=u.sum(1)>1;u[w]=1-u[w];A=np.array([t[0] for t in T])[k];B=np.array([t[1] for t in T])[k];E=np.array([t[2] for t in T])[k];return A+(B-A)*u[:,:1]+(E-A)*u[:,1:]
rows=[];oi=0;out=[]
for i,(g,o,k) in enumerate(ords):
    p=O['c'][i]['p'];sub=d[(d.g==g)&(d.o==o)].sort_values(['F','L'],ascending=False)
    if len(p)<3: print('空',g,o,k);continue
    S=sample(p,max(400,k*36));X=S[rng.choice(len(S),k,replace=False)]
    for it in range(7):
        q=cKDTree(X).query(S)[1];n=np.bincount(q,minlength=k);sx=np.bincount(q,S[:,0],k);sy=np.bincount(q,S[:,1],k);ok=n>0;X[ok]=np.c_[sx[ok]/n[ok],sy[ok]/n[ok]]
    # 老的靠一边、新的靠另一边：沿主轴排，灭绝时一片片地暗
    c=X.mean(0);u=c-np.array([500,500]);u=u/(np.hypot(*u)+1e-9);order=np.argsort((X-c)@u+rng.normal(0,np.sqrt(O['c'][i]['a'])*.16,k));X=X[order[::-1]]
    rows.append(sub);out.append(np.c_[X,np.full(k,oi)]);oi+=1
D=pd.concat(rows);X=np.concatenate(out)
# 弯曲（面积不变）
K=[];rr=lambda i:(lambda v:v-np.floor(v))(np.sin(5*91.7+i*47.3)*43758.5)
for i,(f,a) in enumerate([(.0105,1),(.023,.5),(.047,.26)]): K+=[(f*(.9+.3*rr(i)),11*a,rr(i+9)*6.28,0),(f*(.9+.3*rr(i+20)),11*a,rr(i+30)*6.28,1)]
def warp(x,y):
    w=np.clip((500-np.hypot(x-500,y-500))/90,0,1)   # 边上不弯，保住圆
    for f,a,p,q in K:
        if q: y=y+w*a*np.sin(f*x+p)
        else: x=x+w*a*np.sin(f*y+p)
    return x,y
x,y=warp(X[:,0],X[:,1]);q=lambda v:np.clip(np.round(v/1000*65535),0,65535).astype('<u2')
F=np.round(D.F.values/640*65535).astype('<u2');L=np.round(D.L.values/640*65535).astype('<u2');L[D.ext.values]=0;L[(~D.ext.values)&(L==0)]=1
def delta(a): a=a.astype('i4');b=np.diff(a,prepend=0);return (b&65535).astype('<u2')
def planes(a): b=a.astype('<u2').tobytes();return b[::2]+b[1::2]
buf=[planes(delta(q(x))),planes(delta(q(y))),planes(delta(F)),planes(delta(L)),planes(delta(X[:,2].astype('<u2'))),'\n'.join(D.accepted_name).encode()]
co=zlib.compressobj(9,zlib.DEFLATED,-15,9);z=co.compress(b''.join(buf))+co.flush();print('压缩',len(z)//1024,'KB')
zh=dict(l.strip().split('=') for l in open(R+'/data/mingshi.txt',encoding='utf8') if '=' in l);have=set(D.accepted_name);print('名角里没有的：',[k for k in zh if k not in have]);zh={k:v for k,v in zh.items() if k in have}
OZ=[l.rstrip('\n').split('=') for l in open(R+'/data/mu.txt',encoding='utf8')] if os.path.exists(R+'/data/mu.txt') else [];oz=dict(OZ)
OL=[(a,o) for i,(a,o,k) in enumerate(ords) if len(O['c'][i]['p'])>2]
js=dict(n=len(D),len=[len(b) for b in buf],g=[[g[1],g[2]] for g in G],o=[[gi[a],o,oz.get(o,'')] for a,o in OL],zh=zh,b=base64.b64encode(z).decode())
open(R+'/assets/d-shenshi.js','w',encoding='utf8').write('window.SS='+json.dumps(js,ensure_ascii=False,separators=(',',':'))+';\n');print(os.path.getsize(R+'/assets/d-shenshi.js')//1024,'KB')
print('没有中文名的目：',[(o,k) for a,o,k in ords if o and o not in oz and k>=60])
