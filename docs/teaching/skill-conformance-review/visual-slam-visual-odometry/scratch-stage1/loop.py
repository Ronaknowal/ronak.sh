import numpy as np, cv2, pickle, sys, time
from vo import *
# usage: loop.py <run> <steps> [nojoin]   nojoin: the control, the same adjustment without joining
JOIN='nojoin' not in sys.argv
name=sys.argv[1];F,Rk,tk,X,of,log=pickle.load(open(f'vo-{name}.pkl','rb'));z=np.load('traj-%s.npz'%name);Rt,Ct=z['Rt'],z['Ct'];n=80
v=VO(F);v.Rk,v.tk,v.X,v.of=Rk,tk,X,of
def rep(tag):
    R=np.array([v.Rk[k] for k in range(n)]);t=np.array([v.tk[k] for k in range(n)]);C=centre(R,t);a,A,c=ate(C,Ct);ar,_,_=ate(C/C_scale,Ct,False)
    # align on first 10 only
    c1,R1,t1=align(C[:10],Ct[:10]);B=c1*C@R1.T+t1
    print(tag,'ATE sim %.4f'%a,'rigid(with start scale) %.4f'%ar,'end miss after aligning first ten %.3f'%np.linalg.norm(B[-1]-Ct[-1]),'RPE1 %.4f m %.3f deg'%rpe(R,C,Rt,Ct,1,c),'RPE10 %.4f %.3f'%rpe(R,C,Rt,Ct,10,c),flush=True);return A
C=centre(np.array([v.Rk[k] for k in range(n)]),np.array([v.tk[k] for k in range(n)]));C_scale=1/align(C[:10],Ct[:10])[0]
A0=rep('before')
# words
D=np.concatenate([f[1][::6] for f in F]);cv2.setRNGSeed(0);t0=time.time();_,_,voc=cv2.kmeans(D,300,None,(3,12,1e-3),1,cv2.KMEANS_PP_CENTERS)
h=np.array([np.bincount(((f[1]@voc.T)*2-(voc**2).sum(1)).argmax(1),minlength=300) for f in F]).astype(float);idf=np.log(n/np.maximum((h>0).sum(0),1));B=h/h.sum(1,keepdims=True)*idf;B/=np.linalg.norm(B,axis=1,keepdims=True)
S=B@B.T;print('words',round(time.time()-t0,1),'sim at 1,3,6,12,30 frames',[round(np.mean(np.diag(S,d)),3) for d in (1,3,6,12,30)])
cand=[(S[i,j],i,j) for i in range(n) for j in range(i-30)];cand.sort(reverse=True);
dist=lambda i,j:np.linalg.norm(Ct[i]-Ct[j]);hd=lambda i,j:np.degrees(np.arccos(np.clip((Rt[i]@Rt[j].T)[2,2],-1,1)))
print('top',[(round(s,2),i,j,round(dist(i,j),2),round(hd(i,j))) for s,i,j in cand[:12]])
ver=[]
for s,i,j in cand[:40]:
    a,b=match(F[j][1],F[i][1]);ok=v.of[j][a]>=0;a,b=a[ok],b[ok]
    if len(a)<8: ver.append((i,j,len(a),0));continue
    cv2.setRNGSeed(0);g,r,t,inl=cv2.solvePnPRansac(v.X[v.of[j][a]],F[i][0][b],K,None,reprojectionError=2.5,iterationsCount=500,confidence=.999);m=0 if inl is None else len(inl);ver.append((i,j,len(a),m))
    if m>=30: ver[-1]+=(a[inl.ravel()],b[inl.ravel()],cv2.Rodrigues(r)[0],t.ravel())
print('verified',[(x[0],x[1],x[2],x[3],round(hd(x[0],x[1]))) for x in ver if x[3]>=30]);print('rejected',[(x[0],x[1],x[2],x[3],round(hd(x[0],x[1]))) for x in ver if x[3]<30])
good=[x for x in ver if x[3]>=30]
i,j,_,_,a,b,R,t=max(good,key=lambda x:x[3]);c0=-R.T@t;c1=-v.Rk[i].T@v.tk[i];print('loop',i,j,'position by tracking minus by loop, m',np.linalg.norm(c0-c1)*1/C_scale**-1 if 0 else np.linalg.norm(c0-c1)/C_scale,'turn',np.degrees(np.arccos(np.clip((np.trace(R@v.Rk[i].T)-1)/2,-1,1))))
rr=v.tk;e=0
# merge duplicates
par=np.arange(len(v.X))
def root(p):
    while par[p]!=p:p=par[p]
    return p
m=0
for i,j,_,_,a,b,R,t in good:
    for x,y in zip(a,b):
        q=v.of[j][x];p=v.of[i][y]
        if not JOIN: continue
        if p<0: v.of[i][y]=q;m+=1
        else:
            p,q=root(p),root(q)
            if p!=q: par[max(p,q)]=min(p,q);m+=1
rt=np.array([root(p) for p in range(len(par))])
for k in range(n): o=v.of[k]>=0;v.of[k][o]=rt[v.of[k][o]]
print('joined',m)
class W: pass
def full(iters):
    ks=list(range(n));ci=[];pi=[];uv=[]
    for k in ks:
        i=np.flatnonzero(v.of[k]>=0);ci.append(np.full(len(i),k));pi.append(v.of[k][i]);uv.append(F[k][0][i])
    ci,pi,uv=map(np.concatenate,(ci,pi,uv));cnt=np.bincount(pi,minlength=len(v.X));keep=np.flatnonzero(cnt>=3);rng=np.random.default_rng(0)
    near=np.zeros(len(v.X),bool)
    for g in good: near[v.of[g[1]][v.of[g[1]]>=0]]=1
    keep=np.union1d(keep[near[keep]],rng.choice(keep,min(3000,len(keep)),False));ok=np.isin(pi,keep);ci,pi,uv=ci[ok],pi[ok],uv[ok];ids,pi=np.unique(pi,return_inverse=True)
    print('obs',len(uv),'pts',len(ids),flush=True);lg=[];t0=time.time();R,t,X=adjust(np.array([v.Rk[k] for k in ks]),np.array([v.tk[k] for k in ks]),v.X[ids],ci,pi,uv,[0],iters,log=lg);v.X[ids]=X
    for k in ks: v.Rk[k],v.tk[k]=R[k],t[k]
    print('time',round(time.time()-t0,1),'mean cost per obs',np.round(np.array(lg)/len(uv),2))
full(int(sys.argv[2]));A1=rep('after');np.savez(f"{'loop' if JOIN else 'ctrl'}-{name}.npz",A0=A0,A1=A1,Ct=Ct,S=S)
