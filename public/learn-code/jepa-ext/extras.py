"""Runs beside the finals, with no success line: placements of the lamp, the pull-back, the practice.

usage: python extras.py placements SEED [SEED ...]   lamp below and above, draughty hall, encoder only
       python extras.py pullback SEED [SEED ...]     the claw pulls the trolley back (0, 0.05, 0.2), draughty hall
       python extras.py practice SEED                calm hall, the claw's four cells ten times grainier
                                                     (directions holding only that grain are dropped as before)
Each call adds its rows to runs/extras.json (one entry per kind, seed and setting).
"""
import sys, json, os, time
import claw, describe, gate
import numpy as np

OUT = "runs/extras.json"


def save(key, row):
    data = json.load(open(OUT)) if os.path.exists(OUT) else {}
    data[key] = row
    json.dump(data, open(OUT + ".tmp", "w")); os.replace(OUT + ".tmp", OUT)


def placements(seed):
    for placement in ("below", "above"):
        r, _ = gate.one(seed, 0.08, placement, full=False)
        save(f"placement_{placement}_{seed}", r)
        print(f"{seed} draught, lamp {placement:<6s}: shares trolley {r['shares']['trolley']:.5f} claw {r['shares']['claw']:.5f} lamp {r['shares']['lamp']:.5f}"
              f" | best keeps {r['keeps']:<13s} claw readout {r['reads']['claw']:.4f} | loss {r['loss']:.5f}, predicted {r['predicted']:.5f}")


def pullback(seed):
    for back in (0.0, 0.05, 0.2):
        info, k = gate.one(seed, 0.08, "between", back=back, full=False)
        Y, Yv, U, Uv, mo = k["Y"], k["Yv"], k["U"], k["Uv"], k["mo"]
        Q1, l1, _, _ = mo.exhaustive(1, step=2.0, keep=6)
        m1, m2 = describe.fit_forecaster(Y @ Q1, U), describe.fit_forecaster(Y @ k["Q"], U)
        kept1, _ = describe.names(Q1, Y, Yv, k["targets"])
        row = dict(back=back, keeps=info["keeps"], claw_readout=info["reads"]["claw"], size1_keeps=kept1,
                   trolley_one=float(describe.ahead(m1, Yv @ Q1, Uv, 1).mean()),
                   trolley_ten=float(describe.ahead(m1, Yv @ Q1, Uv, 10).mean()),
                   size2_one=float(describe.ahead(m2, Yv @ k["Q"], Uv, 1).mean()),
                   size2_ten=float(describe.ahead(m2, Yv @ k["Q"], Uv, 10).mean()))
        save(f"pullback_{back}_{seed}", row)
        print(f"{seed} pull-back {back:<4}: size 2 keeps {row['keeps']:<13s} (claw readout {row['claw_readout']:.4f}); "
              f"{kept1} alone, unexplained 1 step ahead {row['trolley_one']:.5f}, 10 steps ahead {row['trolley_ten']:.5f}; "
              f"size 2, 1 step {row['size2_one']:.5f}, 10 steps {row['size2_ten']:.5f}")


def practice(seed):
    r, _ = gate.one(seed, 0.0, "between", claw_grain=10 * claw.GRAIN, full=False, wgrain=10 * claw.GRAIN)
    save(f"practice_grainy_claw_{seed}", r)
    print(f"{seed} calm, claw cells ten times grainier: shares trolley {r['shares']['trolley']:.5f} claw {r['shares']['claw']:.5f} lamp {r['shares']['lamp']:.5f}"
          f" | best keeps {r['keeps']} (claw readout {r['reads']['claw']:.4f})")


if __name__ == "__main__":
    t0 = time.process_time(); kind, seeds = sys.argv[1], [int(s) for s in sys.argv[2:]]
    for s in seeds:
        dict(placements=placements, pullback=pullback, practice=practice)[kind](s)
    print(f"processor seconds {time.process_time() - t0:.1f}")
