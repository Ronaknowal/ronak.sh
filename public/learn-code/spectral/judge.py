"""Reads the saved runs, judges every line written down before the finals, and writes
results.json (everything the page prints) and finals.txt (this program's output).

usage
  python judge.py          (reads runs/*.json; no simulation)
"""
import glob
import json
import os
import sys

import numpy as np
from scipy.special import digamma, polygamma
from scipy.stats import t as tdist

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
DB = 10 / np.log(10)
LINES = []


def run(name):
    with open(os.path.join(HERE, "runs", name), encoding="utf-8") as fh:
        return json.load(fh)


def tint(values):
    v = np.asarray(values, float)
    m = float(v.mean())
    if len(v) < 2:
        return {"mean": m, "low": m, "high": m, "n": len(v)}
    h = float(tdist.ppf(0.975, len(v) - 1) * v.std(ddof=1) / np.sqrt(len(v)))
    return {"mean": m, "low": m - h, "high": m + h, "n": len(v)}


def wilson(k, n):
    z = 1.959963984540054
    p = k / n
    c = (p + z * z / (2 * n)) / (1 + z * z / n)
    h = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return {"share": p, "low": float(c - h), "high": float(c + h), "k": int(k), "n": int(n)}


def line(name, passed, text):
    LINES.append({"line": name, "passed": bool(passed), "text": text})
    print("%-5s %s  %s" % (name, "passed" if passed else "FAILED", text))


def log_bias(k):
    return float(DB * (digamma(k) - np.log(k)))


def log_sd(k):
    return float(DB * np.sqrt(polygamma(1, k)))


