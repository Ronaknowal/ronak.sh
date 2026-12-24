# Flatland: a floor plan (X right, Z up the page) seen by cameras with one row of pixels.
import os; os.environ["CUDA_VISIBLE_DEVICES"]="-1"
import numpy as np, torch, torch.nn.functional as F, time
torch.set_num_threads(1)
W,f,c=64,64.,31.5; HALF=1.5; BG=np.array([.92,.92,.92])
def shapes():
    # circle: centre, radius ; box: centre, half sizes, angle
    return [("disc",(-.55,.35),.42),("box",(.6,.45),(.32,.32),.5),("disc",(.35,-.6),.16),("box",(-.45,-.6),(.45,.07),-.3)]
def paint(k,a):   # colour around the outline; stripes
    base=np.array([[.85,.25,.2],[.2,.45,.8],[.95,.7,.15],[.45,.25,.6]])[k]
    n=[7,4,2,3][k]; s=(np.sin(n*a)>0)[...,None]
    return base*(0.55+0.45*s)
def cast(o,d):  # nearest hit, exact
    best=np.full(len(o),np.inf); col=np.tile(BG,(len(o),1))
    for k,s in enumerate(shapes()):
        q=np.array(s[1])
        if s[0]=="disc":
            m=o-q; b=(m*d).sum(1); cc=(m*m).sum(1)-s[2]**2; D=b*b-cc
            t=np.where(D>0,-b-np.sqrt(np.maximum(D,0)),np.inf)
        else:
            ca,sa=np.cos(s[3]),np.sin(s[3]); R=np.array([[ca,sa],[-sa,ca]])
            oo=(o-q)@R.T; dd=d@R.T; h=np.array(s[2])
            with np.errstate(divide="ignore",invalid="ignore"):
                t1=(-h-oo)/dd; t2=(h-oo)/dd
            lo=np.minimum(t1,t2).max(1); hi=np.maximum(t1,t2).min(1); t=np.where((lo<hi)&(lo>0),lo,np.inf)
        hit=t<best
        if hit.any():
            p=o[hit]+t[hit,None]*d[hit]-q; col[hit]=paint(k,np.arctan2(p[:,1],p[:,0])); best[hit]=t[hit]
    return col,best
def cam(theta,R=3.,look=(0,0)):
    C=np.array([R*np.cos(theta),R*np.sin(theta)]); fw=np.array(look)-C; fw/=np.linalg.norm(fw); rt=np.array([fw[1],-fw[0]])
    return C,rt,fw
def rays(cm):
    C,rt,fw=cm; u=np.arange(W); x=(u-c)/f; d=x[:,None]*rt+fw; n=np.linalg.norm(d,axis=1); 
    return np.tile(C,(W,1)),d/n[:,None],n
def batch(cams,true=None):
    o,d=[np.concatenate(z) for z in zip(*[rays(q)[:2] for q in cams])]
    o2,d2=(o,d) if true is None else [np.concatenate(z) for z in zip(*[rays(q)[:2] for q in true])]
    col,t=cast(o2,d2); return [torch.tensor(z,dtype=torch.float32) for z in (o,d,col,t)]
def inside(p):
    m=np.zeros(p.shape[:-1],bool)
    for s in shapes():
        q=p-np.array(s[1])
        if s[0]=="disc": m|=(q**2).sum(-1)<s[2]**2
        else:
            ca,sa=np.cos(s[3]),np.sin(s[3]); r=q@np.array([[ca,sa],[-sa,ca]]).T; m|=(abs(r)<np.array(s[2])).all(-1)
    return m
NEAR,FAR,N=1.2,4.8,64
def render(field,o,d,gen=None,n=N):
    e=torch.linspace(NEAR,FAR,n+1); dl=(FAR-NEAR)/n
    r=e[:-1]+dl*(torch.rand(len(o),n,generator=gen) if gen is not None else .5)
    p=o[:,None]+r[...,None]*d[:,None]; s,col=field(p,d)
    dd=torch.full_like(r,dl) ; a=1-torch.exp(-s*dd); T=torch.cumprod(torch.cat([torch.ones(len(o),1),1-a+1e-10],1),1)
    w=T[:,:-1]*a; return (w[...,None]*col).sum(1)+T[:,-1:]*torch.tensor(BG,dtype=torch.float32),w,r,T[:,-1]
class Grid(torch.nn.Module):
    def __init__(s,G=64,seed=0,raw=-3.):
        super().__init__(); g=torch.Generator().manual_seed(seed)
        s.v=torch.nn.Parameter(torch.cat([torch.full((1,G,G),raw)+.1*torch.randn(1,G,G,generator=g),.1*torch.randn(3,G,G,generator=g)])[None])
    def forward(s,p,d):
        q=F.grid_sample(s.v,(p/HALF)[None],align_corners=False,padding_mode="zeros")[0]
        ins=(p.abs()<HALF).all(-1)
        return 10*F.softplus(q[0])*ins,torch.sigmoid(q[1:]).permute(1,2,0)
psnr=lambda a,b:float(-10*torch.log10(((a-b)**2).mean()))
def fit(cams,steps=300,lr=.1,seed=0,true=None,model=None):
    o,d,col,_=batch(cams,true); m=model or Grid(seed=seed); g=torch.Generator().manual_seed(seed+100); opt=torch.optim.Adam(m.parameters(),lr)
    for i in range(steps):
        idx=torch.randint(len(o),(512,),generator=g)
        out=render(m,o[idx],d[idx],g)[0]; l=((out-col[idx])**2).mean(); opt.zero_grad(); l.backward(); opt.step()
    return m
@torch.no_grad()
def score(m,cams):
    o,d,col,t=batch(cams); out,w,r,end=render(m,o,d,n=192); hit=torch.isfinite(t)
    dep=(w*r).sum(1)/w.sum(1).clamp_min(1e-6)
    return psnr(out,col),float((dep-t)[hit].abs().median()),out
ring=lambda n,off=0.:[cam(2*np.pi*(i+off)/n) for i in range(n)]
HELD=[cam(2*np.pi*(i+.37)/24) for i in range(24)]
