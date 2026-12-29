"""Every table of the lesson, and the ten lines written down before this run.

    python finals.py            prints the lines and writes results.json
    python finals.py --pilot    the same sums, written to pilot.json (the design's check)

There is no randomness here: the "run" is a grid of electrodes, bands and floors fixed
beforehand.  Numbers are kept at full precision in results.json; the page rounds once.
"""
import itertools
import json
import os
import sys
import time

import numpy as np

import byhand
import jar
from circuits import (AMP, C_IN, F0, T_BODY, amplifier_input, band, budget, capacitor_cap,
                      closed_form_rms, electrode, element_for, perfect_electrode, rule_rms, share,
                      shortcut_share, thermal_rms)

HERE = os.path.dirname(os.path.abspath(__file__))
UV = 1e6
AMP_UV = AMP * UV

# ---------------------------------------------------------------- the grid, fixed beforehand
EXPONENTS = [0.80, 0.85, 0.88, 0.90, 0.95, 1.00]          # source: 0.88 to 1; widened downward [choice]
LEAKS = [None, 1000e6, 100e6, 12e6]                        # ohm; None = no leak
SERIES = [0.0, 10e3, 50e3, 150e3]                          # ohm
SOURCE_LEAKS = [0.7e6, 0.98e6]                             # the 67 kOhm site's own fitted leaks [source: measured]
HASHES = [10.0, 20.0]                                      # uV rms after the band [choice, under two published whole floors]
PEAK_TO_PEAK = 6.0                                         # standard deviations in a "peak-to-peak" of noise [choice]
WANTED = 5.0
CENTRAL = dict(r_s=50e3, n=0.90, r_ct=None)

CLAIMS = {
    "A": dict(z_1k=1.2e6, f1=300.0, f2=5000.0, peak=25.0, r_s_central=50e3),
    "B": dict(z_1k=5e6, f1=600.0, f2=3000.0, peak=60.0, r_s_central=50e3),
    "C": dict(z_1k=67e3, f1=300.0, f2=10000.0, peak=50.0, r_s_central=10e3),
}
BENCH = dict(z_1k=1.2e6, f1=300.0, f2=5000.0, claimed=6.0)


def leak_name(r_ct):
    return "none" if r_ct is None else f"{r_ct / 1e6:g}M"


def rows_of(z_1k, leaks=LEAKS):
    """Every electrode of the grid that can read z_1k at 1 kHz."""
    out = []
    for n, r_ct, r_s in itertools.product(EXPONENTS, leaks, SERIES):
        if element_for(z_1k, r_s, n, r_ct) is not None:
            out.append((n, r_ct, r_s))
    return out


def thermal_of(z_1k, r_s, n, r_ct, f1, f2, at_input=False):
    z_c = element_for(z_1k, r_s, n, r_ct)
    if z_c is None:
        return None
    f = band(f1, f2)
    z_e = electrode(f, r_s, z_c, n, r_ct)
    weight = share(z_e, amplifier_input(f)) ** 2 if at_input else 1.0
    return float(thermal_rms(weight * z_e.real, f) * UV)


def span(values):
    return {"low": float(min(values)), "high": float(max(values))}


# ---------------------------------------------------------------- sections 4 and 5

