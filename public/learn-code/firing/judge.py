"""Reads the saved results of finals.py, scores every rule and form, and judges the seven lines
written down before the finals were run. Writes judge.json."""
import json
import sys

import numpy as np

from hhlib import Interneuron, Squid, knee

sys.stdout.reconfigure(encoding="utf-8")
MODELS = {"S": Squid(6.3), "W": Interneuron()}
SHIFTS_N, DIV_N = 1201, 601


def load(name):
    return json.load(open(name))


def rms(pred, truth):
    """r.m.s. error (Hz) over currents where the truth or the prediction fires; NaN predictions dropped."""
    ok = ~np.isnan(pred) & ((pred > 0) | (truth > 0))
    return float(np.sqrt(np.mean((pred[ok] - truth[ok]) ** 2))), int(np.sum(np.isnan(pred)))


def shapes(I, f0, truth):
    F0 = lambda x: np.interp(x, I, f0, left=0.0, right=np.nan)
    shift_list = np.linspace(0.0, I.max(), SHIFTS_N)
    div_list = np.linspace(1.0, 4.0, DIV_N)
    sub = min((rms(F0(I - s), truth)[0], s) for s in shift_list)
    dcur = min((rms(F0(I / a), truth)[0], a) for a in div_list)
    drate = min((rms(f0 / d, truth)[0], d) for d in div_list)
    ends = dict(shift=sub[1] in (shift_list[0], shift_list[-1]), divide_current=dcur[1] in (div_list[0], div_list[-1]),
                divide_rate=drate[1] in (div_list[0], div_list[-1]))
    return dict(shift=sub, divide_current=dcur, divide_rate=drate, at_list_end=ends)


def score(key, cond):
    M = MODELS[key]
    steady = load(f"finals-{key}-steady.json")
    if cond == "steady":
        runs = [steady]
    else:
        runs = [load(f"finals-{key}-{cond}-{p}.json") for p in (1001, 1002)]
    I = np.array(steady["I"])
    gc = np.array(steady["gc"])
    rate = np.mean([np.array(r["rate"]) for r in runs], axis=0)
    meanV = np.mean([np.array(r["mean_V"]) for r in runs], axis=0)
    lif = np.mean([np.array(r["lif_rate"]) for r in runs], axis=0)
    f0, v0 = rate[0], meanV[0]
    g0, vrest = steady["g0_slope"], steady["rest"]
    f0_steady = np.array(steady["rate"])[0]
    I_rh = float(I[np.argmax(f0_steady > 0)])
    theta = vrest + I_rh / g0
    F0 = lambda x: np.interp(x, I, f0, left=0.0, right=np.nan)
    k0 = knee(M)
    res = dict(theta=theta, I_rh=I_rh, knee=k0, shunts={})
    for j in range(1, len(gc)):
        g = gc[j]
        truth = rate[j]
        kj = knee(M, gc=g, Ec=vrest)
        iv_shift = None if (k0 is None or kj is None) else kj[0] - k0[0]
        rules = {
            "ignore the shunt": f0,
            "divide the current": F0(I * g0 / (g0 + g)),
            "divide the rate": f0 * g0 / (g0 + g),
            "subtract at the mark": F0(I - g * (theta - vrest)),
            "subtract at the mean voltage": F0(I - g * (v0 - vrest)),
            "the I-V rule": F0(I - iv_shift) if iv_shift is not None else np.full_like(I, np.nan),
            "LIF fitted": lif[j],
        }
        sc = {k: rms(v, truth) for k, v in rules.items()}
        if iv_shift is None:
            sc["the I-V rule"] = None
        sh = shapes(I, f0, truth)
        lsh = shapes(I, lif[0], lif[j])
        res["shunts"][str(steady["shunts_gL"][j])] = dict(
            gc=g, rules=sc, forms=sh, lif_own_forms=lsh, iv_shift=iv_shift,
            implied_shift_per_gc_mV=sh["shift"][1] / g,
            per_path=[{k: rms(v, np.array(r["rate"])[j])[0] for k, v in {
                "shift": F0(I - sh["shift"][1]), "divide the rate": f0 / sh["divide_rate"][1]}.items()} for r in runs])
    return res


out = {}
for key in ("S", "W"):
    for cond in ("steady", "noise2", "noise4"):
        out[f"{key}-{cond}"] = score(key, cond)
        r = out[f"{key}-{cond}"]
        print(f"== {MODELS[key].name}, {cond}: mark {r['theta']:.2f} mV (first firing current {r['I_rh']}), knee {r['knee']}")
        for s, v in r["shunts"].items():
            fm = v["forms"]
            print(f"  shunt {s} x g_L: best shift {fm['shift'][0]:.2f} Hz (dial {fm['shift'][1]:.3f} uA/cm2, "
                  f"{v['implied_shift_per_gc_mV']:.1f} mV x g_c), divide current {fm['divide_current'][0]:.2f}, "
                  f"divide rate {fm['divide_rate'][0]:.2f}; dial at a list end: {fm['at_list_end']}")
            print("     rules: " + "; ".join(f"{k} {'does not apply' if x is None else f'{x[0]:.2f}'}"
                                            + ("" if x is None or not x[1] else f" ({x[1]} dropped)") for k, x in v["rules"].items()))
            lf = v["lif_own_forms"]
            print(f"     the fitted integrator's own curves: shift {lf['shift'][0]:.2f}, divide current "
                  f"{lf['divide_current'][0]:.2f}, divide rate {lf['divide_rate'][0]:.2f}")

