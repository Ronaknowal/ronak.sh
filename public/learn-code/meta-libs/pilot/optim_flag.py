"""Can the built-in optimisers be differentiated through? torch.optim's differentiable=True"""
import torch; torch.set_num_threads(1)
torch.set_default_dtype(torch.float64)
from torch.func import functional_call, grad, vmap
theta=torch.tensor([6.],requires_grad=True)
xs,ys,xq,yq=2.,16.,2.,16.
for diff in (False,True):
    try:
        phi=theta.clone()
        opt=torch.optim.SGD([phi],lr=.1,differentiable=diff)
        phi.grad,=torch.autograd.grad((.5*(phi*xs-ys)**2).sum(),phi,create_graph=True)
        opt.step(); (.5*(phi*xq-yq)**2).sum().backward(); print(diff,phi.item(),theta.grad); theta.grad=None
    except Exception as e: print(diff,type(e).__name__,str(e)[:300])
# two layers: does the saved weight complain?
net=torch.nn.Sequential(torch.nn.Linear(3,4),torch.nn.Tanh(),torch.nn.Linear(4,1)); P=dict(net.named_parameters()); x=torch.randn(5,3)
try:
    w={k:v.clone() for k,v in P.items()}; opt=torch.optim.Adam(list(w.values()),lr=.1,differentiable=True)
    g=torch.autograd.grad(functional_call(net,w,(x,)).square().mean(),list(w.values()),create_graph=True)
    for p,q in zip(w.values(),g): p.grad=q
    opt.step(); functional_call(net,w,(x,)).square().mean().backward(); print("network ok",net[0].weight.grad.norm())
except Exception as e: print("network",type(e).__name__,str(e)[:400])
# loud failures
bn=torch.nn.Sequential(torch.nn.Linear(3,4),torch.nn.BatchNorm1d(4)); dr=torch.nn.Dropout(.5)
for name,f in (("vmap + running averages",lambda: vmap(lambda z: functional_call(bn,{**dict(bn.named_parameters()),**dict(bn.named_buffers())},(z,)))(torch.randn(2,5,3))),
               ("vmap + dropout",lambda: vmap(dr)(torch.randn(2,5))),
               ("in place on a start that needs a slope",lambda: theta.sub_(1.)),
               ("no graph kept", lambda: torch.autograd.grad((theta.detach()*2).sum(),theta)),):
    try: f(); print(name,"no error")
    except Exception as e: print(name,"|",type(e).__name__,"|",str(e).replace("\n"," ")[:260])
