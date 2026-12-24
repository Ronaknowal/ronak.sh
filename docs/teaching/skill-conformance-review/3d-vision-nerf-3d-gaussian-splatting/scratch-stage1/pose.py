from splat import *
import sys
deg=float(sys.argv[1]); n=16; rng=np.random.default_rng(int(sys.argv[2])); true=ring(n)
def turned(q,a): C,rt,fw=q; ca,sa=np.cos(a),np.sin(a); R=np.array([[ca,-sa],[sa,ca]]); return C,R@rt,R@fw
told=[turned(q,np.deg2rad(e)) for q,e in zip(true,rng.normal(0,deg,n))]
import splat; real=splat.batch
colt=real(true)[2]; splat.batch=lambda c:(None,None,colt,None) if c is told else real(c)
t0=time.time(); P,h=fit_s(told,30)
with torch.no_grad(): print("pose error sd",deg,"deg =",round(f*np.deg2rad(deg),2),"px; end",len(P),"train",round(psnr(draw(P,told)[0].reshape(-1,3),colt),2),"held",round(psnr(draw(P,HELD)[0].reshape(-1,3),real(HELD)[2]),2),round(time.time()-t0,1),"s")
