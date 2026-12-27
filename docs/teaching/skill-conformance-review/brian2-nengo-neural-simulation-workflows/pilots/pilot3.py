"""Pilot 3: CUBA stand-in. (a) Same seed, one cell's starting voltage moved by 1e-6 mV: when do the
spike lists part? (b) The same at dt 0.1 against 0.05 ms. (c) population-rate wobble across steps."""
import sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from cuba import run, stats, wire, P

t0 = time.process_time()


def matched_share(ta, ia, tb, ib, lo, hi, tol=1e-9):
    """Share of spikes of run a in [lo, hi) that run b has at the same cell and the same time (within tol ms)."""
    ma = (ta >= lo) & (ta < hi); mb = (tb >= lo) & (tb < hi)
    A = set(zip(np.round(ta[ma] / 1e-6).astype(np.int64), ia[ma]))
    B = set(zip(np.round(tb[mb] / 1e-6).astype(np.int64), ib[mb]))
    return len(A & B) / max(len(A), 1)


def first_diff(ta, ia, tb, ib):
    oa = np.lexsort((ia, ta)); ob = np.lexsort((ib, tb))
    n = min(ta.size, tb.size)
    a = np.stack([np.round(ta[oa][:n] * 1e6), ia[oa][:n]], 1); b = np.stack([np.round(tb[ob][:n] * 1e6), ib[ob][:n]], 1)
    bad = np.flatnonzero(np.any(a != b, 1))
    return ta[oa][bad[0]] if bad.size else np.inf


def wobble(t, T=1000.0, t0=100.0, N=P["N"]):
    """SD over 1-ms bins of the population rate (Hz per cell), bins after t0."""
    edges = np.arange(t0, T + 1e-9, 1.0)
    c, _ = np.histogram(t - 1e-9, edges)   # a spike stamped at a tick belongs to the step that ended there
    r = c / N / 1e-3
    return r.std(), r.mean()


for s in [1, 2, 3]:
    w = wire(s)
    ta, ia = run(s, 0.1, wiring=w)
    shift = np.zeros(P["N"]); shift[0] = 1e-6
    tb, ib = run(s, 0.1, wiring=w, v0_shift=shift)
    tc, ic = run(s, 0.05, wiring=w)
    td, id_ = run(s, 0.1, wiring=w)  # identical rerun
    fd = first_diff(ta, ia, tb, ib)
    print(f"seed {s}: rerun identical: {np.array_equal(ta, td) and np.array_equal(ia, id_)}; "
          f"1e-6 mV nudge: first differing spike at {fd:.1f} ms; matched share by 100-ms window: "
          + " ".join(f"{matched_share(ta, ia, tb, ib, lo, lo + 100):.2f}" for lo in range(0, 1000, 100)))
    print(f"   rates {stats(ta, ia)[0]:.3f} vs nudged {stats(tb, ib)[0]:.3f}; dt 0.05 vs 0.1 matched (time to 0.1 ms grid) "
          + " ".join(f"{matched_share(np.round(tc,1), ic, ta, ia, lo, lo + 100, ):.2f}" for lo in range(0, 1000, 100)))
    for dt in [0.05, 0.1, 0.2, 0.5, 1.0]:
        t, i = (ta, ia) if dt == 0.1 else (tc, ic) if dt == 0.05 else run(s, dt, wiring=w)
        sd, mu = wobble(t)
        print(f"   dt {dt}: population-rate wobble SD {sd:.2f} Hz (mean {mu:.2f})")
    sys.stdout.flush()
print("cpu s", round(time.process_time() - t0, 1))
