"""化石属：古生物学数据库里全部有效的属，首现、末现、归属。另取动物寿命表 AnAge。"""
from common import get
P='https://paleobiodb.org/data1.2/'
for b in ('Metazoa','Plantae','Protista','Life'):
    try:
        d=get(P+f'taxa/list.csv?base_name={b}&rank=genus&taxon_status=valid&show=app,class,attr,ecospace,size&limit=all',raw=True);open(f'out/pbdb_{b}.csv','wb').write(d);print(b,len(d),d[:300])
    except Exception as e: print(b,e)
try: open('out/intervals.csv','wb').write(get(P+'intervals/list.csv?scale=1',raw=True))
except Exception as e: print(e)
for u,n in (('https://genomics.senescence.info/species/dataset.zip','anage.zip'),('http://genomics.senescence.info/species/dataset.zip','anage.zip')):
    try: open('out/'+n,'wb').write(get(u,raw=True,tries=2));print('AnAge ok');break
    except Exception as e: print(e)