def electrode_tables():
    out = {}
    out["realPart"] = [{"n": n, "realOverMagnitude": float(np.cos(n * np.pi / 2)),
                        "byComplex": float(electrode(F0, 0.0, 1e6, n).real / abs(electrode(F0, 0.0, 1e6, n))),
                        "phase": float(np.degrees(np.angle(electrode(F0, 0.0, 1e6, n))))} for n in (0.7, 0.8, 0.9, 0.95, 1.0)]
    # closed form against the integral
    worst = 0.0
    for z_1k, n, (f1, f2) in itertools.product((67e3, 0.5e6, 1.2e6, 5e6), (0.80, 0.85, 0.88, 0.90, 0.95),
                                               ((1, 40), (1, 300), (300, 5000), (300, 10000), (600, 3000))):
        integral = thermal_of(z_1k, 0.0, n, None, f1, f2) / UV
        worst = max(worst, abs(integral / closed_form_rms(z_1k, n, f1, f2) - 1))
    out["closedFormWorst"] = worst
    fine = thermal_rms(electrode(band(300, 5000, 200001), 50e3, element_for(1.2e6, 50e3, 0.9, None), 0.9).real, band(300, 5000, 200001)) * UV
    out["gridCheck"] = {"points3001": thermal_of(1.2e6, 50e3, 0.9, None, 300, 5000), "points200001": float(fine)}
    out["ratioBare"] = [{"n": n, "spike": float(rule_rms(1e6, 300, 5000) / closed_form_rms(1e6, n, 300, 5000)),
                         "low": float(rule_rms(1e6, 1, 300) / closed_form_rms(1e6, n, 1, 300))} for n in (0.80, 0.85, 0.88, 0.90, 0.95)]
    # the capacitor cap against a wide integral for an ideal capacitor with a leak
    z_c = element_for(1.2e6, 0.0, 1.0, 100e6)
    f = band(1e-4, 1e7, 400001)
    out["cap"] = {"c_e_pF": float(1 / (2 * np.pi * F0 * z_c) * 1e12), "formula": float(capacitor_cap(1.2e6) * UV),
                  "integral": float(thermal_rms(electrode(f, 0.0, z_c, 1.0, 100e6).real, f) * UV),
                  "cornerHz": float(1 / (2 * np.pi * 100e6 * (1 / (2 * np.pi * F0 * z_c))))}
    return out


def share_tables():
    freqs = [10.0, 100.0, 1000.0, 5000.0, 10000.0]
    columns = [("n09", 0.90, None), ("n09leak", 0.90, 100e6), ("n08", 0.80, None), ("n10", 1.00, None)]
    table = []
    for f in freqs:
        row = {"f": f, "zin": float(abs(amplifier_input(f)))}
        for key, n, r_ct in columns:
            z_e = electrode(f, 50e3, element_for(1.2e6, 50e3, n, r_ct), n, r_ct)
            row[key] = float(1 - share(z_e, amplifier_input(f)))
            if key == "n09":
                row["ze"] = float(abs(z_e))
        table.append(row)
    others = {}
    for name, z_1k, r_s in (("67k", 67e3, 10e3), ("500k", 0.5e6, 50e3), ("1200k", 1.2e6, 50e3), ("5000k", 5e6, 50e3)):
        z_c = element_for(z_1k, r_s, 0.9, None)
        others[name] = {str(int(f)): float(1 - share(electrode(f, r_s, z_c, 0.9), amplifier_input(f))) for f in (300.0, 1000.0, 10000.0)}
        others[name]["shortcut"] = float(1 - shortcut_share(z_1k))
    at_1k = [row for row in table if row["f"] == 1000.0][0]
    return {"table": table, "others": others, "at1kHz": span([at_1k[k] for k, _, _ in columns])}


def thermal_tables():
    out = {"rule": {}, "cells": {}, "spans": {}}
    for name, (f1, f2) in (("spike", (300.0, 5000.0)), ("low", (1.0, 300.0))):
        rule = float(rule_rms(1.2e6, f1, f2) * UV)
        out["rule"][name] = rule
        cells = {f"{n:.2f}|{leak_name(r_ct)}": thermal_of(1.2e6, 50e3, n, r_ct, f1, f2) for n in EXPONENTS for r_ct in LEAKS}
        out["cells"][name] = cells
        leaking = [v for k, v in cells.items() if not k.endswith("|none")]
        tight = [v for k, v in cells.items() if k.endswith("|none")]
        every_series = [thermal_of(1.2e6, r_s, n, r_ct, f1, f2) for n, r_ct, r_s in rows_of(1.2e6)]
        out["spans"][name] = {
            "all": span(cells.values()), "leak": span(leaking), "noLeak": span(tight),
            "ruleOverAll": span([rule / v for v in cells.values()]),
            "ruleOverLeak": span([rule / v for v in leaking]),
            "ruleOverNoLeak": span([rule / v for v in tight]),
            "ruleOverNoLeakTo095": span([rule / v for k, v in cells.items() if k.endswith("|none") and not k.startswith("1.00")]),
            "allSeries": span(every_series), "ruleOverAllSeries": {"low": rule / max(every_series)},   # an ideal capacitor with no series part makes no noise: no upper end
        }
    base = thermal_of(1.2e6, 50e3, 0.90, 100e6, 300, 5000)
    changes = [("n 0.90 to 1.00", dict(n=1.0)), ("n 0.90 to 0.80", dict(n=0.8)), ("R_s 50 kOhm to 150 kOhm", dict(r_s=150e3)),
               ("|Z_e|(1 kHz) 1.2 MOhm to 0.6 MOhm", dict(z_1k=0.6e6)), ("n 0.90 to 0.95", dict(n=0.95)),
               ("leak 100 MOhm to 12 MOhm", dict(r_ct=12e6)), ("R_s 50 kOhm to 0", dict(r_s=0.0)), ("leak 100 MOhm to none", dict(r_ct=None))]
    rows = []
    for label, change in changes:
        setting = dict(z_1k=1.2e6, r_s=50e3, n=0.90, r_ct=100e6)
        setting.update(change)
        value = thermal_of(setting["z_1k"], setting["r_s"], setting["n"], setting["r_ct"], 300, 5000)
        rows.append({"change": label, "value": value, "relative": value / base - 1})
    out["oneAtATime"] = {"base": base, "rows": rows}
    out["capUv"] = float(capacitor_cap(1.2e6) * UV)
    return out


