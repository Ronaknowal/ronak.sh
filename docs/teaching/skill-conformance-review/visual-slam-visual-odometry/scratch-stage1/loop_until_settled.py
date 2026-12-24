# the design reviewer's script, repeated by the author: samples of points, 3 steps against 30, joined and not joined
import sys;sys.path.insert(0,'.')
import numpy as np,cv2,pickle,copy,time
from vo import *
F,Rk0,tk0,X0,of0,_=pickle.load(open('vo-win6.pkl','rb'));z=np.load('traj-win6.npz');Rt,Ct=z['Rt'],z['Ct'];n=80
def rep(tag,Rk,tk):
    R=np.array([Rk[k] for k in range(n)]);t=np.array([tk[k] for k in range(n)]);C=centre(R,t);a,A,c=ate(C,Ct);e=np.linalg.norm(A-Ct,axis=1);c1,R1,t1=align(C[:10],Ct[:10]);B=c1*C@R1.T+t1
    print(f'{tag:44s} ATE(scale) {a*1000:.2f} mm  RPE1 {rpe(R,C,Rt,Ct,1,c)[0]*1000:.2f} RPE10 {rpe(R,C,Rt,Ct,10,c)[0]*1000:.2f} mm {rpe(R,C,Rt,Ct,10,c)[1]:.3f} deg end {np.linalg.norm(B[-1]-Ct[-1])*1000:.1f}',flush=True)
rep('tracked, window 6',Rk0,tk0)
v=VO(F);v.X,v.of=X0,of0;v.Rk,v.tk=Rk0,tk0
good=[]
for i in range(72,80):
    for j in range(0,10):
        a,b=match(F[j][1],F[i][1]);ok=of0[j][a]>=0;a,b=a[ok],b[ok]
        if len(a)<30: continue
        cv2.setRNGSeed(0);g,r,t,inl=cv2.solvePnPRansac(X0[of0[j][a]],F[i][0][b],K,None,reprojectionError=2.5,iterationsCount=500,confidence=.999)
        if inl is not None and len(inl)>=100: good.append((i,j,a[inl.ravel()],b[inl.ravel()]))
print('verified pairs',len(good),flush=True)
def joined():
    of=[o.copy() for o in of0];par=np.arange(len(X0))
    def root(p):
        while par[p]!=p:p=par[p]
        return p
    for i,j,a,b in good:
        for x,y in zip(a,b):
            q,p=of[j][x],of[i][y]
            if p<0: of[i][y]=q
            else:
                p,q=root(p),root(q)
                if p!=q: par[max(p,q)]=min(p,q)
    rt=np.array([root(p) for p in range(len(par))])
    for k in range(n): o=of[k]>=0;of[k][o]=rt[of[k][o]]
    return of
OJ=joined()
def full(of,cap,iters,seed=0,huber=2.):
    ci=[];pi=[];uv=[]
    for k in range(n):
        i=np.flatnonzero(of[k]>=0);ci.append(np.full(len(i),k));pi.append(of[k][i]);uv.append(F[k][0][i])
    ci,pi,uv=map(np.concatenate,(ci,pi,uv));cnt=np.bincount(pi,minlength=len(X0));keep=np.flatnonzero(cnt>=3)
    near=np.zeros(len(X0),bool)
    for g in good: near[of[g[1]][of[g[1]]>=0]]=1
    if cap: keep=np.union1d(keep[near[keep]],np.random.default_rng(seed).choice(keep,min(cap,len(keep)),False))
    ok=np.isin(pi,keep);ci,pi,uv=ci[ok],pi[ok],uv[ok];ids,pi=np.unique(pi,return_inverse=True);lg=[];t0=time.time()
    R,t,X=adjust(np.array([Rk0[k] for k in range(n)]),np.array([tk0[k] for k in range(n)]),X0[ids],ci,pi,uv,[0],iters,huber=huber,log=lg)
    e=np.linalg.norm(resid(R,t,X,ci,pi,uv)[0],axis=1);per=np.bincount(ci,minlength=n)
    return R,t,f'pts {len(ids)} obs {len(uv)} min/frame {per.min()} steps {len(lg)-1} cost/obs {lg[0]/len(uv):.2f}->{lg[-1]/len(uv):.2f} >3px {(e>3).mean():.3f} {time.time()-t0:.0f}s'
for sd in range(4):
  for nm,of,it in (('joined 3 steps',OJ,3),('joined, finished',OJ,30),('not joined, finished',of0,30)):
    R,t,s=full(of,3000,it,seed=sd);rep(f'sample {sd} '+nm,dict(enumerate(R)),dict(enumerate(t)));print('    ',s,flush=True)
