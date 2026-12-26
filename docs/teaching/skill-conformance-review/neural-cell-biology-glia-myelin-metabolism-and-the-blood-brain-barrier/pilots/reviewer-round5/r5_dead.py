import sys,time
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
T0=time.process_time()
DENS=300000.0;A50=60.0;THR=120.0;R_OUT,R_IN=0.150,0.005
print("share of day-one audible cells left by a TOTAL dead zone (20 arrays x 32 electrodes pooled, seeds 5100-5119)")
for alpha in [2,1,3]:
    for sig in [0.0,0.15,0.3,0.45,0.6]:
        tot=np.zeros(4)
        for s in range(5100,5120):
            rng=np.random.default_rng(s)
            N=rng.poisson(32*DENS*4/3*np.pi*(R_OUT**3-R_IN**3))
            r=(R_IN**3+rng.random(N)*(R_OUT**3-R_IN**3))**(1/3)
            A=A50*(0.050/r)**alpha*np.exp(sig*rng.standard_normal(N))
            au=A>=THR
            tot+=[au.sum(),(au&(r>0.050)).sum(),(au&(r>0.0354)).sum(),(au&(r>0.100)).sum()]
        print(f" alpha {alpha} spread {sig:.2f}: audible per electrode {tot[0]/640:.1f}; left by a 50 um zone {tot[1]/tot[0]:.4f} ({tot[1]/640:.2f} per electrode); by a 35.4 um zone {tot[2]/tot[0]:.3f}; by a 100 um zone {tot[3]/tot[0]:.5f}")
print(f"[cpu {time.process_time()-T0:.1f}s]")
