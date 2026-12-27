"""Pilot 4: one squid spike taken apart; sodium charge against the capacitive minimum (6.3 and 18 C,
from rest and inside a train); threshold for brief and long pulses; refractoriness (second pulse)."""
import time
import numpy as np
from hhlib import Squid, WangBuzsaki, rest, simulate_hh

t0 = time.process_time()


def pulse_fn(amps, dur, start=1.0):
    return lambda t, r: (amps if start <= t < start + dur else 0.0 * amps)


def threshold(M, dur, lo=0.0, hi=200.0, T=40.0, extra=None):
    """Smallest pulse (uA/cm2) of duration dur ms giving a spike (crossing 0 mV), by vectorised bisection."""
    for _ in range(4):
        a = np.linspace(lo, hi, 41)
        o = simulate_hh(M, pulse_fn(a, dur), T + dur, dt=0.005, shape=a.shape)
        k = int(np.argmax(o["count"] > 0))
        if o["count"][k] == 0: return np.nan
        lo, hi = a[max(k - 1, 0)], a[k]
    return hi


for label, M in (("squid 6.3 C", Squid(6.3)), ("squid 18 C", Squid(18.0)), ("interneuron", WangBuzsaki())):
    ER = rest(M)
    print(f"== {label}: rest {ER:.2f}")
    # one spike from rest: a 0.5 ms pulse at 1.2 x threshold
    th05 = threshold(M, 0.5)
    a = np.array([1.2 * th05])
    o = simulate_hh(M, pulse_fn(a, 0.5), 25.0, dt=0.002, shape=a.shape, record=1)
    rec = o["rec"]
    t = np.array([r[0] for r in rec]); V = np.array([r[1][0] for r in rec])
    gna = np.array([r[5][0] for r in rec]); gk = np.array([r[6][0] for r in rec])
    ina = gna * (V - M.ENa); ik = gk * (V - M.EK)
    qna = -np.sum(np.minimum(ina, 0)) * 0.002          # inward Na charge, nC/cm2
    qk = np.sum(np.maximum(ik, 0)) * 0.002
    pk = V.max(); cmin = M.C * (pk - ER)
    ipk = np.argmax(V)
    # overlap: share of Na entry that happens while K current is outward and above 10% of its peak
    over = np.sum(np.where(ik > 0.1 * ik.max(), -np.minimum(ina, 0), 0)) * 0.002 / qna
    print(f"  0.5 ms threshold {th05:.2f} uA/cm2; spike peak {pk:.2f} mV at {t[ipk]:.2f} ms; "
          f"Na in {qna:.1f} nC/cm2, C(peak-rest) {cmin:.1f}, ratio {qna/cmin:.2f} (efficiency {100*cmin/qna:.1f}%), "
          f"K out {qk:.1f}; share of Na entry while K is on {over:.2f}")
    w = np.where(V > -20)[0]; print(f"  width at -20 mV {(w[-1]-w[0])*0.002:.3f} ms; min after spike {V[ipk:].min():.2f} mV")
    for dur in (0.1, 1.0, 5.0, 50.0):
        th = threshold(M, dur, T=60.0)
        print(f"  pulse {dur:5.1f} ms: threshold {th:.3f} uA/cm2, charge {th*dur:.3f} nC/cm2")
    # refractoriness: second 0.5 ms pulse after interval d; threshold relative to first
    for d in (2.0, 4.0, 6.0, 8.0, 10.0, 15.0, 20.0):
        amps = np.linspace(0, 12 * th05, 121)
        def fn(t, r, d=d, amps=amps):
            if 1.0 <= t < 1.5: return 1.2 * th05 + 0 * amps
            if 1.0 + d <= t < 1.5 + d: return amps
            return 0 * amps
        o = simulate_hh(M, fn, d + 30.0, dt=0.005, shape=amps.shape)
        k = np.argmax(o["count"] >= 2)
        val = amps[k] / th05 if o["count"][k] >= 2 else np.nan
        print(f"  second pulse after {d:4.1f} ms: needs {val:.2f} x the first threshold")
print("cpu s", round(time.process_time() - t0, 1))