# ---------------------------------------------------------------- sections 6 and 7

def budget_tables():
    a = CLAIMS["A"]
    base = budget(a["peak"], a["z_1k"], f1=a["f1"], f2=a["f2"], hash_rms=10.0, **CENTRAL)
    base["thermalShare"] = base["thermalInput"] / base["thermalTissue"]
    purchases = []

    def add(label, b):
        purchases.append({"change": label, "total": b["total"], "ratio": b["ratio"], "relative": b["ratio"] / base["ratio"] - 1})

    for r_s in (0.0, 10e3, 50e3):
        add(f"electrode 1.2 MOhm to 0.1 MOhm, R_s {r_s / 1e3:g} kOhm", budget(a["peak"], 0.1e6, r_s, 0.9, None, a["f1"], a["f2"], 10.0))
    add("no electrode at all (share 1, no thermal noise)", perfect_electrode(a["peak"], 10.0))
    add("amplifier 2.4 to 0.5 uV rms, R_s 50 kOhm", budget(a["peak"], a["z_1k"], f1=a["f1"], f2=a["f2"], hash_rms=10.0, amp=0.5e-6, **CENTRAL))
    add("band to 500-3000 Hz, same peak assumed, R_s 50 kOhm", budget(a["peak"], a["z_1k"], f1=500.0, f2=3000.0, hash_rms=10.0, **CENTRAL))
    add("hash 10 to 5 uV rms, R_s 50 kOhm", budget(a["peak"], a["z_1k"], f1=a["f1"], f2=a["f2"], hash_rms=5.0, **CENTRAL))
    add("hash 10 to 20 uV rms, R_s 50 kOhm", budget(a["peak"], a["z_1k"], f1=a["f1"], f2=a["f2"], hash_rms=20.0, **CENTRAL))
    add("28 um closer (peak times e), R_s 50 kOhm", budget(a["peak"] * np.e, a["z_1k"], f1=a["f1"], f2=a["f2"], hash_rms=10.0, **CENTRAL))
    suppose = []
    for level in (0.0, 1.0, 2.0, 3.0, 5.0, 10.0):
        with_e = budget(a["peak"], a["z_1k"], f1=a["f1"], f2=a["f2"], hash_rms=level, **CENTRAL)
        without = perfect_electrode(a["peak"], level)
        suppose.append({"hash": level, "ratio": with_e["ratio"], "perfect": without["ratio"], "gain": without["ratio"] / with_e["ratio"] - 1})
    # the remainder argument: how much of a whole floor the instrument can account for
    every = [budget(a["peak"], a["z_1k"], r_s, n, r_ct, a["f1"], a["f2"], 0.0) for n, r_ct, r_s in rows_of(a["z_1k"])]
    instruments = [row["instrument"] for row in every]
    largest, central = max(instruments), base["instrument"]
    before_divider = max(float(np.hypot(row["thermalTissue"], AMP_UV)) for row in every)   # an upper bound that ignores the share
    remainder = {"largest": largest, "central": central, "rows": len(instruments), "largestBeforeDivider": before_divider,
                 "atLeastOf10BeforeDivider": float(np.sqrt(100.0 - before_divider ** 2)),
                 "floors": {str(int(floor)): {"atLeast": float(np.sqrt(floor ** 2 - largest ** 2)), "central": float(np.sqrt(floor ** 2 - central ** 2))} for floor in (10.0, 20.0)}}
    return {"base": base, "noShare": {"total": float(np.sqrt(base["thermalTissue"] ** 2 + AMP_UV ** 2 + 100.0)),
                                      "ratio": float(a["peak"] / np.sqrt(base["thermalTissue"] ** 2 + AMP_UV ** 2 + 100.0))},
            "purchases": purchases, "suppose": suppose, "remainder": remainder}


