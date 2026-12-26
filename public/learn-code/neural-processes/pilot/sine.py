"""Sine tasks: one read of the points, no gradient step. python sine.py KIND SEED STEPS D"""
import sys,time,math,torch; sys.path.insert(0,sys.argv[5] if len(sys.argv)>5 else '../../maml')
import numpy as np, sine_tasks as st
from nets import Net,lp
kind,seed,steps,d=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); YS=3.; torch.manual_seed(seed); rng=np.random.default_rng([8,seed]); net=Net(kind,d)
o=torch.optim.Adam(net.parameters(),1e-3); t0=time.time(); f=lambda a:torch.tensor(a,dtype=torch.float32)
def go(x,y,xq):
    B=len(x); return net(x/5,y/YS,q=None) if 0 else fwd(x/5,y/YS,xq/5)
def fwd(x,y,Q):
    B=len(x)
    if kind=='cnp': r=net.rep(x,y).mean(1,keepdim=True).expand(-1,Q.shape[1],-1)
    else:
        h=net.heads; g=lambda a:a.view(B,-1,h,net.d//h).transpose(1,2); w=torch.softmax(g(net.key(Q))@g(net.key(x)).transpose(-1,-2)/math.sqrt(net.d//h),-1); r=net.out((w@g(net.rep(x,y))).transpose(1,2).reshape(B,-1,net.d))
    return net.dist(net.dec(torch.cat([r,Q],-1)))
for t in range(steps):
    for g in o.param_groups: g['lr']=1e-3*min(1,(t+1)/200)*.5*(1+math.cos(math.pi*t/steps))
    A,b=st.sample_tasks(rng,(25,)); k=rng.integers(3,11); x,y=st.sample_points(rng,A,b,k); xq,yq=st.sample_points(rng,A,b,20)
    m,s=fwd(f(x)/5,f(y)/YS,f(xq)/5); loss=-lp(m,s,f(yq)[...,0]/YS).mean(); o.zero_grad(); loss.backward(); o.step()
print(*sys.argv[1:5],'s',round(time.time()-t0,1))
for K in (5,10):
    T=st.fixed_tasks('validation',K)
    with torch.no_grad(): m,s=fwd(f(T['xs'])/5,f(T['ys'])/YS,f(T['xq'])/5)
    print('K',K,'mse %.3f run-aways %d'%st.score(st.curve_errors(m.numpy()*YS,T)),'mean stated sd %.2f'%(s.mean()*YS),'inside 95%%: %.3f'%(np.abs(m.numpy()*YS-T['yq'][...,0])<1.96*s.numpy()*YS).mean())
