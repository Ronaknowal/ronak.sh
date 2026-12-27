"""E3: rhythm or background?  (section 8)

Sessions of 60 s at 500 samples per second, shaped to an exact density: an aperiodic part
(f / 20 Hz)^-chi_ap with an offset, plus an alpha peak (a Gaussian in log10 power at 10 Hz).
Each condition changes one thing (or two, said so).  Readings from a Welch density (2 s Hann,
half overlap): band power, relative band power, the flank rule and the fitted line (world.readings).

usage
  python aperiodic.py <seed>        one world: 50 sessions per condition
writes runs/e3_<seed>.json
"""
import json
import os
import sys
import time

import numpy as np

import world as W

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))

# name: (chi_ap, offset dB, peak height in log10 units, peak SD Hz)   [choice, fixed beforehand]
COND = {
    "base": (2.0, 0.0, 0.5, 1.2),
    "exponent 1.7": (1.7, 0.0, 0.5, 1.2),
    "exponent 2.3": (2.3, 0.0, 0.5, 1.2),
    "offset +3 dB": (2.0, 3.0, 0.5, 1.2),
    "peak +3 dB": (2.0, 0.0, 0.8, 1.2),
    "peak -3 dB": (2.0, 0.0, 0.2, 1.2),
    "exponent 1.7 and peak +3 dB": (1.7, 0.0, 0.8, 1.2),
    "wide peak": (2.0, 0.0, 0.5, 3.0),
    "wide peak +3 dB": (2.0, 0.0, 0.8, 3.0),
}


def main():
    t0 = time.process_time()
    seed = int(sys.argv[1])
    rng = np.random.default_rng(seed)
    out = {"seed": seed, "conditions": {}}
    for name, (chi, off, h, sd) in COND.items():
        rows = []
        for _ in range(50):
            f, p = W.e3_density(W.aperiodic_session(rng, chi, off, h, sd))
            rows.append(W.readings(f, p))
        out["conditions"][name] = rows
        print("%-28s band alpha %.2f  relative alpha %.2f  flank %.2f  fit %.2f  fitted exponent %.3f" % (
            name, *[np.mean([r[k] for r in rows]) for k in ("band alpha 8-12", "relative alpha 8-12", "flank alpha", "fit alpha", "fit exponent")]), flush=True)
    out["process_seconds"] = time.process_time() - t0
    os.makedirs(os.path.join(HERE, "runs"), exist_ok=True)
    with open(os.path.join(HERE, "runs", "e3_%d.json" % seed), "w", encoding="utf-8") as fh:
        json.dump(out, fh)
    print("processor s %.1f" % out["process_seconds"])


if __name__ == "__main__":
    main()
