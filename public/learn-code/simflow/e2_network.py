"""E2: the CUBA network (4,000 cells) on seeds 1101-1120, eight programs per seed, two nudges.
Run in parts: python e2_network.py 1101 1105  (first and last seed); each part writes e2_<first>_<last>.json.
python e2_network.py spread  runs 20 reruns of seed 1101, each with one cell's start moved by 1 mV.
python e2_network.py rasters saves the spikes of cells 0-149 of seeds 1101-1103 for the page's lab."""
import json, sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from cuba import run, stats, wire, P

t0 = time.process_time()
PROGRAMS = [("exact", 0.025), ("exact", 0.05), ("exact", 0.1), ("exact", 0.2), ("exact", 0.5), ("exact", 1.0),
            ("euler", 0.1), ("euler", 1.0)]


def wobble(t, T=1000.0, t0=100.0, N=P["N"]):
    """SD over 1 ms bins of the population rate (Hz per cell), after t0."""
    edges = np.arange(t0, T + 1e-9, 1.0)
    c, _ = np.histogram(t - 1e-9, edges)      # a spike stamped at a tick belongs to the step that ended there
    return float((c / N / 1e-3).std())


def keyset(t, i, lo, hi, grid=None):
    m = (t >= lo) & (t < hi)
    tt = np.round(t[m] / grid) * grid if grid else t[m]
    return set(zip(np.round(tt * 1e6).astype(np.int64).tolist(), i[m].tolist()))


def matched(a, b, lo, hi, grid=None):
    A, B = keyset(*a, lo, hi, grid), keyset(*b, lo, hi, grid)
    return len(A & B) / max(len(A), 1)


def identical(a, b):
    return a[0].size == b[0].size and np.array_equal(a[0], b[0]) and np.array_equal(a[1], b[1])


def one_seed(s):
    w = wire(s)
    out = {"seed": s}
    runs = {}
    for method, dt in PROGRAMS:
        t, i = run(s, dt, method=method, wiring=w)
        runs[(method, dt)] = (t, i)
        rate, cv = stats(t, i)
        out[f"{method}|{dt}"] = {"rate": float(rate), "cv": float(cv), "wobble": wobble(t)}
    base = runs[("exact", 0.1)]
    for size in [1e-6, 1.0]:
        sh = np.zeros(P["N"]); sh[0] = size
        nb = run(s, 0.1, wiring=w, v0_shift=sh)
        out[f"nudge|{size:g}"] = {"identical": identical(base, nb), "rate": float(stats(*nb)[0]),
                                  "matched_900_1000": matched(base, nb, 900, 1000)}
    fine = runs[("exact", 0.05)]
    out["step_pair_matched"] = [matched(fine, base, lo, lo + 100, grid=0.1) for lo in range(0, 1000, 100)]
    return out


if __name__ == "__main__":
    if sys.argv[1] == "spread":
        s = 1101; w = wire(s); res = []
        base = run(s, 0.1, wiring=w)
        for cell in range(20):
            sh = np.zeros(P["N"]); sh[cell] = 1.0
            nb = run(s, 0.1, wiring=w, v0_shift=sh)
            res.append({"cell": cell, "rate": float(stats(*nb)[0]), "identical": identical(base, nb)})
            print(f"seed {s}, 1 mV on cell {cell}: rate {res[-1]['rate']:.4f} Hz, list identical {res[-1]['identical']}")
        json.dump({"seed": s, "base_rate": float(stats(*base)[0]), "reruns": res}, open("e2_spread.json", "w"), indent=0)
    elif sys.argv[1] == "rasters":
        keep = {}
        for s in [1101, 1102, 1103]:
            w = wire(s)
            variants = {"original": run(s, 0.1, wiring=w)}
            for size, name in [(1e-6, "nudge 1e-6 mV"), (1.0, "nudge 1 mV")]:
                sh = np.zeros(P["N"]); sh[0] = size
                variants[name] = run(s, 0.1, wiring=w, v0_shift=sh)
            variants["step 0.05 ms"] = run(s, 0.05, wiring=w)
            keep[str(s)] = {}
            for name, (t, i) in variants.items():
                m = i < 150
                keep[str(s)][name] = {"t": np.round(t[m], 3).tolist(), "i": i[m].tolist(),
                                      "rate": float(stats(t, i)[0])}
            print(f"seed {s}: saved {sum(len(v['t']) for v in keep[str(s)].values())} spikes of cells 0-149")
        json.dump(keep, open("e2_rasters.json", "w"))
    else:
        a, b = int(sys.argv[1]), int(sys.argv[2])
        res = []
        for s in range(a, b + 1):
            r = one_seed(s)
            res.append(r)
            print(f"seed {s}: " + ", ".join(f"{k} {v['rate']:.4f}" for k, v in r.items() if isinstance(v, dict) and "cv" in v)
                  + f"; nudge 1e-6 identical {r['nudge|1e-06']['identical']}, nudge 1 mV identical {r['nudge|1']['identical']}"
                  f" matched {r['nudge|1']['matched_900_1000']:.3f}; step pair matched after 200 ms max "
                  f"{max(r['step_pair_matched'][2:]):.3f}")
            sys.stdout.flush()
        json.dump(res, open(f"e2_{a}_{b}.json", "w"), indent=0)
    print("processor s", round(time.process_time() - t0, 1))
