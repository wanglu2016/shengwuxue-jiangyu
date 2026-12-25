"""按用字裁剪字体。用法：python3 tools/fonts.py <ChillRoundF.ttf> <EBGaramond-Italic.ttf> <noto-cjk/Sans/SubsetOTF/SC>"""
import sys,os,glob,subprocess,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=R+'/assets/fonts';B=R+'/work/';os.makedirs(F,exist_ok=True);os.makedirs(B,exist_ok=True)
rd=lambda f:open(f,encoding='utf8').read()
code=''.join(rd(f) for f in glob.glob(R+'/*.html')+glob.glob(R+'/assets/*.js')+[R+'/assets/site.css'])
lat=''.join(rd(f) for f in glob.glob(R+'/data/*.csv')+glob.glob(R+'/work/*.csv'))   # 压缩过的数据里的拉丁名、基因名
base=''.join(map(chr,range(32,127)))+'，。、；：？！“”‘’（）《》〈〉—…·－−＋×％○°µαβγδκλμσφ²³⁴₀₁₂₃₄÷≈≫∂∇→√'
ltn=''.join(c for c in lat if ord(c)<0x250)
# 圆体：标题与图上的名字，不用来排正文
nl=rd(R+'/assets/d-nianlun.js');ui=''.join(rd(f) for f in glob.glob(R+'/*.html')+[f for f in glob.glob(R+'/assets/*.js') if '/d-nianlun' not in f])
names=''.join(x.split('|')[0] for f in glob.glob(R+'/data/cities/*.txt') for x in rd(f).split('\n'))+''.join(rd(R+'/data/'+f) for f in ('nations.txt','xiansuo.txt','shidai.txt','cailiao.txt'))
def w(n,t): open(B+n,'w',encoding='utf8').write(''.join(sorted(set(t+base+ltn)-set('\n\r\t\ufeff'))));return B+n
allt=w('c-all.txt',code);uit=w('c-ui.txt',ui+names);la=w('c-la.txt',''.join(c for c in code if ord(c)<0x2200))
for src,n,t in [(sys.argv[1],'yuan',uit),(sys.argv[2],'latin',la),(sys.argv[3]+'/NotoSansSC-Regular.otf','sans-400',allt),(sys.argv[3]+'/NotoSansSC-Medium.otf','sans-500',uit),(sys.argv[3]+'/NotoSansSC-Bold.otf','sans-700',uit)]:
    subprocess.run(['pyftsubset',src,'--text-file='+t,'--flavor=woff2','--layout-features=*','--output-file='+F+'/'+n+'.woff2'],check=True);print(n,len(rd(t)),'字',os.path.getsize(F+'/'+n+'.woff2')//1024,'KB')
# 寒蝉圆体的许可保留了字体名，改动过的版本不能再叫原名
from fontTools.ttLib import TTFont
t=TTFont(F+'/yuan.woff2')
for r in list(t['name'].names):
    if r.nameID in(1,3,4,6,16,18,21): t['name'].setName('Yuan',r.nameID,r.platformID,r.platEncID,r.langID)
t.flavor='woff2';t.save(F+'/yuan.woff2')
f=lambda fam,n,w,st='normal':f'@font-face{{font-family:"{fam}";src:url({n}.woff2) format("woff2");font-weight:{w};font-style:{st};font-display:swap}}\n'
open(F+'/fonts.css','w').write(f('Yuan','yuan','400')+f('Latin','latin','400 800','italic')+f('Latin','latin','400 800')+''.join(f('Noto Sans SC','sans-'+w,w) for w in('400','500','700')))
