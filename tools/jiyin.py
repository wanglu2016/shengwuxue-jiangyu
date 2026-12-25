"""“基因”：人的两万个蛋白编码基因，按论文数和按个数各排一张。用法：python3 tools/jiyin.py <raw 目录>
论文数按篇中基因数分摊；一次列出五十个以上基因的论文不算。没有论文的基因也给了 0.35 篇那么大的地。"""
import sys,os,json,gzip,re,subprocess,base64,zlib,csv,numpy as np
from collections import defaultdict
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W=sys.argv[1]
J=json.load(gzip.open(W+'/genes/out/genes.json.gz','rt'));G=[g for g in J['genes'] if g[4]=='protein-coding' and g[3] not in('-','Un','')]
CH=[str(i) for i in range(1,23)]+['X','Y','MT']
for g in G: g[3]=g[3].split('|')[0]
LOC=json.load(open(W+'/loc/out/loc.json'));CB=defaultdict(list)
for l in open(W+'/loc/out/cytoBand.txt'):
    c,a,b,n,_=l.rstrip('\n').split('\t');c=c[3:].replace('M','MT')
    if c in CH and n: CB[c].append((int(a),int(b),n))
for c in CB: CB[c].sort()
def band(g):
    c=g[3]
    if c=='MT': return 'MT'
    if g[6]:
        p=(g[6][1]+g[6][2])//2
        for a,b,n in CB[c]:
            if a<=p<b: return n
    m=re.match(r'^(?:\d+|X|Y)([pq]\d*(?:\.\d+)?)',LOC.get(str(g[0]),''))
    if m:
        for a,b,n in CB[c]:
            if n.startswith(m.group(1)): return n
    return '?'
for g in G: g.append(band(g))
print(len(G),'基因；没有带位',sum(g[9]=='?' for g in G))
tot=np.array([sum(v[1] for v in g[7].values()) for g in G]);raw=np.array([sum(v[0] for v in g[7].values()) for g in G]);order={c:i for i,c in enumerate(CH)};bo={(c,n):i for c in CB for i,(a,b,n) in enumerate(CB[c])}
ix=sorted(range(len(G)),key=lambda i:(order[G[i][3]],bo.get((G[i][3],G[i][9]),999),G[i][6][1] if G[i][6] else 1e12));G=[G[i] for i in ix];tot=tot[ix];raw=raw[ix]
# 染色体在核里的位置：基因密的靠里，稀的靠边（真的细胞核大体也是这样）
ln={c:CB[c][-1][1] if CB.get(c) else 16569 for c in CH};ng={c:sum(g[3]==c for g in G) for c in CH};den={c:ng[c]/ln[c]*1e6 for c in CH};den['MT']=0;rk=sorted(CH,key=lambda c:-den[c]);pos={}
for i,c in enumerate(rk):
    r=.44*np.sqrt((i+.35)/len(rk));a=i*2.39996+.6;pos[c]=(.5+r*np.cos(a),.5+r*np.sin(a))
os.makedirs(R+'/work',exist_ok=True)
def layout(name,val):
    bands=[];cur=None
    for g,v in zip(G,val):
        k=(g[3],g[9])
        if k!=cur: bands.append(dict(id=''.join(k),c=order[g[3]],g=[]));cur=k
        bands[-1]['g'].append(round(float(v),4))
    for b in bands: b['v']=sum(b['g'])
    json.dump(dict(chr=[dict(x=pos[c][0],y=pos[c][1]) for c in CH],bands=bands),open(f'{R}/work/jy-{name}.json','w'))
    subprocess.run(['node',R+'/tools/jiyin-layout.js',f'{R}/work/jy-{name}.json',f'{R}/work/jy-{name}-out.json'],check=True);return json.load(open(f'{R}/work/jy-{name}-out.json')),bands
LA,BA=layout('p',np.maximum(tot,.35));LB,_=layout('n',np.ones(len(G)))
# —— 打包 ——
Y0,Y1=1975,2025;NY=Y1-Y0+1;n=len(G);cnt=np.zeros((n,NY),int)
for i,g in enumerate(G):
    for y,v in g[7].items(): cnt[i,min(max(int(y),Y0),Y1)-Y0]+=v[0]
