# is the RANSAC winner good enough? shuffle the matches, then refine on the inliers
import numpy as np, cv2, room
from vo import match,K
from bits_f import rang,dirang
from fail_f import ft,rel,s,R,C
from scipy.optimize import least_squares
rng=np.random.default_rng(2);I={k:s.render(R[k],C[k],rng=rng)[0] for k in (0,1,2,4,8)};Ki=np.linalg.inv(K)
def F_(R,t): return Ki.T@np.array([[0,-t[2],t[1]],[t[2],0,-t[0]],[-t[1],t[0],0]])@R@Ki
def samp(F,a,b):
    A=np.c_[a,np.ones(len(a))];B=np.c_[b,np.ones(len(b))];l=A@F.T;m=B@F;return (B*l).sum(1)/np.sqrt(l[:,0]**2+l[:,1]**2+m[:,0]**2+m[:,1]**2)
def polish(R0,t0,a,b,rounds=3):
    R1,t1=R0,t0.ravel()
    for _ in range(rounds):
        e=abs(samp(F_(R1,t1),a,b))<1.
        def up(w): t=t1+w[3:];return cv2.Rodrigues(w[:3])[0]@R1,t/np.linalg.norm(t)
        q=least_squares(lambda w:samp(F_(*up(w)),a[e],b[e]),np.zeros(6),loss='soft_l1',f_scale=.5);R1,t1=up(q.x)
    return R1,t1,int((abs(samp(F_(R1,t1),a,b))<1).sum())
f={k:ft(v) for k,v in I.items()}
def cond(nm,f1,f2,g):
    i,j=match(f1[1],f2[1]);a,b=f1[0][i],f2[0][j];r,tt=rel(0,g);o=[]
    for sd in range(12):
        p=np.random.default_rng(sd).permutation(len(a));A,B=a[p],b[p];E,m=cv2.findEssentialMat(A,B,K,cv2.RANSAC,.999,1.);_,Re,t,_=cv2.recoverPose(E[:3],A,B,K,mask=m.copy());R1,t1,n=polish(Re,t,A,B);o.append([m.sum(),rang(r,Re),dirang(t,tt),n,rang(r,R1),dirang(t1,tt)])
    o=np.array(o);tr=int((abs(samp(F_(r,tt/np.linalg.norm(tt)),a,b))<1).sum());print(nm,'matches',len(a),'true-pose inl',tr,'| RANSAC inl,rot,dir median',np.round(np.median(o[:,:3],0),2),'worst dir',o[:,2].max().round(1),'| polished',np.round(np.median(o[:,3:],0),2),'worst',o[:,5].max().round(1),flush=True)
for g in (1,2,4,8): cond(f'gap {g}',f[0],f[g],g)
for L in (5,11,21): cond(f'blur {L}',f[0],ft(cv2.filter2D(I[2],-1,np.ones((1,L),np.float32)/L)),2)
a,b=I[0].copy(),I[2].copy();a[:240]=128;b[:240]=128;cond('half blank',ft(a),ft(b),2)
