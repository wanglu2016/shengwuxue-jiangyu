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
for i in range(0,len(ids),900):
    q=ids[i:i+900]
    try: r=get('https://icite.od.nih.gov/api/pubs?fl=pmid,year&limit=1000&pmids='+','.join(map(str,q)))
    except Exception as e: print('漏',i,e);continue
    for x in r['data']: Y[int(x['pmid'])]=int(x['year'])
    if i%90000==0: print(i,len(Y),flush=True)
    time.sleep(.1)
miss=[p for p in ids if p not in Y];print('没有年份的',len(miss))
from common import eu
for i in range(0,min(len(miss),60000),200):
    try: r=eu('esummary',db='pubmed',id=','.join(map(str,miss[i:i+200])))['result']
    except Exception as e: print('漏',e);continue
    for k in r.get('uids',[]):
        d=r[k].get('pubdate','')[:4]
        if d.isdigit(): Y[int(k)]=int(d)
print('最后没有年份',len([p for p in ids if p not in Y]))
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
