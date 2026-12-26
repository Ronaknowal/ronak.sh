"""The experiment of the lesson, on ten simulated worlds (seeds 801 to 810), with thirteen lines
written down before it was run. Rates, filters, bits and spans are applied to the same voltages.

    python finals.py            about two minutes on one processor thread; writes results.json

A hit is a detection within 0.8 ms of a planted trough. Hits are compared within one world
(paired) and summarised over the ten worlds with a 95 % t interval (9 degrees of freedom).
"""
import json
import sys
import time
import numpy as np
from scipy import signal

import world as W
from spike_sampling import one
from quantize import slow_sine, averaged

SEEDS = range(801, 811)
T975 = 2.262157                                 # t quantile, 9 degrees of freedom
RULE = {0.25: 4.3, 0.4: 2.8}                    # width rule: f_s >= RULE / trough-to-peak (kHz, ms)
COMMON = 4500.0                                 # the common detection band, 300-4500 Hz
GROUPS = (("narrower than 0.25 ms", 0.0, 0.25), ("0.25 to 0.33 ms", 0.25, 0.33), ("module's range, 0.33 ms or more", 0.33, 9.0))

RATE_ARMS = [("30k", 30000, 0.25), ("20k", 20000, 0.25), ("15k", 15000, 0.25), ("12k", 12000, 0.25), ("10k", 10000, 0.25),
             ("15k corner 0.4", 15000, 0.4), ("10k corner 0.4", 10000, 0.4), ("15k no filter", 15000, None), ("10k no filter", 10000, None)]
BIT_ARMS = [("12 bits", 12, 6.4), ("10 bits", 10, 6.4), ("9 bits", 9, 6.4), ("8 bits", 8, 6.4),
            ("10 bits +-1.6 mV", 10, 1.6), ("8 bits +-1.6 mV", 8, 1.6), ("6 bits +-0.4 mV", 6, 0.4)]
RATIOS = (0.25, 0.5, 1.0, 1.5, 2.0, 3.0)


def bandrms(y, fs, f1, f2):
    f = np.fft.rfftfreq(len(y), 1 / fs)
    return float(np.std(np.fft.irfft(np.fft.rfft(y) * ((f >= f1) & (f <= f2)), n=len(y))))


def one_world(seed):
    x, art, cells = W.world(seed)
    v = x + art
    res = {"cells": [[c[0], c[1], c[2], len(c[3])] for c in cells], "rate": {}, "bits": {}, "sweep": {}}
    ref, _ = W.record(v, 30000, 16)
    h, o, t_own = W.score(ref, 30000, 6000.0, cells)
    _, _, t_com = W.score(ref, 30000, COMMON, cells)
    res["thresholds"] = {"own": t_own, "common": t_com}
    for name, fs, corner in RATE_ARMS + [("7.5k", 7500, 0.25)]:
        y, _ = W.record(v, fs, 16, corner=corner or 0.25, filtered=corner is not None)
        hi = min(6000.0, 0.45 * fs)
        arm = {"own_shared": W.score(y, fs, hi, cells, t_own)[:2], "own_own": W.score(y, fs, hi, cells)}
        if fs >= 10000:
            arm["common_shared"] = W.score(y, fs, COMMON, cells, t_com)[:2]
        res["rate"][name] = {k: [list(map(float, a[0])), *a[1:]] for k, a in arm.items()}
    y, _ = W.record(v, 10000, 16)                                   # interpolate 3 times, then detect
    yi = signal.resample_poly(y, 3, 1)
    a = W.score(yi, 30000, COMMON, cells, t_com)
    res["rate"]["10k interpolated"] = {"common_shared": [list(map(float, a[0])), a[1]]}
    for name, bits, span in BIT_ARMS:
        y, clipped = W.record(v, 30000, bits, span)
        own = W.score(y, 30000, 6000.0, cells)
        shared = W.score(y, 30000, 6000.0, cells, t_own)
        res["bits"][name] = {"clipped": clipped, "own": [list(map(float, own[0])), own[1], own[2]], "shared": [list(map(float, shared[0])), shared[1]]}
    # fine sweep of the step against the floor: artifacts left out, so that only the step changes
    clean, _ = W.record(x, 30000)
    bp = W.band(clean, 30000)
    floor = float(np.median(np.abs(bp)) / 0.6745)
    t0 = W.threshold(bp)
    res["sweep"]["floor"], res["sweep"]["reference"] = floor, t0
    for r in RATIOS:
        q = r * floor
        res["sweep"][str(r)] = W.threshold(W.band(np.round(clean / q) * q, 30000))
    # field band at 2,500 per s taken from the 30 kHz stream: everything that is not field, two ways
    s30, _ = W.record(x, 30000)
    dropped, decimated = s30[::12], signal.decimate(s30, 12, ftype="fir", zero_phase=True)
    res["field"] = {f"{a}-{b}": [bandrms(dropped, 2500, a, b), bandrms(decimated, 2500, a, b)] for a, b in ((1, 30), (30, 100), (100, 300))}
    return res, cells


