"""Reads runs/ (written by finals.py), prints every table of the lesson and judges
the ten success lines that were fixed before the final seeds were opened.

    python judge.py            prints; what it printed is saved as judge.stdout.txt

summary() returns every number at full precision; the lesson's data module is
built from it. Simulation only: nothing here is a measurement of anybody.
"""
import json
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import world as W  # noqa: E402

RUNS_DIR = os.path.join(HERE, "runs")
T199 = 1.972   # two-sided 95 %, 199 degrees of freedom
NO_LIMIT = 1e9


def phi(z):
    return 0.5 * (1.0 + math.erf(z / math.sqrt(2.0)))


def W_of(x):
    """Share of wrong letters at a mismatch x: the tolerance is half a key."""
    return 1.0 - phi((W.TOLERANCE - x) / W.SIGMA) + phi((-W.TOLERANCE - x) / W.SIGMA)


def bill(block, carried, trials=W.TRIALS):
    """S6: what a block costs per session if it runs with the device off, its
    letters count and the user does not learn during it."""
    return block / trials * (W_of(carried) - W_of(0.0))


class Exp:
    def __init__(self, name):
        with open(os.path.join(RUNS_DIR, name + ".json"), encoding="utf-8") as f:
            self.meta = json.load(f)
        z = np.load(os.path.join(RUNS_DIR, name + ".npz"))
        self.cells = [{**W.DEFAULT, **c} for c in self.meta["cells"]]
        c = z["counts"].astype(float)
        t = W.TRIALS
        self.win = {"d1": c[:, :, 0] / t, "d2_10": c[:, :, 1] / (9 * t), "d11": c[:, :, 2] / t,
                    "d11_20": (c[:, :, 2] + c[:, :, 3]) / (10 * t),
                    "d2_20": (c[:, :, 1] + c[:, :, 2] + c[:, :, 3]) / (19 * t)}
        self.perday, self.fires = z["perday"], z["fires"]

    def index(self, **want):
        full = {**W.DEFAULT, **want}
        hits = [i for i, c in enumerate(self.cells) if c == full]
        if not hits:
            raise KeyError(f"no cell {want}")
        return hits[0]

    def get(self, window, **want):
        return self.win[window][self.index(**want)]


def stat(x):
    x = np.asarray(x, dtype=float)
    return {"mean": float(x.mean()), "median": float(np.median(x)),
            "half": float(T199 * x.std(ddof=1) / math.sqrt(len(x))),
            "above": float(np.mean(x > 0.5)), "lo": float(x.mean() - T199 * x.std(ddof=1) / math.sqrt(len(x))),
            "hi": float(x.mean() + T199 * x.std(ddof=1) / math.sqrt(len(x)))}


WINDOWS = ("d1", "d2_10", "d11", "d11_20", "d2_20")


