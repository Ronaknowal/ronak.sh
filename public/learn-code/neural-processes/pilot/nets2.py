"""Networks for the cool van. python nets.py KIND WORLD SEED STEPS D N_PAST(0=fresh every step) [LR]
KIND: cnp, acnp (cross-attention), lnp (whole-night draw, likelihood by L draws), elbo (same net, NP paper's objective)"""
import sys,time,math,os,torch,torch.nn as nn
from van import *
torch.set_num_threads(1)
NT=16; FLOOR=.05; H=64
def mlp(*s): return nn.Sequential(*[m for i in range(len(s)-1) for m in ([nn.Linear(s[i],s[i+1])]+([nn.ReLU()] if i<len(s)-2 else []))])
tx=torch.tensor((T-5)/5,dtype=torch.float32)[:,None]
class Net(nn.Module):
    def __init__(s,kind,d,dz=16):
        super().__init__(); s.kind,s.d,s.dz=kind,d,dz
        s.enc=mlp(2,H,H,d)
        if kind=='acnp': s.key=mlp(1,H,d); s.heads=4; s.out=nn.Linear(d,d)
        if kind in('lnp','elbo'): s.lat=mlp(d,H,2*dz); s.dec=mlp(dz+1,H,H,2)
        else: s.dec=mlp(d+1,H,H,2)
    def dist(s,o): return o[...,0],FLOOR+(1-FLOOR)*nn.functional.softplus(o[...,1])
    def rep(s,x,y): return s.enc(torch.cat([x,y],-1))              # (B,k,d)
    def z(s,x,y): m,l=s.lat(s.rep(x,y).mean(1)).chunk(2,-1); return m,.05+.95*torch.sigmoid(l)
    def forward(s,x,y,q=tx,L=1,zz=None):
        B=len(x); Q=q if q.ndim==3 else q[None].expand(B,-1,-1)
        if s.kind=='cnp': r=s.rep(x,y).mean(1,keepdim=True).expand(-1,Q.shape[1],-1)
        elif s.kind=='acnp':
            h=s.heads; f=lambda a:a.view(B,-1,h,s.d//h).transpose(1,2)
            w=torch.softmax(f(s.key(Q))@f(s.key(x)).transpose(-1,-2)/math.sqrt(s.d//h),-1); s.w=w
            r=s.out((w@f(s.rep(x,y))).transpose(1,2).reshape(B,-1,s.d))
        else:
            if zz is None: m,v=s.z(x,y); zz=m[:,None]+v[:,None]*torch.randn(B,L,s.dz)
            zz=zz[:,:,None].expand(-1,-1,Q.shape[1],-1); return s.dist(s.dec(torch.cat([zz,Q[:,None].expand(-1,zz.shape[1],-1,-1)],-1)))
        return s.dist(s.dec(torch.cat([r,Q],-1)))
def lp(m,s,Y): return -.5*((Y-m)/s)**2-torch.log(s)-.5*math.log(2*math.pi)
def train(kind,world,seed,steps,d=64,past=0,lr=1e-3,B=32,L=8,kmax=20):
    torch.manual_seed(seed); rng=np.random.default_rng([5,seed]); net=Net(kind,d)
    pool=nights(np.random.default_rng([6,seed]),past,world).astype('f') if past else None
    o=torch.optim.Adam(net.parameters(),lr)
    for t in range(steps):
        for g in o.param_groups: g['lr']=lr*min(1,(t+1)/200)*.5*(1+math.cos(math.pi*t/steps))
        Yn=pool[rng.integers(0,past,B)] if past else nights(rng,B,world).astype('f')
        k=rng.integers(1,(11 if t%2 else 41)); idx=contexts(rng,B,k); Y=torch.tensor(Yn); i=torch.tensor(idx); x=tx[i]; y=torch.gather(Y,1,i)[...,None]
        full,Yf=Y,Y[...,None]; g=torch.tensor(rng.permutation(G)[:NT]); q=tx[g]; Y=Y[:,g]
        if kind in('cnp','acnp'): loss=-lp(*net(x,y,q),Y).mean()
        elif kind=='lnp':
            m,s=net(x,y,q,L=L); loss=-(torch.logsumexp(lp(m,s,Y[:,None]).sum(-1),1)-math.log(L)).mean()/NT
        else:
            m0,v0=net.z(x,y); X=tx[None].expand(B,-1,-1); m1,v1=net.z(X,Yf); zz=(m1+v1*torch.randn_like(m1))[:,None]
            m,s=net(x,y,q,zz=zz); kl=(torch.log(v0/v1)+(v1**2+(m1-m0)**2)/(2*v0**2)-.5).sum(-1); loss=-(lp(m,s,Y[:,None]).sum(-1).mean()-kl.mean())/NT
        o.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(),5.); o.step()
    return net
def predict(net,idx,y,S=200):
    with torch.no_grad():
        m,s=net(tx[torch.tensor(idx)],torch.tensor(y,dtype=torch.float32)[...,None],L=S); return m.numpy().astype(float),s.numpy().astype(float)
def chain(net,rng,idx,y,S,order=None):
    """one reading after the other, each guess fed back (autoregressive). Same net, no new training."""
    n,k=idx.shape; out=np.empty((n,S,G)); 
    for a in range(n):
        out[a]=0; left=rng.permutation(np.setdiff1d(np.arange(G),idx[a])); I=np.tile(idx[a],(S,1)); V=np.tile(y[a],(S,1))
        for g in left:
            m,s=predict1(net,I,V,g); v=m+s*rng.normal(size=S); I=np.c_[I,np.full(S,g)]; V=np.c_[V,v]
        out[a][np.arange(S)[:,None],I]=V
    return out
def predict1(net,I,V,g):
    with torch.no_grad(): m,s=net(tx[torch.tensor(I)],torch.tensor(V,dtype=torch.float32)[...,None],q=tx[g:g+1]); return m[:,0].numpy().astype(float),s[:,0].numpy().astype(float)
def evaluate(net,world,n=1000,ks=(1,3,5,10,20),split=99):
    te=np.random.default_rng(split); res=[]
    for k in ks:
        Y=nights(te,n,world); idx=contexts(te,n,k); y=np.take_along_axis(Y,idx,1); Hd=hidden(idx); pe=exact(idx,y,world); me,se,_=marg(pe); le=logmix(pe,Y); lb=logbell(me,se,Y)
        m,s=predict(net,idx,y); Lo=lost(Y); Pe=lost(draw(te,pe,200)).mean(1)
        if m.ndim==3:
            ls=np.logaddexp.reduce(logbell(m,s,Y[:,None]),axis=1)-math.log(m.shape[1]); c=m+s*te.normal(size=m.shape); mm=m.mean(1)
        else: ls=logbell(m,s,Y); c=m[:,None]+s[:,None]*te.normal(size=(n,200,G)); mm=m
        P=lost(c).mean(1); br=lambda p:((p-Lo)**2).mean()
        res.append((k,le[Hd].mean(),lb[Hd].mean(),ls[Hd].mean(),((mm-Y)[~Hd]**2).mean()**.5,((me-Y)[~Hd]**2).mean()**.5,((mm-Y)[Hd]**2).mean()**.5,((me-Y)[Hd]**2).mean()**.5,br(Pe),br(P)))
        print('k %2d score exact %.3f bell %.3f net %.3f | miss at points net %.3f exact %.3f | elsewhere net %.3f exact %.3f | brier exact %.4f net %.4f'%res[-1],flush=True)
    return res
if __name__=='__main__':
    a=sys.argv; kind,world,seed,steps,d,past=a[1],a[2],int(a[3]),int(a[4]),int(a[5]),int(a[6]); lr=float(a[7]) if len(a)>7 else 1e-3
    t=time.time(); net=train(kind,world,seed,steps,d,past,lr); print(*a[1:],'train s',round(time.time()-t,1)); 
    os.makedirs('out',exist_ok=True); torch.save(net.state_dict(),f'out/v2_{kind}_{world}_s{seed}_t{steps}_d{d}_p{past}_lr{lr}.pt'); evaluate(net,world,split=98)