def floors(seed):
    out = {}
    for name, kw in (("tissue", {}), ("saline", {"saline": True}), ("narrow hash", {"hash_widths": (0.2, 0.25, 0.3)})):
        x, _, _ = W.world(seed, near=False, **kw)
        a, _ = W.record(x, 10000)
        b, _ = W.record(x, 10000, filtered=False)
        out[name] = [bandrms(a, 10000, 300, 2000), bandrms(b, 10000, 300, 2000)]
    return out


def field_level(seed):
    rng = np.random.default_rng([seed, 7])
    n = W.N
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / W.FS)
    spec[1:] /= np.sqrt(f[1:])
    spec[(f < 1) | (f > 300)] = 0
    lfp = np.fft.irfft(spec, n)
    lfp *= 40.0 / np.std(lfp)
    d = signal.decimate(W.record(lfp, 30000)[0], 12, ftype="fir", zero_phase=True)
    return {f"{a}-{b}": bandrms(d, 2500, a, b) for a, b in ((1, 30), (30, 100), (100, 300))}


def interval(d):
    d = np.asarray(d, float)
    m, h = d.mean(), T975 * d.std(ddof=1) / np.sqrt(len(d))
    return {"mean": float(m), "low": float(m - h), "high": float(m + h), "median": float(np.median(d)), "each": d.tolist()}


def group_mean(hits, ttp, g):
    m = (ttp >= g[1]) & (ttp < g[2])
    return float(np.mean(hits[m])), int(m.sum())