# the lines
lines = {}
S0, W0, S4 = out["S-steady"]["shunts"], out["W-steady"]["shunts"], out["S-noise4"]["shunts"]
ratio = lambda v: v["forms"]["shift"][0] / min(v["forms"]["divide_current"][0], v["forms"]["divide_rate"][0])
lines["L1"] = all(ratio(v) < 0.5 for d in (S0, W0) for v in d.values())
lines["L2"] = all(ratio(S4[s]) > ratio(S0[s]) for s in S0)
lines["L3"] = all(v["rules"]["the I-V rule"][0] < 0.5 * v["rules"]["divide the current"][0]
                  and v["rules"]["the I-V rule"][0] < 0.5 * v["rules"]["divide the rate"][0]
                  and v["rules"]["the I-V rule"][0] < v["rules"]["subtract at the mark"][0] for v in W0.values())
told = ["ignore the shunt", "divide the current", "divide the rate", "subtract at the mark", "subtract at the mean voltage"]
lines["L4"] = all(v["rules"]["LIF fitted"][0] < min(v["rules"][k][0] for k in told) for v in S0.values())
lines["L5"] = all(v["rules"]["LIF fitted"][0] > v["rules"]["the I-V rule"][0] for v in W0.values())

# L6: half step, on the currents it was run at (every fourth), rules from the full-step curve
half = {}
ok6 = True
for key in ("S", "W"):
    full, hf = load(f"finals-{key}-steady.json"), load(f"finals-{key}-half.json")
    I = np.array(full["I"]); sub = np.isin(np.round(I, 6), np.round(np.array(hf["I"]), 6))
    rf, rh = np.array(full["rate"])[:, sub], np.array(hf["rate"])
    sc = out[f"{key}-steady"]
    diffs, orders = [], []
    for j, s in enumerate(list(sc["shunts"].keys()), 1):
        f0 = np.array(full["rate"])[0]
        F0 = lambda x: np.interp(x, I, f0, left=0.0, right=np.nan)
        g, g0, vr = full["gc"][j], full["g0_slope"], full["rest"]
        preds = {"ignore": f0, "divide the current": F0(I * g0 / (g0 + g)), "divide the rate": f0 * g0 / (g0 + g),
                 "subtract at the mark": F0(I - g * (sc["theta"] - vr)), "LIF fitted": np.array(full["lif_rate"])[j]}
        if sc["shunts"][s]["iv_shift"] is not None:
            preds["the I-V rule"] = F0(I - sc["shunts"][s]["iv_shift"])
        e_full = {k: rms(p[sub], rf[j])[0] for k, p in preds.items()}
        e_half = {k: rms(p[sub], rh[j])[0] for k, p in preds.items()}
        d = max(abs(e_full[k] - e_half[k]) for k in preds)
        diffs.append(d)
        order_same = sorted(e_full, key=e_full.get) == sorted(e_half, key=e_half.get)
        orders.append(order_same)
        ok6 = ok6 and d < 0.3 and order_same
    half[key] = dict(order_unchanged=orders, max_error_change=max(diffs), max_rate_change=float(np.max(np.abs(rf - rh))), n_currents=int(sub.sum()))
lines["L6"] = ok6

# L7: the simulated integrator against its exact formula (steady, both fits)
l7 = {key: float(np.max(np.abs(np.array(load(f"finals-{key}-steady.json")["lif_rate"])
                             - np.array(load(f"finals-{key}-steady.json")["lif_rate_exact"])))) for key in ("S", "W")}
lines["L7"] = all(v < 0.5 for v in l7.values())

out["lines"], out["half_step"], out["lif_exact_gap"] = lines, half, l7
out["cpu_s_finals"] = sum(load(n)["cpu_s"] for n in
                          [f"finals-{k}-{p}.json" for k in "SW" for p in
                           ("steady", "half", "noise2-1001", "noise2-1002", "noise4-1001", "noise4-1002")])
print("half step:", half)
print("simulated integrator against its formula, largest gap (Hz):", {k: round(v, 3) for k, v in l7.items()})
for k, v in lines.items():
    print(f"{k}: {'passed' if v else 'FAILED'}")
print(f"processor time of the twelve final parts: {out['cpu_s_finals']:.1f} s")
json.dump(out, open("judge.json", "w"), indent=1)
