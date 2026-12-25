"""给各页套同样的页头。页面正文在 tools/pages/*.html，第一行是 键=值 的说明。"""
import glob,os,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAV=[('index','年轮','#e2264d'),('shengling','生灵','#ffc71c'),('shenshi','深时','#35b85a'),('jiyin','基因','#5cbcf0'),('tuiyan','推演','#4a63e6'),('dutu','读图','#ffffff')]
for f in sorted(glob.glob(R+'/tools/pages/*.html')):
    k=os.path.basename(f)[:-5];s=open(f,encoding='utf8').read();h,b=s.split('\n---\n',1);m=dict(l.split('=',1) for l in h.split('\n') if '=' in l)
    i=[n[0] for n in NAV].index(k);t=m['title'];ti='生物学疆域图' if k=='index' else t+'：生物学疆域图'
    nav=''.join(f'<a href="{a}.html" style="--c:{c}"{" aria-current=page" if a==k else ""}>{n}</a>' for a,n,c in NAV)
    img=m.get('img','preview')
    out=f'''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{ti}</title>
<meta name="description" content="{m['desc']}"><meta property="og:title" content="{ti}"><meta property="og:description" content="{m['desc']}"><meta property="og:image" content="https://wanglu2016.github.io/shengwuxue-jiangyu/assets/{img}.jpg"><link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="assets/site.css">{m.get('head','')}</head>
<body class="{m.get('body','app')} p{i+1}"><header class="top"><h1><a href="index.html">生物学疆域图</a></h1><nav>{nav}</nav><a class="src" href="https://github.com/wanglu2016/shengwuxue-jiangyu">源码与数据</a></header>
{b.strip()}
</body></html>
'''
    open(R+f'/{k}.html','w',encoding='utf8').write(out);print(k,len(out))
