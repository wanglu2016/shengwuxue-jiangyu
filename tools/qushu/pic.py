"""剪影：PhyloPic，只取不需署名的（公有领域、CC0），矢量。第二批，补 phylopic.py 没取到的。"""
import json,re,urllib.parse
from common import get
A='https://api.phylopic.org';H={'Accept':'application/vnd.phylopic.v2+json'}
r=get(A+'/',h=H);b=r['build'];print('build',b);out={};import os;os.makedirs('out/phylopic',exist_ok=True)
L=json.load(open('tools/qushu/pic2.json'))
for k,names in L.items():
    for n in names:
        try:
            q=get(f'{A}/nodes?build={b}&page=0&filter_name={urllib.parse.quote(n.lower())}&embed_items=true',h=H);it=q['_embedded']['items']
            if not it: continue
            u=it[0]['uuid'];q=get(f'{A}/images?build={b}&page=0&filter_clade={u}&filter_license_by=false&filter_license_nc=false&filter_license_sa=false&embed_items=true',h=H);im=q['_embedded']['items']
            got=0
            for x in im[:5]:
                v=x['_links'].get('vectorFile');
                if not v: continue
                s=get(v['href'],raw=True);
                if len(s)>90000: continue
                f=f'{k}-{got}.svg';open('out/phylopic/'+f,'wb').write(s);got+=1
                out.setdefault(k,[]).append(dict(f=f,node=n,uuid=x['uuid'],lic=x['_links']['license']['href'],by=x.get('attribution'),specific=x['_links'].get('specificNode',{}).get('title'),n=len(s)))
            if got: break
        except Exception as e: print(k,n,repr(e)[:150])
    print(k,[(a['specific'],a['n']) for a in out.get(k,[])],flush=True)
json.dump(out,open('out/phylopic/index.json','w'),ensure_ascii=False,indent=0)
