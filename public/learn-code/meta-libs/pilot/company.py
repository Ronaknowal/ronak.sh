"""Exchange the company: one judged example stays, the seven beside it are replaced. Does its prediction change?"""
import time; T0=time.perf_counter()
from matrix import *
def predict(model, task, xq, mistake):
    names=[n for n,_ in model.named_parameters()]; w=list(model.parameters()); b={k:v.clone() for k,v in model.named_buffers()}
    call=lambda w,x: functional_call(model,{**dict(zip(names,w)),**b},(x,))
    for _ in range(STEPS):
        s=torch.autograd.grad(mse(call(w,task[0]),task[1]),w); w=[p-A*g for p,g in zip(w,s)]
    if mistake=="eval": model.eval()
    p=call(w,xq)[0].item(); model.train(); return p
for kind,mistake in (("plain","none"),("norm","none"),("norm","eval"),("drop","none"),("drop","eval")):
    gaps=[]
    for s in range(10):
        t,o=farms(2,100+s); m=net(kind,s)
        both=torch.cat([t[2][:1],o[2][1:]])
        torch.manual_seed(3); a=predict(m,t,t[2],mistake); torch.manual_seed(3); b=predict(m,t,both,mistake); gaps.append(abs(a-b))
    print(f"{kind} {mistake}: largest change {max(gaps):.2e}, smallest {min(gaps):.2e}")
# Judged in evaluation mode: does the slope match the program's own loss, with averages that move and with averages kept frozen?
def total(model,tasks,frozen):
    names=[n for n,_ in model.named_parameters()]; th=list(model.parameters()); L=0
    for xs,ys,xq,yq in tasks:
        w=th; b={k:v.clone() for k,v in model.named_buffers()}
        for _ in range(STEPS):
            bb={k:v.clone() for k,v in b.items()} if frozen else b
            s=torch.autograd.grad(mse(functional_call(model,{**dict(zip(names,w)),**bb},(xs,)),ys),w,create_graph=True); w=[p-A*g for p,g in zip(w,s)]
        model.eval(); L=L+mse(functional_call(model,{**dict(zip(names,w)),**b},(xq,)),yq)/len(tasks); model.train()
    return L
for frozen in (False,True):
    m=net("norm"); D=farms(8,1); g=torch.autograd.grad(total(m,D,frozen),list(m.parameters())); torch.manual_seed(9); u=torch.randn(sum(p.numel() for p in m.parameters())); u/=u.norm(); e=1e-5; V=[]
    for sign in (1,-1):
        m=net("norm"); i=0
        with torch.no_grad():
            for p in m.parameters(): p+=sign*e*u[i:i+p.numel()].view_as(p); i+=p.numel()
        V.append(total(m,D,frozen).item())
    print("eval, averages frozen" if frozen else "eval, averages move", "numeric",round((V[0]-V[1])/(2*e),5),"slope",round((torch.cat([x.flatten() for x in g])@u).item(),5))
print("seconds",round(time.perf_counter()-T0,1))
