"""Pilot 2b: the decoding rival for timing: LOO naive-Bayes on bins vs LOO count decoder (accuracy difference)."""
import sys, time
import numpy as np
from infolib import *
from pilot2 import world, M, L
t0=time.process_time(); rng=np.random.default_rng(int(sys.argv[1]))
def loo_bins(s,spk,a=0.5):
    n=np.bincount(s,minlength=M).astype(float); S=np.zeros((M,L))
    for m in range(M): S[m]=spk[s==m].sum(0)
    C=np.zeros((M,M))
    for i in range(len(s)):
        Sm=S.copy(); nm=n.copy(); Sm[s[i]]-=spk[i]; nm[s[i]]-=1
        p=(Sm+a)/(nm[:,None]+2*a)
        ll=(spk[i]*np.log(p)+(1-spk[i])*np.log(1-p)).sum(1)
        C[s[i],np.argmax(ll)]+=1
    return C
for kind in ("rate","timing"):
    p=world(kind); print("==",kind)
    for ntr in (10,20,40,80,160):
        d=[]
        for rep in range(30):
            s=np.repeat(np.arange(M),ntr); spk=(rng.random((len(s),L))<p[s]).astype(int)
            Cb=loo_bins(s,spk); Cc=decode_confusion(s,spk.sum(1),M)
            d.append([np.trace(Cb)/len(s), np.trace(Cc)/len(s)])
        d=np.array(d); diff=d[:,0]-d[:,1]
        print(ntr, f"acc bins {d[:,0].mean():.3f} count {d[:,1].mean():.3f} diff {diff.mean():+.3f} sd {diff.std():.3f} share>0 {np.mean(diff>0):.2f}")
print(time.process_time()-t0)
