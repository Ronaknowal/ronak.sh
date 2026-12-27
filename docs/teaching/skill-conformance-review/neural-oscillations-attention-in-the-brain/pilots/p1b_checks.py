"""P1b: (i) slower inhibition lowers the frequency? (ii) can the envelope CV tell sustained from damped in 20 s?
Uses wcnet (dt 0.1 ms) with a single site; tau_I scaled by editing wcnet defaults through a wrapper. Pilot seeds 1-3."""
import sys
import numpy as np
import wcnet
from wc import measures, F

sys.stdout.reconfigure(encoding="utf-8")


def sim_one(IE, T, seeds, sig=0.1, tauI_factor=1.0):
    # copy of wcnet.sim_net for one site with tau_I scaled
    scale = 2.0
    dt = 0.1
    tE, tI, tou = 1.0 * scale, 2.0 * scale * tauI_factor, 1.0 * scale
    R = len(seeds)
    rngs = [np.random.default_rng(s) for s in seeds]
    rE = np.full(R, .25); rI = np.full(R, .25); xE = np.zeros(R); xI = np.zeros(R)
    k = np.exp(-dt / tou); amp = sig * np.sqrt(1 - k * k)
    nb = int(500 / dt); n = int(T / dt)
    out = np.empty((n, R))
    for i in range(nb + n):
        z = np.stack([g.standard_normal(2) for g in rngs])
        xE = k * xE + amp * z[:, 0]; xI = k * xI + amp * z[:, 1]
        inE = 6.4 * rE - 4.8 * rI + IE + xE
        inI = 6.0 * rE - 1.2 * rI + xI
        rE = rE + dt / tE * (-rE + F(inE, 1.2, 2.8))
        rI = rI + dt / tI * (-rI + F(inI, 1.0, 4.0))
        if i >= nb:
            out[i - nb] = rE
    return out[::10]  # 1 kHz


for IE in [0.8, 1.05]:
    for fac in [1.0, 1.5]:
        x = sim_one(IE, 20000.0, [1, 2, 3], tauI_factor=fac)
        ms = [measures(x[:, r], 1000.0) for r in range(3)]
        print(f"I_E {IE} tau_I x{fac}: peak f " + " ".join(f"{m['fpk']:.0f}" for m in ms) + " Hz; envCV " + " ".join(f"{m['env_cv']:.3f}" for m in ms))
        sys.stdout.flush()
