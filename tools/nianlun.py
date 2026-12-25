"""排“年轮”：把每个发现放成一个导管，周围长满管胞，算出每个细胞的边。写 assets/d-nianlun.js。
半径按累计发现数开方，所以每一圈的面积和那几年的发现数成正比；角度是学科。"""
import json,os,base64,zlib,math,numpy as np
from scipy.spatial import ConvexHull
R0=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));rng=np.random.default_rng(7)
D=json.load(open(R0+'/data/cities.json',encoding='utf8'));C=D['cities'];N=D['nations'];n=len(C)
RP,RX=118,1000                                  # 髓的半径、木质部最后的半径
# 年份分圈
B=[1600,1660,1700,1740,1780,1800,1820,1835,1850,1860,1870,1880,1890,1900,1908,1916,1924,1932,1940,1947,1953,1958,1963,1968,1973,1978,1983,1988,1993,1998,2003,2008,2013,2018,2023,2027]
y=np.array([c['y'] for c in C]);cnt=np.array([((y>=a)&(y<b)).sum() for a,b in zip(B,B[1:])],float)
wt=cnt+3.2;cum=np.concatenate([[0],np.cumsum(wt)]);cum/=cum[-1];RB=np.sqrt(RP**2+(RX**2-RP**2)*cum)
def rad(v):
    if v<1600: return 26+(RP-34)*np.interp(v,[-600,0,1600],[0,.62,1])
    return float(np.interp(v,B,RB))
# 学科的扇区：角度按件数
cn=np.bincount([c['c'] for c in C],minlength=len(N)).astype(float);ang=(cn+6)/(cn+6).sum()*2*np.pi;TB=np.concatenate([[0],np.cumsum(ang)])-np.pi/2-ang[0]/2
wave=lambda r,k:.010*np.sin(r/83+k*2.1)+.006*np.sin(r/31+k*4.7)
f=np.array([c['f'] for c in C]);S=10.4+5*np.sqrt(f);S=np.minimum(S,40)
sec=np.array([c['c'] for c in C]);T0=TB[sec];T1=TB[sec+1]
rt=np.array([rad(c['y']+.5) for c in C])-S*.55;rt=np.where(y<1600,np.array([rad(c['y']) for c in C]),np.maximum(rt,RP+S*.6))
S=np.where(y<1600,np.minimum(S,12.5),S)
r=rt.copy();t=T0+(T1-T0)*(.5+(np.arange(n)*0.618034%1-.5)*.8);X=np.c_[r*np.cos(t),r*np.sin(t)]
gap=3.4
for it in range(7000):
    a=1 if it<4500 else .5
    d=X[:,None]-X[None];q=np.sqrt((d**2).sum(-1))+1e-9;np.fill_diagonal(q,1e9);need=S[:,None]+S[None]+gap;o=np.maximum(0,need-q)
    P=(d/q[...,None]*o[...,None]).sum(1)*.4*a
    r=np.hypot(*X.T);u=X/r[:,None];v=np.c_[-u[:,1],u[:,0]]
    pr=(P*u).sum(1)*(.62 if it<2500 else .95);pt=(P*v).sum(1)                    # 多半往旁边让，少往里外让
    pr+=(rt-r)*(.035 if it<3500 else .012 if it<5200 else .002)
    th=np.arctan2(X[:,1],X[:,0]);r2=np.clip(r+pr,8,RX-S*.75);th=th+pt/np.maximum(r,12)
    old=y<1600
    m=(S+4.6)/np.maximum(r2,14);lo=T0+wave(r2,sec)+m;hi=T1+wave(r2,sec+1)-m;mid=(lo+hi)/2;w=(th-mid+np.pi)%(2*np.pi)-np.pi
    h=np.maximum((hi-lo)/2,0);w=np.where(old,w,np.clip(w,-h,h));th=mid+w;X=np.c_[r2*np.cos(th),r2*np.sin(th)]