# ------------------------------------------------------------------ E1
def e1():
    worlds = [run(f) for f in sorted(os.listdir(os.path.join(HERE, "runs"))) if f.startswith("e1_26")]
    worlds = [w for w in worlds if 2611 <= w["seed"] <= 2615]
    arms = list(worlds[0]["backgrounds"]["shallow"].keys())
    table = {}
    for bg in ("shallow", "steep"):
        table[bg] = {a: {k: tint([w["backgrounds"][bg][a][k] for w in worlds]) for k in ("sd_db", "bias_2_100", "error_200_400", "two_peaks")} for a in arms}
    fam = {"Welch": ["Welch 0.5 s", "Welch 1 s", "Welch 2 s"],
           "multitaper": ["multitaper NW 2", "multitaper NW 3", "multitaper NW 4", "multitaper NW 6", "multitaper NW 8"],
           "smoothed": ["smoothed m 1", "smoothed m 2", "smoothed m 4", "smoothed m 6", "smoothed m 8"]}

    def at_spread(w, members, target=1.6):
        pts = sorted((w["backgrounds"]["shallow"][a]["sd_db"], w["backgrounds"]["shallow"][a]["two_peaks"]) for a in members)
        sds = [p[0] for p in pts]
        if not (sds[0] <= target <= sds[-1]):
            return None
        return float(np.interp(target, sds, [p[1] for p in pts]))

    matched = {k: [at_spread(w, v) for w in worlds] for k, v in fam.items()}
    S = table["shallow"]
    P = S["periodogram, Hann"]
    P16 = S["periodogram, Hann, 16 s"]
    line("E1-a", abs(P["sd_db"]["mean"] / 5.570 - 1) <= 0.03 and abs(P16["sd_db"]["mean"] / 5.570 - 1) <= 0.03
         and abs(P["bias_2_100"]["mean"] + 2.507) <= 0.15 and abs(P16["bias_2_100"]["mean"] + 2.507) <= 0.15,
         "periodogram spread %.3f dB (4 s) and %.3f dB (16 s) against 5.570; mean error %.3f and %.3f against -2.507"
         % (P["sd_db"]["mean"], P16["sd_db"]["mean"], P["bias_2_100"]["mean"], P16["bias_2_100"]["mean"]))
    ok = True
    parts = []
    for nw in (3, 4, 6, 8):
        k = 2 * nw - 1
        sd = S["multitaper NW %d" % nw]["sd_db"]["mean"]
        ok &= abs(sd / log_sd(k) - 1) <= 0.10
        parts.append("NW %d: %.3f against %.3f" % (nw, sd, log_sd(k)))
    line("E1-b", ok, "multitaper spread within 10 % of the chi-square value: " + "; ".join(parts))
    d = [m - w_ for m, w_ in zip(matched["multitaper"], matched["Welch"])]
    di = tint(d)
    line("E1-c", di["mean"] >= 0.03 and di["low"] > 0, "two peaks seen at a spread of 1.6 dB: multitaper %.3f, Welch %.3f, difference %+.3f [%+.3f, %+.3f]"
         % (np.mean(matched["multitaper"]), np.mean(matched["Welch"]), di["mean"], di["low"], di["high"]))
    ds = tint([s - w_ for s, w_ in zip(matched["smoothed"], matched["Welch"])])
    line("E1-d", abs(ds["mean"]) <= 0.05, "smoothed periodogram %.3f against Welch %.3f at a spread of 1.6 dB, difference %+.3f [%+.3f, %+.3f]"
         % (np.mean(matched["smoothed"]), np.mean(matched["Welch"]), ds["mean"], ds["low"], ds["high"]))
    T = table["steep"]
    conc = worlds[0]["concentration"]
    kept = sum(1 for r in conc["4"] if r >= 0.99)
    excess = {
        "periodogram, rectangular": T["periodogram, rectangular"]["error_200_400"]["mean"] - log_bias(1),
        "periodogram, Hann": T["periodogram, Hann"]["error_200_400"]["mean"] - log_bias(1),
        "Welch 1 s": T["Welch 1 s"]["error_200_400"]["mean"] - S["Welch 1 s"]["error_200_400"]["mean"],
        "multitaper NW 4": T["multitaper NW 4"]["error_200_400"]["mean"] - log_bias(7),
        "multitaper NW 4, low-bias": T["multitaper NW 4, low-bias"]["error_200_400"]["mean"] - log_bias(kept),
    }
    line("E1-e", excess["periodogram, rectangular"] >= 5 and abs(excess["periodogram, Hann"]) <= 1 and abs(excess["Welch 1 s"]) <= 1,
         "steep background, 200-400 Hz, above each arm's own expected log error: rectangular %+.2f dB, Hann %+.2f, Welch 1 s %+.2f"
         % (excess["periodogram, rectangular"], excess["periodogram, Hann"], excess["Welch 1 s"]))
    leak = excess["multitaper NW 4"] >= 1 and excess["multitaper NW 4, low-bias"] < excess["multitaper NW 4"]
    print("      multitaper NW 4 %+.2f dB, low-bias (%d tapers kept) %+.2f dB: leakage finding %s"
          % (excess["multitaper NW 4"], kept, excess["multitaper NW 4, low-bias"], "printed" if leak else "not printed"))
    pad = S["periodogram, Hann, padded 4x"]
    line("E1-f", abs(pad["sd_db"]["mean"] / P["sd_db"]["mean"] - 1) <= 0.02 and abs(pad["two_peaks"]["mean"] - P["two_peaks"]["mean"]) <= 0.02,
         "padded 4x: spread %.3f against %.3f dB, two peaks %.3f against %.3f" % (pad["sd_db"]["mean"], P["sd_db"]["mean"], pad["two_peaks"]["mean"], P["two_peaks"]["mean"]))
    return {"table": table, "matched": {k: tint(v) for k, v in matched.items()}, "matched_diff": di, "smoothed_diff": ds,
            "excess": excess, "leak_printed": bool(leak), "tapers_kept_low_bias": kept, "concentration": conc,
            "theory": {"sd": {str(k): log_sd(k) for k in (1, 3, 5, 7, 11, 15)}, "bias": {str(k): log_bias(k) for k in (1, 3, 5, 7, 11, 15)}},
            "lab": [w for w in worlds if w["seed"] == 2611][0]["lab"], "seconds": sum(w["process_seconds"] for w in worlds),
            "peak_mb": max(w["peak_mb"] for w in worlds)}


