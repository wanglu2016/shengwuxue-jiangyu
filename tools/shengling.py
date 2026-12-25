"""“生灵”：每一类生物的种数、论文数、基因组、重量。读 ~/raw 里取来的数，写 assets/d-shengling.js、assets/sil.webp、data/shengling.csv。
用法：python3 tools/shengling.py <raw 目录>"""
import json,sys,os,io,csv,cairosvg
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W=sys.argv[1]
T=json.load(open(W+'/taxa/out/taxa.json'));T2=json.load(open(W+'/taxa2/out/taxa2.json'))
rd=lambda f:[l.rstrip('\n').split('|') for l in open(R+'/data/'+f,encoding='utf8') if l.strip() and l[0]!='#']
TX={r[1]:r for r in rd('taxa.txt')};SL={r[0]:r for r in rd('shengling.txt')}
NT=[('细菌','#2fd4c4',.40,.10),('古菌','#a9ec4e',.55,.08),('病毒','#ff5f7e',.27,.13),('原生生物','#7a9dff',.17,.26),('真菌','#ff9a3d',.12,.45),('植物','#4fd06a',.24,.68),('海绵与刺胞','#ff8fd0',.42,.90),('蠕虫','#d9a27a',.53,.93),('软体','#b98cff',.63,.86),('昆虫','#ffd23f',.55,.52),('其他节肢','#ff7a4d',.72,.74),('棘皮与近亲','#efe39a',.82,.66),('鱼','#38b0ff',.86,.50),('两栖','#93e08a',.90,.38),('爬行','#59c9a0',.86,.27),('鸟','#f3f0e2',.76,.18),('哺乳','#ffab8f',.68,.25)]
nz={n[0]:i for i,n in enumerate(NT)}
g=lambda k,f:(T[k].get(f) or 0)
n={k:g(k,'n')-g(k,'ext') for k in TX};p={k:g(k,'p') for k in TX};s={k:g(k,'gs') for k in TX};py={k:T[k].get('py') or [0]*16 for k in TX}
for k,v in T2['mesh'].items():
    if k in p: p[k]=v['p'];py[k]=v['py']
c2=lambda *a:sum(T2['col'][x][0][1]-T2['col'][x][0][2] for x in a)
src={}
for k,v in dict(diatom=16158,phaeo=2094,dino=2957,rhodo=7276,chloro=6851,euglen=2037).items(): n[k]=v;src[k]='种数取自 AlgaeBase（Guiry 2024）'
n['microsp']=c2('Microsporidia');n['acari']=c2('Trombidiformes','Sarcoptiformes','Mesostigmata','Ixodida','Holothyrida','Opilioacarida')
n['lizard']=n['squam']-n['snake'];n['mouse']=1;n['dog']=0;s['lizard']=s['squam']-s['snake'];s['dog']=1
for k in('myria','caec','radio'): p[k]=0;py[k]=[0]*16;src[k]='PubMed 没有给它单设主题词，论文数空着'
s['crust']=s['arthro']-s['insect']-s['arach']-s['myria']   # NCBI 没有“甲壳”这个名字，用减法，里面混着一点跳虫
nop={'myria','caec','radio'}
ch={k:[x for x in r[6].split(',') if x] for k,r in TX.items()};ch={k:[x for x in v if not any(x in ch[y] for y in v)] for k,v in ch.items()}   # 只减最上一层，免得减两遍
def ex(d,k,kids): return max(0,d[k]-sum(d[x] for x in kids))
rows=[]
for k,r in SL.items():
    kids=ch[k];a,b,c=n[k],p[k],s[k];y=py[k]
    if kids:
        a=ex(n,k,[x for x in kids if not(k=='bony' and x=='shark')]);b=ex(p,k,kids);c=ex(s,k,[x for x in kids if not(k=='bony' and x=='shark')]);y=[max(0,v-sum(py[x][i] for x in kids)) for i,v in enumerate(py[k])]
    rows.append(dict(id=k,g=nz[TX[k][0]],n=r[1],la=r[2],sil=r[3],d=r[4],sp=a,p=b,gn=c,py=y,src=src.get(k,'')))
B=[dict(id='w%d'%i,g=nz[a],n=b,la='',sil=c,d=e,w=float(v)) for i,(a,b,c,v,e) in enumerate(rd('shengwuliang.txt'))]
for r in rows:
    if r['id']=='artio': r['p']=52730;r['src']='论文数：主题词里有偶蹄目，又不是牛、猪、羊、鲸的'
    if r['id']=='mammal': r['p']=25537;r['src']='论文数：主题词里有哺乳动物，又不属于上面单列的各目的'
# 剪影拼成一张
S=[];ix={}
for r in rows+B:
    if r['sil'] not in ix: ix[r['sil']]=len(S);S.append(r['sil'])
    r['sil']=ix[r['sil']]
Z=150;K=12;I1=json.load(open(W+'/phylopic/out/phylopic/index.json'));I2=json.load(open(W+'/pic/out/phylopic/index.json'));sh=Image.new('RGBA',(K*Z,((len(S)+K-1)//K)*Z),(255,255,255,0));asp=[];cred=[]
for i,x in enumerate(S):
    two=x.startswith('p:');k,j=x.replace('p:','').rsplit('-',1);D=(I2 if two else I1)[k][int(j)];f=W+('/pic' if two else '/phylopic')+'/out/phylopic/'+D['f']
    im=Image.open(io.BytesIO(cairosvg.svg2png(url=f,output_width=700))).convert('RGBA');im=im.crop(im.getchannel('A').getbbox());asp.append(round(im.width/im.height,3));im.thumbnail((Z-8,Z-8),Image.LANCZOS);w=Image.new('RGBA',im.size,(255,255,255,0));w.putalpha(im.getchannel('A'));sh.paste(w,((i%K)*Z+(Z-im.width)//2,(i//K)*Z+(Z-im.height)//2));cred.append([D.get('specific') or D['node'],D.get('by') or '',D['uuid'],'CC0' if 'zero' in D['lic'] else '公有领域'])
sh.save(R+'/assets/sil.webp',lossless=False,quality=70,alpha_quality=80,method=6);print('剪影',len(S),os.path.getsize(R+'/assets/sil.webp')//1024,'KB',sh.size)
tot=dict(sp=sum(r['sp'] for r in rows),p=sum(r['p'] for r in rows),gn=sum(r['gn'] for r in rows),w=sum(b['w'] for b in B));print(tot)
out=dict(N=[list(x) for x in NT],C=rows,B=B,W=T['_w'],A=T['_all'],asp=asp,K=K,cred=cred,tot=tot,euk=c2('Eukaryota'))
open(R+'/assets/d-shengling.js','w',encoding='utf8').write('window.SL='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n');print(os.path.getsize(R+'/assets/d-shengling.js')//1024,'KB')
with open(R+'/data/shengling.csv','w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f);w.writerow(['门类','类群','学名','已命名的现生种数','PubMed 论文数','有基因组的种数','每种论文数','备注'])
    for r in rows: w.writerow([NT[r['g']][0],r['n'],r['la'],r['sp'],'' if r['id'] in nop else r['p'],r['gn'],round(r['p']/r['sp'],2) if r['sp'] else '',r['src']])
    w.writerow([]);w.writerow(['门类','类群','重量（十亿吨碳）'])
    for b in B: w.writerow([NT[b['g']][0],b['n'],b['w']])
print([(r['n'],r['sp'],r['p'],r['gn']) for r in rows if r['id'] in ch and ch[r['id']]])
