import sys; sys.path.insert(0,'public/learn-code/relation-extraction')
import numpy as np, tables as T
w=T.worlds()
f={k:np.array([T.pooled(h) for h,_ in v]) for k,v in w.items()}
for arm in ("words","frozen"):
    loss={s:100*(f[s,arm,"right"]-f[s,arm,"distant"]) for s in ("1 in 20","1 in 10","1 in 4","scattered")}
    print(arm,{s:(round(v.mean(),1),round(v.min(),1),round(v.max(),1)) for s,v in loss.items()}, "worlds where 1 in 20 loses more than scattered", (loss["1 in 20"]>loss["scattered"]).sum(), "than 1 in 4",(loss["1 in 20"]>loss["1 in 4"]).sum())
    for a,b in (("1 in 20","scattered"),("1 in 20","1 in 4")):
        B=lambda s:np.mean([T.pooled(x[0],T.DRAWS)-T.pooled(y[0],T.DRAWS) for x,y in zip(w[s,arm,"right"],w[s,arm,"distant"])],0)
        d=B(a)-B(b); print(a,"minus",b,"loss",100*(np.mean(loss[a])-np.mean(loss[b]))/100,np.percentile(100*d,(2.5,97.5)).round(1))
    for s in ("1 in 10","scattered"):
        for r in ("best","best full weight","random"):
            print(s,r,"worlds better than distant",(f[s,arm,r]>f[s,arm,"distant"]).sum(),"better than random",(f[s,arm,r]>f[s,arm,"random"]).sum())
        B=np.mean([T.pooled(x[0],T.DRAWS)-T.pooled(y[0],T.DRAWS) for x,y in zip(w[s,arm,"best"],w[s,arm,"random"])],0); print(s,"best minus random",(f[s,arm,"best"]-f[s,arm,"random"]).mean().round(3),np.percentile(B,(2.5,97.5)).round(3))
raw=T.load()
for n in ("fine-tuned","fine-tuned, distant labels","words"):
    print(n,[round(float(T.pooled(T.share(p,c))),3) for p,c,*_ in raw[n]], [round(c,2) for p,c,*_ in raw[n]], "with right-dev cut",[round(float(T.pooled(T.share(p,r[0]))),3) if (r:=x) else 0 for p,c,*x in raw[n]])
    if "tuned" in n:
        for p,c,*_ in raw[n]:
            h=T.share(p,c); print("   ", [f"{(h*T.RIGHT)[:,j].sum():.1f}+{(h*~T.RIGHT)[:,j].sum():.1f}" for j in range(7)])
