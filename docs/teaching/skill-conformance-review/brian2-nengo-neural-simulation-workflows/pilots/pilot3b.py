"""Pilot 3b: size of the nudge to one cell's starting voltage against when the spike lists part (dt 0.1 ms)."""
import sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from cuba import run, stats, wire, P

t0 = time.process_time()


def first_diff(ta, ia, tb, ib):
    oa = np.lexsort((ia, ta)); ob = np.lexsort((ib, tb))
    n = min(ta.size, tb.size)
    a = np.stack([np.round(ta[oa][:n] * 1e6), ia[oa][:n]], 1)
    b = np.stack([np.round(tb[ob][:n] * 1e6), ib[ob][:n]], 1)
    bad = np.flatnonzero(np.any(a != b, 1))
    return ta[oa][bad[0]] if bad.size else np.inf


def matched(ta, ia, tb, ib, lo, hi):
    ma = (ta >= lo) & (ta < hi); mb = (tb >= lo) & (tb < hi)
    A = set(zip(np.round(ta[ma] * 1e6).astype(np.int64), ia[ma]))
    B = set(zip(np.round(tb[mb] * 1e6).astype(np.int64), ib[mb]))
    return len(A & B) / max(len(A), 1)


for s in [1, 2]:
    w = wire(s)
    ta, ia = run(s, 0.1, wiring=w)
    for size in [1e-6, 1e-4, 1e-2, 1e-1, 1.0]:
        fds = []
        for cell in [0, 1, 2, 3000, 3999]:
            sh = np.zeros(P["N"]); sh[cell] = size
            tb, ib = run(s, 0.1, wiring=w, v0_shift=sh)
            fds.append(first_diff(ta, ia, tb, ib))
        last = matched(ta, ia, tb, ib, 900, 1000)
        print(f"seed {s} nudge {size:g} mV: first differing spike (5 cells) {np.round(fds, 1)} ms; "
              f"cell 3999 run: matched share 900-1000 ms {last:.2f}, rate {stats(tb, ib)[0]:.3f} vs {stats(ta, ia)[0]:.3f}")
        sys.stdout.flush()
print("cpu s", round(time.process_time() - t0, 1))
