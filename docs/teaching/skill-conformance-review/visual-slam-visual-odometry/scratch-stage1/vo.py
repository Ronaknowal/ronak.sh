import numpy as np, cv2, time, sys
from ba import *
cv2.setNumThreads(3)
def centre(R,t): return -np.einsum('nji,nj->ni',R,t)
def features(I,n=900):
    s=cv2.SIFT_create(n);out=[]
    for im in I:
        k,d=s.detectAndCompute(im,None);d=np.sqrt(d/d.sum(1,keepdims=True));out.append((np.array([p.pt for p in k]),d.astype(np.float32)))
    return out
def match(d1,d2,r=.8):
    D=d1@d2.T;a=np.argsort(-D,1)[:,:2];i=np.arange(len(d1));x=np.sqrt(np.maximum(2-2*D[i,a[:,0]],0));y=np.sqrt(np.maximum(2-2*D[i,a[:,1]],1e-12))
    ok=(x<r*y)&(D.argmax(0)[a[:,0]]==i);return i[ok],a[ok,0]
def rays(uv): return np.c_[(uv-K[:2,2])/800,np.ones(len(uv))]
def tri(R1,t1,R2,t2,u1,u2):
    X=cv2.triangulatePoints(K@np.c_[R1,t1],K@np.c_[R2,t2],u1.T.astype(float),u2.T.astype(float));X=(X[:3]/X[3]).T
    z1=(X@R1.T+t1)[:,2];z2=(X@R2.T+t2)[:,2];r1=rays(u1)@R1;r2=rays(u2)@R2
    ang=np.degrees(np.arccos(np.clip((r1*r2).sum(1)/np.linalg.norm(r1,axis=1)/np.linalg.norm(r2,axis=1),-1,1)))
    p=lambda R,t:(X@R.T+t)[:,:2]/(X@R.T+t)[:,2:]*800+K[:2,2]
    err=np.maximum(np.linalg.norm(p(R1,t1)-u1,axis=1),np.linalg.norm(p(R2,t2)-u2,axis=1));return X,(z1>0)&(z2>0),ang,err
class VO:
    def __init__(s,F,window=6,ba=True,min_ang=1.0):
        s.F=F;s.w=window;s.ba=ba;s.min=min_ang;s.R=[];s.t=[];s.X=np.zeros((0,3));s.obs=[] ;s.of=[-np.ones(len(f[0]),int) for f in F];s.log=[]
    def start(s,k):
        i,j=match(s.F[0][1],s.F[k][1]);a,b=s.F[0][0][i],s.F[k][0][j];cv2.setRNGSeed(1)
        E,m=cv2.findEssentialMat(a,b,K,cv2.RANSAC,.999,1.);n,R,t,m=cv2.recoverPose(E[:3],a,b,K,mask=m);print('start',len(i),n)
        s.Rk={0:np.eye(3),k:R};s.tk={0:np.zeros(3),k:t.ravel()};s.new(0,k);s.bundle([0,k],[0]);
        # keep |t|=1
        c=np.linalg.norm(s.tk[k]);s.tk[k]/=c;s.X/=c
    def new(s,p,q):
        i,j=match(s.F[p][1],s.F[q][1]);f=(s.of[p][i]<0)&(s.of[q][j]<0);i,j=i[f],j[f]
        if len(i)==0:return
        X,fr,ang,err=tri(s.Rk[p],s.tk[p],s.Rk[q],s.tk[q],s.F[p][0][i],s.F[q][0][j]);ok=fr&(ang>s.min)&(err<2)
        n=len(s.X);m=ok.sum();s.X=np.r_[s.X,X[ok]];s.of[p][i[ok]]=n+np.arange(m);s.of[q][j[ok]]=n+np.arange(m)
    def bundle(s,ks,fixed,iters=8,log=None):
        ks=sorted(ks);ci=[];pi=[];uv=[]
        for a,k in enumerate(ks):
            i=np.flatnonzero(s.of[k]>=0);ci.append(np.full(len(i),a));pi.append(s.of[k][i]);uv.append(s.F[k][0][i])
        ci,pi,uv=map(np.concatenate,(ci,pi,uv));cnt=np.bincount(pi,minlength=len(s.X));ok=cnt[pi]>1;ci,pi,uv=ci[ok],pi[ok],uv[ok];ids,pi=np.unique(pi,return_inverse=True)
        R,t,X=adjust(np.array([s.Rk[k] for k in ks]),np.array([s.tk[k] for k in ks]),s.X[ids],ci,pi,uv,[ks.index(f) for f in fixed],iters,log=log);s.X[ids]=X
        for a,k in enumerate(ks): s.Rk[k],s.tk[k]=R[a],t[a]
        e=np.linalg.norm(resid(R,t,X,ci,pi,uv)[0],axis=1)
        for a,k in enumerate(ks):       # drop observations that do not fit
            i=np.flatnonzero(s.of[k]>=0);j=np.searchsorted(ids,s.of[k][i]);j=np.minimum(j,len(ids)-1);isin=ids[j]==s.of[k][i]
            Xc=X[j]@R[a].T+t[a];er=np.linalg.norm(Xc[:,:2]/Xc[:,2:]*800+K[:2,2]-s.F[k][0][i],axis=1);s.of[k][i[isin&(er>3)]]=-1
        return len(uv),len(ids),np.sqrt((e**2).mean())
    def track(s,k,refs):
        P=[];U=[];J=[]
        for r in refs:
            i,j=match(s.F[r][1],s.F[k][1]);f=(s.of[r][i]>=0)&(s.of[k][j]<0);i,j=i[f],j[f];_,q=np.unique(j,return_index=True)
            i,j=i[q],j[q];new=~np.isin(j,np.concatenate(J)) if J else np.ones(len(j),bool);P.append(s.of[r][i[new]]);J.append(j[new])
        P,J=np.concatenate(P),np.concatenate(J);cv2.setRNGSeed(1)
        ok,rv,tv,inl=cv2.solvePnPRansac(s.X[P],s.F[k][0][J],K,None,reprojectionError=2.,iterationsCount=300,confidence=.999)
        inl=inl.ravel();rv,tv=cv2.solvePnPRefineLM(s.X[P[inl]],s.F[k][0][J[inl]],K,None,rv,tv);s.Rk[k]=cv2.Rodrigues(rv)[0];s.tk[k]=tv.ravel()
        _,q=np.unique(P[inl],return_index=True);s.of[k][J[inl[q]]]=P[inl[q]];s.log.append((k,len(P),len(inl)))
    def run(s,n,k0=2):
        s.start(k0)
        for k in range(1,k0): s.track(k,[0,k0])
        for k in range(k0+1,n):
            refs=[r for r in range(k-1,max(-1,k-4),-1)];s.track(k,refs)
            for r in range(k-1,max(-1,k-4),-1): s.new(r,k)
            if s.ba:
                ks=list(range(max(0,k-s.w+1),k+1));s.bundle(ks,ks[:2])