if __name__ == "__main__":
    start = time.process_time()
    worlds, floor_runs, isolated = {}, {}, {}
    for seed in SEEDS:
        worlds[seed], _ = one_world(seed)
        floor_runs[seed] = floors(seed)
        print(f"world {seed} done, {time.process_time() - start:.0f} s", file=sys.stderr)
    field = field_level(801)
    for w in (0.35, 0.5, 0.6, 0.9):
        isolated[str(w)] = one(w, 10000)

    # ---------------------------------------------------------------- summaries
    S = {"groups": {}, "lines": {}}
    ttp = {s: np.array([c[1] for c in worlds[s]["cells"]]) for s in SEEDS}
    counts = {g[0]: [int(((ttp[s] >= g[1]) & (ttp[s] < g[2])).sum()) for s in SEEDS] for g in GROUPS}
    S["counts"] = counts

    def diff(arm, kind, g, base="30k", base_kind=None):
        out = []
        for s in SEEDS:
            r = worlds[s]["rate"]
            a = group_mean(np.array(r[arm][kind][0]), ttp[s], g)[0]
            b = group_mean(np.array(r[base][base_kind or kind][0]), ttp[s], g)[0]
            out.append(a - b)
        return interval(out)

    for g in GROUPS:
        S["groups"][g[0]] = {}
        for arm in [a[0] for a in RATE_ARMS] + ["7.5k", "10k interpolated"]:
            row = {}
            for kind in ("common_shared", "own_shared", "own_own"):
                if kind in worlds[801]["rate"][arm]:
                    row[kind] = {"hits": interval([group_mean(np.array(worlds[s]["rate"][arm][kind][0]), ttp[s], g)[0] for s in SEEDS])}
                    if arm != "30k":
                        row[kind]["diff"] = diff(arm, kind, g)
            S["groups"][g[0]][arm] = row
        S["groups"][g[0]]["corner trade at 10k"] = diff("10k corner 0.4", "common_shared", g, base="10k")
        S["groups"][g[0]]["corner trade at 15k"] = diff("15k corner 0.4", "common_shared", g, base="15k")
        bits = {}
        for name, _, _ in BIT_ARMS:
            bits[name] = {
                "own_hits": interval([group_mean(np.array(worlds[s]["bits"][name]["own"][0]), ttp[s], g)[0] for s in SEEDS]),
                "shared_diff": interval([group_mean(np.array(worlds[s]["bits"][name]["shared"][0]), ttp[s], g)[0]
                                         - group_mean(np.array(worlds[s]["rate"]["30k"]["own_shared"][0]), ttp[s], g)[0] for s in SEEDS])}
        S["groups"][g[0]]["bits"] = bits
    S["other"] = {arm: interval([worlds[s]["rate"][arm]["common_shared"][1] for s in SEEDS]) for arm in ("30k", "10k", "10k no filter", "10k corner 0.4")}
    S["thresholds"] = {"reference_own": interval([worlds[s]["thresholds"]["own"] for s in SEEDS])}
    for name, _, _ in BIT_ARMS:
        S["thresholds"][name] = {
            "own": interval([worlds[s]["bits"][name]["own"][2] for s in SEEDS]),
            "relative": interval([worlds[s]["bits"][name]["own"][2] / worlds[s]["thresholds"]["own"] - 1 for s in SEEDS]),
            "other": interval([worlds[s]["bits"][name]["own"][1] for s in SEEDS]),
            "clipped": interval([worlds[s]["bits"][name]["clipped"] for s in SEEDS])}
    S["reference_other_own"] = interval([worlds[s]["rate"]["30k"]["own_own"][1] for s in SEEDS])
    S["sweep"] = {str(r): interval([worlds[s]["sweep"][str(r)] / worlds[s]["sweep"]["reference"] - 1 for s in SEEDS]) for r in RATIOS}
    S["sweep_floor"] = interval([worlds[s]["sweep"]["floor"] for s in SEEDS])
    S["floors"] = {k: {"filter": interval([floor_runs[s][k][0] for s in SEEDS]), "none": interval([floor_runs[s][k][1] for s in SEEDS]),
                       "rise": interval([floor_runs[s][k][1] / floor_runs[s][k][0] - 1 for s in SEEDS])} for k in ("tissue", "saline", "narrow hash")}
    S["field"] = {b: {"dropped": interval([worlds[s]["field"][b][0] for s in SEEDS]), "filtered": interval([worlds[s]["field"][b][1] for s in SEEDS]),
                      "ratio": interval([worlds[s]["field"][b][0] / worlds[s]["field"][b][1] for s in SEEDS]), "field": field[b]} for b in field}
    S["isolated"] = isolated

    # width rule, cell by cell (corner f_s/4, common band, shared threshold)
    met, unmet = [], []
    for s in SEEDS:
        r = worlds[s]["rate"]
        base = np.array(r["30k"]["common_shared"][0])
        for arm, fs in (("20k", 20000), ("15k", 15000), ("12k", 12000), ("10k", 10000)):
            loss = base - np.array(r[arm]["common_shared"][0])
            need = RULE[0.25] / ttp[s] * 1000
            met += list(loss[fs >= need])
            unmet += list(loss[fs < need / 1.25])
    S["rule"] = {"met": {"mean": float(np.mean(met)), "n": len(met)}, "unmet": {"mean": float(np.mean(unmet)), "n": len(unmet)}}
    sine = {s: slow_sine(s) for s in (0.0, 0.1, 0.5, 1.0)}
    avg = {f"{s}|{n}": averaged(s, n)[1] for s in (0.0, 0.5) for n in (1, 100, 1000, 10000)}
    S["sine"], S["avg"] = {str(k): v for k, v in sine.items()}, avg

    # ---------------------------------------------------------------- the thirteen lines
    G0, G2 = GROUPS[0][0], GROUPS[2][0]
    gr = S["groups"]
    lines = []

    def line(name, ok, text):
        lines.append({"line": name, "passed": bool(ok), "text": text})

    d = gr[G2]["10k"]["common_shared"]["diff"]
    line("L1", d["mean"] >= -0.02, f"module's range, 10k minus 30k (common band, shared threshold): {d['mean']:+.4f} [{d['low']:+.4f}, {d['high']:+.4f}]; asked >= -0.02")
    d10, d15 = gr[G0]["10k"]["common_shared"]["diff"], gr[G0]["15k"]["common_shared"]["diff"]
    line("L2", d10["mean"] <= -0.10 and d10["high"] < 0 and d15["high"] < 0,
         f"narrower than 0.25 ms: 10k minus 30k {d10['mean']:+.4f} [{d10['low']:+.4f}, {d10['high']:+.4f}]; 15k minus 30k {d15['mean']:+.4f} [{d15['low']:+.4f}, {d15['high']:+.4f}]")
    d = gr[G0]["12k"]["common_shared"]["diff"]
    line("L3", d["high"] < 0, f"the 2x rule (12k), narrower than 0.25 ms: {d['mean']:+.4f} [{d['low']:+.4f}, {d['high']:+.4f}]")
    line("L4", S["rule"]["met"]["mean"] <= 0.01 and S["rule"]["unmet"]["mean"] >= 0.03,
         f"width rule: cells whose rate is met lose {S['rule']['met']['mean']:.4f} (n {S['rule']['met']['n']}); missed by over 25 % lose {S['rule']['unmet']['mean']:.4f} (n {S['rule']['unmet']['n']})")
    d = gr[G0]["corner trade at 10k"]
    line("L5", d["mean"] >= 0.05 and d["low"] > 0, f"corner 0.4 minus corner 1/4 at 10k, narrower than 0.25 ms: {d['mean']:+.4f} [{d['low']:+.4f}, {d['high']:+.4f}]")
    ok6 = all(isolated[w]["interp"] >= 0.99 for w in isolated) and isolated["0.35"]["raw"] <= 0.95
    line("L6", ok6, "isolated spikes at 10k: interpolated " + ", ".join(f"{w}: {isolated[w]['interp']:.4f}" for w in isolated) + f"; worst raw sample at 0.35: {isolated['0.35']['raw']:.4f}")
    ft, fsal = S["floors"]["tissue"]["rise"], S["floors"]["saline"]["rise"]
    line("L7", ft["mean"] < 0.05 and fsal["mean"] > 0.5, f"floor 300-2000 Hz, 10k, no filter against filter: tissue {100 * ft['mean']:+.2f} %, saline {100 * fsal['mean']:+.1f} %")
    t9, t8 = S["thresholds"]["9 bits"], S["thresholds"]["8 bits"]
    ratio8 = t8["other"]["mean"] / max(S["reference_other_own"]["mean"], 1e-9)
    line("L8", t9["relative"]["mean"] <= -0.15 and t8["relative"]["mean"] <= -0.50 and ratio8 >= 10,
         f"own threshold: 9 bits {100 * t9['relative']['mean']:+.1f} %, 8 bits {100 * t8['relative']['mean']:+.1f} %; other detections at 8 bits {t8['other']['mean']:.1f} per s against {S['reference_other_own']['mean']:.2f}")
    low = [abs(S["sweep"][str(r)]["mean"]) for r in RATIOS if r <= 1]
    high = [abs(S["sweep"][str(r)]["mean"]) for r in RATIOS if r >= 2]
    line("L9", max(low) <= 0.06 and min(high) > 0.10, "own threshold against the reference by step/floor: " + ", ".join(f"{r}: {100 * S['sweep'][str(r)]['mean']:+.1f} %" for r in RATIOS))
    line("L10", abs(sine[0.5][0] - 1) <= 0.02 and abs(sine[0.5][1]) < 0.02 and abs(sine[1.0][0] - 1) <= 0.02 and abs(sine[1.0][1]) < 0.02 and sine[0.1][1] > 0.1 and sine[0.0][1] > 0.1,
         "slow sine of 3 steps: " + ", ".join(f"noise {k}: {v[0]:.4f}, corr {v[1]:+.4f}" for k, v in sine.items()))
    line("L11", all(abs(avg[f"0.0|{n}"] - 1) < 1e-12 for n in (1, 100, 1000, 10000)) and avg["0.5|10000"] < 0.10,
         f"averaging a bump of 0.3 steps: no noise {avg['0.0|10000']:.3f} at every count; noise 0.5 steps, 10,000 trials {avg['0.5|10000']:.4f}")
    c = S["thresholds"]["10 bits +-1.6 mV"]["clipped"]["mean"]
    d = gr[G2]["bits"]["10 bits +-1.6 mV"]["shared_diff"]
    dd = interval([a - b for a, b in zip(gr[G2]["bits"]["10 bits +-1.6 mV"]["shared_diff"]["each"], gr[G2]["bits"]["10 bits"]["shared_diff"]["each"])])
    S["span_diff"] = dd
    line("L12", c >= 0.005, f"+-1.6 mV x 10 bits clips {100 * c:.2f} % of samples; module's range hits against +-6.4 mV x 10 bits {dd['mean']:+.4f} [{dd['low']:+.4f}, {dd['high']:+.4f}]"
         + (" (settled)" if dd["high"] < 0 or dd["low"] > 0 else " (not settled)"))
    rr = {b: S["field"][b]["ratio"]["mean"] for b in S["field"]}
    line("L13", all(v >= 1.2 for v in rr.values()), "dropping against filter-then-keep: " + ", ".join(
        f"{b} Hz {S['field'][b]['dropped']['mean']:.2f} against {S['field'][b]['filtered']['mean']:.2f} uV (x{rr[b]:.2f}; field {S['field'][b]['field']:.1f})" for b in rr))
    S["lines"] = lines
    S["process_seconds"] = time.process_time() - start
    json.dump({"summary": S, "worlds": {str(s): worlds[s] for s in SEEDS}, "floors": {str(s): floor_runs[s] for s in SEEDS}}, open("results.json", "w"))

    print("cells per world in each group:")
    for g, c in counts.items():
        print(f"  {g}: {c}")
    print("\nhits, common band 300-4500 Hz, threshold of the 30k reference; mean over ten worlds, and difference to 30k [95 % interval]")
    for g in GROUPS:
        print(f"  {g[0]}:")
        for arm in [a[0] for a in RATE_ARMS] + ["10k interpolated"]:
            row = gr[g[0]][arm]["common_shared"]
            ds = f"   {row['diff']['mean']:+.3f} [{row['diff']['low']:+.3f}, {row['diff']['high']:+.3f}]" if "diff" in row else ""
            print(f"    {arm:17s} {row['hits']['mean']:.3f}{ds}")
        r75 = gr[g[0]]["7.5k"]["own_own"]
        print(f"    7.5k (band 300-3375 Hz, its own threshold; against 30k in 300-6000 Hz) {r75['hits']['mean']:.3f}   {r75['diff']['mean']:+.3f} [{r75['diff']['low']:+.3f}, {r75['diff']['high']:+.3f}]")
    print("\nbits at 30k: own threshold (uV), change, other detections per s, clipped share")
    print(f"  16 bits          {S['thresholds']['reference_own']['mean']:6.1f}            {S['reference_other_own']['mean']:6.2f}")
    for name, _, _ in BIT_ARMS:
        t = S["thresholds"][name]
        print(f"  {name:16s} {t['own']['mean']:6.1f}  {100 * t['relative']['mean']:+6.1f} %  {t['other']['mean']:6.2f}   {100 * t['clipped']['mean']:.2f} %")
    print("\nthe thirteen lines")
    for l in lines:
        print(f"  {l['line']:4s} {'passed' if l['passed'] else 'FAILED'}  {l['text']}")
    print(f"\nprocessor time {S['process_seconds']:.0f} s")