# ------------------------------------------------------------------ E2
STATS = ["band", "fwhm", "events", "share", "ratio"]
TWO_SIDED = {"band", "fwhm"}


def e2():
    refs = [run("e2_reference_%d.json" % s) for s in range(901, 906)]
    thr = {}
    for ratio in (4.0, 1.0, 0.25):
        rows = [r for ref in refs for c in ref["cells"] if c["ratio"] == ratio for r in c["sessions"]]
        thr[str(ratio)] = {k: ([float(np.quantile([r[k] for r in rows], 0.025)), float(np.quantile([r[k] for r in rows], 0.975))]
                               if k in TWO_SIDED else [None, float(np.quantile([r[k] for r in rows], 0.95))]) for k in STATS}
        thr[str(ratio)]["n"] = len(rows)

    def verdict(r, ratio, k):
        lo, hi = thr[str(ratio)][k]
        return r[k] > hi or (lo is not None and r[k] < lo)

    cells = {}
    for s, rate in zip(range(2601, 2607), (1.0, 2.0, 4.0, 8.0, 16.0, 32.0)):
        for c in run("e2_finals_%d_%g.json" % (s, rate))["cells"]:
            cells["bursts|%g|%g" % (rate, c["ratio"])] = c["sessions"]
    for c in run("e2_controls_2607.json")["cells"]:
        cells["%s|%g" % (c["kind"], c["ratio"])] = c["sessions"]
    summ = {}
    for key, rows in cells.items():
        ratio = float(key.split("|")[-1])
        summ[key] = {"mean": {k: tint([r[k] for r in rows]) for k in STATS},
                     "sd_share": float(np.std([r["share"] for r in rows], ddof=1)),
                     "power": {k: wilson(sum(verdict(r, ratio, k) for r in rows), len(rows)) for k in STATS}}
    blind = all(summ["bursts|%g|%g" % (R, q)]["power"][k]["share"] <= 0.10 for R in (1, 2, 4, 8, 16, 32) for q in (4, 1, 0.25) for k in ("band", "fwhm"))
    worst = max(summ["bursts|%g|%g" % (R, q)]["power"][k]["share"] for R in (1, 2, 4, 8, 16, 32) for q in (4, 1, 0.25) for k in ("band", "fwhm"))
    line("E2-a", blind, "band power and peak width call bursty sessions bursty at most %.2f of the time (every cell)" % worst)
    ok = all(abs(summ["gauss|%g" % q]["mean"]["share"]["mean"] * 64 - 1) <= 0.10 and abs(summ["gauss|%g" % q]["mean"]["ratio"]["mean"] * np.log(2) - 1) <= 0.03 for q in (4, 1, 0.25))
    line("E2-b", ok, "Gaussian rhythm, mean over 100 sessions: share " + ", ".join("%.4f [%.4f, %.4f] (SD per session %.4f)" % (
        summ["gauss|%g" % q]["mean"]["share"]["mean"], summ["gauss|%g" % q]["mean"]["share"]["low"], summ["gauss|%g" % q]["mean"]["share"]["high"], summ["gauss|%g" % q]["sd_share"]) for q in (4, 1, 0.25))
         + " against 0.0156; mean/median " + ", ".join("%.4f" % summ["gauss|%g" % q]["mean"]["ratio"]["mean"] for q in (4, 1, 0.25)) + " against 1.4427")
    ev = [summ["gauss|%g" % q]["mean"]["events"]["mean"] for q in (4, 1, 0.25)]
    line("E2-c", min(ev) >= 0.3, "events per 1 s trial found in the Gaussian rhythm: %.2f, %.2f, %.2f (ratios 4, 1, 0.25)" % tuple(ev))
    low = [summ["bursts|%g|%g" % (R, q)]["power"]["share"]["share"] for R in (1, 2) for q in (4, 1)]
    high = [summ["bursts|32|%g" % q]["power"]["share"] for q in (4, 1, 0.25)]
    line("E2-d", min(low) >= 0.90 and max(h["share"] for h in high) <= 0.20,
         "share test: power at R_b 1-2, ratio 4 and 1: %s; at R_b 32: %s" % (", ".join("%.2f" % v for v in low), ", ".join("%.2f [%.2f, %.2f]" % (h["share"], h["low"], h["high"]) for h in high)))
    fa = {k: [summ["gauss|%g" % q]["power"][k]["share"] for q in (4, 1, 0.25)] for k in STATS}
    line("E2-e", all(0.02 <= v <= 0.10 for k in STATS for v in fa[k]), "fresh Gaussian sessions called bursty: " + "; ".join("%s %s" % (k, ", ".join("%.2f" % v for v in fa[k])) for k in STATS))
    st = summ["steady|4"]["mean"]
    line("E2-f", st["share"]["mean"] < 1 / 64 and st["ratio"]["mean"] < 1 / np.log(2), "steady rhythm, ratio 4: share %.4f, mean/median %.3f" % (st["share"]["mean"], st["ratio"]["mean"]))
    sur = run("e2_surrogates_2608.json")["cells"]
    ref1 = thr["1.0"]["share"][1]
    smax = [max(s["share"] for s in c["surrogates"]) for c in sur]
    agree = [(c["observed"]["share"] > m) == (c["observed"]["share"] > ref1) for c, m in zip(sur, smax)]
    rel = float(np.median(smax) / ref1)
    line("E2-g", abs(rel - 1) <= 0.15 and np.mean(agree) >= 0.90, "largest of 19 surrogates (median %.4f) against the reference threshold %.4f: ratio %.3f; verdicts agree in %d of %d"
         % (np.median(smax), ref1, rel, sum(agree), len(agree)))
    called = {kind: sum(c["observed"]["share"] > m for c, m in zip(sur, smax) if c["kind"] == kind) for kind in ("bursts", "gauss")}
    secs = sum(r["process_seconds"] for r in refs) + sum(run(f)["process_seconds"] for f in os.listdir(os.path.join(HERE, "runs")) if f.startswith("e2_finals") or f.startswith("e2_controls") or f.startswith("e2_surrogates"))
    return {"thresholds": thr, "cells": summ, "surrogate": {"median_max": float(np.median(smax)), "reference": ref1, "agree": int(sum(agree)), "n": len(agree), "called": called},
            "seconds": secs}


