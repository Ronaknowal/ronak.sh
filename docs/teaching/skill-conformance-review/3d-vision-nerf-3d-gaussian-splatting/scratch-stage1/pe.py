import os; os.environ["CUDA_VISIBLE_DEVICES"]="-1"
import torch,numpy as np,time; torch.set_num_threads(1)
sig=lambda x: .5+.25*np.sin(2*np.pi*x)+.2*np.sign(np.sin(2*np.pi*7*x))*(x>.5)   # slow wave, then fine stripes
x=(np.arange(64)+.5)/64; xt=np.linspace(0,1,1001)[5:-5]
def enc(x,L): return torch.tensor(np.stack([2*x-1]+[fn(2**k*np.pi*(2*x-1)) for k in range(L) for fn in (np.sin,np.cos)],1)).float()
import sys
for L in map(int,sys.argv[1:]):
    r=[]
    for s in range(2):
        torch.manual_seed(s); m=torch.nn.Sequential(torch.nn.Linear(1+2*L,64),torch.nn.ReLU(),torch.nn.Linear(64,64),torch.nn.ReLU(),torch.nn.Linear(64,1)); o=torch.optim.Adam(m.parameters(),2e-3); X=enc(x,L); Y=torch.tensor(sig(x)).float()[:,None]
        for i in range(1000): l=((m(X)-Y)**2).mean(); o.zero_grad(); l.backward(); o.step()
        with torch.no_grad(): p=m(enc(xt,L))[:,0].numpy()
        e=(p-sig(xt)); q=m(X).detach().numpy()[:,0]-sig(x); r.append([round(float(np.sqrt((z**2).mean())),4) for z in (q[x<.5],q[x>.5],e[xt<.5],e[xt>.5])])
    print(L,"rms fit slow, fit stripes, between slow, between stripes",r,flush=True)
