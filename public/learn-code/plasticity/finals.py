"""The final runs of the lesson. Simulation only; every number is invented.

    python finals.py E4            one experiment
    python finals.py all           all of them (about a minute and a half)

Each experiment writes runs/<name>.json (its cells and settings) and, for the
keyboard world, runs/<name>.npz with, for every cell and run, the number of
wrong letters on day 1, on days 2 to 10, on day 11 and on days 12 to 20
(`counts`), the mean share of wrong letters on each day (`perday`) and the mean
number of times a detector fired (`fires`). judge.py reads these files.

Seeds: experiment E uses 20000 + 100*E; settings are chosen on 20050 + 100*E.
The plan (cells, lists, success lines) was written down before any of these
seeds was opened: the lesson's plan, fixed before any final run.
"""
import json
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import world as W  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
RUNS = 200
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "runs")
WORKED = dict(offset=0.8, change=1.5)          # the worked case
NO_LIMIT = 1e9                                  # "no allowance": a ceiling never reached

REFIT_BLOCKS = (1, 2, 5, 10, 20, 40)
TOPUP_BLOCKS = (1, 2, 5, 20)
TOPUP_SHARES = (0.25, 0.5, 0.75, 1.0, 1.25, 1.5)
SLOW_RATES = (0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5)
THRESHOLDS = (0.15, 0.25, 0.4)


def seed_of(e, choosing=False):
    return 20000 + 100 * e + (50 if choosing else 0)


