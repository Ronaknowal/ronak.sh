"""Row 35 pilot: one fixed five-cell wiring diagram, a fast pair and a slow pair (each two cells that
inhibit each other and tire), and a hub inhibited by one cell of each pair. Only strengths and the
pairs' tiring time change; the wiring never does. Which rhythm does the hub follow?"""
import json, sys
import numpy as np


def f(x):
    return np.clip(x, 0, None)  # threshold-linear rate curve, rates in units of the drive


def sim(gF=1.0, gS=1.0, tauF=0.25, tauS=1.2, bH=0.0, T=40.0, dt=0.001, drive=1.0, winh=2.0, b=1.5):
    # cells: 0,1 fast pair; 2,3 slow pair; 4 hub
    tau_r = np.array([0.02, 0.02, 0.02, 0.02, 0.02])     # s
    tau_a = np.array([tauF, tauF, tauS, tauS, 0.5])
    bb = np.array([b, b, b, b, bH])
    W = np.zeros((5, 5))
    W[0, 1] = W[1, 0] = -winh
    W[2, 3] = W[3, 2] = -winh
    W[4, 0] = -gF
    W[4, 2] = -gS
    r = np.array([0.6, 0.0, 0.6, 0.0, 0.0]); a = np.zeros(5)
    n = int(T / dt); out = np.zeros((n, 5))
    for i in range(n):
        x = W @ r + drive - a
        r = r + dt / tau_r * (f(x) - r)
        a = a + dt / tau_a * (bb * r - a)
        out[i] = r
    return out


def period(x, dt=0.001, skip=10.0):
    x = x[int(skip / dt):]
    x = x - x.mean()
    if x.std() < 1e-3:
        return np.nan
    ac = np.correlate(x, x, 'full')[len(x) - 1:]
    ac /= ac[0]
    # first peak after the first zero crossing
    z = np.argmax(ac < 0)
    if z == 0:
        return np.nan
    p = z + np.argmax(ac[z:z + int(8 / dt)])
    return p * dt


if __name__ == '__main__':
    base = sim()
    print('fast pair period', round(period(base[:, 0]), 3), 's; slow pair', round(period(base[:, 2]), 3), 's')
    rows = []
    for gF in [0.0, 0.5, 1.0, 1.5, 2.0, 3.0]:
        for gS in [0.0, 0.5, 1.0, 1.5, 2.0, 3.0]:
            o = sim(gF, gS)
            ph = period(o[:, 4]); ac = o[10000:, 4]
            rows.append((gF, gS, round(ph, 3) if ph == ph else None, round(float(ac.std()), 3)))
            print(gF, gS, rows[-1][2:], flush=True)
