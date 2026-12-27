import numpy as np, netlib as nl
for tsI,sd in [(6.0,7),(3.0,5),(1.0,5)]:
    f=64; s=8.0; p=nl.default_params()
    p.update(NE=4000, NI=1000, KE=50*f, KI=int(12.5*f), JEE=0.4/s, JIE=1.0/s, JEI=4.0/s, JII=6.4/s, muE=8.0*s, muI=5.5*s, sigE=2.0, sigI=2.0, T=1300.0, burn=300.0, tausI=tsI, tausE=min(3.0,tsI))
    o=nl.simulate(p, sd, record_currents=True); r=nl.mean_rates(o,p)
    rr=nl.pop_rate(o,p,'E',1.0); print(tsI, sd, np.round(r,2), 'E rate by 100ms', np.round([rr[i:i+100].mean() for i in range(0,1300,100)],1), flush=True)