def save(name, cells, wrong, fires, extra=None):
    """wrong: (cells, runs, sessions) shares; stored as counts of wrong letters."""
    n = np.rint(wrong * W.TRIALS).astype(np.int32)
    counts = np.stack([n[:, :, 0], n[:, :, 1:10].sum(2), n[:, :, 10], n[:, :, 11:].sum(2)], axis=2)
    np.savez_compressed(os.path.join(OUT, name + ".npz"), counts=counts.astype(np.int16),
                        perday=wrong.mean(1), fires=fires.mean(1))
    with open(os.path.join(OUT, name + ".json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump({"cells": cells, "runs": RUNS, **(extra or {})}, f, indent=1)


def days_2_to_20(wrong):
    return wrong[:, :, 1:].mean(2).mean(1)


def e1():
    cells = []
    arms = [dict(arm="frozen"), dict(arm="topup"), dict(arm="slow"), dict(arm="detect_topup"),
            dict(arm="detect_refit")]
    for allowance, changes in ((2.0, (0.5, 1.0, 1.5, 2.0, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.0, 3.5)),
                               (1.0, (0.5, 1.0, 1.2, 1.6)), (3.0, (1.5, 3.0, 3.2, 3.6))):
        for change in changes:
            for a in arms:
                cells.append(dict(a, allowance=allowance, change=change, drift=0.0))
    wrong, fires = W.run(cells, RUNS, seed_of(1))
    save("E1", cells, wrong, fires, {"seed": seed_of(1)})


def e2():
    cells = []
    for offset in (0.0, 0.2, 0.8, 1.6):
        cells.append(dict(arm="frozen", offset=offset, change=1.5))
        for block in REFIT_BLOCKS:
            cells.append(dict(arm="refit", offset=offset, change=1.5, block=block))
            cells.append(dict(arm="refit", offset=offset, change=1.5, block=block, learn_in_block=True))
            cells.append(dict(arm="topup", offset=offset, change=1.5, block=block))
    wrong, fires = W.run(cells, RUNS, seed_of(2))
    save("E2", cells, wrong, fires, {"seed": seed_of(2)})


def e3():
    s, out = seed_of(3), {"seed": seed_of(3), "runs": 50, "trials": 20000, "burn": 2000}
    out["shared"] = []
    for eta in (0.02, 0.1, 0.4, 0.8, 1.0, 1.4, 1.8, 1.9):
        spread, _, _ = W.linear_loop(0.4 * eta, 0.6 * eta, 50, s)
        out["shared"].append({"eta_u": 0.4 * eta, "eta_w": 0.6 * eta, "spread": spread})
    out["independent"] = []
    for a, b in ((0.3, 0.5), (0.1, 0.9), (0.6, 0.6)):
        spread, _, _ = W.linear_loop(a, b, 50, s + 1, shared=False)
        out["independent"].append({"eta_u": a, "eta_w": b, "spread": spread})
    out["forgetting"] = []
    for rho in (0.9, 1.0):
        spread, largest, passed = W.linear_loop(1.5, 0.45, 50, s + 2, rho=rho)
        out["forgetting"].append({"rho": rho, "eta_u": 1.5, "eta_w": 0.45, "largest": min(largest, 1e300),
                                  "passed": passed, "spread": None if passed is not None else spread})
    out["ceiling"] = []
    for allowance in (2.0, 4.0, None):
        spread, largest, passed = W.linear_loop(0.9, 1.3, 50, s + 3, trials=5000, burn=500,
                                                allowance=np.inf if allowance is None else allowance)
        out["ceiling"].append({"allowance": allowance, "eta_u": 0.9, "eta_w": 1.3, "passed": passed,
                               "largest": min(largest, 1e300), "spread": None if passed is not None else spread})
    out["drift"] = []
    for eta in (0.02, 0.1, 0.4):
        spread, _, _ = W.linear_loop(0.0, eta, 50, s + 4, drift_step=0.03)
        out["drift"].append({"eta_w": eta, "step": 0.03, "spread": spread})
    # practice 7: a device that moves by a fixed step in the direction of the error
    out["sign"] = []
    for step in (0.01, 0.05, 0.2, 1.0, 2.5):
        spread, largest, passed = W.linear_loop(0.05, step, 50, s + 5, sign_only=True, offset=0.8)
        out["sign"].append({"eta_u": 0.05, "step": step, "spread": spread, "largest": largest, "passed": passed})
    with open(os.path.join(OUT, "E3.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, indent=1)


def e4():
    cells = [dict(arm="never", offset=o, change=1.5, allowance=a)
             for a in (2.0, 2.5, 4.0, NO_LIMIT) for o in (0.8, 0.2)]
    wrong, fires = W.run(cells, RUNS, seed_of(4))
    save("E4", cells, wrong, fires, {"seed": seed_of(4)})


def e6():
    """Choose each arm's setting on the choosing seed, then score everything on the final seed."""
    lists = {
        "refit": [dict(arm="refit", block=b, **WORKED) for b in REFIT_BLOCKS],
        "topup": [dict(arm="topup", block=b, share=g, **WORKED) for b in TOPUP_BLOCKS for g in TOPUP_SHARES],
        "slow": [dict(arm="slow", eta_w=r, **WORKED) for r in SLOW_RATES],
        "detect_topup": [dict(arm="detect_topup", threshold=t, **WORKED) for t in THRESHOLDS],
        "detect_refit_20": [dict(arm="detect_refit", block=20, threshold=t, **WORKED) for t in THRESHOLDS],
        "detect_refit_2": [dict(arm="detect_refit", block=2, threshold=t, **WORKED) for t in THRESHOLDS],
    }
    flat = [c for name in lists for c in lists[name]]
    wrong, fires = W.run(flat, RUNS, seed_of(6, choosing=True))
    score = days_2_to_20(wrong)
    chosen, scores, i = {}, {}, 0
    for name, cells in lists.items():
        part = score[i:i + len(cells)]
        scores[name] = [{"cell": c, "days2to20": float(v)} for c, v in zip(cells, part)]
        chosen[name] = cells[int(np.argmin(part))]   # the first of equal bests
        i += len(cells)
    save("E6-choosing", flat, wrong, fires, {"seed": seed_of(6, choosing=True)})
    common = [dict(arm="none", **WORKED), dict(arm="limit", **WORKED), dict(arm="never", **WORKED),
              dict(arm="frozen", **WORKED), dict(arm="refit", **WORKED), dict(arm="topup", **WORKED),
              dict(arm="slow", **WORKED), dict(arm="detect_topup", **WORKED),
              dict(arm="detect_refit", **WORKED), dict(arm="detect_refit", block=2, **WORKED)]
    cells = common + [chosen[name] for name in lists]
    wrong, fires = W.run(cells, RUNS, seed_of(6))
    save("E6", cells, wrong, fires, {"seed": seed_of(6), "chosen": chosen, "lists": scores,
                                     "common": len(common)})
    return chosen


def e7():
    with open(os.path.join(OUT, "E6.json"), encoding="utf-8") as f:
        e6_cells = json.load(f)["cells"]
    cells = []
    for c in e6_cells:
        d = {k: v for k, v in c.items() if k not in ("offset", "change")}
        cells.append(dict(d, sine=1.0, sine_days=8.0, drift=0.0))
    wrong, fires = W.run(cells, RUNS, seed_of(7))
    save("E7", cells, wrong, fires, {"seed": seed_of(7)})


def e8():
    cells = []
    for keep in (0.40, 0.67, 1.00):
        for night in (0.50, 0.85, 1.00):
            k = dict(keep_session=keep, keep_night=night, change=1.5)
            cells += [dict(arm="never", offset=0.8, **k), dict(arm="never", offset=0.2, **k),
                      dict(arm="frozen", offset=0.8, **k), dict(arm="refit", offset=0.8, **k),
                      dict(arm="topup", offset=0.8, **k), dict(arm="slow", offset=0.8, **k)]
    wrong, fires = W.run(cells, RUNS, seed_of(8))
    save("E8", cells, wrong, fires, {"seed": seed_of(8)})


def e10():
    cells = [dict(arm="refit", offset=0.8, allowance=a, block=b) for a in (2.0, 0.25) for b in REFIT_BLOCKS]
    wrong, fires = W.run(cells, RUNS, seed_of(10))
    save("E10", cells, wrong, fires, {"seed": seed_of(10)})
    cells = [dict(arm="refit", offset=0.8, block=b) for b in REFIT_BLOCKS]
    cells += [dict(arm="never", offset=0.8), dict(arm="slow", offset=0.8),
              dict(arm="topup", offset=0.8, block=10), dict(arm="topup", offset=0.8, block=40)]
    wrong = W.run_gain(cells, RUNS, seed_of(10, choosing=True), slope=0.10)
    save("E10-slope", cells, wrong, np.zeros((len(cells), RUNS)),
         {"seed": seed_of(10, choosing=True), "slope": 0.10})


def e11():
    cells = [dict(arm="never", offset=o, drift=0.0) for o in (0.0, 0.2, 0.4, 0.8, 1.2, 1.6)]
    wrong, fires = W.run(cells, RUNS, seed_of(11))
    save("E11", cells, wrong, fires, {"seed": seed_of(11)})


EXPERIMENTS = {"E1": e1, "E2": e2, "E3": e3, "E4": e4, "E6": e6, "E7": e7, "E8": e8, "E10": e10, "E11": e11}

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    wanted = list(EXPERIMENTS) if sys.argv[1:] in ([], ["all"]) else sys.argv[1:]
    for name in wanted:
        t0 = time.process_time()
        EXPERIMENTS[name]()
        print(f"{name}: {time.process_time() - t0:.1f} processor seconds")
