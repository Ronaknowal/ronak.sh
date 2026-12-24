import numpy as np, cv2, skimage.data as d
cv2.setNumThreads(2)
K=np.array([[800,0,319.5],[0,800,239.5],[0,0,1.]]);W,H=640,480
def textures():
    g=[d.brick(),d.gravel(),d.grass(),cv2.cvtColor(d.coffee(),cv2.COLOR_RGB2GRAY)]
    return g
def atlas(rng,h_m,w_m,ppm,G,blank=False):
    """a wall w_m x h_m metres with pasted, randomly turned and shaded posters so places differ"""
    h,w=int(h_m*ppm),int(w_m*ppm)
    a=np.full((h,w),130.,np.float32)
    if blank: return a.astype(np.uint8)
    n=int(h_m*w_m*5)
    for _ in range(n):
        t=G[rng.integers(len(G))]; s=int(rng.uniform(.35,.9)*ppm); c=int(rng.uniform(100,380))
        y,x=rng.integers(0,t.shape[0]-c+1),rng.integers(0,t.shape[1]-c+1)
        p=cv2.resize(t[y:y+c,x:x+c],(s,s),interpolation=cv2.INTER_AREA if s<c else cv2.INTER_LINEAR)
        p=np.rot90(p,rng.integers(4)).astype(np.float32); p=(p-p.mean())*rng.uniform(.7,1.2)+rng.uniform(70,190)
        yy,xx=rng.integers(-s//2,h-s//2),rng.integers(-s//2,w-s//2)
        y0,x0,y1,x1=max(yy,0),max(xx,0),min(yy+s,h),min(xx+s,w)
        a[y0:y1,x0:x1]=p[y0-yy:y1-yy,x0-xx:x1-xx]
    return cv2.GaussianBlur(np.clip(a,0,255),(0,0),.7).astype(np.uint8)
class Scene:
    def __init__(s,seed=0,LX=9.,LY=7.,LZ=2.6,boxes=True,ppm=260):
        rng=np.random.default_rng(seed);G=textures();s.q=[]   # quads: origin, e1(len), e2(len), tex
        def quad(o,a,b,blank=False):
            o,a,b=map(lambda v:np.array(v,float),(o,a,b)); s.q.append((o,a,b,atlas(rng,np.linalg.norm(b),np.linalg.norm(a),ppm,G,blank)))
        quad((0,0,LZ),(LX,0,0),(0,0,-LZ));quad((0,LY,LZ),(LX,0,0),(0,0,-LZ))
        quad((0,0,LZ),(0,LY,0),(0,0,-LZ));quad((LX,0,LZ),(0,LY,0),(0,0,-LZ))
        quad((0,0,0),(LX,0,0),(0,LY,0))
        if boxes:
            for th in np.arange(0,360,24):   # cupboards standing in front of the walls
                c=np.array([LX/2,LY/2])+np.array([np.cos(np.radians(th)),np.sin(np.radians(th))])*np.array([3.7,2.75])
                w,q,h=rng.uniform(.35,.6),rng.uniform(.35,.6),rng.uniform(.7,1.9); x,y=c-[w/2,q/2]
                quad((x,y,h),(w,0,0),(0,0,-h));quad((x,y+q,h),(w,0,0),(0,0,-h));quad((x,y,h),(0,q,0),(0,0,-h));quad((x+w,y,h),(0,q,0),(0,0,-h));quad((x,y,h),(w,0,0),(0,q,0))
    def render(s,R,C,noise=2.,rng=None):
        v,u=np.mgrid[0:H,0:W]; D=np.stack([(u-K[0,2])/K[0,0],(v-K[1,2])/K[1,1],np.ones_like(u,float)],-1)@R   # rows of R are axes
        Z=np.full((H,W),np.inf);I=np.full((H,W),40.)
        for o,a,b,T in s.q:
            P=(np.array([o,o+a,o+b,o+a+b])-C)@R.T
            if (P[:,2]<.05).all(): continue
            r0,r1,c0,c1=0,H,0,W
            if (P[:,2]>.05).all():
                uv=P[:,:2]/P[:,2:]*800+K[:2,2]
                c0,r0=np.maximum(np.floor(uv.min(0)),0).astype(int);c1,r1=np.minimum(np.ceil(uv.max(0))+1,(W,H)).astype(int)
                if c1<=c0 or r1<=r0: continue
            sl=np.s_[r0:r1,c0:c1]; DD=D[sl]; ZZ=Z[sl]; II=I[sl]
            n=np.cross(a,b); den=DD@n; k0=(o-C)@n
            with np.errstate(all='ignore'):
                z=k0/den; oc=C-o; p=(oc@a+z*(DD@a))/(a@a); q=(oc@b+z*(DD@b))/(b@b)
            ok=(z>.05)&(z<ZZ)&(p>=0)&(p<1)&(q>=0)&(q<1)
            if not ok.any(): continue
            h,w=T.shape; m=cv2.remap(T,(p*w-.5).astype(np.float32),(q*h-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            II[ok]=m[ok];ZZ[ok]=z[ok]
        if rng is not None: I=I+rng.normal(0,noise,I.shape)
        return np.clip(I,0,255).astype(np.uint8),Z
def look(yaw,pitch=0):
    """rows: camera X right, Y down, Z forward in room coords; Z up room. yaw = heading of the optical axis"""
    c,s=np.cos(yaw),np.sin(yaw);cp,sp=np.cos(pitch),np.sin(pitch)
    z=np.array([c*cp,s*cp,sp]);x=np.array([s,-c,0]);y=np.cross(z,x);return np.stack([x,y,z])
def path(n=80,per=72):
    k=np.arange(n);a=2*np.pi*k/per
    C=np.c_[4.5+1.6*np.cos(a),3.5+1.1*np.sin(a),1.2+.08*np.sin(3*a)+.0006*k]
    R=[look(x+.05*np.sin(5*x),-.06+.03*np.sin(2*x)) for x in a]
    return np.array(R),C
if __name__=='__main__':
    import time
    t=time.time();s=Scene();print('scene',time.time()-t);R,C=path();rng=np.random.default_rng(1);F=[];t=time.time()
    for r,c in zip(R,C):
        F.append(s.render(r,c,rng=rng))
        if len(F)==2: print('two frames',time.time()-t,flush=True)
    print('render',time.time()-t)
    np.savez('frames.npz',I=np.array([f[0] for f in F]),Z=np.array([f[1] for f in F],np.float32),R=R,C=C)
    cv2.imwrite('sheet.png',np.vstack([np.hstack([cv2.resize(F[i+j][0],(320,240)) for j in (0,4,8,12)]) for i in (0,20,40,60)]))
    print('Z',np.percentile(np.array([f[1] for f in F]),[1,25,50,75,99]), 'step',np.linalg.norm(np.diff(C,axis=0),axis=1).mean(), np.linalg.norm(np.diff(C,axis=0),axis=1).sum())
