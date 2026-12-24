# failures on rendered frames, and how chained error grows
import numpy as np, cv2, room
from vo import match, K
from bits_f import rang, dirang
s=room.Scene();R,C=room.path();rng=np.random.default_rng(2);sf=cv2.SIFT_create(900)
def ft(im):
    k,d=sf.detectAndCompute(im,None)
    if d is None: return np.zeros((0,2)),np.zeros((0,128),np.float32)
    d=np.sqrt(d/np.maximum(d.sum(1,keepdims=True),1e-9));return np.array([p.pt for p in k]),d.astype(np.float32)
def pose(f1,f2):
    if min(len(f1[0]),len(f2[0]))<8: return 0,0,None,None
    i,j=match(f1[1],f2[1]);a,b=f1[0][i],f2[0][j]
    if len(a)<8: return len(a),0,None,None
    cv2.setRNGSeed(1);E,m=cv2.findEssentialMat(a,b,K,cv2.RANSAC,.999,1.);n,Re,t,_=cv2.recoverPose(E[:3],a,b,K,mask=m.copy());return len(a),int(m.sum()),Re,t
def rel(a,b): r=R[b]@R[a].T;t=R[b]@(C[a]-C[b]);return r,t
