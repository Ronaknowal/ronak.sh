# Wrong shape, perfect training pictures: a colour that may depend on direction, stored in a table
from flat import *
def hit_disc(o,d,R): b=(o*d).sum(1); D=b*b-(o*o).sum(1)+R*R; return np.where(D>0,-b-np.sqrt(np.maximum(D,0)),np.inf)
def arr(cams): o,d,col,t=batch(cams); return o.numpy().astype(float),d.numpy().astype(float),col.numpy(),t.numpy()
for n in (4,8,16,48,128,512):
    a=arr(ring(n)); b=arr(HELD); res=[]
    for name in ("disc","true"):
        for lam in (0.,.3,1.):   # weight of direction in the look-up
            ta=hit_disc(a[0],a[1],1.28) if name=="disc" else a[3]; tb=hit_disc(b[0],b[1],1.28) if name=="disc" else b[3]
            A=np.isfinite(ta); B=np.isfinite(tb); out=np.tile(BG,(len(tb),1))
            fa=np.c_[a[0][A]+ta[A,None]*a[1][A],lam*a[1][A]]; fb=np.c_[b[0][B]+tb[B,None]*b[1][B],lam*b[1][B]]
            from scipy.spatial import cKDTree
            out[B]=a[2][A][cKDTree(fa).query(fb)[1]]; res.append(round(-10*np.log10(((out-b[2])**2).mean()),2))
    print(n,"disc",res[:3],"true",res[3:])