def rival_arms(peak, z_1k, f1, f2, level):
    """Ratios from rivals that use no electrode model.  `level` is the hash in uV rms."""
    rule = float(rule_rms(z_1k, f1, f2) * UV)
    cap = float(capacitor_cap(z_1k) * UV)
    beta = float(shortcut_share(z_1k))
    return {
        "peakOverHash": peak / level,
        "datasheetRival": peak / float(np.hypot(level, AMP_UV)),
        "ruleBare": peak / rule,
        "ruleAmp": peak / float(np.hypot(rule, AMP_UV)),
        "ruleAmpHash": peak / float(np.sqrt(rule ** 2 + AMP_UV ** 2 + level ** 2)),          # no share applied
        "ruleAmpHashShare": peak * beta / float(np.sqrt(beta ** 2 * (rule ** 2 + level ** 2) + AMP_UV ** 2)),
        "capNoShare": peak / float(np.sqrt(cap ** 2 + AMP_UV ** 2 + level ** 2)),
        "capShare": peak * beta / float(np.sqrt(beta ** 2 * (cap ** 2 + level ** 2) + AMP_UV ** 2)),
        "datasheetAlone": peak / AMP_UV,
    }


def claim_cell(claim, level, leaks=LEAKS, amp=AMP, peak=None):
    c = CLAIMS[claim]
    peak = c["peak"] if peak is None else peak
    ratios = [budget(peak, c["z_1k"], r_s, n, r_ct, c["f1"], c["f2"], level, amp=amp)["ratio"] for n, r_ct, r_s in rows_of(c["z_1k"], leaks)]
    central = budget(peak, c["z_1k"], c["r_s_central"], 0.90, None, c["f1"], c["f2"], level, amp=amp)
    return {"central": central["ratio"], "low": float(min(ratios)), "high": float(max(ratios)),
            "passing": int(sum(r >= WANTED for r in ratios)), "rows": len(ratios), "centralBudget": central}


