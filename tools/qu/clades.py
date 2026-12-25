"""四足动物在属表里的“纲”不可靠，按演化支另取一份名单。顺带取动物寿命表 AnAge。"""
import csv,io,json,os,re,urllib.request,time
os.makedirs('out',exist_ok=True);UA={'User-Agent':'Mozilla/5.0 (compatible; shengwuxue-jiangyu/1.0; +https://github.com/wanglu2016/shengwuxue-jiangyu)'}
def get(u):
    for i in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=180).read()
        except Exception as e: print(u[:110],e,flush=True);time.sleep(4*(i+1))
B=['Tetrapoda','Tetrapodomorpha','Sarcopterygii','Amphibia','Temnospondyli','Lepospondyli','Lissamphibia','Reptilia','Eureptilia','Parareptilia','Sauropsida','Synapsida','Therapsida','Mammaliaformes','Mammalia','Dinosauria','Theropoda','Sauropodomorpha','Ornithischia','Avialae','Aves','Pterosauria','Archosauria','Gnathostomata','Placodermi','Acanthodii','Chondrichthyes','Actinopterygii','Agnatha','Angiospermae','Eurypterida','Hominidae'];out={}
for b in B:
    d=get(f'https://paleobiodb.org/data1.2/taxa/list.csv?base_name={b}&rank=genus&taxon_status=valid&limit=all')
    if not d: continue
    r=[int(x['accepted_no']) for x in csv.DictReader(io.StringIO(d.decode('utf8','replace'))) if x.get('accepted_no')];out[b]=sorted(set(r));print(b,len(out[b]),flush=True)
json.dump(out,open('out/clades.json','w'))
for u in ('https://genomics.senescence.info/species/dataset.zip','https://genomics.senescence.info/species/anage_data.zip','https://web.archive.org/web/2024id_/https://genomics.senescence.info/species/dataset.zip'):
    d=get(u);print(u,len(d or b''),(d or b'')[:4])
    if d and d[:2]==b'PK': open('out/anage.zip','wb').write(d);break
h=get('https://genomics.senescence.info/download.html');print(re.findall(rb'href="([^"]*(?:zip|csv|txt)[^"]*)"',h or b'')[:20])
