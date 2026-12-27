"""Several Wilson-Cowan E/I pairs ("sites"), vectorised over independent runs.

Site k receives, in its E input, sum_j C[k, j] * r_E of site j delayed by D[k, j] ms.
Each site has its own OU noise in E and I. Pulses: optional (n_steps, K) array added to E input.
Same F and default numbers as wc.py (Neuromatch W2D5 Tutorial 3), time scale 2 (tau_E = 2 ms).
"""
import numpy as np
from wc import F


def sim_net(IE, C, D, T_ms, seeds, scale=2.0, sig=0.1, dt=0.1, burn_ms=500.0, pulses=None,
            wEE=6.4, wEI=4.8, wIE=6.0, wII=1.2, a_E=1.2, th_E=2.8, a_I=1.0, th_I=4.0):
    IE = np.asarray(IE, float)
    K = len(IE)
    R = len(seeds)
    tE, tI, tou = 1.0 * scale, 2.0 * scale, 1.0 * scale
    nb = int(burn_ms / dt)
    n = int(T_ms / dt)
    dsteps = np.rint(np.asarray(D) / dt).astype(int)
    maxd = int(dsteps.max()) + 1
    rngs = [np.random.default_rng(s) for s in seeds]
    rE = np.full((R, K), 0.25)
    rI = np.full((R, K), 0.25)
    xE = np.zeros((R, K))
    xI = np.zeros((R, K))
    hist = np.zeros((maxd, R, K))  # ring buffer of r_E
    k = np.exp(-dt / tou)
    amp = sig * np.sqrt(1 - k * k)
    out = np.empty((n, R, K), dtype=np.float32)
    Cn = np.asarray(C, float)
    pairs = [(a, b) for a in range(K) for b in range(K) if Cn[a, b] != 0]
    for i in range(nb + n):
        z = np.stack([g.standard_normal(2 * K) for g in rngs])
        xE = k * xE + amp * z[:, :K]
        xI = k * xI + amp * z[:, K:]
        inp = np.zeros((R, K))
        for a, b in pairs:
            inp[:, a] += Cn[a, b] * hist[(i - dsteps[a, b]) % maxd, :, b]
        if pulses is not None and i >= nb:
            inp += pulses[i - nb]
        inE = wEE * rE - wEI * rI + IE + xE + inp
        inI = wIE * rE - wII * rI + xI
        rE = rE + dt / tE * (-rE + F(inE, a_E, th_E))
        rI = rI + dt / tI * (-rI + F(inI, a_I, th_I))
        hist[i % maxd] = rE
        if i >= nb:
            out[i - nb] = rE
    return out  # (n, R, K)
