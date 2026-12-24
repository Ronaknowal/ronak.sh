from flat import *
import sys
inv=lambda x:float(np.log(x/(1-x)))
class Splats(torch.nn.Module):
    def __init__(s,K,seed):
        super().__init__(); g=torch.Generator().manual_seed(seed)
        s.p=torch.nn.Parameter(torch.cat([(torch.rand(K,2,generator=g)-.5)*2.6,torch.full((K,2),float(np.log(.12))),torch.rand(K,1,generator=g)*3.14,torch.full((K,1),inv(.1)),.1*torch.randn(K,3,generator=g)],1))
def draw(p,cams,return_all=False):
    C=torch.tensor(np.stack([q[0] for q in cams])).float(); rt=torch.tensor(np.stack([q[1] for q in cams])).float(); fw=torch.tensor(np.stack([q[2] for q in cams])).float()
    d=p[None,:,:2]-C[:,None]; X=(d*rt[:,None]).sum(-1); Z=(d*fw[:,None]).sum(-1).clamp_min(.05)
    u=f*X/Z+c; s=p[:,2:4].exp(); ax=torch.stack([p[:,4].cos(),p[:,4].sin()],-1); ay=torch.stack([-ax[:,1],ax[:,0]],-1)
    Jw=(f/Z)[...,None]*rt[:,None]-(f*X/Z**2)[...,None]*fw[:,None]          # d u / d world
    var=((Jw*ax).sum(-1)*s[:,0])**2+((Jw*ay).sum(-1)*s[:,1])**2+.3**2     # small screen blur
    k=torch.argsort(Z,1); G=lambda q:torch.gather(q,1,k)
    px=torch.arange(W).float()[None,:,None]; a=torch.sigmoid(p[:,5])[k][:,None]*torch.exp(-.5*(px-G(u)[:,None])**2/G(var)[:,None])*(G(Z)[:,None]>.2)
    a=a.clamp(max=.999); T=torch.cumprod(torch.cat([torch.ones(len(cams),W,1),1-a],2),2); w=T[...,:-1]*a
    col=torch.sigmoid(p[:,6:])[k]; out=(w[...,None]*col[:,None]).sum(2)+T[...,-1:]*torch.tensor(BG).float()
    dep=(w*(G(Z)[:,None])).sum(2)/w.sum(2).clamp_min(1e-6)
    return out,u,dep
def fit_s(cams,K=30,steps=800,seed=0,dens=True,cap=400,log=None):
    col=batch(cams)[2].view(len(cams),W,3); m=Splats(K,seed); g=torch.Generator().manual_seed(seed+7)
    lr=torch.tensor([.01,.01,.02,.02,.03,.05,.05,.05,.05]); P=m.p.data.clone(); M=torch.zeros_like(P); V=torch.zeros_like(P); acc=torch.zeros(len(P)); cnt=0; hist=[]
    for i in range(1,steps+1):
        P.requires_grad_(True); idx=torch.randperm(len(cams),generator=g)[:8]; out,u,_=draw(P,[cams[j] for j in idx]); u.retain_grad()
        l=((out-col[idx])**2).mean()+.0*0; l.backward(); G=P.grad; acc+=u.grad.abs().mean(0)*len(idx); cnt+=1
        with torch.no_grad():
            M=.9*M+.1*G; V=.999*V+.001*G**2; P=P-lr*(M/(1-.9**i))/((V/(1-.999**i)).sqrt()+1e-12)
            if dens and i%50==0 and 100<=i<=steps*.6:
                hot=acc/cnt>THR; big=P[:,2:4].exp().amax(1)>.08; ns=[]
                clone=P[hot&~big].clone(); sp=P[hot&big]; 
                if len(sp):
                    for _ in range(2):
                        z=torch.randn(len(sp),2,generator=g)*sp[:,2:4].exp(); a=sp[:,4]; q=sp.clone(); q[:,0]+=a.cos()*z[:,0]-a.sin()*z[:,1]; q[:,1]+=a.sin()*z[:,0]+a.cos()*z[:,1]; q[:,2:4]-=float(np.log(1.6)); ns.append(q)
                keep=~(hot&big)&(torch.sigmoid(P[:,5])>.02); new=torch.cat([clone]+ns) if len(clone) or ns else P[:0]
                hist.append((i,len(P),int((hot&~big).sum()),int((hot&big).sum()),int((torch.sigmoid(P[:,5])<=.02).sum())))
                P=torch.cat([P[keep],new]); M=torch.cat([M[keep],0*new]); V=torch.cat([V[keep],0*new]); acc=torch.zeros(len(P)); cnt=0
            P=P.detach()
    return P,hist
THR=float(os.environ.get("THR","2e-4"))
if __name__=="__main__":
    n,K,dens=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]=="1"; tr=ring(n); t0=time.time(); P,h=fit_s(tr,K,dens=dens); t1=time.time()-t0
    with torch.no_grad():
        S=lambda q:psnr(draw(P,q)[0].reshape(-1,3),batch(q)[2]); print("views",n,"start",K,"dens",dens,"end",len(P),"train",round(S(tr),2),"held",round(S(HELD),2),round(t1,1),"s",h)
    torch.save(P,f"sp_{n}_{K}_{int(dens)}.pt")
