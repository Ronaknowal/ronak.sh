"""Pilot 1: rest, single spike, sodium charge against the capacitive minimum, steady f-I with shunts."""
import sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from hhlib import Gerstner, Squid, rest, steady, simulate_hh

t0 = time.process_time()
models = [("G", Gerstner()), ("S6", Squid(6.3)), ("S18", Squid(18.5))]
for key, M in models:
    Vr = rest(M)
    n, m, h = steady(M, Vr)
    # slope conductance at rest by a small step
    V1 = rest(M, I=0.1); gslope = 0.1 / (V1 - Vr)
    gchord = M.gNa * m**3 * h + M.gK * n**4 + M.gL
    print(f"{key}: rest {Vr:.3f} mV, chord g {gchord:.4f}, slope g {gslope:.4f} mS/cm2, tau {M.C/gslope:.2f} ms")
    # one spike from a 1 ms pulse just big enough; measure Na charge
    amps = np.linspace(1, 60, 400)
    pulse = lambda t, r: np.where(t < 1.0, amps, 0.0) if t < 1.0 else 0.0
    out = simulate_hh(M, pulse, 30.0, shape=amps.shape, record=1)
    i = int(np.argmax(out["count"] > 0))
    a = amps[i]
    Vt = np.array([r[1][i] for r in out["rec"]])
    peak = Vt.max()
    qna = -out["qna"][i]
    cmin = M.C * (peak - Vr)   # uF/cm2 * mV = nC/cm2
    print(f"   1-ms pulse threshold {a:.2f} uA/cm2 (charge {a:.2f} nC/cm2), peak {peak:.2f} mV, "
          f"Na in {qna:.1f} nC/cm2, C*dV {cmin:.1f}, ratio {qna/cmin:.2f}, eff {100*cmin/qna:.1f}%")
    # steady f-I with shunts at Ec = rest
    I = np.linspace(0, 30, 61)
    gcs = np.array([0.0, 0.15, 0.3, 0.6, 1.2])
    II, GG = np.meshgrid(I, gcs)
    out = simulate_hh(M, lambda t, r: II, 1200.0, dt=0.02, gc=GG, Ec=Vr, shape=II.shape, count_from=200.0)
    f = out["count"] / 1.0
    for j, gc in enumerate(gcs):
        on = np.argmax(f[j] > 0)
        print(f"   gc {gc:.2f}: onset I {I[on]:.1f} f_onset {f[j][on]:.0f} Hz; f at 10,20,30: {f[j][20]:.0f} {f[j][40]:.0f} {f[j][60]:.0f}")
    np.savez(f"pilot1_{key}.npz", I=I, gcs=gcs, f=f, rest=Vr, gslope=gslope)
print("cpu s", round(time.process_time() - t0, 1))
