import numpy as np, pilot3 as p3
for seed in (1,2,3):
    p3.rng=np.random.default_rng(seed)
    tg=p3.rng.integers(0,p3.N,200000); P=np.mean(p3.select(tg,3,'uniform',len(tg))==tg)
    secs,sel=p3.type_text(3,'uniform',8000)
    print(seed, P, 2*P-1, 8000/sel)