def summary():
    out = {"world": {"sigma": W.SIGMA, "tolerance": W.TOLERANCE, "trials": W.TRIALS, "sessions": W.SESSIONS,
                     "runs": 200, "t": T199, "W0": W_of(0.0), **{k: v for k, v in W.DEFAULT.items() if k != "arm"}}}

    # ---- E4 and E5: an offset the fit did not remove, and the allowance control
    e = Exp("E4")
    out["offsets"] = []
    for allowance in (2.0, 2.5, 4.0, NO_LIMIT):
        hi = {w: e.get(w, arm="never", offset=0.8, change=1.5, allowance=allowance) for w in WINDOWS}
        lo = {w: e.get(w, arm="never", offset=0.2, change=1.5, allowance=allowance) for w in WINDOWS}
        out["offsets"].append({"allowance": None if allowance == NO_LIMIT else allowance,
                               "penalty": {w: stat(hi[w] - lo[w]) for w in WINDOWS},
                               "large": {w: stat(hi[w]) for w in WINDOWS},
                               "small": {w: stat(lo[w]) for w in WINDOWS}})

    # ---- E11: one day
    e = Exp("E11")
    out["oneDay"] = [{"offset": c["offset"], "day1": stat(e.win["d1"][i]), "day2": float(e.perday[i][1]),
                      "day5": float(e.perday[i][4])} for i, c in enumerate(e.cells)]

    # ---- E1: the cliff and the carrying charge
    e = Exp("E1")
    arms = ("frozen", "topup", "slow", "detect_topup", "detect_refit")
    out["cliff"] = []
    for allowance in (1.0, 2.0, 3.0):
        changes = sorted({c["change"] for c in e.cells if c["allowance"] == allowance})
        for change in changes:
            k = dict(allowance=allowance, change=change, drift=0.0)
            row = {"allowance": allowance, "change": change}
            for a in arms:
                row[a] = stat(e.get("d11_20", arm=a, **k))
                row[a]["perday"] = [float(v) for v in e.perday[e.index(arm=a, **k)]]
            row["frozenMinusTopup"] = stat(e.get("d11_20", arm="frozen", **k) - e.get("d11_20", arm="topup", **k))
            row["frozenMinusSlow"] = stat(e.get("d11_20", arm="frozen", **k) - e.get("d11_20", arm="slow", **k))
            out["cliff"].append(row)

    # ---- E2: the bill
    e = Exp("E2")
    out["bill"] = []
    for offset in (0.0, 0.2, 0.8, 1.6):
        frozen = e.get("d2_10", arm="frozen", offset=offset, change=1.5)
        for block in (1, 2, 5, 10, 20, 40):
            k = dict(offset=offset, change=1.5, block=block)
            refit = e.get("d2_10", arm="refit", **k)
            learn = e.get("d2_10", arm="refit", learn_in_block=True, **k)
            topup = e.get("d2_10", arm="topup", **k)
            out["bill"].append({"offset": offset, "block": block, "s6": bill(block, offset),
                                "refitMinusTopup": stat(refit - topup), "refitMinusFrozen": stat(refit - frozen),
                                "learnMinusFrozen": stat(learn - frozen), "learnMinusTopup": stat(learn - topup),
                                "refit": stat(refit), "learn": stat(learn), "topup": stat(topup),
                                "frozen": stat(frozen)})

    # ---- E3: the rates
    with open(os.path.join(RUNS_DIR, "E3.json"), encoding="utf-8") as f:
        r = json.load(f)
    for row in r["shared"]:
        eta = row["eta_u"] + row["eta_w"]
        row["eta"], row["formula"] = eta, W.SIGMA * math.sqrt(eta / (2 - eta))
    for row in r["independent"]:
        a, b = row["eta_u"], row["eta_w"]
        row["formula"] = W.SIGMA * math.sqrt((a * a + b * b) / ((a + b) * (2 - a - b)))
        row["sharedFormula"] = W.SIGMA * math.sqrt((a + b) / (2 - a - b))
    for row in r["forgetting"]:
        row["condition"] = 2 * row["eta_u"] / (1 + row["rho"]) + row["eta_w"]
    for row in r["drift"]:
        eta, q = row["eta_w"], row["step"]
        row["formula"] = math.sqrt((eta * W.SIGMA ** 2 + q * q / eta) / (2 - eta))
    rho = W.DEFAULT["keep_session"] ** (1.0 / W.TRIALS)
    r["remainder"] = {"rho": rho, "offset": 0.8,
                      "value": (1 - rho) * 0.8 / (1 - rho + W.DEFAULT["eta_u"])}
    out["rates"] = r

    # ---- E6: the one policy table
    e = Exp("E6")
    chosen = e.meta["chosen"]
    names = [("none", "nothing adapts, neither user nor device (the floor)", dict(arm="none")),
             ("limit", "the limit: reads p before every trial (not a rival)", dict(arm="limit")),
             ("never", "never-fitted device", dict(arm="never")),
             ("frozen", "frozen rival: one 20-trial fit on day 1", dict(arm="frozen")),
             ("refit20", "refit every day, block of 20", dict(arm="refit")),
             ("refitBest", "refit every day, its best block", chosen["refit"]),
             ("detectRefit20", "detector, then a 20-trial refit", dict(arm="detect_refit")),
             ("detectRefit20Best", "detector, then a 20-trial refit, its best threshold", chosen["detect_refit_20"]),
             ("detectRefit2", "detector, then a 2-trial refit", dict(arm="detect_refit", block=2)),
             ("detectRefit2Best", "detector, then a 2-trial refit, its best threshold", chosen["detect_refit_2"]),
             ("detectTopup", "detector, top-up in place", dict(arm="detect_topup")),
             ("detectTopupBest", "detector, top-up in place, its best threshold", chosen["detect_topup"]),
             ("topup20", "top-up every day, block of 20, all of it", dict(arm="topup")),
             ("topupBest", "top-up every day, its best block and share", chosen["topup"]),
             ("slow", "slow nudge, rate .02", dict(arm="slow")),
             ("slowBest", "slow nudge, its best rate", chosen["slow"])]
    worked = dict(offset=0.8, change=1.5)
    out["policies"] = {}
    for key, label, cell in names:
        k = {**worked, **{a: b for a, b in cell.items()}}
        i = e.index(**k)
        out["policies"][key] = {"label": label,
                                "cell": {a: b for a, b in cell.items() if a not in ("offset", "change")},
                                "fires": float(e.fires[i]), **{w: stat(e.win[w][i]) for w in WINDOWS}}

    def pol(key, window):
        k = {**worked, **dict(names[[n[0] for n in names].index(key)][2])}
        return e.get(window, **k)

    out["policyDiffs"] = {
        "frozenMinusTopup": {w: stat(pol("frozen", w) - pol("topup20", w)) for w in WINDOWS},
        "frozenMinusNever": {w: stat(pol("frozen", w) - pol("never", w)) for w in WINDOWS},
        "detectRefit20MinusFrozen": {w: stat(pol("detectRefit20", w) - pol("frozen", w)) for w in WINDOWS},
        "detectRefit20MinusTopup": {w: stat(pol("detectRefit20", w) - pol("topup20", w)) for w in WINDOWS},
        "detectRefit2MinusTopup": {w: stat(pol("detectRefit2", w) - pol("topup20", w)) for w in WINDOWS},
        "detectTopupMinusTopup": {w: stat(pol("detectTopup", w) - pol("topup20", w)) for w in WINDOWS},
        "slowMinusTopup": {w: stat(pol("slow", w) - pol("topup20", w)) for w in WINDOWS},
        "refit20MinusFrozen": {w: stat(pol("refit20", w) - pol("frozen", w)) for w in WINDOWS},
        "refitBestMinusFrozen": {w: stat(pol("refitBest", w) - pol("frozen", w)) for w in WINDOWS},
        "topupMinusLimit": {w: stat(pol("topup20", w) - pol("limit", w)) for w in WINDOWS},
    }
    out["lists"] = e.meta["lists"]
    out["chosen"] = chosen

    # ---- E7: a second world
    e7 = Exp("E7")
    out["sine"] = {}
    for key, label, cell in names:
        k = {**{a: b for a, b in cell.items() if a not in ("offset", "change")},
             "sine": 1.0, "sine_days": 8.0, "drift": 0.0}
        out["sine"][key] = stat(e7.get("d2_20", **k))

    # ---- E8: retention
    e = Exp("E8")
    out["retention"] = []
    for keep in (0.40, 0.67, 1.00):
        for night in (0.50, 0.85, 1.00):
            k = dict(keep_session=keep, keep_night=night, change=1.5)
            hi = {w: e.get(w, arm="never", offset=0.8, **k) for w in WINDOWS}
            lo = {w: e.get(w, arm="never", offset=0.2, **k) for w in WINDOWS}
            arms8 = {a: stat(e.get("d2_20", arm=a, offset=0.8, **k)) for a in ("never", "frozen", "refit", "topup", "slow")}
            arms8b = {a: {w: stat(e.get(w, arm=a, offset=0.8, **k)) for w in ("d2_10", "d11_20")}
                      for a in ("never", "frozen", "refit", "topup", "slow")}
            out["retention"].append({"keepSession": keep, "keepNight": night,
                                     "penalty": {w: stat(hi[w] - lo[w]) for w in WINDOWS},
                                     "arms": arms8, "windows": arms8b,
                                     "order3": sorted(("never", "refit", "topup"), key=lambda a: arms8[a]["mean"]),
                                     "order5": sorted(arms8, key=lambda a: arms8[a]["mean"])})

    # ---- E10: where the toy stops
    e = Exp("E10")
    s = Exp("E10-slope")
    blocks = (1, 2, 5, 10, 20, 40)
    out["stops"] = {
        "blocks": list(blocks),
        "allowance2": [stat(e.get("d2_20", arm="refit", offset=0.8, allowance=2.0, block=b)) for b in blocks],
        "allowanceQuarter": [stat(e.get("d2_20", arm="refit", offset=0.8, allowance=0.25, block=b)) for b in blocks],
        "slope": [stat(s.get("d2_20", arm="refit", offset=0.8, block=b)) for b in blocks],
        "slopeNever": stat(s.get("d2_20", arm="never", offset=0.8)),
        "slopeSlow": stat(s.get("d2_20", arm="slow", offset=0.8)),
        "slopeTopup10": stat(s.get("d2_20", arm="topup", offset=0.8, block=10)),
        "slopeTopup40": stat(s.get("d2_20", arm="topup", offset=0.8, block=40)),
        "slopeValue": s.meta["slope"],
    }
    out["lines"] = lines(out)
    return out


