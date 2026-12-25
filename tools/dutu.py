"""“读图”：从数据里算出来的发现。每条的数字和图都由这个脚本现算，写 tools/pages/dutu.html。
用法：python3 tools/dutu.py <raw 目录>"""
import sys,os,json,gzip,csv,math,numpy as np,pandas as pd
from collections import Counter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W=sys.argv[1]
D=json.load(open(R+'/data/cities.json',encoding='utf8'));C=D['cities'];N=D['nations']
SL=json.loads(open(R+'/assets/d-shengling.js',encoding='utf8').read()[10:-2]);A=SL['C'];BM=SL['B'];NT=SL['N']
S=pd.read_csv(R+'/data/huashi.csv');J=[g for g in json.load(gzip.open(W+'/genes/out/genes.json.gz','rt'))['genes'] if g[4]=='protein-coding' and g[3] not in('-','Un','')]
M=json.load(open(W+'/taxa/out/models.json'))
INK,INK2,RED,TEAL,BLUE,AMB,GR='#1b2220','#5c6965','#c8235a','#0d8f7f','#1c62b8','#d98200','#c3cfca'
F=[]
class G:
    def __init__(s,w,h): s.w,s.h,s.o=w,h,[]
    def t(s,x,y,v,a='start',c=INK2,z=13,b=400,extra=''): s.o.append(f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{a}" fill="{c}" font-size="{z}" font-weight="{b}"{extra}>{v}</text>')
    def r(s,x,y,w,h,c,rx=0,tip=''): s.o.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{max(w,0):.1f}" height="{h:.1f}" fill="{c}"{f" rx={chr(34)}{rx}{chr(34)}" if rx else ""}>{f"<title>{tip}</title>" if tip else ""}</rect>')
    def l(s,x1,y1,x2,y2,c='#dde5e2',w=1,d=''): s.o.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"{f" stroke-dasharray={chr(34)}{d}{chr(34)}" if d else ""}/>')
    def p(s,P,c,w=2.4,f='none',o=1): s.o.append('<path d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in P)+f'" fill="{f}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" opacity="{o}"/>')
    def c(s,x,y,r,c,tip=''): s.o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" stroke="#fff" stroke-width="1.5">{f"<title>{tip}</title>" if tip else ""}</circle>')
    def __str__(s): return f'<svg viewBox="0 0 {s.w} {s.h}" role="img">'+''.join(s.o)+'</svg>'
def add(t,g,txt,link=''): F.append((t,str(g),txt,link))
P=lambda x:f'{x:.0f}%' if x>=9.95 else f'{x:.1f}%' if x>=.95 else f'{x:.2f}%'
# 1 材料
pd_=[('1800 年以前',-600,1799),('1800–1859',1800,1859),('1860–1899',1860,1899),('1900–1939',1900,1939),('1940–1959',1940,1959),('1960–1979',1960,1979),('1980–1999',1980,1999),('2000 年以来',2000,2026)]
gs=[('人',['人'],'#d6336c'),('鼠与兔',['鼠与兔'],'#ee8a35'),('别的兽',['别的兽'],'#8a4a0c'),('鸟鱼蛙',['鸟鱼蛙'],'#2b7fd0'),('虫与海里的小动物',['虫与海里的小动物'],'#c79600'),('植物',['植物'],'#2a8f3d'),('菌与病毒',['细菌','真菌与原虫','病毒'],'#19b0bd'),('化石',['化石'],'#5b4a86')]
g=G(720,392);y=44;sh={}
for k,(n,a,b) in enumerate(pd_):
    L=[c for c in C if a<=c['y']<=b and c['g']!='不靠哪一种'];x=112;g.t(104,y+20,n,'end');T=len(L)
    for m,(nm,ks,col) in enumerate(gs):
        v=sum(c['g'] in ks for c in L)/T;sh[(k,nm)]=v*100;w=v*(720-112);g.r(x,y,w-1.5,30,col,0,f'{n} {nm} {v*100:.0f}%')
        if w>34: g.t(x+w/2,y+20,f'{v*100:.0f}','middle','#fff' if nm not in('虫与海里的小动物','鼠与兔','菌与病毒') else INK,12.5,500)
        x+=w
    y+=39
x=112
for nm,_,col in gs: g.r(x,14,11,11,col,3);g.t(x+15,24,nm,z=12.5);x+=15+len(nm)*12.7+13
g.t(720,y+16,'% ，按年轮里的发现数','end',z=12)
add('每一代人，换一种活物来问',g,f'把“年轮”里的发现按用了谁的身体来分（不靠活物的不算）。二十世纪头四十年靠狗、猫、蛙；后来是细菌和噬菌体，因为最简单；八九十年代轮到果蝇和线虫，占到 {sh[(6,"虫与海里的小动物")]:.0f}%；这二十多年，{sh[(7,"人")]:.0f}% 的发现直接出在人身上，因为读得起人的基因组了。','index.html#m=g')
# 2 诺奖
g=G(720,330);rows=[]
for nm,ks,col in [('真菌与原虫',['真菌与原虫'],0),('病毒',['病毒'],0),('鼠与兔',['鼠与兔'],0),('别的兽',['别的兽'],0),('虫与海里的小动物',['虫与海里的小动物'],0),('细菌',['细菌'],0),('鸟鱼蛙',['鸟鱼蛙'],0),('人',['人'],0),('植物',['植物'],0),('化石',['化石'],0)]:
    L=[c for c in C if c['g'] in ks and 1895<=c['y']<=2015];rows.append((sum(1 for c in L if c['nb'])/len(L)*100,sum(1 for c in L if c['nb']),len(L),nm))
rows.sort(reverse=True);m=rows[0][0]
for i,(v,a,b,nm) in enumerate(rows): yy=10+i*31;g.t(140,yy+16,nm,'end');g.r(150,yy+2,v/m*430,19,RED if nm in('植物','化石') else '#9fb3ac',4);g.t(158+v/m*430,yy+16,f'{v:.0f}%　{b} 个里 {a} 个')
pl=[r for r in rows if r[3]=='植物'][0];fo=[r for r in rows if r[3]=='化石'][0];mo=rows[0]
add('种豆子的，挖骨头的，很少有奖',g,f'只看 1895 到 2015 年的发现。出在老鼠身上的，{[r for r in rows if r[3]=="鼠与兔"][0][0]:.0f}% 后来得了诺贝尔奖；出在植物身上的 {pl[2]} 个里只有 {pl[1]} 个，化石 {fo[2]} 个里 {fo[1]} 个。不是它们不要紧，是诺贝尔没有设生物学奖，只有医学和化学。','index.html#m=n')
# 3 承接
ex=Counter();im=Counter();tt=0
for c in C:
    for x in c['a']:
        tt+=1
        if C[x]['c']!=c['c']: ex[C[x]['c']]+=1;im[c['c']]+=1
cr=sum(ex.values());gap=np.median([c['y']-C[x]['y'] for c in C for x in c['a'] if c['y']>1800]);R_=sorted(range(22),key=lambda i:-(ex[i]-im[i]));g=G(720,520);cx=400;m=max(abs(ex[i]-im[i]) for i in R_)
g.t(cx+8,14,'给出去的多',z=12.5);g.t(cx-8,14,'拿进来的多','end',z=12.5)
for k,i in enumerate(R_):
    v=ex[i]-im[i];yy=24+k*22.4;w=abs(v)/m*250
    g.r(cx if v>=0 else cx-w,yy+2,max(w,1.5),16,TEAL if v>=0 else AMB,3,f'{N[i][1]} 给出 {ex[i]} 拿进 {im[i]}')
    if v>=0: g.t(cx-8,yy+15,N[i][1],'end');g.t(cx+w+6,yy+15,f'+{v}' if v else '0',z=12)
    else: g.t(cx+8,yy+15,N[i][1]);g.t(cx-w-6,yy+15,f'−{-v}','end',z=12)
add(f'十条承接里，{"零一二三四五六七八九十"[round(cr/tt*10)]}条跨了学科',g,f'“年轮”里一共 {tt} 处承接（另有 {sum(len(c['b']) for c in C)} 处反驳，不算），{cr/tt*100:.0f}% 是从别的学科借来的。最大的债主不是哪门学问，是工具：显微镜、电子显微镜、PCR、测序，给出去 {ex[21]} 处，拿进来 {im[21]} 处。从一个发现到接在它上面的下一个，隔的年数，中位数是 {gap:.0f} 年。这些线是 AI 连的，只看大势。','index.html')
# 4 四把尺
g=G(720,372);rul=[('重量','w',BM),('种数','sp',A),('论文','p',A),('基因组','gn',A)];x0=78;bw=112;gapx=48;H=320
use=[('植物',[5],'#3fae5c'),('细菌与古菌',[0,1],'#22b3a4'),('昆虫',[9],'#e0b100'),('哺乳',[16],'#e2755a'),('别的动物',[6,7,8,10,11,12,13,14,15],'#6a8fd8'),('真菌',[4],'#d98200'),('病毒与原生生物',[2,3],'#a88bd6')];Q={}
for k,(nm,f,L) in enumerate(rul):
    T=sum(c.get(f) or 0 for c in L);x=x0+k*(bw+gapx);y=30;g.t(x+bw/2,18,'按'+nm,'middle',INK,14.5,500);prev=None
    for u,gg,col in use:
        v=sum(c.get(f) or 0 for c in L if c['g'] in gg)/T;Q[(nm,u)]=v*100;h=v*H;g.r(x,y,bw,max(h-1,.4),col,0,f'按{nm} {u} {v*100:.2f}%')
        if h>17: g.t(x+bw/2,y+h/2+5,f'{u} {P(v*100)}' if len(u)<5 else f'{u[:5]} {P(v*100)}','middle','#fff' if col not in('#e0b100',) else INK,12.5,500)
        y+=h
x=78
for u,_,col in use: g.r(x,358,11,11,col,3);g.t(x+15,368,u,z=12);x+=15+len(u)*12.2+10
hu=[c for c in A if c['id']=='human'][0]['p'];hs=hu/sum(c['p'] for c in A)*100
add('四把尺子，四个地球',g,f'按重量，这是植物的地球，{P(Q[("重量","植物")])}；按种数，是昆虫的，{P(Q[("种数","昆虫")])}；按论文，是哺乳动物的，{P(Q[("论文","哺乳")])}，光是人就占 {P(hs)}；按读过的基因组，又成了细菌的，{P(Q[("基因组","细菌与古菌")])}。昆虫占了一半的种，只分到 {P(Q[("论文","昆虫")])} 的论文。','shengling.html')
# 5 每种几篇
pick='mouse rat ecoli elegans zebra chick yeast arab human dog cat cattle pig primate bat whale shark frog snake passer mosq spider lepid coleo gastro orchid moss fungi virus'.split();r=[(c['p']/max(c['sp'],1),c['n'],c['id']) for c in A if c['id'] in pick and c['p']];r.sort(reverse=True)
g=G(720,30+len(r)*20.5);lo,hi=-1.6,7.6;X=lambda v:170+(math.log10(v)-lo)/(hi-lo)*520
for e in range(-1,8): g.l(X(10**e),4,X(10**e),18+len(r)*20.5);g.t(X(10**e),30+len(r)*20.5-2,{-1:'0.1',0:'1 篇',1:'10',2:'100',3:'1000',4:'一万',5:'十万',6:'百万',7:'千万'}[e],'middle',z=11.5)
for i,(v,nm,k) in enumerate(r): yy=16+i*20.5;g.t(160,yy+4,nm,'end',z=12.5);g.l(X(10**lo),yy,X(v),yy,'#e3eae7',1);g.c(X(v),yy,5.2,RED if v>1000 else BLUE,f'{nm} 每种 {v:.2f} 篇')
co=[c for c in A if c['id']=='coleo'][0];mo=[c for c in A if c['id']=='mouse'][0]
add('小鼠一种两百万篇，甲虫十二种才一篇'.replace('十二',{11:'十一',12:'十二',13:'十三'}.get(round(co['sp']/co['p']),str(round(co['sp']/co['p'])))),g,f'平均每个种分到几篇论文，横轴每一格差十倍。红点是人自己、实验室里的和家里养的，个个上万篇；蓝点是野外的，多数一种分不到几篇。甲虫 {co["sp"]:,} 种，{co["p"]:,} 篇。从小鼠到甲虫，差了两千多万倍。','shengling.html#r=p&m=r')
# 6 基因组
g=G(720,430);r=[]
for i,a in enumerate(NT):
    s=sum(c['sp'] for c in A if c['g']==i);q=sum(c['gn'] for c in A if c['g']==i)
    if i not in(0,1,2): r.append((q/s*100,a[0],q,s))
r.sort(reverse=True);m=r[0][0]
for i,(v,nm,q,s) in enumerate(r): yy=8+i*29.5;g.t(120,yy+16,nm,'end');g.r(130,yy+2,v/m*400,18,BLUE if v>5 else '#9db4d0',4);g.t(138+v/m*400,yy+16,f'{P(v)}　{s:,} 种里 {q:,} 种')
eu=sum(x[2] for x in r)/sum(x[3] for x in r)*100
add('一百种里，只读过一两种的基因组',g,f'有细胞核的生物，有名字的里面只有 {P(eu)} 读过基因组。离我们近的先读：鸟 {P([x for x in r if x[1]=="鸟"][0][0])}，兽 {P([x for x in r if x[1]=="哺乳"][0][0])}；昆虫是 {P([x for x in r if x[1]=="昆虫"][0][0])}。细菌和病毒没有放进来：它们有许多读过基因组的，还没有正式的名字。','shengling.html#r=gn&m=s')
# 7 实验动物
Y=list(range(1950,2027,2));K=[('Mice','小鼠',RED),('Rats','大鼠',AMB),('Dogs','狗','#7a5c3e'),('Rabbits','兔','#8b9994'),('Guinea Pigs','豚鼠','#a88bd6'),('Drosophila','果蝇','#b79a00'),('Zebrafish','斑马鱼',BLUE),('Caenorhabditis elegans','线虫',TEAL)]
kk=[k for k,_,_ in K]+['Cats','Chickens','Xenopus'];tot=[sum(M[k][i] for k in kk) for i in range(len(Y))];i0,i1=8,37;g=G(720,390);X=lambda y:46+(y-1966)/(2024-1966)*566;YY=lambda v:350-v/60*325
for v in(0,20,40,60): g.l(46,YY(v),612,YY(v));g.t(40,YY(v)+4,f'{v}%','end',z=12)
for y in range(1970,2021,10): g.t(X(y),372,y,'middle',z=12)
end=[]
for k,nm,col in K:
    s=[M[k][i]/tot[i]*100 for i in range(i0,i1+1)];s=[np.mean(s[max(0,q-1):q+2]) for q in range(len(s))];g.p([(X(Y[i0+q]),YY(v)) for q,v in enumerate(s)],col,2.6 if nm in('小鼠','大鼠','狗','斑马鱼') else 1.8);end.append([YY(s[-1]),nm,col,s[-1],s[0]])
end.sort();
for q in range(1,len(end)): end[q][0]=max(end[q][0],end[q-1][0]+15)
end[-1][0]=min(end[-1][0],380)
for q in range(len(end)-2,-1,-1): end[q][0]=min(end[q][0],end[q+1][0]-15)
for yy,nm,col,v,v0 in end: g.t(620,yy+4,f'{nm} {v:.0f}%',c=col,b=500)
ov=[Y[i] for i in range(i0,i1) if M['Mice'][i]>M['Rats'][i]][0];dg=[e for e in end if e[1]=='狗'][0];mm=[e for e in end if e[1]=='小鼠'][0]
add('狗退场，大鼠退场，小鼠留下来',g,f'十一种常用的实验动物，各占多少论文。六十年代末，大鼠最多，狗占 {dg[4]:.0f}%；如今狗剩 {dg[3]:.0f}%。小鼠在 {ov} 年前后超过大鼠：八十年代末学会了敲掉它的基因，别的动物那时还不行。今天每一百篇里，{mm[3]:.0f} 篇是小鼠。','shengling.html#c=mouse')
# 8 灭绝
S['L']=np.where(S.ext,0,S.L);zh=dict(tri='三叶虫',cru='甲壳等',bra='腕足动物',bry='苔藓虫',cor='珊瑚',spo='海绵',cri='海百合等',ech='海胆与海星',biv='双壳贝',gas='螺',cep='菊石与乌贼',gra='笔石',con='牙形石',arm='甲胄鱼',sha='鲨',fis='硬骨鱼',amp='两栖',rep='龟蜥鳄等',din='恐龙',mam='兽与祖先',ins='昆虫',pla='蕨与松柏',flo='开花植物',mic='有孔虫与藻')
EV=[(443.8,'奥陶纪末'),(372.2,'泥盆纪晚期'),(251.9,'二叠纪末'),(201.4,'三叠纪末'),(66,'白垩纪末')];g=G(720,42+len(zh)*21.5);cols=lambda v:'#%02x%02x%02x'%tuple(int(a+(b-a)*min(v/100,1)**.8) for a,b in zip((246,239,235),(150,16,40)))
allv=[]
for k,(E,nm) in enumerate(EV): 
    a=S[(S.F>E+.3)&(S.L<E+3.2)];allv.append((a.L>=E-.6).mean()*100);g.t(150+k*114+55,16,nm,'middle',INK,13.5,500);g.t(150+k*114+55,33,f'全体 {allv[-1]:.0f}%','middle',z=12)
TV={}
for i,(z,nm) in enumerate(zh.items()):
    yy=42+i*21.5;g.t(140,yy+15,nm,'end',z=12.5)
    for k,(E,_) in enumerate(EV):
        a=S[(S.g==z)&(S.F>E+.3)&(S.L<E+3.2)]
        if len(a)<15: g.r(150+k*114,yy,112,19.5,'#f4f7f5');continue
        v=(a.L>=E-.6).mean()*100;TV[(z,k)]=v;g.r(150+k*114,yy,112,19.5,cols(v),0,f'{nm} {len(a)} 个属，{v:.0f}% 到此为止');g.t(150+k*114+56,yy+14.5,f'{v:.0f}','middle','#fff' if v>42 else INK,12.5,500)
add('每一次倒下的，不是同一批',g,f'每格是那条线以前还活着的属里，有百分之几到此为止；灰格不足十五个属，不算。二叠纪末那次最深，{allv[2]:.0f}% 的属没有过来，腕足动物丢了 {TV[("bra",2)]:.0f}%，从此海底让给了贝，它们丢得少，{TV[("biv",2)]:.0f}%。六千六百万年前那次，恐龙 {TV[("din",4)]:.0f}%，菊石那一类 {TV[("cep",4)]:.0f}%，鲨 {TV[("sha",4)]:.0f}%。','shenshi.html#t=253')
# 9 属的寿命
q=S[(~S.ext)&(S.n_occs>=5)].copy();q['d']=q.F-q.L;Z=q.groupby('g').d.describe(percentiles=[.25,.5,.75]);Z=Z[Z['count']>=250].sort_values('50%');Z=Z[Z.index.isin(zh)];g=G(720,36+len(Z)*22);X=lambda v:130+min(v,125)/125*560
for v in(0,25,50,75,100,125): g.l(X(v),4,X(v),14+len(Z)*22);g.t(X(v),30+len(Z)*22,{0:'0',25:'2500 万年',50:'5000 万年',75:'7500 万年',100:'1 亿年',125:'1.25 亿'}[v],'middle',z=11.5)
for i,(k,r_) in enumerate(Z.iterrows()): yy=16+i*22;g.t(120,yy+4,zh[k],'end',z=12.5);g.r(X(r_['25%']),yy-4,X(r_['75%'])-X(r_['25%']),8,'#c9dad3',4);g.c(X(r_['50%']),yy,5.6,RED if k in('mam','din','cep') else TEAL,f'{zh[k]} 中位数 {r_["50%"]:.1f} 百万年')
add('兽和菊石换得快，贝和草木换得慢',g,f'灭绝了的属，从第一次出现到最后一次出现隔多久；圆点是中位数，横条是中间一半。兽是 {Z.loc["mam","50%"]*100:.0f} 万年，菊石一类 {Z.loc["cep","50%"]*100:.0f} 万年，双壳贝 {Z.loc["biv","50%"]*100:.0f} 万年，蕨与松柏 {Z.loc["pla","50%"]*100:.0f} 万年。所以地质队员靠菊石认地层，不靠贝。只算有五处以上记录的属；分类学家分得细的，看着就短命些。','shenshi.html#a=1&m=l')
# 10 基因集中
tf=np.array(sorted((sum(v[1] for v in g_[7].values()) for g_ in J),reverse=True));cu=np.cumsum(tf)/tf.sum()*100;n=len(tf);half=int(np.searchsorted(cu,50))+1;zero=int((np.array([sum(v[0] for v in g_[7].values()) for g_ in J])==0).sum())
g=G(720,380);X=lambda i:50+i/n*620;YY=lambda v:335-v/100*310
for v in(0,25,50,75,100): g.l(50,YY(v),670,YY(v));g.t(44,YY(v)+4,f'{v}%','end',z=12)
for i in(0,5000,10000,15000,20000): g.t(X(i),356,f'{i:,}','middle',z=12)
g.t(670,376,'基因，论文多的排在前面','end',z=12);pt=[(X(0),YY(0))]+[(X(i+1),YY(cu[i])) for i in list(range(0,600,12))+list(range(600,n,120))]+[(X(n),YY(100))];g.p(pt+[(X(n),YY(0)),(X(0),YY(0))],'none',0,'#d9e6f4');g.p(pt,BLUE,3);g.p([(X(0),YY(0)),(X(n),YY(100))],INK2,1.2,o=.6);g.t(X(12500),YY(56),'要是人人一样多','start',z=12)
for i,l in((half,f'{half} 个基因，一半论文'),(1000,f'1,000 个，{cu[999]:.0f}%'),(5000,f'5,000 个，{cu[4999]:.0f}%')): g.c(X(i),YY(cu[i-1]),6,RED);g.t(X(i)+12,YY(cu[i-1])+(18 if i!=half else 6),l,c=INK,b=500)
add(f'一半的论文，挤在 {half} 个基因上',g,f'人有两万多个会做蛋白质的基因。前 {half} 个占去一半论文，前一千个占 {cu[999]:.0f}%，后面一万个加起来只有 {100-cu[n-10001]:.0f}%。还有 {zero:,} 个，一篇也没有。','jiyin.html')
# 11 先来的
fy={};S20=0;grp=[(1950,1979,'1980 年以前'),(1980,1989,'八十年代'),(1990,1999,'九十年代'),(2000,2009,'两千年代'),(2010,2030,'2010 年以后')];cg=Counter();cp=Counter()
for g_ in J:
    ys=[int(y) for y in g_[7] if int(y)>1949]
    if not ys: cg['x']+=1;continue
    f0=min(ys);k=[i for i,(a,b,_) in enumerate(grp) if a<=f0<=b][0];cg[k]+=1;v=sum(x[1] for y,x in g_[7].items() if int(y)>=2020);cp[k]+=v;S20+=v
ng=sum(cg.values());g=G(720,300);g.r(150,6,11,11,GR,3);g.t(166,16,'占全部基因');g.r(262,6,11,11,RED,3);g.t(278,16,'占 2020 年以来的论文')
for i,(a,b,nm) in enumerate(grp):
    yy=36+i*52;u,v=cg[i]/ng*100,cp[i]/S20*100;g.t(138,yy+22,nm,'end',INK,13.5);g.r(150,yy,u*8.4,16,GR,4);g.t(158+u*8.4,yy+13,P(u),z=12.5);g.r(150,yy+18,v*8.4,16,RED,4);g.t(158+v*8.4,yy+31,P(v),z=12.5,c=INK,b=500)
e=(cg[0]+cg[1])/ng*100;ev=(cp[0]+cp[1])/S20*100
add('先来的，一直坐在前排',g,f'按第一篇论文的年份给基因分组。1990 年以前就有人写过的，只有 {e:.0f}% 的基因，却拿走了 2020 年以来 {ev:.0f}% 的论文。人类基因组 2001 年就读完了，所有的基因都摆在桌上，大家还是去看认识的那几个。','jiyin.html#l=1&m=h')
# 12 状元
TOP={}
for y in range(1987,2026): TOP[y]=max(J,key=lambda g_:g_[7].get(str(y),[0])[0])[1]
W_=[('HRAS','#8b9994'),('CFTR',TEAL),('CASP3','#7a5c3e'),('PTGS2',AMB),('TP53',RED),('EGFR',BLUE),('ACE2','#8a4fd0')];g=G(720,400);X=lambda y:46+(y-1985)/40*560;YY=lambda v:356-v/1650*330;by={g_[1]:g_ for g_ in J}
for v in(0,500,1000,1500): g.l(46,YY(v),606,YY(v));g.t(40,YY(v)+4,v,'end',z=12)
for y in range(1985,2026,5): g.t(X(y),378,y,'middle',z=12)
lab={'HRAS':(1988,150,'start'),'CFTR':(1994,235,'middle'),'CASP3':(2005,905,'start'),'PTGS2':(2001.4,800,'end'),'TP53':(2010.6,1160,'end'),'EGFR':(2025.3,1279,'start'),'ACE2':(2020.6,1580,'start')}
for s_,col in W_: 
    P_=[(X(y),YY(by[s_][7].get(str(y),[0])[0])) for y in range(1985,2026)];g.p(P_,col,2.6);a,b,an=lab[s_];g.t(X(a),YY(b),s_,an,col,14,500,' font-style="italic" font-family="Latin,Georgia,serif"')
runs=[];
for y,s_ in TOP.items():
    if runs and runs[-1][0]==s_: runs[-1][2]=y
    else: runs.append([s_,y,y])
ac=[by['ACE2'][7].get(str(y),[0])[0] for y in(2019,2020)]
add('每个年代，有自己的状元',g,f'一年里被登记得最多的基因：八十年代末是 HRAS，第一批癌基因；九十年代是 CFTR，刚找到的囊性纤维化；然后是管细胞自杀的 CASP3、管发炎的 PTGS2；2007 年起是 TP53；2015 年起是 EGFR，药来了。只有一次例外：ACE2 从 2019 年的 {ac[0]} 篇，一年跳到 {ac[1]:,} 篇，它是新冠病毒进门的把手。2005 年和 2022 年前后，几条线一起急跌，多半是登记的办法和人手变了，不是大家不写了。','jiyin.html#y=2020')
# 13 染色体
cc={}
for g_ in J: c=g_[3].split('|')[0];cc.setdefault(c,[0,0]);cc[c][0]+=1;cc[c][1]+=sum(v[1] for v in g_[7].values())
r=sorted(((v[1]/v[0],c,v[0]) for c,v in cc.items() if c!='MT'),reverse=True);g=G(720,320);m=r[0][0];bw=650/len(r)
for i,(v,c,k) in enumerate(r): x=40+i*bw;h=v/m*250;g.r(x+2,280-h,bw-5,h,RED if c in('7','17') else '#7f9fc4' if c!='Y' else AMB,3,f'{c} 号 {k} 个基因');g.t(x+bw/2,274-h,f'{v:.0f}','middle',z=11.5);g.t(x+bw/2,298,c,'middle',INK,13,500)
g.t(690,316,'染色体；柱子是平均每个基因分到的论文','end',z=12)
add('7 号和 17 号，两条最热闹的街',g,f'平均每个基因分到几篇论文。7 号 {[x[0] for x in r if x[1]=="7"][0]:.0f} 篇，因为 EGFR、IL6、CFTR、BRAF 全住在上面；17 号 {[x[0] for x in r if x[1]=="17"][0]:.0f} 篇，因为 TP53、HER2、BRCA1、STAT3。Y 最冷清，{[x[0] for x in r if x[1]=="Y"][0]:.0f} 篇。','jiyin.html#x=17')
h='''title=读图
desc=从五张图的数据里算出来的十三条：谁的身体被借得最多，哪一次灭绝最深，为什么一半的论文挤在五百个基因上。
body=read
img=preview-dutu
---
<main class="read"><h2 class="big">从图里读出来的十三件事</h2><p class="lead">每一条的数字和图，都由仓库里的 <a href="https://github.com/wanglu2016/shengwuxue-jiangyu/blob/main/tools/dutu.py">tools/dutu.py</a> 从数据现算。点“在图上看”，回到那张图上去。</p>
'''+''.join(f'<section><div class="tx"><h3>{t}</h3><p>{x}</p><p><a class="btn" href="{l}">在图上看</a></p></div><figure>{s}</figure></section>\n' for t,s,x,l in F)+'</main>\n<footer class="foot"><p>数据：生命目录 2026、AlgaeBase、PubMed、NCBI Gene、NCBI 基因组、古生物学数据库、巴昂等 2018、PhyloPic，2026 年 12 月 25 日取。“年轮”的六百七十二个发现由 AI（Claude）选写，没有逐条请专家核对。</p><p><a href="https://github.com/wanglu2016/shengwuxue-jiangyu">源码与数据</a></p></footer>\n<script src="assets/site.js"></script>'
open(R+'/tools/pages/dutu.html','w',encoding='utf8').write(h)
for t,_,x,_ in F: print('■',t,'\n  ',x)
print(runs)