def claims_tables():
    out = {}
    for name, c in CLAIMS.items():
        entry = {"z_1k": c["z_1k"], "f1": c["f1"], "f2": c["f2"], "peak": c["peak"], "rms": {}, "pp": {}}
        for figure in HASHES:
            for reading, level in (("rms", figure), ("pp", figure / PEAK_TO_PEAK)):
                cell = claim_cell(name, level)
                cell["level"] = level
                cell["arms"] = rival_arms(c["peak"], c["z_1k"], c["f1"], c["f2"], level)
                entry[reading][str(int(figure))] = cell
        out[name] = entry
    # claim B: which exponents and leaks clear 5 at R_s = 50 kOhm, and the hash at which the central electrode gives exactly 5
    b = CLAIMS["B"]
    out["B"]["byExponent"] = {f"{n:.2f}|{leak_name(r_ct)}": budget(b["peak"], b["z_1k"], 50e3, n, r_ct, b["f1"], b["f2"], 10.0)["ratio"] for n in EXPONENTS for r_ct in LEAKS}
    out["B"]["hashForFive"] = crossing(lambda level: budget(b["peak"], b["z_1k"], 50e3, 0.9, None, b["f1"], b["f2"], level)["ratio"])
    out["B"]["amplifier"] = [{"amp": amp_uv, **{k: v for k, v in claim_cell("B", 10.0, amp=amp_uv * 1e-6).items() if k != "centralBudget"}} for amp_uv in (1.36, 2.04, 2.40, 2.76)]
    out["A"]["amplifier"] = [{"amp": amp_uv, "central": claim_cell("A", 10.0, amp=amp_uv * 1e-6)["central"]} for amp_uv in (1.36, 2.04, 2.40, 2.76)]
    # claim C: with the site's own fitted leaks, and at 60 uV
    c = CLAIMS["C"]
    with_source = claim_cell("C", 10.0, leaks=LEAKS + SOURCE_LEAKS)
    only_source = claim_cell("C", 10.0, leaks=SOURCE_LEAKS)
    out["C"]["withSourceLeaks"] = {k: v for k, v in with_source.items() if k != "centralBudget"}
    out["C"]["sourceLeaksOnly"] = {k: v for k, v in only_source.items() if k != "centralBudget"}
    out["C"]["hashForFive"] = crossing(lambda level: budget(c["peak"], c["z_1k"], 10e3, 0.9, None, c["f1"], c["f2"], level)["ratio"])
    out["C"]["at60"] = {k: v for k, v in claim_cell("C", 10.0, leaks=LEAKS + SOURCE_LEAKS, peak=60.0).items() if k != "centralBudget"}
    # the bench claim D: noise at the input, no hash
    d = BENCH
    noises = [float(np.hypot(thermal_of(d["z_1k"], r_s, n, r_ct, d["f1"], d["f2"], at_input=True), AMP_UV)) for n, r_ct, r_s in rows_of(d["z_1k"])]
    rule, cap, beta = float(rule_rms(d["z_1k"], d["f1"], d["f2"]) * UV), float(capacitor_cap(d["z_1k"]) * UV), float(shortcut_share(d["z_1k"]))
    out["D"] = {"claimed": d["claimed"], "low": min(noises), "high": max(noises), "rows": len(noises),
                "passing": int(sum(v <= d["claimed"] for v in noises)),
                "ruleAmp": float(np.hypot(rule, AMP_UV)), "datasheetAlone": AMP_UV,
                "capNoShare": float(np.hypot(cap, AMP_UV)), "capShare": float(np.hypot(beta * cap, AMP_UV))}
    return out


def crossing(ratio_at, low=0.0, high=40.0):
    for _ in range(60):
        middle = (low + high) / 2
        if ratio_at(middle) > WANTED:
            low = middle
        else:
            high = middle
    return float(low)


# ---------------------------------------------------------------- section 8

def scalp_tables():
    z_in = 10e6
    out = {"thermal_uV": float(rule_rms(10e3, 1, 40) * UV), "shareLoss": 10e3 / (z_in + 10e3)}
    pairs = []
    for difference in (316.0, 1000.0, 5000.0):
        exact = abs(z_in / (z_in + 5e3) - z_in / (z_in + 5e3 + difference))
        pairs.append({"difference": difference, "dB": float(20 * np.log10(z_in / difference)), "exactDb": float(20 * np.log10(1 / exact)),
                      "uVperVolt": difference / z_in * 1e6})
    out["pairs"] = pairs
    out["for90dB"] = {"10M": z_in / 10 ** 4.5, "100M": 100e6 / 10 ** 4.5, "1G": 1e9 / 10 ** 4.5}
    # "suppose": a small thing under a large floor: the scale bars of Woodman 2010, Figure 1 (3 uV, 30 uV), read as peak and r.m.s. [choice]
    out["suppose"] = {"peak": 3.0, "floor": 30.0, "repeats": {str(r): (30.0 * r / 3.0) ** 2 for r in (2, 3, 5)}}
    return out


# ---------------------------------------------------------------- the ten lines

