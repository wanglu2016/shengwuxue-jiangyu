"""补 taxa.py 漏掉的：换名字再查。"""
import json,urllib.parse
from common import get,eu
C='https://api.checklistbank.org/dataset/3LR/';W=[(a,a+4) for a in range(1950,2025,5)]+[(2025,2026)];out={'col':{},'mesh':{}}
for n in 'Trombidiformes Sarcoptiformes Mesostigmata Ixodida Holothyrida Opilioacarida Parasitiformes Acariformes Microsporidia Microsporea Bacillariophyceae Ochrophyta Phaeophyceae Rhodophyta Florideophyceae Chlorophyta Chlorophyceae Ulvophyceae Trebouxiophyceae Euglenozoa Euglenophyceae Kinetoplastea Myzozoa Dinophyceae Dinoflagellata Oomycota Peronosporea Lacertilia Sauria Mus Biota Eukaryota Animalia Plantae Chromista Protozoa'.split():
    try:
        r=get(C+'nameusage/search?'+urllib.parse.urlencode(dict(q=n,content='SCIENTIFIC_NAME',type='EXACT',limit=8)))
        for x in r.get('result',[]):
            u=x['usage'];nm=u['name']['scientificName']
            if nm!=n or u['status'] not in('accepted','provisionally accepted'): continue
            c=[get(C+'nameusage/search?'+urllib.parse.urlencode([('TAXON_ID',x['id']),('rank','species'),('status','accepted'),('status','provisionally accepted'),('limit',0)]+e))['total'] for e in([],[('extinct','true')])]
            out['col'].setdefault(n,[]).append([u['name']['rank'],*c]);print(n,u['name']['rank'],c,flush=True)
    except Exception as e: print(n,repr(e)[:200])
M=dict(bacil='Firmicutes[mesh]',conifer='Pinaceae[mesh] OR Cupressaceae[mesh] OR Taxaceae[mesh] OR Araucariaceae[mesh] OR Podocarpaceae[mesh]',blatt='Cockroaches[mesh] OR Isoptera[mesh]',myria='Myriapoda[mesh] OR Chilopoda[mesh] OR Diplopoda[mesh]',salam='Urodela[mesh]',caec='Gymnophiona[mesh] OR caecilian*[ti]',squam='Lizards[mesh] OR Snakes[mesh]',foram='Foraminifera[mesh]',radio='Radiolaria[mesh] OR radiolaria*[ti]',crust='Crustacea[mesh]',cteno='Ctenophora[mesh]')
for k,t in M.items():
    r=eu('esearch',db='pubmed',term=t,retmax=0)['esearchresult'];out['mesh'][k]=dict(p=int(r['count']),tr=r['querytranslation'],py=[int(eu('esearch',db='pubmed',term=t,retmax=0,datetype='pdat',mindate=a,maxdate=b)['esearchresult']['count']) for a,b in W]);print(k,out['mesh'][k],flush=True)
json.dump(out,open('out/taxa2.json','w'),ensure_ascii=False,indent=0)