# ------------------------------------------------------------------ E3
def e3():
    worlds = [run("e3_%d.json" % s) for s in range(2616, 2621)]
    conds = list(worlds[0]["conditions"].keys())
    keys = list(worlds[0]["conditions"]["base"][0].keys())

    def change(cond, k):
        return tint([np.mean([r[k] for r in w["conditions"][cond]]) - np.mean([r[k] for r in w["conditions"]["base"]]) for w in worlds])

    def change_wide(k):
        return tint([np.mean([r[k] for r in w["conditions"]["wide peak +3 dB"]]) - np.mean([r[k] for r in w["conditions"]["wide peak"]]) for w in worlds])

    ch = {c: {k: change(c, k) for k in keys} for c in conds if c != "base"}
    inside = lambda iv, b: -b <= iv["low"] and iv["high"] <= b
    x = ch["exponent 1.7"]
    line("E3-a", abs(x["band alpha 8-12"]["mean"]) >= 0.5 and x["relative gamma 30-45"]["mean"] >= 2 and inside(x["flank alpha"], 0.3) and inside(x["fit alpha"], 0.3),
         "exponent 2.0 to 1.7: band alpha %+.2f, relative 30-45 Hz %+.2f, flank %+.2f [%+.2f, %+.2f], fit %+.2f [%+.2f, %+.2f] dB" % (
             x["band alpha 8-12"]["mean"], x["relative gamma 30-45"]["mean"], x["flank alpha"]["mean"], x["flank alpha"]["low"], x["flank alpha"]["high"],
             x["fit alpha"]["mean"], x["fit alpha"]["low"], x["fit alpha"]["high"]))
    o = ch["offset +3 dB"]
    line("E3-b", abs(o["band alpha 8-12"]["mean"] - 3) <= 0.2 and inside(o["relative alpha 8-12"], 0.3) and inside(o["flank alpha"], 0.3) and inside(o["fit alpha"], 0.3),
         "offset +3 dB: band alpha %+.2f, relative alpha [%+.2f, %+.2f], flank [%+.2f, %+.2f], fit [%+.2f, %+.2f] dB" % (
             o["band alpha 8-12"]["mean"], o["relative alpha 8-12"]["low"], o["relative alpha 8-12"]["high"], o["flank alpha"]["low"], o["flank alpha"]["high"], o["fit alpha"]["low"], o["fit alpha"]["high"]))
    p = ch["peak +3 dB"]
    line("E3-c", abs(p["fit alpha"]["mean"] - 3) <= 0.5 and p["flank alpha"]["mean"] >= 1.5 and p["band alpha 8-12"]["mean"] >= 1.5,
         "peak +3 dB at its centre: fit %+.2f, flank %+.2f, band alpha %+.2f dB" % (p["fit alpha"]["mean"], p["flank alpha"]["mean"], p["band alpha 8-12"]["mean"]))
    pairs = {}
    for k in ("band alpha 8-12", "relative alpha 8-12", "flank alpha", "fit alpha"):
        d = [abs(a[k] - b[k]) > 1 for w in worlds for a, b in zip(w["conditions"]["exponent 1.7"], w["conditions"]["base"])]
        pairs[k] = wilson(sum(d), len(d))
    print("E3-d  single pairs of sessions with |change| > 1 dB under the exponent change: " + "; ".join("%s %.3f" % (k, v["share"]) for k, v in pairs.items()))
    wf, wt = change_wide("flank alpha"), change_wide("fit alpha")
    line("E3-e", wf["mean"] < 0.6 * wt["mean"], "wide peak +3 dB: flank %+.2f against fit %+.2f dB (ratio %.2f)" % (wf["mean"], wt["mean"], wf["mean"] / wt["mean"]))
    return {"changes": ch, "pairs": pairs, "wide": {"flank": wf, "fit": wt}, "seconds": sum(w["process_seconds"] for w in worlds)}


