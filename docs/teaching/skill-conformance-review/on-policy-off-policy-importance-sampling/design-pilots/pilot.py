import itertools, numpy as np
from fractions import Fraction as F
# states 0 good 1 worn ; actions 0 run 1 service
def world(p_wear=F(2,5), rg=5, rw=1, cs=-1):
    P={(0,0):{0:1-p_wear,1:p_wear},(1,0):{1:F(1)},(0,1):{0:F(1)},(1,1):{0:F(1)}}
    R={(0,0):rg,(1,0):rw,(0,1):cs,(1,1):cs}
    return P,R
def trajs(P,R,beta,pi,T):
    out=[]
    def rec(s,t,pb,w,ws,rs,path):
        if t==T: out.append((pb,ws,rs,path)); return
        for a in (0,1):
            if beta[s][a]==0: continue
            rho=pi[s][a]/beta[s][a]
            for s2,p in P[s,a].items():
                # last next state is irrelevant: collapse
                if t==T-1:
                    if s2!=min(P[s,a]): continue
                    p=F(1)
                rec(s2,t+1,pb*beta[s][a]*p,w*rho,ws+[w*rho],rs+[R[s,a]],path+[(s,a)])
    rec(0,0,F(1),F(1),[],[],[]); return out
def qv(P,R,pi,T):
    V={0:F(0),1:F(0)};Q=[None]*T;Vs=[None]*(T+1);Vs[T]=V
    for t in range(T-1,-1,-1):
        Q[t]={k:R[k]+sum(p*Vs[t+1][s2] for s2,p in P[k].items()) for k in P}
        Vs[t]={s:sum(pi[s][a]*Q[t][s,a] for a in (0,1)) for s in (0,1)}
    return Q,Vs
def moments(tr,f):
    m=sum(p*f(w,r,h) for p,w,r,h in tr); m2=sum(p*f(w,r,h)**2 for p,w,r,h in tr); return m,m2-m*m
def IS(w,r,h): return w[-1]*sum(r)
def PD(w,r,h): return sum(a*b for a,b in zip(w,r))
def DR(Q,V):
    def f(w,r,h):
        prev=F(1);tot=F(0)
        for t in range(len(r)):
            s,a=h[t]; tot+=prev*V[t][s]+w[t]*(r[t]-Q[t][s,a]); prev=w[t]
        return tot
    return f
def wis_exact(tr,ns):
    p=np.array([float(x[0]) for x in tr]);w=np.array([float(x[1][-1]) for x in tr]);g=np.array([float(sum(x[2])) for x in tr])
    x,c=np.polynomial.legendre.leggauss(400)
    # map u in (0,inf) : u=y/(1-y)  piecewise
    out={}
    edges=np.r_[0,np.logspace(-6,5,60)]
    us=np.concatenate([(b-a)/2*x+(a+b)/2 for a,b in zip(edges,edges[1:])]);cs=np.concatenate([(b-a)/2*c for a,b in zip(edges,edges[1:])])
    E=np.exp(-np.outer(us,w)); phi=E@p; a1=E@(p*w*g); a2=E@(p*w*w*g*g)
    for n in ns:
        m=n*np.sum(cs*a1*phi**(n-1)); s=np.sum(cs*us*(n*a2*phi**(n-1)+ (n*(n-1)*a1**2*phi**(n-2) if n>1 else 0)))
        out[n]=(m,s-m*m)
    return out
if __name__=='__main__':
    for (bg,bw,pg,pw,wear,rg,rw) in [(F(1,2),F(1,4),F(4,5),F(1,4),F(2,5),5,1),(F(1,2),F(3,4),F(4,5),F(1,4),F(1,2),4,1),(F(1,2),F(4,5),F(9,10),F(1,5),F(1,2),4,1),(F(2,5),F(4,5),F(4,5),F(1,5),F(1,2),4,1)]:
        P,R=world(wear,rg,rw); beta=[[bg,1-bg],[bw,1-bw]]; pi=[[pg,1-pg],[pw,1-pw]]
        T=3; tr=trajs(P,R,beta,pi,T); Q,V=qv(P,R,pi,T); Qb,Vb=qv(P,R,beta,T)
        print('beta',bg,bw,'pi',pg,pw,'wear',wear,'R',rg,rw,'ntraj',len(tr),'maxw',max(x[1][-1] for x in tr),'Ew2',float(sum(x[0]*x[1][-1]**2 for x in tr)))
        print('  v_pi',V[0][0],float(V[0][0]),'v_beta',float(Vb[0][0]))
        rough=[{k:F(x) for k,x in {(0,0):R[0,0]*1,(1,0):R[1,0],(0,1):R[0,1],(1,1):R[1,1]}.items()} for _ in range(T)]
        rv=[{s:sum(pi[s][a]*rough[t][s,a] for a in(0,1)) for s in (0,1)} for t in range(T)]
        for n,f in [('IS',IS),('PD',PD),('DR exact',DR(Q,V)),('DR rough',DR(rough,rv))]:
            m,v=moments(tr,f); print('  ',n,float(m),float(v)**.5)
        g=moments(tr,lambda w,r,h:F(sum(r)));print('  raw G under beta sd',float(g[1])**.5)
        for n,(m,v) in wis_exact(tr,[1,2,5,10,20,50,100]).items(): print('   WIS n',n,round(m,4),'bias',round(m-float(V[0][0]),4),'sd',round(v**.5,4),'IS sd',round((float(moments(tr,IS)[1])/n)**.5,4))
