"""Pilot 1 (seed 11): bias of plug-in MI and corrections against the exact value, two worlds."""
import sys, time
import numpy as np
from infolib import *

t0 = time.process_time()
rng = np.random.default_rng(int(sys.argv[1]) if len(sys.argv) > 1 else 11)
M, KMAX = 8, 20
worlds = {"informative": np.linspace(1, 12, M), "null": np.full(M, 6.0)}
REPS = 40
for wname, mu in worlds.items():
    truth, pk = exact_mi(mu, KMAX)
    print(f"\n== world {wname}: exact I = {truth:.4f} bits, H(S) = 3 bits")
    print("Ntr/stim  plugin   PT      shufsub  QE      decoderMI  wolpaw(acc)  acc   (mean minus truth; SD)")
    for ntr in (5, 10, 20, 40, 80, 160, 640):
        rows = []
        for rep in range(REPS):
            s = np.repeat(np.arange(M), ntr)
            r = np.minimum(rng.poisson(mu[s]), KMAX)
            T = counts_table(s, r, M, KMAX + 1)
            pi = plugin(T)
            pt = pi - pt_correction(T)
            sh = pi - shuffle_mean(s, r, M, KMAX + 1, rng, 20)
            q = qe(s, r, M, KMAX + 1, rng) if ntr >= 8 else np.nan
            C = decode_confusion(s, r, M, KMAX + 1)
            dm = plugin(C)
            acc = np.trace(C) / C.sum()
            wb = wolpaw_bits(acc, M)
            rows.append([pi, pt, sh, q, dm, wb, acc])
        a = np.array(rows)
        m = np.nanmean(a, 0); sd = np.nanstd(a, 0)
        d = m.copy(); d[:6] -= truth
        print(f"{ntr:7d}  " + "  ".join(f"{d[i]:+.3f}({sd[i]:.3f})" for i in range(6)) + f"  {m[6]:.3f}")
print(f"\nprocessor s: {time.process_time()-t0:.1f}")
