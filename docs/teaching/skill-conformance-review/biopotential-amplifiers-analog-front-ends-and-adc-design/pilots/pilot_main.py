"""Pilot of the main experiment: an electrode whose standing offset jumps, through front ends
that either remove the offset before the gain (AC-coupled, corner f_L, optional reset) or
convert it with low gain and many bits (DC-coupled).  Seeds 1-3 only.  Prints only."""
import sys
import time
import numpy as np
from scipy import signal
import world as W

t0 = time.process_time()
FS, N = W.FS, W.N
SPAN_AC = 6.4          # mV, input-referred converter span of the AC chain (+-), as N8's record default
FH = 7500.0            # Hz, upper corner used for the reset length 2.5 / f_H
V0 = 100.0             # mV standing offset [choice]


def offsets(rng, k=4, lo=5.0, hi=50.0):
    """Standing offset V0 plus k jumps of lo..hi mV (1 ms smooth rise), each turned back
    towards V0 when the offset has wandered more than 25 mV from it.  Returns mV trace, jump list."""
    off = np.full(N, V0)
    t = np.sort(rng.uniform(0.5, W.DUR - 1.0, k))
    level, jumps = V0, []
    ramp = 0.5 * (1 - np.cos(np.pi * np.arange(int(1e-3 * FS)) / int(1e-3 * FS)))
    for tj in t:
        size = rng.uniform(lo, hi)
        sgn = rng.choice([-1, 1]) if abs(level - V0) <= 25 else -np.sign(level - V0)
        d = sgn * size
        i = int(tj * FS)
        off[i:i + len(ramp)] += d * ramp
        off[i + len(ramp):] += d
        level += d
        jumps.append((i, d))
    return off, jumps


def hp_coeffs(fl):
    b, a = signal.butter(1, fl, "high", fs=FS)
    return b, a


def ac_chain(e_uV, fl, reset=False, span=SPAN_AC):
    """First-order high-pass at fl on the electrode voltage (uV), started at steady state on the
    standing offset; optional reset when the output passes the span: output held at 0 for
    2.5/f_H, then the filter restarts with no memory.  Returns analog output (uV) and reset count."""
    b, a = hp_coeffs(fl)
    clip = span * 1000
    zi = signal.lfilter_zi(b, a) * e_uV[0]
    y = np.empty_like(e_uV)
    n0, resets, L = 0, 0, int(2.5 / FH * FS)
    while n0 < N:
        seg, zf = signal.lfilter(b, a, e_uV[n0:], zi=zi)
        if not reset:
            y[n0:] = seg
            break
        over = np.flatnonzero(np.abs(seg) > clip)
        if len(over) == 0:
            y[n0:] = seg
            break
        r = n0 + over[0]
        y[n0:r] = seg[:over[0]]
        end = min(N, r + L)
        y[r:end] = 0.0
        resets += 1
        n0 = end
        if n0 < N:
            zi = np.array([b[1] * e_uV[n0 - 1]])     # y[n0-1] = 0, x[n0-1] remembered
    return y, resets


def run(seed):
    rng = np.random.default_rng(10_000 + seed)
    x, art, cells = W.world(seed)
    off, jumps = offsets(rng)
    e = x.astype(np.float64) + art + off * 1000.0        # uV at the electrode
    quiet = x.astype(np.float64) + art + V0 * 1000.0
    out = {}
    ref_y, _ = ac_chain(quiet, 0.1)
    ry, _ = W.record(ref_y, 30000, bits=16, span_mV=SPAN_AC)
    rh, ro, rT = W.score(ry, 30000, 6000.0, cells)
    out["reference: no jumps, AC 0.1 Hz"] = (rh, ro, rT, 0.0, 0)
    for fl in [0.1, 1.0, 10.0, 300.0]:
        for reset in [False, True]:
            y, nres = ac_chain(e, fl, reset)
            s, clipped = W.record(y, 30000, bits=16, span_mV=SPAN_AC)
            h, o, T = W.score(s, 30000, 6000.0, cells)
            hs, os_, _ = W.score(s, 30000, 6000.0, cells, level=rT)
            out[f"AC {fl:g} Hz{' + reset' if reset else ''}"] = (h, o, T, clipped, nres, hs, os_)
    y, _ = ac_chain(e, 0.1, False, 50.0)
    s, clipped = W.record(y, 30000, bits=16, span_mV=50.0)
    h, o, T = W.score(s, 30000, 6000.0, cells)
    hs, os_, _ = W.score(s, 30000, 6000.0, cells, level=rT)
    out["AC 0.1 Hz, gain lowered (+-50 mV)"] = (h, o, T, clipped, 0, hs, os_)
    for span, bits in [(200.0, 16), (400.0, 16), (200.0, 12), (200.0, 20)]:
        s, clipped = W.record(e, 30000, bits=bits, span_mV=span)
        h, o, T = W.score(s, 30000, 6000.0, cells)
        hs, os_, _ = W.score(s, 30000, 6000.0, cells, level=rT)
        out[f"DC +-{span:g} mV, {bits} bits"] = (h, o, T, clipped, 0, hs, os_)
    s, clipped = W.record(e, 30000, bits=16, span_mV=SPAN_AC)        # DC at the AC chain's gain
    h, o, T = W.score(s, 30000, 6000.0, cells)
    out["DC at the AC gain (+-6.4 mV)"] = (h, o, T, clipped, 0, np.zeros(len(cells)), 0.0)
    # the recovery rule against the simulation, AC 0.1 Hz and 1 Hz, no reset
    rec = []
    for fl in [0.1, 1.0, 10.0]:
        y, _ = ac_chain(e, fl, False)
        tau = 1 / (2 * np.pi * fl)
        starts = [i for i, _ in jumps] + [N]
        for j, (i, d) in enumerate(jumps):
            k0 = i + int(1e-3 * FS)
            seg = np.abs(y[k0:starts[j + 1]]) > SPAN_AC * 1000
            step = abs(y[k0])
            pred = tau * np.log(step / (SPAN_AC * 1000)) if step > SPAN_AC * 1000 else 0.0
            last = (np.flatnonzero(seg)[-1] + 1) / FS if seg.any() else 0.0
            rec.append((fl, d, step / 1000, last, pred))
    return out, cells, rec, jumps


seeds = [int(s) for s in sys.argv[1:]] or [1, 2, 3]
for seed in seeds:
    out, cells, rec, jumps = run(seed)
    mod = np.array([c[1] >= 0.33 for c in cells])
    print(f"\n=== seed {seed}: jumps (mV) {[round(float(d),1) for _, d in jumps]}")
    for k, v in out.items():
        h = v[0]
        extra = f" shared-threshold hits {v[5][mod].mean():.3f} other {v[6]:.2f}/s" if len(v) > 5 else ""
        print(f"  {k:34s} hits module {h[mod].mean():.3f} ext {h[~mod].mean():.3f} other {v[1]:.2f}/s "
              f"thr {v[2]:.1f} uV clipped {v[3]*100:.2f} % resets {v[4]}{extra}")
    for fl, d, st, last, pred in rec:
        print(f"  recovery f_L {fl:g} Hz jump {d:+.1f} mV (output after it {st:.1f} mV): simulated {last*1e3:.1f} ms, rule {pred*1e3:.1f} ms")
print(f"\nprocessor time {time.process_time()-t0:.1f} s")