def judge(r):
    lines = []

    def say(number, text, ok):
        lines.append({"line": number, "text": text, "ok": bool(ok)})

    hand, e, t = r["byhand"], r["electrode"], r["thermal"]
    sheet_ok = all(abs(row["standard"] - row["printed"]) < 1e-6 for row in hand["sheet"]["rows"])
    c12 = max(abs(hand["capacitor"]["10Hz_MOhm"] / 1300 - 1), abs(hand["capacitor"]["1kHz_MOhm"] / 13 - 1))
    count = abs(hand["count_uV"] / 0.3 - 1)
    cap_same = f"{e['cap']['formula']:.4g}" == f"{e['cap']['integral']:.4g}"
    say(1, f"closed form against integral: worst {e['closedFormWorst']:.1e} (below 1e-6); datasheet table {sum(abs(x['standard'] - x['printed']) < 1e-6 for x in hand['sheet']['rows'])} of 6; "
           f"12 pF off by {100 * c12:.2f} % (within 2.5 %); one count off by {100 * count:.2f} % (within 2 %); "
           f"capacitor cap {e['cap']['formula']:.4f} against {e['cap']['integral']:.4f} uV (four digits)",
        e["closedFormWorst"] < 1e-6 and sheet_ok and c12 < 0.025 and count < 0.02 and cap_same)
    s, low = t["spans"]["spike"], t["spans"]["low"]
    say(2, f"spike band, rule over full on every row: {s['ruleOverAll']['low']:.3f} to {s['ruleOverAll']['high']:.3f} (above 1.5), with every R_s {s['ruleOverAllSeries']['low']:.3f} upward; "
           f"low band with a leak: {low['ruleOverLeak']['low']:.3f} to {low['ruleOverLeak']['high']:.3f} (below 0.65); no-leak corner: {low['ruleOverNoLeak']['low']:.3f} to {low['ruleOverNoLeak']['high']:.3f}",
        s["ruleOverAllSeries"]["low"] > 1.5 and low["ruleOverLeak"]["high"] < 0.65)
    b = r["budget"]
    instrument = [p for p in b["purchases"] if p["change"].startswith(("electrode", "no electrode", "amplifier", "band"))]
    halved = [p for p in b["purchases"] if p["change"].startswith("hash 10 to 5")][0]
    bench = b["suppose"][0]
    say(3, f"budget at hash 10: largest instrument change {100 * max(p['relative'] for p in instrument):+.1f} % (below 10 %), halved hash {100 * halved['relative']:+.1f} % (above 40 %); "
           f"at hash 0 no electrode at all buys {100 * bench['gain']:+.1f} % (above 50 %); every row names its R_s",
        max(p["relative"] for p in instrument) < 0.10 and halved["relative"] > 0.40 and bench["gain"] > 0.50)
    a = r["claims"]["A"]
    say(4, f"claim A, r.m.s. reading: {a['rms']['10']['low']:.2f} to {a['rms']['10']['high']:.2f} at 10 and {a['rms']['20']['low']:.2f} to {a['rms']['20']['high']:.2f} at 20 (all below 5); "
           f"peak-to-peak reading of '10 uV': {a['pp']['10']['low']:.2f} to {a['pp']['10']['high']:.2f}, {a['pp']['10']['passing']} of {a['pp']['10']['rows']} at or above 5 (straddles 5); "
           f"of '20 uV': {a['pp']['20']['low']:.2f} to {a['pp']['20']['high']:.2f}, {a['pp']['20']['passing']} of {a['pp']['20']['rows']}",
        a["rms"]["10"]["high"] < 5 and a["rms"]["20"]["high"] < 5 and a["pp"]["10"]["low"] < 5 <= a["pp"]["10"]["high"])
    bb, cc, d = r["claims"]["B"], r["claims"]["C"], r["claims"]["D"]
    cs = cc["withSourceLeaks"]
    say(5, f"claim B at hash 10: {bb['rms']['10']['low']:.2f} to {bb['rms']['10']['high']:.2f}, {bb['rms']['10']['passing']} of {bb['rms']['10']['rows']} at or above 5 (straddles 5); at hash 20 highest {bb['rms']['20']['high']:.2f} (below 5); "
           f"with the amplifier at {', '.join(str(x['amp']) for x in bb['amplifier'])} uV: {', '.join(str(x['passing']) for x in bb['amplifier'])} of {bb['amplifier'][0]['rows']}. "
           f"claim C on the full grid with the two source leaks: {cs['low']:.2f} to {cs['high']:.2f} over {cs['rows']} rows (between 4.6 and 4.9). "
           f"claim D: highest {d['high']:.2f} uV rms (at or below 6.0)",
        bb["rms"]["10"]["low"] < 5 <= bb["rms"]["10"]["high"] and bb["rms"]["20"]["high"] < 5 and 4.6 <= cs["low"] and cs["high"] <= 4.9 and d["high"] <= 6.0)
    rel = {}
    for reading in ("rms", "pp"):
        for arm in ("datasheetRival", "peakOverHash"):
            rel[reading, arm] = [r["claims"][k][reading]["10"]["arms"][arm] / r["claims"][k][reading]["10"]["central"] - 1 for k in "ABC"]
    fmt = lambda xs: ", ".join(f"{100 * x:+.1f} %" for x in xs)
    say(6, f"simple rivals at hash 10 r.m.s. against the central full sum on A, B, C: peak over sqrt(hash^2 + datasheet^2) {fmt(rel['rms', 'datasheetRival'])} (within 15 %); "
           f"bare peak over hash {fmt(rel['rms', 'peakOverHash'])} (within 20 %). Under the peak-to-peak reading: {fmt(rel['pp', 'datasheetRival'])} and {fmt(rel['pp', 'peakOverHash'])} "
           f"(claim A expected to fail by more than 50 %)",
        max(abs(x) for x in rel["rms", "datasheetRival"]) < 0.15 and max(abs(x) for x in rel["rms", "peakOverHash"]) < 0.20 and rel["pp", "peakOverHash"][0] > 0.50)
    caps = {k: (r["claims"][k]["rms"]["10"]["arms"]["capNoShare"], r["claims"][k]["rms"]["10"]["arms"]["capShare"], r["claims"][k]["rms"]["10"]) for k in "ABC"}
    say(7, "the capacitor cap, without and with the share: " + "; ".join(f"{k} {caps[k][0]:.2f} / {caps[k][1]:.2f} (full {caps[k][2]['low']:.2f} to {caps[k][2]['high']:.2f})" for k in "ABC")
           + f"; D {d['capNoShare']:.2f} / {d['capShare']:.2f} uV rms (full {d['low']:.2f} to {d['high']:.2f}). No success is required; worst row: B, below every electrode: "
           + ("yes" if caps["B"][0] < caps["B"][2]["low"] else "no"), True)
    say(8, f"90 dB against 10 MOhm needs a difference below {r['scalp']['for90dB']['10M']:.1f} ohm (316.3)", abs(r["scalp"]["for90dB"]["10M"] - 316.2) < 0.1)
    say(9, "the headline with its condition stands in the opening, sections 4 to 8, the answer, the closing table and Readiness: checked on the page by check_claims.py, not here", True)
    say(10, "the short route is walked once on the built page (Ohm's law, the capacitor, the RC step, decibels, prefixes defined before use): judged on the built page, not here", True)
    return lines


