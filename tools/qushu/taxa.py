"""各类生物：已命名种数（生命目录）、论文数（PubMed 主题词）、基因组数（NCBI）。"""
import json,urllib.parse,time
from common import get,eu
T=[l.rstrip('\n').split('|') for l in open('data/taxa.txt',encoding='utf8') if l[0]!='#' and l.strip()]
C='https://api.checklistbank.org/dataset/3LR/';W=[(a,a+4) for a in range(1950,2025,5)]+[(2025,2026)];out={}
try: out['_col']=get(C[:-1])
except Exception as e: print(e)
def col(spec):
    names,ranks=spec.split('@')
    for n in names.split('/'):
        for rk in ranks.split('/'):
            for st in ('accepted','provisionally accepted'):
                q=urllib.parse.urlencode(dict(q=n,content='SCIENTIFIC_NAME',type='EXACT',rank=rk.lower(),status=st,limit=5))
                try: r=get(C+'nameusage/search?'+q)
                except Exception as e: print('COL',n,e);continue
                for x in r.get('result',[]):
                    u=x.get('usage',x);nm=u.get('name',{}).get('scientificName') or u.get('label')
                    if nm==n: return x.get('id') or u.get('id'),nm,rk
    return None
def cnt(i,**k):
    q=urllib.parse.urlencode([('TAXON_ID',i),('rank','species'),('status','accepted'),('status','provisionally accepted'),('limit',0)]+list(k.items()))
    return get(C+'nameusage/search?'+q)['total']
for g,i,zh,spec,mesh,ncbi,ch in T:
    o=out[i]=dict(zh=zh)
    try:
        c=col(spec);o['col']=c
        if c: o['n']=cnt(c[0]);o['ext']=cnt(c[0],extinct='true')
    except Exception as e: o['colerr']=repr(e)[:200]
    try:
        r=eu('esearch',db='pubmed',term=f'"{mesh}"[mesh]',retmax=0)['esearchresult'];o['p']=int(r['count']);o['tr']=r.get('querytranslation');o['err']=r.get('errorlist')
        o['py']=[int(eu('esearch',db='pubmed',term=f'"{mesh}"[mesh]',retmax=0,datetype='pdat',mindate=a,maxdate=b)['esearchresult']['count']) for a,b in W]
    except Exception as e: o['perr']=repr(e)[:200]
    try:
        r=eu('esearch',db='taxonomy',term=f'"{ncbi}"[Scientific Name]')['esearchresult']['idlist'];o['tax']=r
        if r:
            o['g']=int(eu('esearch',db='assembly',term=f'txid{r[0]}[Organism:exp] AND "latest"[filter]',retmax=0)['esearchresult']['count'])
            o['gs']=int(eu('esearch',db='taxonomy',term=f'txid{r[0]}[Subtree] AND species[Rank] AND "taxonomy assembly"[Filter]',retmax=0)['esearchresult']['count'])
    except Exception as e: o['gerr']=repr(e)[:200]
    print(i,o.get('col'),o.get('n'),o.get('p'),o.get('g'),o.get('gs'),flush=True)
out['_all']=[int(eu('esearch',db='pubmed',term='all[sb]',retmax=0,datetype='pdat',mindate=a,maxdate=b)['esearchresult']['count']) for a,b in W];out['_w']=W
json.dump(out,open('out/taxa.json','w'),ensure_ascii=False,indent=0)
# 模式生物逐年
M=['Mice','Rats','Humans','Drosophila','Caenorhabditis elegans','Zebrafish','Arabidopsis','Escherichia coli','Saccharomyces cerevisiae','Dogs','Cats','Rabbits','Guinea Pigs','Xenopus','Chickens','Rana pipiens','Rana catesbeiana','Haplorhini','Swine','Cattle','Neurospora','Bacteriophages','Sea Urchins','Pisum sativum','Zea mays','Oryza','Aplysia','Decapodiformes','Tetrahymena','Hydra','Planarians','Ambystoma mexicanum','Bees','Songbirds','Organoids','Bacillus subtilis','Schizosaccharomyces','Dictyostelium','Cyanobacteria','Sheep'];Q={}
for m in M:
    try: Q[m]=[int(eu('esearch',db='pubmed',term=f'"{m}"[mesh]',retmax=0,datetype='pdat',mindate=y,maxdate=y)['esearchresult']['count']) for y in range(1950,2027,2)]
    except Exception as e: print(m,e)
    print(m,flush=True)
json.dump(Q,open('out/models.json','w'))
