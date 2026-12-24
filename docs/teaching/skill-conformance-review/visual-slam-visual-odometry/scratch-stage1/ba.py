import numpy as np, cv2
K=np.array([[800,0,319.5],[0,800,239.5],[0,0,1.]])
def skew(v):
    z=np.zeros(len(v));return np.stack([z,-v[:,2],v[:,1],v[:,2],z,-v[:,0],-v[:,1],v[:,0],z],1).reshape(-1,3,3)
def resid(R,t,X,ci,pi,uv):
    Xc=np.einsum('nij,nj->ni',R[ci],X[pi])+t[ci]; return Xc[:,:2]/Xc[:,2:]*800+K[:2,2]-uv,Xc
def adjust(R,t,X,ci,pi,uv,fixed,iters=15,huber=2.,fix_scale=None,log=None):
    """LM on camera poses (left perturbation) and points; Schur complement on points"""
    R,t,X=R.copy(),t.copy(),X.copy();nc,npt=len(R),len(X);lam=1e-4
    free=np.setdiff1d(np.arange(nc),fixed);idx=-np.ones(nc,int);idx[free]=np.arange(len(free));F=len(free)
    def cost(e):
        n=np.linalg.norm(e,axis=1);return np.where(n<huber,n**2,2*huber*n-huber**2).sum()
    e,Xc=resid(R,t,X,ci,pi,uv);c=cost(e)
    if log is not None: log.append(c)
    for _ in range(iters):
        n=np.linalg.norm(e,axis=1);w=np.where(n<huber,1,huber/np.maximum(n,1e-9))*(Xc[:,2]>.01)
        iz=1/Xc[:,2];J=np.zeros((len(e),2,3));J[:,0,0]=J[:,1,1]=800*iz;J[:,0,2]=-800*Xc[:,0]*iz**2;J[:,1,2]=-800*Xc[:,1]*iz**2
        Jp=np.einsum('nij,njk->nik',J,R[ci]);Jc=np.concatenate([-np.einsum('nij,njk->nik',J,skew(Xc)),J],2)
        k=idx[ci];m=k>=0
        V=np.zeros((npt,3,3));np.add.at(V,pi,np.einsum('n,nki,nkj->nij',w,Jp,Jp));gp=np.zeros((npt,3));np.add.at(gp,pi,np.einsum('n,nki,nk->ni',w,Jp,e))
        U=np.zeros((F,6,6));np.add.at(U,k[m],np.einsum('n,nki,nkj->nij',w[m],Jc[m],Jc[m]));gc=np.zeros((F,6));np.add.at(gc,k[m],np.einsum('n,nki,nk->ni',w[m],Jc[m],e[m]))
        Wd=np.zeros((F,npt,6,3)) if F*npt<4e5 else None
        np.add.at(Wd,(k[m],pi[m]),np.einsum('n,nki,nkj->nij',w[m],Jc[m],Jp[m]))
        while True:
            Vi=np.linalg.inv(V+(lam*np.trace(V,axis1=1,axis2=2)[:,None,None]+1e-9)*np.eye(3))
            Y=np.einsum('cpij,pjk->cpik',Wd,Vi)
            Sm=-np.einsum('cpij,dpkj->cidk',Y,Wd,optimize=True)
            for a in range(F): Sm[a,:,a,:]+=U[a]+lam*np.diag(np.diag(U[a]))
            rhs=-(gc-np.einsum('cpij,pj->ci',Y,gp))
            dc=np.linalg.solve(Sm.reshape(6*F,6*F),rhs.ravel()).reshape(F,6) if F else np.zeros((0,6))
            dp=-np.einsum('pij,pj->pi',Vi,gp+np.einsum('cpij,ci->pj',Wd,dc))
            R2,t2=R.copy(),t.copy()
            for a,cidx in enumerate(free):
                dR=cv2.Rodrigues(dc[a,:3])[0];R2[cidx]=dR@R[cidx];t2[cidx]=dR@t[cidx]+dc[a,3:]
            X2=X+dp;e2,Xc2=resid(R2,t2,X2,ci,pi,uv);c2=cost(e2)
            if c2<c: lam=max(lam/5,1e-9);break
            lam*=5
            if lam>1e6: return R,t,X
        done=(c-c2)<1e-5*c;R,t,X,e,Xc,c=R2,t2,X2,e2,Xc2,c2
        if log is not None: log.append(c)
        if done: break
    return R,t,X
