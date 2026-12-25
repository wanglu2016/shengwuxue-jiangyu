"""读 data/cities/*.txt，查承驳与年份，算影响，写 data/cities.json 与 data/cities.csv。
影响：直接承它、驳它的后来者各记 1 分，隔一层 ½，再隔一层 ¼。"""
import glob,json,os,csv,sys
from collections import Counter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd=lambda f:[l.rstrip('\n').split('|') for l in open(R+'/data/'+f,encoding='utf8') if l.strip() and l[0]!='#']
N=rd('nations.txt');M=rd('cailiao.txt');C=[];ix={};bad=0
KIND=dict(见='发现',理='学说',法='方法',争='争论',错='后来推翻')
mat={}
for g,ws in M:
    for w in ws.split('、'): mat[w]=g
for ni,f in enumerate(sorted(glob.glob(R+'/data/cities/*.txt'))):
    assert f.endswith(N[ni][0]+'.txt'),f
    for l in open(f,encoding='utf8'):
        p=l.rstrip('\n').split('|')
        if len(p)!=9: print('列数',len(p),l[:60]);bad+=1;continue
        if p[0] in ix: print('重名',p[0]);bad+=1;continue
        if p[3] not in KIND: print('种类',l[:40]);bad+=1
        if p[4] not in mat: print('材料',p[4],p[0]);bad+=1
        ix[p[0]]=len(C);C.append(dict(n=p[0],y=int(p[1]),w='' if p[2]=='无' else p[2],k=p[3],m=p[4],g=mat.get(p[4],''),c=ni,a=[x for x in p[5].split(',') if x],b=[x for x in p[6].split(',') if x],d=p[7],nb=int(p[8]) if p[8] else 0))
for c in C:
    for f in 'ab':
        for x in c[f]:
            if x not in ix: print('缺',c['n'],'→',x);bad+=1
            elif C[ix[x]]['y']>c['y'] or x==c['n']: print('年份',c['n'],c['y'],'→',x,C[ix[x]]['y']);bad+=1
if bad: raise SystemExit(f'{bad} 处要改')
for c in C: c['a']=[ix[x] for x in c['a']];c['b']=[ix[x] for x in c['b']]
dn=[set() for _ in C]
for i,c in enumerate(C):
    for x in c['a']+c['b']: dn[x].add(i)
for i,c in enumerate(C):
    seen={i};cur={i};s=0
    for k in(1,.5,.25):
        nx=(set().union(*[dn[x] for x in cur]) if cur else set())-seen;s+=k*len(nx);seen|=nx;cur=nx
    c['f']=round(s,2);c['dn']=len(dn[i])
S=[]
for t,q,ls in rd('xiansuo.txt'):
    L=ls.split('、');m=[x for x in L if x not in ix]
    if m: raise SystemExit(f'线索 {t} 缺 {m}')
    S.append([t,q,sorted((ix[x] for x in L),key=lambda i:C[i]['y'])])
E_=[[int(a),int(b),t,d] for a,b,t,d in rd('shidai.txt')]
json.dump(dict(nations=N,mats=[g for g,_ in M],kinds=KIND,cities=C,trails=S,eras=E_),open(R+'/data/cities.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
with open(R+'/data/cities.csv','w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f);w.writerow('名称 学科 年份 人物 种类 材料 材料类别 承 驳 直接后继数 影响分 诺贝尔奖年份 说明'.split())
    for c in C: w.writerow([c['n'],N[c['c']][1],c['y'],c['w'],KIND[c['k']],c['m'],c['g'],'、'.join(C[x]['n'] for x in c['a']),'、'.join(C[x]['n'] for x in c['b']),c['dn'],c['f'],c['nb'] or '',c['d']])
if __name__=='__main__':
    print(len(C),'项',sum(len(c['a']) for c in C),'承',sum(len(c['b']) for c in C),'驳')
    print(Counter(c['k'] for c in C),Counter(c['g'] for c in C).most_common())
    print(Counter(c['m'] for c in C).most_common(25))
    print([(N[i][1],k) for i,k in sorted(Counter(c['c'] for c in C).items())])
    print([ (c['n'],c['f']) for c in sorted(C,key=lambda c:-c['f'])[:30]])
    print('孤零零的',len([1 for c in C if not c['a'] and not c['b'] and not c['dn']]),[c['n'] for c in C if not c['a'] and not c['b'] and not c['dn']])
    print('诺奖',sum(1 for c in C if c['nb']),'最长说明',max(len(c['d']) for c in C),'平均',sum(len(c['d']) for c in C)/len(C))