def inside(st, lo, hi):
    return st["lo"] > lo and st["hi"] < hi


def lines(o):
    L = []

    def add(name, text, ok, numbers):
        L.append({"id": name, "text": text, "pass": bool(ok), "numbers": numbers})

    cl = {(r["allowance"], round(r["change"], 2)): r for r in o["cliff"]}
    at = [cl[(a, a)]["frozen"]["median"] for a in (1.0, 2.0, 3.0)]
    over = [cl[(a, round(a + 0.6, 2))]["frozen"]["median"] for a in (1.0, 2.0, 3.0)]
    add("L1", "cliff: frozen, median at most .20 at a change equal to the allowance and at least .50 at the "
        "allowance + 0.6, allowances 1, 2, 3", max(at) <= 0.20 and min(over) >= 0.50,
        f"at the allowance {at[0]:.3f} {at[1]:.3f} {at[2]:.3f}; beyond it {over[0]:.3f} {over[1]:.3f} {over[2]:.3f}")
    cc = [cl[(a, a)]["frozenMinusTopup"] for a in (1.0, 2.0, 3.0)]
    add("L2", "carrying charge: frozen minus top-up at a change equal to the allowance, interval above 0 at "
        "allowances 2 and 3, mean rising from 1 to 2 to 3",
        cc[1]["lo"] > 0 and cc[2]["lo"] > 0 and cc[0]["mean"] < cc[1]["mean"] < cc[2]["mean"],
        " ".join(f"{c['mean']:+.4f}+-{c['half']:.4f}" for c in cc))
    p = o["offsets"][0]["penalty"]
    add("L3", "offsets .80 minus .20, never fitted: day 1 median at least +.03; days 2-10 interval inside "
        "(0, +.01); days 11-20 interval above +.10 and median above +.08",
        p["d1"]["median"] >= 0.03 and inside(p["d2_10"], 0, 0.01) and p["d11_20"]["lo"] > 0.10
        and p["d11_20"]["median"] > 0.08,
        f"day 1 median {p['d1']['median']:+.4f}; days 2-10 {p['d2_10']['mean']:+.4f}+-{p['d2_10']['half']:.4f}; "
        f"days 11-20 {p['d11_20']['mean']:+.4f}+-{p['d11_20']['half']:.4f}, median {p['d11_20']['median']:+.4f}")
    d = o["policyDiffs"]["frozenMinusTopup"]["d11_20"]
    add("L4", "the fitted frozen rival survives: frozen minus top-up, days 11-20, interval inside (0, +.03)",
        inside(d, 0, 0.03), f"{d['mean']:+.4f}+-{d['half']:.4f}")
    ps = [r["penalty"]["d11_20"] for r in o["offsets"][1:]]
    add("L5", "allowance control: days 11-20 penalty at allowance 2.5, 4 and none, interval inside (0, +.03)",
        all(inside(x, 0, 0.03) for x in ps), " ".join(f"{x['mean']:+.4f}+-{x['half']:.4f}" for x in ps))
    good = [r for r in o["retention"] if r["keepNight"] >= 0.85 and r["keepSession"] >= 0.67]
    bad = [r for r in o["retention"] if r["keepNight"] == 0.50]
    orders = {tuple(r["order3"]) for r in o["retention"]}
    ok = (all(r["penalty"]["d2_10"]["hi"] < 0.01 for r in good) and all(r["penalty"]["d2_10"]["lo"] > 0.01 for r in bad)
          and len(orders) == 1)
    add("L6", "retention: days 2-10 penalty below +.01 where .85 or more is kept overnight and .67 or more "
        "across a session; above +.01 where .50 is kept overnight; same order of never-fitted, refit 20 and "
        "top-up 20 (days 2-20) in all nine pairs", ok,
        "kept well: " + " ".join(f"{r['penalty']['d2_10']['mean']:+.4f}" for r in good) + "; half lost overnight: "
        + " ".join(f"{r['penalty']['d2_10']['mean']:+.4f}" for r in bad) + f"; orders seen: {sorted(orders)}")
    cells = [b for b in o["bill"] if b["block"] >= 2]
    gaps = [abs(b["refitMinusTopup"]["mean"] - b["s6"]) for b in cells]
    worst = cells[int(np.argmax(gaps))]
    half = [b for b in o["bill"] if b["offset"] == 0.8 and b["block"] in (20, 40)]
    add("L7", "the bill: user not learning in the block, refit minus top-up at the same block within .008 of S6 "
        "in every cell with a block of 2 or more; user learning, refit minus frozen at offset .8 and blocks 20 and "
        "40 has its interval below half of S6",
        max(gaps) <= 0.008 and all(b["learnMinusFrozen"]["hi"] < 0.5 * b["s6"] for b in half),
        f"largest gap {max(gaps):.4f} (offset {worst['offset']}, block {worst['block']}: "
        f"{worst['refitMinusTopup']['mean']:.4f} against S6 {worst['s6']:.4f}); learning: "
        + " ".join(f"{b['learnMinusFrozen']['mean']:+.4f}+-{b['learnMinusFrozen']['half']:.4f} against half of S6 "
                   f"{0.5 * b['s6']:.4f}" for b in half))
    a = o["policyDiffs"]["detectRefit20MinusFrozen"]["d2_10"]
    b1 = o["policyDiffs"]["detectRefit20MinusTopup"]["d2_20"]
    b2 = o["policyDiffs"]["detectTopupMinusTopup"]["d2_20"]
    add("L8", "detector: with a 20-trial refit minus frozen, days 2-10, interval inside (-.005, +.01); detector "
        "minus top-up, days 2-20, each form, interval inside (-.01, +.01)",
        inside(a, -0.005, 0.01) and inside(b1, -0.01, 0.01) and inside(b2, -0.01, 0.01),
        f"{a['mean']:+.4f}+-{a['half']:.4f}; refit form {b1['mean']:+.4f}+-{b1['half']:.4f}; "
        f"top-up form {b2['mean']:+.4f}+-{b2['half']:.4f}")
    r = o["rates"]
    s3 = [abs(x["spread"] / x["formula"] - 1) for x in r["shared"] if x["eta"] <= 1.8]
    ind = [abs(x["spread"] / x["formula"] - 1) for x in r["independent"]]
    forget = [x for x in r["forgetting"] if x["rho"] == 0.9][0]
    add("L9", "rates: S3 within 3 % for eta up to 1.8; independent readings within 3 % of their formula at three "
        "pairs; rho = .9 with 1.5 + .45 passes one million",
        max(s3) <= 0.03 and max(ind) <= 0.03 and forget["passed"] is not None,
        f"largest gap to S3 {100 * max(s3):.2f} %; independent {100 * max(ind):.2f} %; passed at trial {forget['passed']}")
    st = o["stops"]
    best = lambda rows: st["blocks"][int(np.argmin([x["mean"] for x in rows]))]
    b2, bq, bs = best(st["allowance2"]), best(st["allowanceQuarter"]), best(st["slope"])
    two = st["slope"][st["blocks"].index(2)]["mean"]
    add("L10", "where the toy stops: best refit block 2 or less at allowance 2; 5 or 10 at allowance .25; 5 to "
        "20 with the slope, where a block of 2 is worse than never touching",
        b2 <= 2 and bq in (5, 10) and 5 <= bs <= 20 and two > st["slopeNever"]["mean"],
        f"best blocks {b2}, {bq}, {bs}; slope toy: block of 2 gives {two:.4f}, never touching "
        f"{st['slopeNever']['mean']:.4f}")
    return L


