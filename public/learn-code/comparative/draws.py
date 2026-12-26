"""Example quantities for the page's drawings and the bench lab (not the final worlds).

Uses bench.py's generator as it is, on seeds 7170-7181 (never the final seeds 1600-1619):
  * four example quantities for each kind and each zeta, with every rule's prediction at 70 kg
    for each design, for the lab (seed 7170 + the kind's number);
  * thirty quantities of the size kind at zeta = 0.05 for the lever-arm drawing (seed 7181).
    For these the true rule is subtracted, so a perfect line would lie on zero; the drawing
    shows the line through mouse + rat and the line through mouse + dog, each minus the rule.
Writes draws.json.
"""
import json
import sys

import numpy as np

import bench

EXAMPLES = 4
FAN = 30


def fit(x, y):
    slope, icept = np.polyfit(x, y, 1)
    return float(icept), float(slope)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = {"examples": {}, "fan": [], "fan_x": [float(bench.X[bench.I["mouse"]]), float(bench.X[bench.H])]}
    for number, kind in enumerate(bench.KINDS):
        rng = np.random.default_rng(7170 + number)
        for zeta in bench.ZETAS:
            body, rb, rd, rule = bench.draw(rng, kind, zeta, 0.05)
            preds = bench.predictions(rb, rd, None)
            items = []
            for q in range(EXAMPLES):
                lines = {}
                for dn, names in bench.DESIGNS.items():
                    ii = [bench.I[s] for s in names]
                    x, y, p = bench.X[ii], rb[q, ii], bench.P[ii]
                    lines[dn] = {"one line": fit(x, y)}
                    if p.sum() >= 1 and (p == 0).sum() >= 2:
                        c = np.linalg.lstsq(np.c_[np.ones_like(x), x, p], y, rcond=None)[0]
                        lines[dn]["line + primate step"] = [float(v) for v in c]
                items.append({
                    "readings": {s: float(rb[q, bench.I[s]]) for s in bench.NAMES},
                    "truth": float(body[q, bench.H]),
                    "predictions": {bench.key(k): float(v[q]) for k, v in preds.items()},
                    "lines": lines,
                })
            out["examples"][f"{kind}|{zeta}"] = items
    # Lever-arm drawing: the size kind with a = 0 and b = 0.25 for every quantity, so the true rule
    # is the same line each time; each species gets its own departure and the reading scatter.
    rng = np.random.default_rng(7181)
    se = bench.SIGMA / np.sqrt(bench.N_READ)
    for _ in range(FAN):
        y = 0.25 * bench.X + rng.normal(0, 0.05, len(bench.X)) + rng.normal(0, se, len(bench.X))
        row = {}
        for dn in ["mouse+rat", "mouse+dog"]:
            ii = [bench.I[s] for s in bench.DESIGNS[dn]]
            a, b = fit(bench.X[ii], y[ii])
            row[dn] = [a + b * x - 0.25 * x for x in out["fan_x"]]
        out["fan"].append(row)
    with open("draws.json", "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)
    print(f"{len(out['examples'])} cells of {EXAMPLES} example quantities and {FAN} lever-arm quantities written to draws.json")


if __name__ == "__main__":
    main()
