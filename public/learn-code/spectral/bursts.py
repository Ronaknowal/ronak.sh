"""E2: does a bright band mean a sustained rhythm?  (section 7)

Three rhythms with the same 15-29 Hz power: bursts (a 20 Hz burst shape of 150 ms at random times,
R_b per second), the Gaussian rhythm (the same shape driven by continuous noise: the same spectrum as
the bursts, by Campbell's rule) and the steady rhythm (constant amplitude, matched in band power only),
each on a 1/f^2 background at a stated rhythm-to-background ratio of 15-29 Hz power.
A session is 20 trials of 1 s.  Five readings per session (world.session_measures).

usage
  python bursts.py reference <seed>        500/5 Gaussian sessions per ratio (settings seeds 901-905)
  python bursts.py finals <seed> <rate>    100 bursty sessions per ratio at one burst rate (seeds 2601-2606)
  python bursts.py controls <seed>         100 fresh Gaussian and 100 steady sessions per ratio (seed 2607)
  python bursts.py surrogates <seed>       20 bursty + 20 Gaussian sessions at R_b = 2, ratio 1, 19 surrogates each (seed 2608)
Each call writes runs/e2_<mode>_<seed>[_<rate>].json and prints one line per cell.
"""
import json
import os
import sys
import time
import tracemalloc

import numpy as np

import world as W

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
RATIOS = [4.0, 1.0, 0.25]
RATES = [1.0, 2.0, 4.0, 8.0, 16.0, 32.0]
N_TR = 20
BANK = W.morlet_bank(int(W.GEN_S * W.FS_E2), W.FS_E2, W.BETA, W.NCYC)


def sessions(rng, kind, rate, ratio, n):
    out = []
    for _ in range(n):
        tr = np.array([W.burst_trial(rng, kind, rate, ratio) for _ in range(N_TR)])
        out.append(W.session_measures(tr, BANK))
    return out


def save(name, payload):
    os.makedirs(os.path.join(HERE, "runs"), exist_ok=True)
    with open(os.path.join(HERE, "runs", name), "w", encoding="utf-8") as fh:
        json.dump(payload, fh)


def summary(rows):
    keys = rows[0].keys()
    return " ".join("%s %.4g" % (k, np.mean([r[k] for r in rows])) for k in keys)


def main():
    tracemalloc.start()
    t0 = time.process_time()
    mode, seed = sys.argv[1], int(sys.argv[2])
    rng = np.random.default_rng(seed)
    payload = {"mode": mode, "seed": seed, "n_tr": N_TR, "cells": []}
    if mode == "reference":
        for ratio in RATIOS:
            rows = sessions(rng, "gauss", 2.0, ratio, 100)
            payload["cells"].append({"kind": "gauss", "ratio": ratio, "sessions": rows})
            print("reference seed %d ratio %.2f: %s" % (seed, ratio, summary(rows)), flush=True)
        name = "e2_reference_%d.json" % seed
    elif mode == "finals":
        rate = float(sys.argv[3])
        for ratio in RATIOS:
            rows = sessions(rng, "bursts", rate, ratio, 100)
            payload["cells"].append({"kind": "bursts", "rate": rate, "ratio": ratio, "sessions": rows})
            print("bursts seed %d R_b %.0f ratio %.2f: %s" % (seed, rate, ratio, summary(rows)), flush=True)
        name = "e2_finals_%d_%g.json" % (seed, rate)
    elif mode == "controls":
        for kind in ("gauss", "steady"):
            for ratio in RATIOS:
                rows = sessions(rng, kind, 2.0, ratio, 100)
                payload["cells"].append({"kind": kind, "ratio": ratio, "sessions": rows})
                print("%s seed %d ratio %.2f: %s" % (kind, seed, ratio, summary(rows)), flush=True)
        name = "e2_controls_%d.json" % seed
    elif mode == "surrogates":
        for kind in ("bursts", "gauss"):
            for s in range(20):
                tr = np.array([W.burst_trial(rng, kind, 2.0, 1.0) for _ in range(N_TR)])
                obs = W.session_measures(tr, BANK)
                sur = [W.session_measures(np.array([W.surrogate(x, rng) for x in tr]), BANK) for _ in range(19)]
                payload["cells"].append({"kind": kind, "rate": 2.0, "ratio": 1.0, "observed": obs, "surrogates": sur})
            print("surrogates seed %d %s: 20 sessions done" % (seed, kind), flush=True)
        name = "e2_surrogates_%d.json" % seed
    else:
        raise SystemExit(__doc__)
    payload["process_seconds"] = time.process_time() - t0
    payload["peak_mb"] = tracemalloc.get_traced_memory()[1] / 1e6
    save(name, payload)
    print("processor s %.1f, peak traced memory %.0f MB" % (payload["process_seconds"], payload["peak_mb"]))


if __name__ == "__main__":
    main()
