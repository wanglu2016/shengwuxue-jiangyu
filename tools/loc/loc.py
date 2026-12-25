"""基因的带位（map_location）和染色体带的坐标。"""
import gzip,json
from common import get
g=gzip.decompress(get('https://ftp.ncbi.nlm.nih.gov/gene/DATA/GENE_INFO/Mammalia/Homo_sapiens.gene_info.gz',raw=True)).decode().splitlines();h=g[0].split('\t');a,b,c=h.index('GeneID'),h.index('map_location'),h.index('type_of_gene')
json.dump({f[a]:f[b] for f in(l.split('\t') for l in g[1:]) if f[c]=='protein-coding'},open('out/loc.json','w'),separators=(',',':'))
open('out/cytoBand.txt','wb').write(gzip.decompress(get('https://hgdownload.soe.ucsc.edu/goldenPath/hg38/database/cytoBand.txt.gz',raw=True)))