def align(P,Q,scale=True):
    """similarity taking P onto Q (Umeyama)"""
    mp,mq=P.mean(0),Q.mean(0);U,D,Vt=np.linalg.svd((Q-mq).T@(P-mp)/len(P));S=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);R=U@S@Vt
    c=(D*np.diag(S)).sum()/((P-mp)**2).sum(1).mean() if scale else 1.;return c,R,mq-c*R@mp
def ate(P,Q,scale=True):
    c,R,t=align(P,Q,scale);A=c*P@R.T+t;return np.sqrt(((A-Q)**2).sum(1).mean()),A,c
def rpe(Re,Pe,Rt,Pt,d,c=1.):
    tr=[];ro=[]
    for i in range(len(Pe)-d):
        a=Re[i]@(Pe[i+d]-Pe[i])*c;b=Rt[i]@(Pt[i+d]-Pt[i]);dRe=Re[i+d]@Re[i].T;dRt=Rt[i+d]@Rt[i].T
        E=dRt.T@dRe;ro.append(np.degrees(np.arccos(np.clip((np.trace(E)-1)/2,-1,1))));tr.append(np.linalg.norm(a-b))
    return np.sqrt(np.mean(np.square(tr))),np.sqrt(np.mean(np.square(ro)))
if __name__=='__main__':
    z=np.load('frames.npz');import os,pickle;F=pickle.load(open('feat.pkl','rb')) if os.path.exists('feat.pkl') else features(z['I']);pickle.dump(F,open('feat.pkl','wb'));Rt,Ct=z['R'],z['C'];n=int(sys.argv[1]);want=sys.argv[2]
    res={}
    for name,kw in [(want,dict(ba=False) if want=='noBA' else dict(window=int(want[3:])))]:
        t0=time.time();v=VO(F,**kw);v.run(n);R=np.array([v.Rk[k] for k in range(n)]);t=np.array([v.tk[k] for k in range(n)]);C=centre(R,t)
        a,A,c=ate(C,Ct[:n]);a2,A2,c2=ate(C[:10],Ct[:10]);step=np.linalg.norm(np.diff(C,axis=0),axis=1)/np.linalg.norm(np.diff(Ct[:n],axis=0),axis=1)
        print(name,'time',round(time.time()-t0,1),'pts',len(v.X),'inl min',min(x[2] for x in v.log),'ATE sim',round(a,4),'RPE1',rpe(R,C,Rt,Ct,1,c),'RPE10',rpe(R,C,Rt,Ct,10,c),'local scale first/last',step[:5].mean(),step[-5:].mean(),flush=True)
        res[name+'R']=R;res[name+'t']=t;res[name+'X']=v.X
        if True:
            import pickle;pickle.dump((F,v.Rk,v.tk,v.X,v.of,v.log),open(f'vo-{name}.pkl','wb'))
    np.savez(f'traj-{want}.npz',Ct=Ct,Rt=Rt,**res)
