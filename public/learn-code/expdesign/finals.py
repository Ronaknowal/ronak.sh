"""The final runs of the lesson, part by part. Writes runs/F1.json ... runs/F6.json.

    OMP_NUM_THREADS=1 python finals.py F1      (one part; F5 may also be given cells: F5 0 1 2)

Seeds: part Fk, grid cell i, uses 1300 + 100*k + i. Total variance 2000 microvolts squared,
split by the ICC. Every number is a simulation of an invented study.
"""
import json
import os
import sys
import time

import numpy as np
from scipy import stats

import world as W

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "runs")
os.makedirs(RUNS, exist_ok=True)


def save(name, data):
    with open(os.path.join(RUNS, name + ".json"), "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1)


def flat(study):
    """One balanced study (2, n_a, n_c) as long columns for statsmodels."""
    _, n_a, n_c = study.shape
    values = study.reshape(-1)
    arm = np.repeat([0, 1], n_a * n_c)
    animal = np.repeat(np.arange(2 * n_a), n_c)
    return values, arm, animal


def decisions(rng, y, n_a, boot_n, check_n):
    """Reject-at-.05 decisions of the five analyses, plus statistics for matched cut-offs."""
    p_cells = W.cells_t(y)
    t_means, p_means = W.means_t(y)
    z, cut = W.lmm_closed(y)
    p_z, p_t = W.lmm_p(z, n_a)
    shares = np.array([W.hboot_share(rng, y[i]) for i in range(boot_n)])
    zs = np.array([W.lmm_statsmodels(*flat(y[i])) for i in range(check_n)])
    sm_z, sm_t = W.lmm_p(zs, n_a)
    return {
        "cells_t": p_cells < .05, "means_t": p_means < .05, "lmm_z": p_z < .05, "lmm_t": p_t < .05,
        "hboot": (shares < .025) | (shares > .975),
        "stat_means": np.abs(t_means), "stat_lmm": np.abs(z), "stat_hboot": np.abs(shares - .5),
        "cut": cut,
        "check_z_differ": float(np.mean((sm_z[~np.isnan(zs)] < .05) != (p_z[:check_n][~np.isnan(zs)] < .05))),
        "check_t_differ": float(np.mean((sm_t[~np.isnan(zs)] < .05) != (p_t[:check_n][~np.isnan(zs)] < .05))),
        "check_failed_fits": int(np.sum(np.isnan(zs))),
    }


def f1():
    path = os.path.join(RUNS, "F1.json")
    rows = json.load(open(path, encoding="utf-8"))["rows"] if os.path.exists(path) else []
    have, i = {r["seed"] for r in rows}, 0
    for n_a in (3, 6, 12):
        for n_c in (10, 50):
            for icc in (0.0, 0.2, 0.5):
                if 1400 + i in have:
                    i += 1
                    continue
                rng = np.random.default_rng(1400 + i)
                sa, sc = W.sds(icc)
                y = W.balanced(rng, n_a, n_c, sa, sc, 0.0, 1000)
                d = decisions(rng, y, n_a, 1000, 200)
                rows.append({
                    "seed": 1400 + i, "n_a": n_a, "n_c": n_c, "icc": icc, "reps": 1000,
                    **{k: float(np.mean(d[k])) for k in ("cells_t", "means_t", "lmm_z", "lmm_t", "hboot")},
                    "same_lmm_t_means_t": float(np.mean(d["lmm_t"] == d["means_t"])),
                    "share_cut": float(np.mean(d["cut"])),
                    "hand_rule": float(W.hand_rule(icc, n_c)),
                    "check_z_differ": d["check_z_differ"], "check_t_differ": d["check_t_differ"],
                    "check_failed_fits": d["check_failed_fits"],
                })
                save("F1", {"part": "F1", "rows": rows})
                print(rows[-1], flush=True)
                i += 1


def paired(a, b):
    """Mean difference of two 0/1 arrays on the same studies, with a 95% normal interval."""
    d = a.astype(float) - b.astype(float)
    half = 1.959964 * d.std(ddof=1) / np.sqrt(d.size)
    return {"mean": float(d.mean()), "half": float(half)}


def f2():
    rows = []
    sa, sc = W.sds(0.2)
    for i, n_a in enumerate((3, 4, 6, 12)):
        rng = np.random.default_rng(1500 + i)
        lo, hi = 0.0, 200.0
        for _ in range(80):   # effect at which the animal-means test has exact power .5
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if W.power_between(mid, sa, sc, n_a, 50) < 0.5 else (lo, mid)
        effect = (lo + hi) / 2
        null = decisions(rng, W.balanced(rng, n_a, 50, sa, sc, 0.0, 2000), n_a, 1000, 200)
        alt = decisions(rng, W.balanced(rng, n_a, 50, sa, sc, effect, 2000), n_a, 1000, 200)
        row = {"seed": 1500 + i, "n_a": n_a, "n_c": 50, "icc": 0.2, "effect": effect,
               "exact_power_means_t": float(W.power_between(effect, sa, sc, n_a, 50))}
        for arm in ("cells_t", "means_t", "lmm_z", "lmm_t", "hboot"):
            row["size_" + arm] = float(np.mean(null[arm]))
            row["power_" + arm] = float(np.mean(alt[arm]))
        # Matched false-positive rate: a limit, because the cut-off is read from the true null.
        for arm, key in (("means_t", "stat_means"), ("lmm", "stat_lmm"), ("hboot", "stat_hboot")):
            cutoff = float(np.quantile(null[key], 0.95))
            row["matched_cut_" + arm] = cutoff
            row["matched_size_" + arm] = float(np.mean(null[key] > cutoff))
            row["matched_power_" + arm] = float(np.mean(alt[key] > cutoff))
        nb = 1000
        row["diff_lmm_z_minus_means_t"] = paired(alt["lmm_z"], alt["means_t"])
        row["diff_hboot_minus_means_t"] = paired(alt["hboot"], alt["means_t"][:nb])
        row["diff_lmm_t_minus_means_t"] = paired(alt["lmm_t"], alt["means_t"])
        cm, cl, ch = (np.quantile(null[k], 0.95) for k in ("stat_means", "stat_lmm", "stat_hboot"))
        row["diff_matched_lmm_minus_means"] = paired(alt["stat_lmm"] > cl, alt["stat_means"] > cm)
        row["diff_matched_hboot_minus_means"] = paired(alt["stat_hboot"] > ch, alt["stat_means"][:nb] > cm)
        row["hboot_null_at_max"] = float(np.mean(null["stat_hboot"] >= 0.5))
        for k in ("check_z_differ", "check_t_differ", "check_failed_fits"):
            row["null_" + k], row["alt_" + k] = null[k], alt[k]
        rows.append(row)
        print(row, flush=True)
    save("F2", {"part": "F2", "rows": rows})


def f3():
    rows = []
    settings = [(3, 5, .05), (3, 50, .2), (3, 200, .5), (4, 20, .2), (5, 10, .1), (6, 5, .2), (6, 50, .05),
                (6, 100, .35), (8, 20, .2), (8, 200, .05), (10, 5, .5), (10, 50, .2), (12, 10, .05),
                (12, 100, .2), (15, 20, .35), (15, 50, .1), (20, 5, .2), (20, 20, .05), (20, 100, .5), (20, 200, .2)]
    for i, (n_a, n_c, icc) in enumerate(settings):
        rng = np.random.default_rng(1600 + i)
        sa, sc = W.sds(icc)
        effect = 0.6 * np.sqrt(sa ** 2 + sc ** 2 / n_c) * np.sqrt(2 / n_a) * 2.5
        reps = 20000
        means = 100 + rng.normal(0, np.sqrt(sa ** 2 + sc ** 2 / n_c), (reps, 2, n_a))
        means[:, 1] += effect
        sim = float(np.mean(stats.ttest_ind(means[:, 1], means[:, 0], axis=1).pvalue < .05))
        ex = float(W.power_between(effect, sa, sc, n_a, n_c))
        rows.append({"seed": 1600 + i, "n_a": n_a, "n_c": n_c, "icc": icc, "effect": float(effect),
                     "exact": ex, "sim": sim, "reps": reps})
        print(rows[-1], flush=True)
    save("F3", {"part": "F3", "rows": rows})


def f4():
    rows, i = [], 0
    sa, sc = 20.0, 40.0
    for sigma_s in (0.0, 5.0, 10.0, 20.0):
        for animals in (6, 10, 20):
            rng = np.random.default_rng(1700 + i)
            reps, n_c, effect = 20000, 20, 15.0
            a = rng.normal(0, sa, (reps, animals, 1))
            s = rng.normal(0, sigma_s, (reps, animals, 2)) if sigma_s > 0 else np.zeros((reps, animals, 2))
            e = rng.normal(0, sc / np.sqrt(n_c), (reps, animals, 2))
            y = 100 + a + s + e
            y[:, :, 1] += effect
            sim_w = float(np.mean(stats.ttest_1samp(y[:, :, 1] - y[:, :, 0], 0, axis=1).pvalue < .05))
            # Between: the same animals carry two shanks of one kind; half the animals coated.
            half = animals // 2
            yb = (100 + a[:, :, 0] + s.mean(axis=2) + e.mean(axis=2))
            yb[:, half:] += effect
            sim_b = float(np.mean(stats.ttest_ind(yb[:, half:], yb[:, :half], axis=1).pvalue < .05))
            rows.append({"seed": 1700 + i, "sigma_s": sigma_s, "animals": animals, "n_c": n_c, "effect": effect,
                         "exact_within": float(W.power_within(effect, sigma_s, sc, animals, n_c)),
                         "exact_between": float(W.power_between(effect, sa, sc, half, n_c, sigma_s, shanks=2)),
                         "sim_within": sim_w, "sim_between": sim_b, "reps": reps})
            print(rows[-1], flush=True)
            i += 1
    save("F4", {"part": "F4", "rows": rows})


def f5(cells=None, reps=1000, check=50):
    """Unequal cells per animal. The random-intercept model is fitted by lmm_reml_groups
    (numpy); statsmodels refits the first `check` studies of each cell as a check."""
    grid = [(n_a, icc) for n_a in (4, 6, 12) for icc in (0.05, 0.2, 0.5)]
    path = os.path.join(RUNS, "F5.json")
    done = json.load(open(path, encoding="utf-8"))["rows"] if os.path.exists(path) else []
    have = {(r["n_a"], r["icc"]) for r in done}
    for i, (n_a, icc) in enumerate(grid):
        if (cells is not None and i not in cells) or (n_a, icc) in have:
            continue
        t0 = time.process_time()
        rng = np.random.default_rng(1800 + i)
        sa, sc = W.sds(icc)
        lo, hi = 0.0, 300.0
        for _ in range(80):   # effect for animal-means power .5 at the average cell count, 41
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if W.power_between(mid, sa, sc, n_a, 41) < 0.5 else (lo, mid)
        effect = (lo + hi) / 2
        out, agree = {}, {}
        for label, eff in (("null", 0.0), ("alt", effect)):
            G = 2 * n_a
            n = rng.integers(2, 81, (reps, G))
            arm = np.tile(np.repeat([0, 1], n_a), (reps, 1))
            ybar, ss = np.zeros((reps, G)), np.zeros((reps, G))
            p_cells = np.zeros(reps)
            raw = []
            for r in range(reps):
                vals = [100 + rng.normal(0, sa) + rng.normal(0, sc, n[r, j]) + eff * arm[r, j] for j in range(G)]
                ybar[r] = [v.mean() for v in vals]
                ss[r] = [((v - v.mean()) ** 2).sum() for v in vals]
                p_cells[r] = stats.ttest_ind(np.concatenate(vals[n_a:]), np.concatenate(vals[:n_a])).pvalue
                if r < check:
                    raw.append(vals)
            p_means = stats.ttest_ind(ybar[:, n_a:], ybar[:, :n_a], axis=1).pvalue
            z = W.lmm_reml_groups(n.astype(float), ybar, ss, arm.astype(float))
            p_z, p_t = W.lmm_p(z, n_a)
            out[label] = {"cells_t": p_cells < .05, "means_t": p_means < .05, "lmm_z": p_z < .05, "lmm_t": p_t < .05}
            z_full, g_np, ll_np = W.lmm_reml_groups(n[:check].astype(float), ybar[:check], ss[:check],
                                                    arm[:check].astype(float), full=True)
            zs, gs, oks = [], [], []
            for vals in raw:
                v = np.concatenate(vals)
                a = np.concatenate([np.full(len(x), 1 if j >= n_a else 0) for j, x in enumerate(vals)])
                an = np.concatenate([np.full(len(x), j) for j, x in enumerate(vals)])
                zz, gg, ok = W.lmm_statsmodels_full(v, a, an)
                zs.append(zz); gs.append(gg); oks.append(ok)
            zs, gs, oks = np.array(zs), np.array(gs), np.array(oks)
            ll_sm = np.full(check, np.nan)
            ll_sm[oks] = W.reml_profile(gs[oks], n[:check][oks].astype(float), ybar[:check][oks], ss[:check][oks],
                                        arm[:check][oks].astype(float))[0]
            gap = ll_np[oks] - ll_sm[oks]          # numpy's REML likelihood minus statsmodels', same formula
            sz, st = W.lmm_p(zs[oks], n_a)
            agree[label] = {"statsmodels_failed": int((~oks).sum()), "usable": int(oks.sum()),
                            "numpy_minus_statsmodels_loglik_min": float(gap.min()),
                            "numpy_higher_by_more_than_1e-6": int((gap > 1e-6).sum()),
                            "z_differ": float(np.mean((sz < .05) != (p_z[:check][oks] < .05))),
                            "t_differ": float(np.mean((st < .05) != (p_t[:check][oks] < .05)))}
        row = {"seed": 1800 + i, "n_a": n_a, "icc": icc, "effect": effect, "reps": reps,
               "cells_per_animal": "uniform 2 to 80", "check": agree, "check_studies": check}
        for arm_name in ("cells_t", "means_t", "lmm_z", "lmm_t"):
            row["size_" + arm_name] = float(np.mean(out["null"][arm_name]))
            row["power_" + arm_name] = float(np.mean(out["alt"][arm_name]))
        row["diff_lmm_t_minus_means_t"] = paired(out["alt"]["lmm_t"], out["alt"]["means_t"])
        row["diff_lmm_z_minus_means_t"] = paired(out["alt"]["lmm_z"], out["alt"]["means_t"])
        row["cpu_s"] = time.process_time() - t0
        done.append(row)
        save("F5", {"part": "F5", "rows": done})
        print(row, flush=True)
        if min(agree[k]["numpy_minus_statsmodels_loglik_min"] for k in agree) < -1e-6:
            print("CHECK FAILED: statsmodels reached a higher REML likelihood than the numpy fit", flush=True)
            sys.exit(2)


def f5_anchor():
    """The numpy REML fit against the closed form of the balanced design (an independent check)."""
    rng = np.random.default_rng(1890)
    sa, sc = W.sds(0.2)
    y = W.balanced(rng, 6, 20, sa, sc, 0.0, 200)
    z_closed, _ = W.lmm_closed(y)
    reps, _, n_a, n_c = y.shape
    n = np.full((reps, 2 * n_a), float(n_c))
    ybar = y.mean(axis=3).reshape(reps, -1)
    ss = ((y - y.mean(axis=3, keepdims=True)) ** 2).sum(axis=3).reshape(reps, -1)
    arm = np.tile(np.repeat([0.0, 1.0], n_a), (reps, 1))
    z_np = W.lmm_reml_groups(n, ybar, ss, arm)
    out = {"seed": 1890, "n_a": 6, "n_c": 20, "icc": 0.2, "studies": 200,
           "largest_abs_z_difference": float(np.max(np.abs(z_np - z_closed)))}
    save("F5-anchor", out)
    print(out, flush=True)


def f6():
    rng = np.random.default_rng(1900)
    amp = np.exp(np.log(60) + 0.6 * rng.standard_normal(1_000_000))
    rows = []
    for floor in (12.0, 10.5, 9.0):
        share, mean = W.detected(floor)
        kept = amp[amp > 6 * floor]
        rows.append({"floor": floor, "threshold": 6 * floor, "share_exact": share, "mean_exact": mean,
                     "share_sim": float(kept.size / amp.size), "mean_sim": float(kept.mean())})
        print(rows[-1], flush=True)
    save("F6", {"part": "F6", "seed": 1900, "cells": 1_000_000, "rows": rows})


if __name__ == "__main__":
    t0 = time.process_time()
    part = sys.argv[1]
    if part == "F5-anchor":
        f5_anchor()
    elif part == "F5":
        f5([int(x) for x in sys.argv[2:]] or None)
    else:
        {"F1": f1, "F2": f2, "F3": f3, "F4": f4, "F6": f6}[part]()
    print("processor seconds", round(time.process_time() - t0, 1))
