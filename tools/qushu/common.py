import time,json,urllib.request,urllib.parse,urllib.error,os,sys
UA={'User-Agent':'shengwuxue-jiangyu/1.0 (https://github.com/wanglu2016/shengwuxue-jiangyu; educational map)'}
os.makedirs('out',exist_ok=True)
def get(u,data=None,tries=7,raw=False,h={}):
    for i in range(tries):
        try:
            r=urllib.request.Request(u,data=urllib.parse.urlencode(data).encode() if data else None,headers={**UA,**h})
            b=urllib.request.urlopen(r,timeout=120).read();return b if raw else json.loads(b)
        except urllib.error.HTTPError as e:
            if e.code in(400,404,410): raise
            print('重试',u[:90],e.code,flush=True)
        except Exception as e: print('重试',u[:90],repr(e)[:120],flush=True)
        time.sleep(1.5*2**i if i<5 else 60)
    raise RuntimeError(u[:200])
E='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
_t=[0]
def eu(f,**p):
    d=.4-(time.time()-_t[0])
    if d>0: time.sleep(d)
    _t[0]=time.time();return get(E+f+'.fcgi',dict(p,tool='shengwuxue-jiangyu',retmode='json'))