def main():
    pilot = "--pilot" in sys.argv
    started = time.process_time()
    results = {
        "grid": {"exponents": EXPONENTS, "leaks": [leak_name(x) for x in LEAKS], "series": SERIES, "sourceLeaks": SOURCE_LEAKS, "hashes": HASHES,
                 "peakToPeak": PEAK_TO_PEAK, "wanted": WANTED, "amp_uV": AMP_UV, "c_in_pF": C_IN * 1e12, "t_k": T_BODY, "points": 3001},
        "byhand": byhand.values(), "jar": jar.values(), "electrode": electrode_tables(), "share": share_tables(),
        "thermal": thermal_tables(), "budget": budget_tables(), "claims": claims_tables(), "scalp": scalp_tables(),
    }
    results["lines"] = judge(results)
    with open(os.path.join(HERE, "pilot.json" if pilot else "results.json"), "w", encoding="utf-8", newline="\n") as handle:
        json.dump(results, handle, indent=1)
        handle.write("\n")
    print("THE TEN LINES, fixed before this run" + (" (pilot)" if pilot else ""))
    for line in results["lines"]:
        print(f"  {line['line']:>2}. {line['text']}")
        print(f"      -> {'YES' if line['ok'] else 'FAILED'}")
    print(f"\n  ALL: {'YES' if all(x['ok'] for x in results['lines']) else 'NO'}")
    print(f"processor seconds: {time.process_time() - started:.1f}", file=sys.stderr)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