# ------------------------------------------------------------------ E4 to E7
def extras():
    c = run("e4567_coherence_2609.json")
    ind = c["independent"]
    line("E4-a", all(abs(v["mean_c2"] / v["expected"] - 1) <= 0.10 for v in ind.values()),
         "independent signals, mean |C|^2: " + ", ".join("%s trials %.4f" % (k, v["mean_c2"]) for k, v in ind.items()))
    cs = c["cases"]
    line("E4-b", abs(cs["coupled, trials shuffled"]["mean_c2"] / 0.05 - 1) <= 0.10, "coupled pairs with trials shuffled: mean |C|^2 %.4f against 1/20" % cs["coupled, trials shuffled"]["mean_c2"])
    base = cs["independent, 20 trials"]["mean_abs_im"]
    mix = cs["one source mixed into both (a = 0.5)"]
    line("E4-c", mix["mean_abs_c"] >= 0.4 and mix["mean_abs_im"] < base, "one source in both: mean |C| %.3f, mean |Im C| %.4f against %.4f for independent signals" % (mix["mean_abs_c"], mix["mean_abs_im"], base))
    lag = cs["coupled with a 5 ms lag"]
    line("E4-d", lag["mean_abs_im"] > base, "5 ms lag: mean |Im C| %.4f, angle %.1f deg" % (lag["mean_abs_im"], lag["mean_angle_deg"]))
    zl = cs["coupled at zero lag"]
    line("E4-e", zl["mean_abs_im"] <= base, "true coupling at zero lag: mean |Im C| %.4f (not above %.4f): the imaginary part misses it" % (zl["mean_abs_im"], base))
    sp = [run("e4567_spikes_%d.json" % s) for s in range(2621, 2626)]
    r2s, lows, peaks, gam = [], [], [], []
    for w in sp:
        R = np.array([float(k) for k in w["rates"]])
        hg = np.array([v["hg"] for v in w["rates"].values()])
        fit = np.polyfit(R, hg, 1)
        r2s.append(1 - np.sum((hg - np.polyval(fit, R)) ** 2) / np.sum((hg - hg.mean()) ** 2))
        lows.append(max(abs(v["low"] / w["rates"]["0"]["low"] - 1) for v in w["rates"].values()))
        f = np.array(w["freqs"])
        ex = np.array(w["rates"]["40"]["density"]) - np.array(w["rates"]["0"]["density"])
        sel = (f >= 60) & (f <= 250) & (ex > 0)
        q = np.polyfit(np.log10(f[sel]), np.log10(ex[sel]), 2)
        peaks.append(float(np.max(ex[sel] / 10 ** np.polyval(q, np.log10(f[sel])))))
        g = (f >= 45) & (f <= 55)
        gam.append(float(np.max(np.array(w["gamma_density"])[g] / np.array(w["rates"]["10"]["density"])[g])))
    line("E5-a", min(r2s) >= 0.98, "80-200 Hz power against firing rate: R^2 %.4f to %.4f over 5 worlds" % (min(r2s), max(r2s)))
    line("E5-b", max(lows) <= 0.01, "4-30 Hz power moved by at most %.2f %%" % (100 * max(lows)))
    line("E5-c", max(peaks) <= 1.5, "spike excess over 60-250 Hz: largest point %.2f times a smooth curve" % max(peaks))
    line("E5-d", min(gam) >= 3, "a 50 Hz rhythm: density %.1f to %.1f times the density without it, in 45-55 Hz" % (min(gam), max(gam)))
    hg_ratio = [w["rates"]["40"]["hg"] / w["rates"]["0"]["hg"] for w in sp]
    fl = run("e4567_filtered_2609.json")
    line("E6-a", abs(fl["share"] * 64 - 1) <= 0.10, "pink noise through 8-12 Hz: share %.5f against 0.01563, mean/median %.4f" % (fl["share"], fl["mean_over_median"]))
    px = run("e4567_pixels_2609.json")
    line("E7-a", 0.04 <= px["share_pixels"] <= 0.06, "share of pixels below the 5 %% level in data without an effect: %.4f" % px["share_pixels"])
    bw, cw = wilson(round(px["bonferroni_fwer"] * px["n_sets"]), px["n_sets"]), wilson(round(px["cluster_fwer"] * px["n_sets"]), px["n_sets"])
    line("E7-c", bw["share"] <= 0.08 and cw["share"] <= 0.08, "sets with any false call: Bonferroni %.3f [%.3f, %.3f], cluster test %.3f [%.3f, %.3f]; any single pixel %.3f"
         % (bw["share"], bw["low"], bw["high"], cw["share"], cw["low"], cw["high"], px["any_pixel"]))
    return {"coherence": c, "spikes": {"r2": r2s, "low_moved": lows, "peaks": peaks, "gamma": gam, "hg_ratio_40": hg_ratio,
                                       "worlds": sp, "ttp_ms": sp[0]["ttp_ms"]},
            "filtered": fl, "pixels": dict(px, bonferroni=bw, cluster=cw),
            "seconds": c["process_seconds"] + fl["process_seconds"] + px["process_seconds"] + sum(w["process_seconds"] for w in sp)}


def main():
    res = {"e1": e1(), "e2": e2(), "e3": e3(), "extras": extras()}
    res["lines"] = LINES
    res["process_seconds"] = res["e1"]["seconds"] + res["e2"]["seconds"] + res["e3"]["seconds"] + res["extras"]["seconds"]
    print("%d lines passed, %d failed: %s" % (sum(l["passed"] for l in LINES), sum(not l["passed"] for l in LINES), ", ".join(l["line"] for l in LINES if not l["passed"]) or "none"))
    print("processor time of the runs judged here: %.0f s" % res["process_seconds"])
    with open(os.path.join(HERE, "results.json"), "w", encoding="utf-8") as fh:
        json.dump(res, fh)


if __name__ == "__main__":
    main()
