import os; os.environ['OMP_NUM_THREADS']='1'
from pilot import *
import time
t0=time.time()
P,R=world(F(1,2),4,1); beta=[[F(1,2),F(1,2)],[F(3,4),F(1,4)]]; pi=[[F(4,5),F(1,5)],[F(1,4),F(3,4)]]
tr=trajs(P,R,beta,pi,3); Q,V=qv(P,R,pi,3)
print('Q',[{k:str(v) for k,v in q.items()} for q in Q]); print('V',[{k:str(v) for k,v in q.items()} for q in V])
nm={0:'g',1:'w'};an={0:'run',1:'svc'}
for p,w,r,h in sorted(tr,key=lambda x:-x[0]): print(' '.join(nm[s]+an[a] for s,a in h),r,sum(r),'pb',p,float(p),'w',[str(x) for x in w],float(w[-1]))
print('sum p',sum(x[0] for x in tr),'Ew',sum(x[0]*x[1][-1] for x in tr))
# share matched / no weights by horizon
print('horizon: Ew2, ESS frac, sd IS, PD, DR exactQ')
for T in range(1,13):
    t=trajs(P,R,beta,pi,T) if T<=8 else None
    if t:
        Qt,Vt=qv(P,R,pi,T); e=float(sum(x[0]*x[1][-1]**2 for x in t))
        print(T,float(Vt[0][0]),round(e,3),round(1/e,3),*[round(float(moments(t,f)[1])**.5,3) for f in (IS,PD,DR(Qt,Vt))])
M=np.array([[float(sum(pi[s][a]**2/beta[s][a]*P[s,a].get(s2,0) for a in (0,1))) for s2 in (0,1)] for s in (0,1)])
print('spectral radius',max(abs(np.linalg.eigvals(M))));
v=np.ones(2)
for T in range(1,31):
    v=M@v
    if T in(3,5,10,20,30): print('Ew2 T',T,v[0])
# wrong beta x Q table
def mom2(b2,Qh,Vh):
    tot=F(0)
    for p,w,r,h in tr:
        prev=F(1);cur=F(1);x=F(0)
        for t,(s,a) in enumerate(h):
            cur=prev*pi[s][a]/b2[s][a]; x+=prev*Vh[t][s]+cur*(r[t]-Qh[t][s,a]); prev=cur
        tot+=p*x
    return tot
rough=[{k:F(R[k]*(3-t)) for k in P} for t in range(3)]
def mkV(q): return [{s:sum(pi[s][a]*q[t][s,a] for a in(0,1)) for s in(0,1)} for t in range(3)]
zero=[{k:F(0) for k in P}]*3
bw=[[F(1,2)]*2]*2
for nb,b2 in (('true beta',beta),('wrong 1/2',bw)):
    for nq,q in (('zero',zero),('rough R*left',rough),('exact',Q)):
        x=mom2(b2,q,mkV(q)); sd=float(moments(tr,DR(q,mkV(q)))[1])**.5 if b2 is beta else None; print(nb,nq,float(x),sd)
print('rough V0',float(mkV(rough)[0][0]))
# simulate 2000 logs of n=20,100
rng=np.random.default_rng(0); p=np.array([float(x[0]) for x in tr]); W=np.array([[float(a) for a in x[1]] for x in tr]); Rr=np.array([x[2] for x in tr],float); G=Rr.sum(1); drv=np.array([float(DR(Q,V)(*x[1:])) for x in tr]); drr=np.array([float(DR(rough,mkV(rough))(*x[1:])) for x in tr])
for n in (1,5,20,100,1000):
    idx=rng.choice(len(tr),size=(20000,n) if n<1000 else (3000,n),p=p/p.sum()); w=W[idx]; wl=w[...,-1]; g=G[idx]
    est={'raw':g.mean(1),'IS':(wl*g).mean(1),'WIS':(wl*g).sum(1)/wl.sum(1),'PD':(w*Rr[idx]).sum(2).mean(1),'WPD':((w*Rr[idx]).sum(1)/w.sum(1)).sum(1),'DRexact':drv[idx].mean(1),'DRrough':drr[idx].mean(1)}
    ess=(wl.sum(1)**2/(wl**2).sum(1)).mean()
    print(n,'ESS',round(ess,2),{k:(round(v.mean()-6.41,3),round(v.std(),3),round(((v-6.41)**2).mean()**.5,3)) for k,v in est.items()},'P(IS>12)',(est['IS']>12).mean())
# infinite variance
print('--- loop'); c=.8; vt=1/(1-c)
for b in (.5,.75,.9):
    print('beta',b,'ratio c/beta',c/b, 'E(wG)^2', sum((1-c)*c**(k-1)*b**-k*k*k for k in range(1,4000)) if c/b<1 else 'inf')
    for n in (100,1000,10000,100000):
        reps=400; o=[];wi=[];mx=[]
        for i in range(reps):
            rg=np.random.default_rng([7,int(b*100),n,i])
            # K: number of run-days; survive draws; end by stop -> weight 0
            stop=rg.geometric(1-b,size=n) if b<1 else np.full(n,10**9)   # day at which 'stop' chosen
            fail=rg.geometric(1-c,size=n)
            ok=fail<stop; k=fail; w=np.where(ok,b**-np.minimum(k,600).astype(float),0.); 
            o.append((w*k).mean()); wi.append((w*k).sum()/w.sum() if w.sum()>0 else 0); mx.append((w*k).max()/max((w*k).sum(),1e-300))
        o=np.array(o);wi=np.array(wi)
        print('  n',n,'ord median',round(np.median(o),3),'mean',round(o.mean(),3),'IQR',np.round(np.percentile(o,[5,25,75,95]),2),'max',round(o.max(),1),'below',(o<vt).mean(),'| wtd med',round(np.median(wi),3),np.round(np.percentile(wi,[5,95]),2),'below',(wi<vt).mean(),'top share',round(np.median(mx),3))
print(time.time()-t0)
# two-step uncorrected
Qs,Vs=Q,V
for (s,a) in P:
    un=F(0);co=F(0)
    for s2,p2 in P[s,a].items():
        for a2 in (0,1):
            for s3,p3 in P[s2,a2].items():
                x=R[s2,a2]+V[2][s3]; un+=p2*beta[s2][a2]*p3*x; co+=p2*pi[s2][a2]*p3*x
    print((nm[s],an[a]),'q_pi',float(Q[0][s,a]),'1step E',float(R[s,a]+sum(p2*V[1][s2] for s2,p2 in P[s,a].items())),'2step uncorrected',float(R[s,a]+un),'corrected',float(R[s,a]+co))
