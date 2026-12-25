"""人类基因：每个基因每年有多少篇论文（按篇中基因数分摊），位置，全名。"""
import gzip,io,csv,json,collections,urllib.request,time
from common import get
F='https://ftp.ncbi.nlm.nih.gov/gene/DATA/'
g=gzip.decompress(get(F+'GENE_INFO/Mammalia/Homo_sapiens.gene_info.gz',raw=True)).decode()
R=csv.DictReader(io.StringIO(g),delimiter='\t');info={}
for r in R:
    if r['#tax_id']=='9606': info[int(r['GeneID'])]=dict(s=r['Symbol'],n=r['description'],c=r['chromosome'],m=r['map_location'],t=r['type_of_gene'],a=r['Synonyms'],d=r['dbXrefs'])
print(len(info),'个基因')
urllib.request.urlretrieve(F+'gene2pubmed.gz','g2p.gz');P=collections.defaultdict(list)
with gzip.open('g2p.gz','rt') as f:
    next(f)
    for l in f:
        t,a,b=l.split('\t')
        if t=='9606': P[int(b)].append(int(a))
print(len(P),'篇论文')
ids=sorted(P);Y={}
# 论文的年份：按月向 PubMed 要“和基因有联系、讲人的”编号，一次最多一万条，多了再按收录日期切开
from common import eu
def ask(term):
    r=eu('esearch',db='pubmed',term=term,retmax=9999)['esearchresult'];return int(r['count']),[int(x) for x in r['idlist']]
def grab(y,lo,hi,extra=''):
    t=f'"pubmed gene"[Filter] AND humans[mesh] AND {lo}:{hi}[pdat]{extra}';c,L=ask(t)
    if c<=9999: 
        for i in L: Y.setdefault(i,y)
        return c
    n=0;q=[(y-3,1,y-1,12)]+[(y,m,y,m) for m in range(1,13)]+[(y+1,1,y+6,12)]
    for a,m1,b,m2 in q:
        c,L=ask(t+f' AND {a}/{m1:02d}:{b}/{m2:02d}[edat]');n+=len(L)
        for i in L: Y.setdefault(i,y)
    return n
for y in range(1950,1980): grab(y,y,y)
for y in range(1980,2027):
    n=sum(grab(y,f'{y}/{m:02d}',f'{y}/{m:02d}') for m in range(1,13));print(y,n,len(Y),flush=True)
print('直接查到',len([p for p in ids if p in Y]),'/',len(ids))
# 没标“人”的（多是最近两年、还没编目的）：编号大体按时间排，取前后各 15 个已知编号的中位数
import bisect,statistics
known=sorted(p for p in ids if p in Y);ky=[Y[p] for p in known];est=0
for p in ids:
    if p not in Y:
        i=bisect.bisect(known,p);w=ky[max(0,i-15):i+15]
        if w: Y[p]=int(statistics.median(w));est+=1
print('按编号估的',est)
import pickle
# 每基因每年：篇数、分摊篇数；多于 50 个基因的论文不算（大规模筛查）
N=collections.defaultdict(lambda:collections.defaultdict(lambda:[0,0.0]));big=0;hist=collections.Counter()
for p,G in P.items():
    G=set(G);hist[min(len(G),1000)]+=1;y=Y.get(p,0)
    if len(G)>50: big+=1;continue
    for x in G: N[x][y][0]+=1;N[x][y][1]+=1/len(G)
print('剔除',big)
U='https://hgdownload.soe.ucsc.edu/goldenPath/hg38/database/ncbiRefSeqCurated.txt.gz';pos={}
for l in gzip.decompress(get(U,raw=True)).decode().splitlines():
    f=l.split('\t');c,s,a,b,n=f[2],f[3],int(f[4]),int(f[5]),f[12]
    if '_' in c: continue
    if n not in pos or b-a>pos[n][2]-pos[n][1]: pos[n]=[c[3:],a,b,s]
out=[]
for i,d in info.items():
    if d['t']!='protein-coding' and i not in N: continue
    out.append([i,d['s'],d['n'],d['c'],d['t'],d['a'],pos.get(d['s']),{y:[v[0],round(v[1],3)] for y,v in sorted(N[i].items())},d['d']])
json.dump(dict(genes=out,papers=len(P),big=big,hist=dict(hist),noyear=len([p for p in ids if p not in Y])),gzip.open('out/genes.json.gz','wt'),ensure_ascii=False,separators=(',',':'))
# 首次出现同一年的论文总数
T=collections.Counter(Y.get(p,0) for p in ids);json.dump(T,open('out/genes_total.json','w'))
