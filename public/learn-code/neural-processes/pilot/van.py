"""The cool van: a night is 41 readings (every 15 min over 10 h), degrees C, minus 5."""
import numpy as np
T=np.linspace(0,10,41); G=len(T)
AMP,ELL,NOISE=1.5,1.5,.2            # steady nights
LOW,HIGH,WAMP=-1.,2.,.3             # switch nights: 4 then 7 degrees, slow wobble
LIMIT,ALLOWED=1.,2.                 # above 6 degrees for more than 2 hours in total: lost
def rbf(a,e,t=T): return a*a*np.exp(-.5*((t[:,None]-t[None])/e)**2)
SW=np.linspace(0,10,201); SW=(SW[1:]+SW[:-1])/2   # 200 possible switch moments, equally likely
STEP=np.where(T[None]<SW[:,None],LOW,HIGH)        # (200,41)
KS=rbf(AMP,ELL)+NOISE**2*np.eye(G); KW=rbf(WAMP,ELL)+NOISE**2*np.eye(G)
KB=rbf(1.,ELL)+NOISE**2*np.eye(G); CB=np.linalg.cholesky(KB)   # both: a switch and a strong wobble
CS=np.linalg.cholesky(KS); CW=np.linalg.cholesky(KW)
def nights(rng,n,world):
    z=rng.normal(size=(n,G))
    if world=='steady': return z@CS.T
    return STEP[rng.integers(0,len(SW),n)]+z@(CB if world=='both' else CW).T
def contexts(rng,n,k): return np.argsort(rng.random((n,G)),1)[:,:k]
# Every predictor returns a mixture: log weights (n,J), means (n,J,41), and covariance (n,41,41) shared by components
def gauss(idx,y,means,K):
    """Bell with one of J mean curves (J,41), same K: condition on y (n,k) at idx (n,k)."""
    n,k=idx.shape; J=len(means); r=np.arange(n)[:,None]
    A=K[idx[:,:,None],idx[:,None,:]]; B=K[idx]                     # (n,k,k),(n,k,41)
    W=np.linalg.solve(A,B); C=K[None]-np.swapaxes(B,1,2)@W
    res=y[:,None]-means[:,idx].transpose(1,0,2)                    # (n,J,k)
    M=means[None]+res@W
    q=(res*np.linalg.solve(A,np.swapaxes(res,1,2)).swapaxes(1,2)).sum(-1); lw=-.5*q
    lw=lw-np.logaddexp.reduce(lw,axis=1,keepdims=True)
    return lw,M,C
def exact(idx,y,world):
    return gauss(idx,y,np.zeros((1,G)),KS) if world=='steady' else gauss(idx,y,STEP,KB if world=='both' else KW)
def marg(p):
    """mean, sd, and a function for the log density of each reading"""
    lw,M,C=p; w=np.exp(lw)[...,None]; v=np.einsum('nii->ni',C) if C.ndim==3 else C
    v=np.maximum(v,1e-6); m=(w*M).sum(1); s=np.sqrt(v+(w*(M-m[:,None])**2).sum(1)); return m,s,v
def logmix(p,Y):
    lw,M,C=p; m,s,v=marg(p); a=lw[...,None]-.5*((Y[:,None]-M)**2/v[:,None]+np.log(2*np.pi*v[:,None]))
    return np.logaddexp.reduce(a,axis=1)
def logbell(m,s,Y): return -.5*((Y-m)/s)**2-np.log(s)-.5*np.log(2*np.pi)
def hidden(idx): h=np.ones((len(idx),G),bool); h[np.arange(len(idx))[:,None],idx]=False; return h
def lost(curves): return (curves>LIMIT).sum(-1)*.25>ALLOWED
def draw(rng,p,S):
    lw,M,C=p; n=len(lw); u=rng.random((n,S,1)); c=(np.exp(lw).cumsum(1)[:,None]<u).sum(-1).clip(max=lw.shape[1]-1)
    L=np.linalg.cholesky(C+1e-7*np.eye(G)); return M[np.arange(n)[:,None],c]+rng.normal(size=(n,S,G))@np.swapaxes(L,1,2)
# rivals learned from past nights P (N,41)
def moments(P): m=P.mean(0); return m,np.cov(P.T)
def fit_kernel(P):
    from scipy.optimize import minimize
    S2=(P.T@P)/len(P); s1=P.mean(0); one=np.ones(G)
    def f(q):
        a,e,s=np.exp(q[:3]); mu=q[3]; K=rbf(a,e)+s*s*np.eye(G)
        L=np.linalg.cholesky(K+1e-9*np.eye(G)); R=S2-mu*(np.outer(one,s1)+np.outer(s1,one))+mu*mu
        return np.log(np.diag(L)).sum()+.5*np.trace(np.linalg.solve(K,R))
    o=min((minimize(f,[0,l,-1.5,0],method='Nelder-Mead',options=dict(maxiter=600)) for l in (-.5,.7,1.5)),key=lambda o:o.fun); return np.exp(o.x[:3]),o.x[3]
def similar(idx,y,P,h,s):
    """every past night weighted by fit at the readings (width h), then a bell of width s around each"""
    d=((y[:,None]-P[:,idx].transpose(1,0,2))**2).sum(-1); lw=-.5*d/h**2; lw-=np.logaddexp.reduce(lw,axis=1,keepdims=True)
    return lw,np.broadcast_to(P[None],(len(y),)+P.shape),np.full((len(y),G),s*s)