ytot=np.zeros(NY)
for i,g in enumerate(G):
    for y,v in g[7].items(): ytot[min(max(int(y),Y0),Y1)-Y0]+=v[1]
T=json.load(open(W+'/genes/out/genes_total.json'));yp=[sum(v for k,v in T.items() if min(max(int(k),Y0),Y1)==y and k!='0') for y in range(Y0,Y1+1)]
def mesh(L):
    V=np.array(L['v']);C=L['c'];V=np.clip(np.round((V-500)*62),-32767,32767).astype('<i2');lens=np.array([min(len(c),255) for c in C],'u1');ids=np.array([v for c in C for v in c],'<u4');d=np.diff(ids.astype('i8'),prepend=0).astype('<i4')
    b=V[:,0].tobytes(),V[:,1].tobytes(),lens.tobytes(),d.tobytes();return b,len(V),len(ids)
def split(b,k):   # 字节平面，好压
    a=np.frombuffer(b,'u1').reshape(-1,k);return a.T.tobytes()
B=[];S=[]
for L in(LA,LB):
    (x,y,l,d),nv,ni=mesh(L)
    dx=np.diff(np.frombuffer(x,'<i2').astype('i4'),prepend=0).astype('<i2').tobytes();dy=np.diff(np.frombuffer(y,'<i2').astype('i4'),prepend=0).astype('<i2').tobytes()
    B+=[split(dx,2),split(dy,2),l,split(d,4)];S.append([nv,ni])
names='\n'.join(g[1] for g in G);desc='\n'.join(g[2] for g in G);al='\n'.join('|'.join([a for a in g[5].split('|') if a!='-'][:8]) if t>=60 else '' for g,t in zip(G,raw))
c16=cnt.astype('<u2');B+=[split(c16.T.tobytes(),2),names.encode(),desc.encode(),al.encode(),np.array([order[g[3]] for g in G],'u1').tobytes(),split(np.array([g[6][1]+1 if g[6] else 0 for g in G],'<u4').tobytes(),4),split(np.array([g[6][2]-g[6][1] if g[6] else 0 for g in G],'<u4').tobytes(),4),split(np.array([g[0] for g in G],'<u4').tobytes(),4),split(np.round(tot*4).astype('<u2').tobytes(),2)]
bl=[];
for g in G:
    if not bl or bl[-1][0]!=order[g[3]] or bl[-1][1]!=g[9]: bl.append([order[g[3]],g[9],0])
    bl[-1][2]+=1
zh={}
for l in open(R+'/data/jiyin.txt',encoding='utf8'):
    a,b,c=l.rstrip('\n').split('|');zh[a]=[b,c]
rs=[l.rstrip('\n').split('|') for l in open(R+'/data/ranseti.txt',encoding='utf8')]
z=zlib.compressobj(9,zlib.DEFLATED,-15,9);q=z.compress(b''.join(B))+z.flush();print('压缩',len(q)//1024,'KB',[len(b)//1024 for b in B])
js=dict(n=n,y=[Y0,Y1],len=[len(b) for b in B],m=S,ch=[[c,ng[c],ln[c],t] for c,(_,t) in zip(CH,rs)],bl=bl,zh=zh,yt=[round(v) for v in ytot],yp=yp,papers=J['papers'],big=J['big'],b=base64.b64encode(q).decode())
open(R+'/assets/d-jiyin.js','w',encoding='utf8').write('window.JY='+json.dumps(js,ensure_ascii=False,separators=(',',':'))+';\n');print(os.path.getsize(R+'/assets/d-jiyin.js')//1024,'KB')
with open(R+'/data/jiyin.csv','w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f);w.writerow(['基因','全名','染色体','带','起点','长度','论文数','论文数（分摊）','NCBI 编号'])
    for g,a,b in sorted(zip(G,raw,tot),key=lambda x:-x[2]): w.writerow([g[1],g[2],g[3],g[9],g[6][1]+1 if g[6] else '',g[6][2]-g[6][1] if g[6] else '',int(a),round(float(b),1),g[0]])
