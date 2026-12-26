from van import *
import sys,time
for world in ('steady','switch'):
    rng=np.random.default_rng(7); Pall=nights(rng,10000,world); te=np.random.default_rng(99); n=1000
    print(world,'lost share',lost(Pall).mean())
    fits={N:fit_kernel(Pall[:N]) for N in (10,100,1000)}; print({k:(v[0].round(3),round(v[1],2)) for k,v in fits.items()})
    for k in (1,3,5,10,20):
        Y=nights(te,n,world); idx=contexts(te,n,k); y=np.take_along_axis(Y,idx,1); H=hidden(idx); out=[]
        def add(nm,ls,m): out.append(f"{nm} {ls[H].mean():.3f}/{(((m-Y)**2)[H].mean())**.5:.3f}")
        p=exact(idx,y,world); m,s,_=marg(p); add('exact',logmix(p,Y),m); add('exact one bell',logbell(m,s,Y),m)
        for N in fits:
            (a,e,sn),mu=fits[N]; q=gauss(idx,y,np.full((1,G),mu),rbf(a,e)+sn**2*np.eye(G)); add(f'kernel{N}',logmix(q,Y),marg(q)[0])
        for N in (100,1000,10000):
            mm,K=moments(Pall[:N]); K=K+(1e-2 if N<200 else 1e-4)*np.eye(G); q=gauss(idx,y,mm[None],K); add(f'moments{N}',logmix(q,Y),marg(q)[0])
        a,b=Pall.mean(0),Pall.std(0); add('average',logbell(a,b,Y),np.broadcast_to(a,Y.shape))
        for N in (1000,3000):
            best=max((( (lambda q:(logmix(q,Y)[H].mean(),q,h,s))(similar(idx,y,Pall[:N],h,s))) for h in (.2,.3,.5,.8) for s in (.2,.3,.5,.8)),key=lambda t:t[0]); add(f'similar{N}(h{best[2]},s{best[3]})',logmix(best[1],Y),marg(best[1])[0])
        nn=Pall[:3000][((y[:,None]-Pall[:3000][:,idx].transpose(1,0,2))**2).sum(-1).argmin(1)]; add('nearest3000',logbell(nn,np.sqrt(((nn-Y)[H]**2).mean()),Y),nn)
        # loss question
        P=lost(draw(te,p,300)).mean(1); sep=lost(m[:,None]+s[:,None]*te.normal(size=(n,300,G))).mean(1); L=lost(Y)
        print(world,'k',k,'; '.join(out),'| Brier exact %.4f separate %.4f base %.4f'%(((P-L)**2).mean(),((sep-L)**2).mean(),L.mean()*(1-L.mean())),flush=True)
