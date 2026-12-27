"""Pilot 2: words (timing patterns) against the count. Does the plug-in invent timing information?"""
import sys, time, itertools
import numpy as np
from infolib import *

t0 = time.process_time()
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 21
rng = np.random.default_rng(seed)
M, L = 8, 8
words = np.array(list(itertools.product([0, 1], repeat=L)))  # 256 x 8
code = (words * (2 ** np.arange(L)[::-1])).sum(1)


def world(kind):
    tot = np.linspace(0.5, 6.0, M) if kind == "rate" else np.repeat(np.linspace(0.8, 5.0, M // 2), 2)
    prof = np.ones((M, L)) / L
    if kind == "timing":
        ramp = np.linspace(0.4, 1.6, L); ramp /= ramp.sum()
        prof[0::2] = ramp; prof[1::2] = ramp[::-1]
    p = 1 - np.exp(-tot[:, None] * prof)  # spike prob per sub-bin (at most one counted)
    return p


def exact(p):
    pw = np.prod(np.where(words[None, :, :] == 1, p[:, None, :], 1 - p[:, None, :]), axis=2)  # M x 256
    Iw = mi_table(pw / M)
    n1 = words.sum(1)
    pc = np.zeros((M, L + 1))
    for k in range(L + 1):
        pc[:, k] = pw[:, n1 == k].sum(1)
    Ic = mi_table(pc / M)
    return Iw, Ic


def main():
  for kind in ("rate", "timing"):
    p = world(kind)
    Iw, Ic = exact(p)
    print(f"\n== {kind} world: exact I(words) = {Iw:.4f}, I(count) = {Ic:.4f}, timing extra = {Iw-Ic:.4f} bits")
    print("Ntr  extra_plugin  extra_PT  extra_QE  extra_shufsub   (mean, SD over 30)")
    for ntr in (10, 20, 40, 80, 160, 640):
        res = []
        for rep in range(30):
            s = np.repeat(np.arange(M), ntr)
            spk = (rng.random((len(s), L)) < p[s]).astype(int)
            w = (spk * (2 ** np.arange(L)[::-1])).sum(1)
            c = spk.sum(1)
            Tw = counts_table(s, w, M, 2 ** L); Tc = counts_table(s, c, M, L + 1)
            e_pi = plugin(Tw) - plugin(Tc)
            e_pt = (plugin(Tw) - pt_correction(Tw)) - (plugin(Tc) - pt_correction(Tc))
            e_qe = qe(s, w, M, 2 ** L, rng) - qe(s, c, M, L + 1, rng)
            e_sh = (plugin(Tw) - shuffle_mean(s, w, M, 2 ** L, rng, 10)) - (plugin(Tc) - shuffle_mean(s, c, M, L + 1, rng, 10))
            res.append([e_pi, e_pt, e_qe, e_sh])
        a = np.array(res)
        print(f"{ntr:4d}  " + "  ".join(f"{a[:,i].mean():+.3f}({a[:,i].std():.3f})" for i in range(4)))
if __name__ == "__main__":
    main()
    print(f"\nprocessor s: {time.process_time()-t0:.1f}")