def f3(x):
    return f"{x:.3f}"


def pm(st, digits=4):
    return f"{st['mean']:+.{digits}f} +-{st['half']:.{digits}f}"


def report(o):
    p = print
    p("Every number below is a simulation of ours (the thumb and the keyboard). Share of wrong letters;")
    p("200 runs a cell; +- is the half-width of a 95 % t interval over the runs.\n")
    p("E4, E5  An offset the fit did not remove: .80 minus .20, both never fitted (paired)")
    p(f"{'allowance':>10} {'day 1':>18} {'days 2-10':>18} {'days 11-20':>18} {'median':>8} {'runs above .5 (offset .80)':>28}")
    for r in o["offsets"]:
        q = r["penalty"]
        p(f"{('none' if r['allowance'] is None else r['allowance']):>10} {pm(q['d1']):>18} {pm(q['d2_10']):>18} "
          f"{pm(q['d11_20']):>18} {q['d11_20']['median']:>+8.4f} {r['large']['d11_20']['above']:>28.3f}")
    p("\nE11  One day: never-fitted devices, no drift, no change")
    p(f"{'offset':>8} {'day 1':>16} {'day 2':>8} {'day 5':>8}")
    for r in o["oneDay"]:
        p(f"{r['offset']:>8.2f} {r['day1']['mean']:>8.4f}+-{r['day1']['half']:.4f} {r['day2']:>8.4f} {r['day5']:>8.4f}")
    p("\nE1  The cliff and the carrying charge: one change on day 11, no drift; days 11-20")
    p(f"{'allowance':>9} {'change':>7} {'frozen':>7} {'median':>7} {'>.5':>5} {'top-up':>7} {'slow':>7} {'det/top':>8} "
      f"{'det/refit':>10} {'frozen - top-up':>18}")
    for r in o["cliff"]:
        p(f"{r['allowance']:>9.1f} {r['change']:>7.1f} {r['frozen']['mean']:>7.3f} {r['frozen']['median']:>7.3f} "
          f"{r['frozen']['above']:>5.2f} {r['topup']['mean']:>7.3f} {r['slow']['mean']:>7.3f} "
          f"{r['detect_topup']['mean']:>8.3f} {r['detect_refit']['mean']:>10.3f} {pm(r['frozenMinusTopup']):>18}")
    p("\nE2  The bill of a refit on a schedule, days 2-10")
    p(f"{'offset':>7} {'block':>6} {'S6':>7} {'refit - top-up':>18} {'refit - frozen':>18} {'user learns in the block: refit - frozen':>42}")
    for b in o["bill"]:
        p(f"{b['offset']:>7.1f} {b['block']:>6d} {b['s6']:>7.4f} {pm(b['refitMinusTopup']):>18} "
          f"{pm(b['refitMinusFrozen']):>18} {pm(b['learnMinusFrozen']):>42}")
    r = o["rates"]
    p("\nE3  Two learners alone (linear loop)")
    p("  shared error, nothing forgotten: eta, spread of m from the loop, sigma*sqrt(eta/(2-eta))")
    for x in r["shared"]:
        p(f"    {x['eta']:.2f}  {x['spread']:.4f}  {x['formula']:.4f}")
    p("  independent readings: eta_u, eta_w, spread, its formula, the shared-error formula")
    for x in r["independent"]:
        p(f"    {x['eta_u']:.1f} {x['eta_w']:.1f}  {x['spread']:.4f}  {x['formula']:.4f}  {x['sharedFormula']:.4f}")
    p("  a share rho kept each trial, rates 1.5 + .45: rho, 2*eta_u/(1+rho) + eta_w, first trial past one million, largest |m|")
    for x in r["forgetting"]:
        p(f"    {x['rho']:.1f}  {x['condition']:.4f}  {x['passed']}  {x['largest']:.3g}")
    p("  a ceiling on the user, rates .9 + 1.3: allowance, spread, largest |m|, first trial past one million")
    for x in r["ceiling"]:
        p(f"    {x['allowance']}  {x['spread'] if x['spread'] is None else round(x['spread'], 2)}  {x['largest']:.3g}  {x['passed']}")
    p("  a drifting target (step .03 a trial), device alone: eta_w, spread, formula")
    for x in r["drift"]:
        p(f"    {x['eta_w']:.2f}  {x['spread']:.4f}  {x['formula']:.4f}")
    p(f"  remainder a forgetting user leaves under a frozen device, offset .8: {r['remainder']['value']:.4f}")
    p("\nE6  The policies, worked case (offset .80, drift .05, change +1.5 on day 11, allowance 2)")
    p(f"{'policy':58} {'day 1':>6} {'d 2-10':>7} {'day 11':>7} {'d 11-20':>8} {'median':>7} {'d 2-20':>7} {'fires':>6}")
    for key, r_ in o["policies"].items():
        extra = {k: v for k, v in r_["cell"].items() if k != "arm"}
        label = r_["label"] + (f" {extra}" if key.endswith("Best") else "")
        p(f"{label[:58]:58} {r_['d1']['mean']:>6.3f} {r_['d2_10']['mean']:>7.4f} {r_['d11']['mean']:>7.3f} "
          f"{r_['d11_20']['mean']:>8.4f} {r_['d11_20']['median']:>7.4f} {r_['d2_20']['mean']:>7.4f} {r_['fires']:>6.1f}")
    for key, d in o["policyDiffs"].items():
        p(f"  {key:28} days 2-10 {pm(d['d2_10'])}   days 11-20 {pm(d['d11_20'])}   days 2-20 {pm(d['d2_20'])}")
    p("  each arm along its list on the choosing seed (mean over days 2-20):")
    for name, rows in o["lists"].items():
        p(f"    {name}: " + "  ".join(
            "/".join(str(v) for k, v in row["cell"].items() if k in ("block", "share", "eta_w", "threshold"))
            + f"={row['days2to20']:.4f}" for row in rows))
    p("\nE7  A second world: the offset moves as a sine (amplitude 1.0, period 8 days), days 2-20")
    for key, st in o["sine"].items():
        p(f"  {o['policies'][key]['label'][:58]:58} {st['mean']:.4f}")
    p("\nE8  Retention picked otherwise: penalty of offset .80 over .20 (never fitted), and arms at offset .80, days 2-20")
    p(f"{'session':>8} {'night':>6} {'day 1':>8} {'days 2-10':>18} {'days 11-20':>18} | never frozen refit20 topup20 slow | order")
    for r_ in o["retention"]:
        q = r_["penalty"]
        p(f"{r_['keepSession']:>8.2f} {r_['keepNight']:>6.2f} {q['d1']['mean']:>+8.4f} {pm(q['d2_10']):>18} "
          f"{pm(q['d11_20']):>18} | " + " ".join(f"{r_['arms'][a]['mean']:.3f}" for a in ("never", "frozen", "refit", "topup", "slow"))
          + " | " + " < ".join(r_["order5"]))
    st = o["stops"]
    p("\nE10  Where the toy stops: a refit every day along its blocks, offset .80, no change, days 2-20")
    p("  block:                       " + " ".join(f"{b:>6d}" for b in st["blocks"]))
    p("  one number, allowance 2:     " + " ".join(f"{x['mean']:>6.3f}" for x in st["allowance2"]))
    p("  one number, allowance .25:   " + " ".join(f"{x['mean']:>6.3f}" for x in st["allowanceQuarter"]))
    p("  offset and a slope of .10:   " + " ".join(f"{x['mean']:>6.3f}" for x in st["slope"]))
    p(f"  slope toy: never touched {st['slopeNever']['mean']:.3f}; slow nudge on both numbers {st['slopeSlow']['mean']:.3f}; "
      f"top-up at 10 {st['slopeTopup10']['mean']:.3f}, at 40 {st['slopeTopup40']['mean']:.3f}")
    p("\nSUCCESS LINES, fixed before the final seeds were opened")
    for line in o["lines"]:
        p(f"  {line['id']:4} {'YES' if line['pass'] else 'FAILED'}  {line['text']}")
        p(f"       {line['numbers']}")
    p(f"\n  {sum(l['pass'] for l in o['lines'])} of {len(o['lines'])} lines hold")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    report(summary())
