# small checks: RANSAC trials, triangulation against baseline, flat scenes, rotation, PnP
import numpy as np, cv2
K=np.array([[800,0,319.5],[0,800,239.5],[0,0,1.]]);rng=np.random.default_rng(0)
def Rv(d): return cv2.Rodrigues(np.radians(np.array(d,float)))[0]
def pr(X,R,t): Y=X@R.T+t;return Y[:,:2]/Y[:,2:]*800+K[:2,2],Y[:,2]
def rang(A,B): return np.degrees(np.arccos(np.clip((np.trace(A.T@B)-1)/2,-1,1)))
def dirang(a,b): a,b=a.ravel(),b.ravel();return np.degrees(np.arccos(np.clip(a@b/np.linalg.norm(a)/np.linalg.norm(b),-1,1)))
def pts(n,z=(2,6),flat=None,seed=None):
    r=np.random.default_rng(seed) if seed is not None else rng;uv=np.c_[r.uniform(20,620,n),r.uniform(20,460,n)];Z=r.uniform(*z,n)
    d=np.c_[(uv-K[:2,2])/800,np.ones(n)]
    if flat is not None: nrm,dist=flat;Z=dist/(d@nrm)
    return d*Z[:,None]