r=np.hypot(*X.T);d=X[:,None]-X[None];q=np.sqrt((d**2).sum(-1));np.fill_diagonal(q,1e9);ov=np.maximum(0,S[:,None]+S[None]-q);print('重叠',ov.max(),(ov>1).sum()//2,'径向偏差',np.abs(r-rt).mean(),np.abs(r-rt).max())
# 填充细胞
pts=[];typ=[];sc=[];late=[];ww=[]
def add(x,yv,tp,s,l,w):
    pts.append((x,yv));typ.append(tp);sc.append(s);late.append(l);ww.append(w)
def sector(th): 
    k=(th-TB[0])%(2*np.pi)+TB[0];return min(int(np.searchsorted(TB,k,side='right')-1),len(N)-1)
Xs=X;Ss=S
def free(x,yv,m): return (np.hypot(Xs[:,0]-x,Xs[:,1]-yv)>Ss+m).all()
# 髓
g=[];k=0
while k<9000:
    k+=1;a=rng.uniform(0,2*np.pi);rr=RP*math.sqrt(rng.uniform(0,1));x,yv=rr*math.cos(a),rr*math.sin(a);sz=8.2-2.4*(rr/RP)**4
    if free(x,yv,sz*.8) and all((x-p)**2+(yv-q_)**2>(sz*1.55)**2 for p,q_ in g): g.append((x,yv));add(x,yv,3,sector(a),0,sz*.8)
# 射线（学科之间），三列小砖
for k in range(len(N)):
    for j in(-1,0,1):
        rr=RP+4+rng.uniform(0,8)
        while rr<RX+34:
            th=TB[k]+wave(rr,k)+j*4.3/rr+rng.normal(0,.35)/rr;x,yv=rr*math.cos(th),rr*math.sin(th)
            if free(x,yv,2.2): add(x,yv,2,k if j>=0 else (k-1)%len(N),0,2.1)
            rr+=rng.uniform(10,15)
# 木质部
bnd=[RP]+list(RB[1:-1])+[RX+36];rays=TB[:-1]
for a_,b_ in zip(bnd,bnd[1:]):
    W=b_-a_;sizes=[];s_=0
    while s_<W:
        uu=s_/W;z=14.2*(1-uu**2.4)+6*uu**2.4;sizes.append((s_+z/2,z,uu));s_+=z
    kf=W/s_;nt=int(2*np.pi*(a_+b_)/2/13);ph=rng.uniform(0,1);jit=rng.normal(0,.16,nt)
    for (c_,z,uu) in sizes:
        rr0=a_+c_*kf
        for j in range(nt):
            th=(j+ph+jit[j]+rng.normal(0,.05))/nt*2*np.pi;rr=rr0+rng.normal(0,z*.11);x,yv=rr*math.cos(th),rr*math.sin(th)
            dt=np.abs(((th-rays-wave(rr,np.arange(len(N)))+np.pi)%(2*np.pi))-np.pi).min()*rr
            if dt<8.6: continue
            if free(x,yv,min(z,12)*.42): add(x,yv,0,sector(th-0),uu,z*.44)
P=np.array(pts);print('填充',len(P),'其中射线',typ.count(2),'髓',typ.count(3))
A=np.r_[X,P];wA=np.r_[S**2,np.array(ww)**2];ty=np.r_[np.ones(n,int),np.array(typ)];se=np.r_[sec,np.array(sc)];la=np.r_[np.zeros(n),np.array(late)]
# 外圈护边
gh=np.array([((RX+58)*math.cos(a),(RX+58)*math.sin(a)) for a in np.linspace(0,2*np.pi,500,endpoint=False)]);nA=len(A);A=np.r_[A,gh];wA=np.r_[wA,np.full(500,20.)]
# 幂图：提升到抛物面求下凸包
z=(A**2).sum(1)-wA;H=ConvexHull(np.c_[A,z],qhull_options='QJ Pp');low=H.equations[:,2]<-1e-12;F=H.simplices[low];eq=H.equations[low]
V=np.c_[-eq[:,0]/eq[:,2]/2,-eq[:,1]/eq[:,2]/2]
inc=[[] for _ in range(len(A))]
for i,t_ in enumerate(F):
    for v_ in t_: inc[v_].append(i)
vid={};VV=[];cells=[]
def vtx(p):
    k=(round(p[0]*8),round(p[1]*8))
    if k not in vid: vid[k]=len(VV);VV.append(p)
    return vid[k]
bad=0
for i in range(nA):
    if len(inc[i])<3: bad+=1;cells.append([]);continue
    p=V[inc[i]];c_=p.mean(0);o=np.argsort(np.arctan2(p[:,1]-c_[1],p[:,0]-c_[0]));q=[]
    for j in o:
        k=vtx(V[inc[i][j]])
        if not q or q[-1]!=k: q.append(k)
    if len(q)>1 and q[0]==q[-1]: q.pop()
    cells.append(q if len(q)>2 else [])
VV=np.array(VV);print('顶点',len(VV),'细胞',nA,'空',bad,'越界',np.abs(VV).max())
used=np.zeros(len(VV),bool)
for c_ in cells: used[c_]=True
VV=np.clip(VV,-1080,1080);assert len(VV)<65536
buf=[np.round(VV*30).astype('<i2').tobytes(),np.array([len(c_) for c_ in cells],'u1').tobytes(),np.array([v for c_ in cells for v in c_],'<u2').tobytes(),(ty*32+se).astype('u1').tobytes(),np.round(la*255).astype('u1').tobytes()]
ln=[len(b) for b in buf];raw=b''.join(buf);co=zlib.compressobj(9,zlib.DEFLATED,-15);z_=co.compress(raw)+co.flush();print('压缩后',len(z_)//1024,'KB')
for i,c in enumerate(C): c['x']=round(float(X[i,0]),1);c['Y']=round(float(X[i,1]),1);c['s']=round(float(S[i]),1)
D['rings']=[B,[round(float(v),2) for v in RB]];D['pith']=[RP,26,RP-34];D['tb']=[round(float(v),5) for v in TB]
D['geo']=dict(nv=len(VV),nc=nA,len=ln);D['mesh']=base64.b64encode(z_).decode()
for c in C:
    c['f']=round(c['f'],1)
    for k in('nb','w'): 
        if not c[k]: del c[k]
    for k in 'ab':
        if not c[k]: del c[k]
open(R0+'/assets/d-nianlun.js','w',encoding='utf8').write('window.NL='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n');print(os.path.getsize(R0+'/assets/d-nianlun.js')//1024,'KB')
