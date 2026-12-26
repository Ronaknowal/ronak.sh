"""Every world of the finals, one by one, with the settings each world kept.

final_run.py printed means, intervals and ranges (finals.txt).  This program runs
the same 20 worlds again with the same seeds and the same arms, checks that it
meets the same cases, and saves every single world's score to worlds.json, so
that each printed mean can be recomputed without running anything.

It also scores two rows that final_run.py did not have.  Both were added AFTER
the finals had been read, both use the very same cases, and the page marks them
as such:

  walk_whether   walk the chain and ask of each shock only "did the muscle
                 answer?".  This is rule_cut with the cut at 0 ms.  It has no
                 setting to choose.  It fills the fourth cell of the page's
                 two-by-two table.
  chart_answered_own_k
                 the yes/no chart with its OWN number of neighbours, chosen on
                 the validation cases.  In final_run.py the yes/no chart
                 borrowed the number chosen for the chart on times.

    OMP_NUM_THREADS=1 python worlds.py      (about two minutes of processor time)
"""
import json
import os
import sys
import time
import numpy as np
from clinic import (SEEN, UNSEEN, K_LIST, make_cases, answered_only, knn,
                    rule_predicted, rule_cut, ci95)
from clinic2 import run_world

SEEDS = list(range(7680, 7700))
SHARE, SPEED_CV, N_VAL, N_TEST = 0.35, 0.0, 200, 400


def after_finals(seed, row):
    """The two added rows, on exactly the cases clinic2.run_world drew."""
    rng = np.random.default_rng(seed)
    val_x, val_y = make_cases(rng, N_VAL, SEEN, SHARE, SPEED_CV)
    sx, sy = make_cases(rng, N_TEST, SEEN, SHARE, SPEED_CV)
    ux, uy = make_cases(rng, N_TEST, UNSEEN, SHARE, SPEED_CV)
    make_cases(rng, 100, SEEN, SHARE, SPEED_CV)            # the 100 past cases, drawn first
    px, py = make_cases(rng, 400, SEEN, SHARE, SPEED_CV)   # the 400 past cases

    # the same cases as the finals, or stop
    assert float((rule_predicted(sx)[0] == sy).mean()) == row["rule_predicted_seen"]
    assert float((knn(px, py, sx, row["k_best_400"]) == sy).mean()) == row["chart_times_seen_400"]

    out = {}
    for tag, xs, ys in (("seen", sx, sy), ("unseen", ux, uy)):
        out[f"walk_whether_{tag}"] = float((rule_cut(xs, 0.0)[0] == ys).mean())
    pa, va = answered_only(px), answered_only(val_x)
    curve = [float((knn(pa, py, va, k) == val_y).mean()) for k in K_LIST]
    k_own = K_LIST[int(np.argmax(curve))]
    out["k_own_answered_400"] = k_own
    out["k_curve_answered_400"] = [round(c, 3) for c in curve]
    for tag, xs, ys in (("seen", sx, sy), ("unseen", ux, uy)):
        out[f"chart_answered_own_k_{tag}_400"] = float(
            (knn(pa, py, answered_only(xs), k_own) == ys).mean())
    return out


def show(rows, key, label):
    v = [r[key] for r in rows]
    print(f"  {label:44s} {np.mean(v):6.3f} +/-{ci95(v):5.3f}   "
          + " ".join(f"{x:.3f}" for x in v))


def paired(rows, a, b, label):
    d = np.array([r[a] - r[b] for r in rows])
    h = ci95(d)
    print(f"  {label:44s} {d.mean():+.4f} +/-{h:.4f}   [{d.mean() - h:+.4f}, {d.mean() + h:+.4f}]")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    started = time.process_time()
    rows = []
    for s in SEEDS:
        r = run_world(s)
        r.update(after_finals(s, r))
        r["seed"] = s
        rows.append(r)

    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "worlds.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(rows, f, indent=1)

    print(f"EVERY WORLD: seeds {SEEDS[0]}-{SEEDS[-1]}, in that order; mean, 95% t half-width (df 19), "
          "then the 20 worlds")
    print("\nsettings each world kept (chosen on its 200 validation cases)")
    print("  cut of the walking rule (ms)      :", [r["cut_best"] for r in rows])
    for n in (100, 400, 1600, 6400):
        print(f"  neighbours, chart, {n:4d} records  :", [r[f"k_best_{n}"] for r in rows])
    print("  cut of the fitted line, 400 (ms)  :", [r["line_cut_400"] for r in rows])
    print("  neighbours, yes/no chart, own, 400:", [r["k_own_answered_400"] for r in rows])

    for tag, title in (("seen", "familiar kinds"),
                       ("unseen", "the place the records do NOT hold (link 4)")):
        print(f"\n-- {title} --")
        show(rows, f"no_model_{tag}", "no model: tap the muscle, stop")
        show(rows, f"most_common_{tag}", "always the commonest answer (the floor)")
        show(rows, f"chart_answered_{tag}_400", "look-up on yes/no only, 400 past")
        show(rows, f"chart_times_{tag}_400", "look-up on times, 400 past")
        show(rows, f"rule_predicted_{tag}", "chain order + predicted times")
        show(rows, f"rival_cut_{tag}", "chain order + ONE learned cut")
        show(rows, f"rival_line_{tag}_400", "LINE fitted to records, 400 past")
        show(rows, f"refused_{tag}_400", "share look-up refused, 400 past")

    print("\n-- ADDED AFTER THE FINALS WERE READ (same cases, see the note at the top) --")
    for tag in ("seen", "unseen"):
        show(rows, f"walk_whether_{tag}", f"walk the chain, yes/no only, {tag}")
        show(rows, f"chart_answered_own_k_{tag}_400", f"look-up on yes/no, own neighbours, {tag}")

    print("\n-- paired differences on familiar cases, world by world --")
    paired(rows, "rule_predicted_seen", "chart_times_seen_400", "walk on times - look-up on times")
    paired(rows, "chart_times_seen_400", "chart_answered_seen_400", "look-up: when - whether (finals)")
    paired(rows, "chart_times_seen_400", "chart_answered_own_k_seen_400", "look-up: when - whether (own neighbours)")
    paired(rows, "rule_predicted_seen", "walk_whether_seen", "walk: when - whether")
    paired(rows, "rule_predicted_seen", "rival_line_seen_400", "walk on times - fitted line")
    print("-- paired differences at the place the records do not hold --")
    paired(rows, "rule_predicted_unseen", "rival_line_unseen_400", "walk on times - fitted line")
    print(f"\nprocessor time {time.process_time() - started:.0f} s")
