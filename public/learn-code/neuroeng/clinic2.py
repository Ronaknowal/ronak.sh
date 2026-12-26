"""The two simple rivals, on the rebuilt world.

Added to the arms of clinic.py:

  rival_cut   one number learned from past cases: ignore any reply sooner than c.
              Walks the chain order.  No predicted times at all.
  rival_line  a straight line fitted to the same past cases, from the NUMBER of
              late replies to the label, with 0 coded as 6.  It is told exactly
              one thing about the world - that the places are in order - and it
              is fitted to the records, not looked up in them.

The point of rival_line: "everything built on the records scores .000 on a place
the records do not hold" is true of LOOK-UP only.  A line fitted to the same
records reaches the new place, because of that one assumption.  So what buys the
new place is not a model instead of records; it is the order assumption, and
either kind of method can carry it.

Also here: the past-set-size sweep, with t intervals, and the refusal rule's cost.
"""
import sys
import numpy as np
from clinic import (N_LINKS, SEEN, UNSEEN, K_LIST, CUT_LIST, make_cases,
                    answered_only, no_model, knn, rule_predicted, rule_cut,
                    fair_refusal_distance, ci95)

PAST_SIZES = [100, 400, 1600, 6400]


def late_count(feats, cut):
    """How many of the five links answered later than the cut."""
    out = np.zeros((len(feats), 1))
    for j in range(1, N_LINKS + 1):
        b = 3 * (j - 1)
        out[:, 0] += ((feats[:, b] > 0) & (feats[:, b + 2] > cut)).astype(float)
    return out


def fit_line(past_x, past_y, cut):
    m = late_count(past_x, cut)[:, 0]
    target = np.where(past_y == 0, 6.0, past_y.astype(float))
    A = np.stack([m, np.ones_like(m)], 1)
    coef, *_ = np.linalg.lstsq(A, target, rcond=None)
    return coef


def apply_line(coef, feats, cut):
    m = late_count(feats, cut)[:, 0]
    pred = np.clip(np.rint(coef[0] * m + coef[1]), 1, 6).astype(int)
    return np.where(pred == 6, 0, pred)


def run_world(seed, share=0.35, speed_cv=0.0, n_test=400, n_val=200):
    rng = np.random.default_rng(seed)
    val_x, val_y = make_cases(rng, n_val, SEEN, share, speed_cv)
    sx, sy = make_cases(rng, n_test, SEEN, share, speed_cv)
    ux, uy = make_cases(rng, n_test, UNSEEN, share, speed_cv)

    cut_curve = [(rule_cut(val_x, c)[0] == val_y).mean() for c in CUT_LIST]
    cut_best = CUT_LIST[int(np.argmax(cut_curve))]

    r = {"cut_best": cut_best}
    common = int(np.bincount(np.where(val_y == 0, 6, val_y)).argmax())
    common = 0 if common == 6 else common
    for tag, xs, ys in (("seen", sx, sy), ("unseen", ux, uy)):
        r[f"rule_predicted_{tag}"] = float((rule_predicted(xs)[0] == ys).mean())
        r[f"rival_cut_{tag}"] = float((rule_cut(xs, cut_best)[0] == ys).mean())
        # the two floors, on exactly these test cases
        r[f"no_model_{tag}"] = float((no_model(xs) == ys).mean())
        r[f"most_common_{tag}"] = float((ys == common).mean())

    for n_past in PAST_SIZES:
        px, py = make_cases(rng, n_past, SEEN, share, speed_cv)
        ks = [k for k in K_LIST if k < n_past]
        kc = [(knn(px, py, val_x, k) == val_y).mean() for k in ks]
        k_best = ks[int(np.argmax(kc))]
        # the line's own cut gets the same validation search as everyone else
        lc = [(apply_line(fit_line(px, py, c), val_x, c) == val_y).mean()
              for c in CUT_LIST]
        c_line = CUT_LIST[int(np.argmax(lc))]
        coef = fit_line(px, py, c_line)
        dist = fair_refusal_distance(px) if n_past <= 1600 else None
        r[f"k_best_{n_past}"] = k_best
        r[f"line_cut_{n_past}"] = c_line
        r[f"line_coef_{n_past}"] = [round(float(c), 3) for c in coef]
        for tag, xs, ys in (("seen", sx, sy), ("unseen", ux, uy)):
            r[f"chart_times_{tag}_{n_past}"] = float((knn(px, py, xs, k_best) == ys).mean())
            r[f"chart_answered_{tag}_{n_past}"] = float(
                (knn(answered_only(px), py, answered_only(xs), k_best) == ys).mean())
            r[f"rival_line_{tag}_{n_past}"] = float((apply_line(coef, xs, c_line) == ys).mean())
            if dist is not None:
                ref = knn(px, py, xs, k_best, max_dist=dist)
                r[f"refused_{tag}_{n_past}"] = float((ref == -1).mean())
    return r


def show(rows, key, label):
    v = [r[key] for r in rows]
    print(f"  {label:46s} {np.mean(v):6.3f} +/-{ci95(v):5.3f}   "
          + " ".join(f"{x:.3f}" for x in v))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    seeds = [101, 102, 103, 104, 105]
    rows = [run_world(s) for s in seeds]
    print("direct-twitch share 0.35 (PICKED BY HAND - swept in clinic.py share mode),"
          " speed spread 0")
    print("cut kept by the walking rule :", [r["cut_best"] for r in rows])
    print("cut kept by the line         :", [r[f"line_cut_{n}"] for n in [400] for r in rows])
    print("line coefficients at 400 past:", [r["line_coef_400"] for r in rows])
    print()
    for tag, title in (("seen", "familiar kinds"),
                       ("unseen", "the place the records do NOT hold (link 4)")):
        print(f"-- {title} --")
        show(rows, f"rule_predicted_{tag}", "chain order + predicted times (fixed window)")
        show(rows, f"rival_cut_{tag}", "chain order + ONE learned cut")
        for n in PAST_SIZES:
            show(rows, f"chart_times_{tag}_{n}", f"look-up on times, {n} past cases")
        for n in PAST_SIZES:
            show(rows, f"chart_answered_{tag}_{n}", f"look-up on yes/no only, {n} past")
        for n in PAST_SIZES:
            show(rows, f"rival_line_{tag}_{n}", f"LINE fitted to records, {n} past cases")
        for n in [100, 400, 1600]:
            show(rows, f"refused_{tag}_{n}", f"share the look-up refused, {n} past")
        print()
