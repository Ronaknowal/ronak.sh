"""The final runs of the lesson "Biopotential Amplifiers, Analog Front Ends and ADC Design".

Ten simulated worlds (3801-3810), each 10 s of one electrode whose standing offset jumps.
Every front end of section 9 sees the same worlds; the lines L1-L13 were written down before
this program was first run, and a line that fails is printed as failed.

    python finals.py            -> finals.txt (this output) and finals.json (every digit)
"""
import json
import sys
import time
import numpy as np
from scipy import signal, stats
import world as W
import frontend as F

WORLDS = list(range(3801, 3811))
HI = 6000.0                       # top of the detector's band, Hz
t0 = time.process_time()


def near(a, b, tol):
    """For each element of a: is some element of the sorted array b within tol?  (world.near fails
    when b holds exactly one element, which a clipped trace can produce; this is the same lookup.)"""
    if len(b) == 0:
        return np.zeros(len(a), bool)
    j = np.clip(np.searchsorted(b, a), 0, len(b) - 1)
    jm = np.clip(j - 1, 0, len(b) - 1)
    return np.minimum(np.abs(b[j] - a), np.abs(b[jm] - a)) <= tol


def score(samples, cells, level=None):
    """world.score with the lookup above: N3's band, threshold and dead time, detections within 0.8 ms."""
    bp = W.band(samples, 30000, W.BAND[0], HI)
    thr = W.threshold(bp) if level is None else level
    det = np.sort(W.detect(bp, thr, 30000) * (W.FS / 30000))
    tol = W.TOL * W.FS
    hits = np.array([near(tr, det, tol).mean() for _, _, _, tr in cells])
    every = np.sort(np.concatenate([tr for _, _, _, tr in cells]))
    other = float((~near(det, every, tol)).sum() / W.DUR)
    return {"hits": hits.tolist(), "other": other, "threshold": float(thr)}


def ac(e, f_l, reset=False, span=F.SPAN_AC, delay=0.0):
    y, n = F.ac_chain(e, f_l, reset, span, delay)
    s, clipped = F.record_ac(y, span)
    return s, clipped, n, y


def one_world(world):
    x, art, cells = W.world(world)
    base = x.astype(np.float64) + art
    out = {"cells": [[c[0], c[1], c[2]] for c in cells], "arms": {}, "events": [], "rule_share": {}}
    rng = lambda k: np.random.default_rng(10_000 + world + 1000 * k)
    off4, jumps4 = F.offsets(rng(0))
    e4 = base + off4 * 1000.0
    quiet = base + F.V0 * 1000.0
    out["jumps"] = [d for _, d in jumps4]

    def put(name, s, clipped, n=0, ref=None):
        own = score(s, cells)
        rec = {"own": own, "clipped": clipped, "resets": n}
        if ref is not None:
            rec["shared"] = score(s, cells, ref)
        out["arms"][name] = rec

    s, c, n, _ = ac(quiet, 0.1)
    put("reference", s, c)
    ref = out["arms"]["reference"]["own"]["threshold"]
    out["arms"]["reference"]["shared"] = out["arms"]["reference"]["own"]
    for f_l in [0.1, 1.0, 10.0, 300.0]:
        for reset in [False, True]:
            s, c, n, y = ac(e4, f_l, reset)
            put(f"AC {f_l:g} Hz{' reset' if reset else ''}", s, c, n, ref)
            if not reset and f_l in (0.1, 1.0, 10.0):
                starts = [i for i, _ in jumps4] + [W.N]
                pred_total = 0.0
                for j, (i, d) in enumerate(jumps4):
                    k0 = i + int(1e-3 * F.FS)
                    step = abs(y[k0]) / 1000.0
                    pred = F.recovery_rule(step, f_l)
                    seg = np.abs(y[k0:starts[j + 1]]) > F.SPAN_AC * 1000
                    last = (np.flatnonzero(seg)[-1] + 1) / F.FS if seg.any() else 0.0
                    censored = bool(seg.any() and seg[-1])
                    out["events"].append({"f_l": f_l, "jump": d, "step": step, "sim": last, "rule": pred, "censored": censored})
                    pred_total += min(pred, (starts[j + 1] - k0) / F.FS)
                out["rule_share"][f"{f_l:g}"] = {"rule": pred_total / W.DUR, "sim": c}
    for f_l in [0.1, 1.0]:
        s, c, n, _ = ac(e4, f_l, True, delay=0.010)
        put(f"AC {f_l:g} Hz reset 10 ms late", s, c, n, ref)
    for span in [20.0, 50.0, 100.0]:
        s, c, n, _ = ac(e4, 0.1, False, span)
        put(f"AC 0.1 Hz span {span:g} mV", s, c, n, ref)
    s, c, n, _ = ac(quiet, 300.0)
    put("AC 300 Hz no jumps", s, c, n, ref)
    for span, bits in [(200.0, 12), (200.0, 14), (200.0, 16), (200.0, 20), (100.0, 16), (400.0, 16)]:
        s, c = F.record_dc(e4, span, bits)
        put(f"DC {span:g} mV {bits} bits", s, c, 0, ref)
    s, c = F.record_dc(e4, F.SPAN_AC, 16)
    put("DC at the AC gain", s, c, 0, ref)
    for label, kw in [("1 jump", dict(k=1)), ("10 jumps", dict(k=10)), ("10 mV jumps", dict(fixed=10.0)), ("50 mV jumps", dict(fixed=50.0))]:
        off, _ = F.offsets(rng(1 + ["1 jump", "10 jumps", "10 mV jumps", "50 mV jumps"].index(label)), **kw)
        e = base + off * 1000.0
        for f_l in [0.1, 1.0]:
            for reset in [False, True]:
                s, c, n, _ = ac(e, f_l, reset)
                put(f"{label}: AC {f_l:g} Hz{' reset' if reset else ''}", s, c, n, ref)
    # floors with no cells: tissue and salt water, the standing offset only
    floors = {}
    for place, saline in [("tissue", False), ("saline", True)]:
        xn, artn, _ = W.world(world, near=False, saline=saline)
        en = xn.astype(np.float64) + F.V0 * 1000.0
        row = {}
        for bits in [14, 16, 20]:
            s, _ = F.record_dc(en, 200.0, bits)
            row[f"DC 200 mV {bits} bits"] = float(np.std(W.band(s - s.mean(), 30000, 300.0, HI)))
        y, _ = F.ac_chain(en, 0.1)
        s, _ = F.record_ac(y)
        row["AC 16 bits"] = float(np.std(W.band(s - s.mean(), 30000, 300.0, HI)))
        floors[place] = row
    out["floors"] = floors
    return out


def template_check():
    """N3's spike at three widths, 100 uV deep, through the reference chain's high-pass (0.1 Hz)
    and through a 300 Hz one, then the detector's band: depth of the band-passed trough."""
    rows = {}
    for w in [0.35, 0.6, 0.9]:
        tp = W.template(w)
        pad = np.zeros(int(0.2 * W.FS))
        v = np.concatenate([pad, 100.0 * tp, pad])
        depth = {}
        for f_l in [0.1, 300.0]:
            b, a = F.highpass(f_l)
            y = signal.lfilter(b, a, v)
            bp = W.band(y, W.FS, 300.0, HI)
            depth[f"{f_l:g}"] = float(-bp.min())
        rows[f"{w}"] = {"ttp": W.trough_to_peak_ms(w), "depth_ref": depth["0.1"], "depth_300": depth["300"],
                        "ratio": depth["300"] / depth["0.1"]}
    return rows


def interval(values):
    v = np.asarray(values, float)
    m, s = v.mean(), v.std(ddof=1) / np.sqrt(len(v))
    h = stats.t.ppf(0.975, len(v) - 1) * s
    return {"mean": float(m), "low": float(m - h), "high": float(m + h), "median": float(np.median(v)), "each": v.tolist()}


def main():
    worlds = [int(a) for a in sys.argv[1:]] or WORLDS
    runs = {w: one_world(w) for w in worlds}
    arms = list(runs[worlds[0]]["arms"])
    groups = {"module": lambda c: c[1] >= 0.33, "extension": lambda c: c[1] < 0.33}
    summary = {}
    for arm in arms:
        rec = {}
        for g, test in groups.items():
            for kind in ["own", "shared"]:
                diffs, levels = [], []
                for w in worlds:
                    r = runs[w]
                    keep = np.array([test(c) for c in r["cells"]])
                    h = np.array(r["arms"][arm][kind]["hits"])[keep].mean()
                    h0 = np.array(r["arms"]["reference"]["shared"]["hits"])[keep].mean()
                    diffs.append(h - h0)
                    levels.append(h)
                rec[f"{g}_{kind}"] = {"diff": interval(diffs), "level": interval(levels)}
        rec["clipped"] = interval([runs[w]["arms"][arm]["clipped"] for w in worlds])
        rec["other_own"] = interval([runs[w]["arms"][arm]["own"]["other"] for w in worlds])
        rec["other_shared"] = interval([runs[w]["arms"][arm].get("shared", runs[w]["arms"][arm]["own"])["other"] for w in worlds])
        rec["threshold"] = interval([runs[w]["arms"][arm]["own"]["threshold"] for w in worlds])
        rec["threshold_rel"] = interval([runs[w]["arms"][arm]["own"]["threshold"] / runs[w]["arms"]["reference"]["own"]["threshold"] - 1 for w in worlds])
        summary[arm] = rec
    events = [e | {"world": w} for w in worlds for e in runs[w]["events"]]
    floors = {p: {k: interval([runs[w]["floors"][p][k] for w in worlds]) for k in runs[worlds[0]]["floors"][p]} for p in ["tissue", "saline"]}
    rise = {p: interval([runs[w]["floors"][p]["DC 200 mV 16 bits"] / runs[w]["floors"][p]["DC 200 mV 20 bits"] - 1 for w in worlds]) for p in ["tissue", "saline"]}
    tc = template_check()
    # loss by width in the 300 Hz control (shared threshold), per cell over all worlds
    width_loss = {}
    for name, lo, hi in [("narrower than 0.33 ms", 0, 0.33), ("0.33 to 0.6 ms", 0.33, 0.6), ("0.6 ms or more", 0.6, 9)]:
        d = []
        for w in worlds:
            r = runs[w]
            for j, c in enumerate(r["cells"]):
                if lo <= c[1] < hi:
                    d.append(r["arms"]["AC 300 Hz no jumps"]["shared"]["hits"][j] - r["arms"]["reference"]["shared"]["hits"][j])
        width_loss[name] = {"mean": float(np.mean(d)), "cells": len(d)}

    S = lambda arm, g="module", k="shared": summary[arm][f"{g}_{k}"]["diff"]
    unc = [e for e in events if e["f_l"] in (1.0, 10.0) and not e["censored"] and e["rule"] > 0]
    gap = max(abs(e["sim"] - e["rule"]) / e["rule"] for e in unc)
    share_gap = max(abs(runs[w]["rule_share"]["1"]["rule"] - runs[w]["rule_share"]["1"]["sim"]) / runs[w]["rule_share"]["1"]["sim"] for w in worlds)
    resets = [a for a in arms if a.startswith("AC") and a.endswith(" reset")]
    lines = [
        ("L1", "AC 0.1 Hz, 4 jumps: shared-threshold module hits - reference <= -0.10, interval below 0",
         S("AC 0.1 Hz")["mean"] <= -0.10 and S("AC 0.1 Hz")["high"] < 0, f"{S('AC 0.1 Hz')['mean']:+.3f} [{S('AC 0.1 Hz')['low']:+.3f}, {S('AC 0.1 Hz')['high']:+.3f}]"),
        ("L2", "reset at every corner: |mean difference| <= 0.01",
         all(abs(S(a)["mean"]) <= 0.01 for a in resets), ", ".join(f"{a}: {S(a)['mean']:+.4f}" for a in resets)),
        ("L3", "recovery rule within 3 % on every uncensored jump at f_L 1 and 10 Hz",
         gap <= 0.03, f"largest relative gap {gap:.4f} over {len(unc)} jumps"),
        ("L4", "AC 1 Hz blind share per world: rule within 10 % of the simulation",
         share_gap <= 0.10, f"largest relative gap {share_gap:.4f}"),
        ("L5", "DC 200 mV 16 bits: |difference| <= 0.02",
         abs(S("DC 200 mV 16 bits")["mean"]) <= 0.02, f"{S('DC 200 mV 16 bits')['mean']:+.4f}"),
        ("L6", "bits rule at its boundary: 14 bits own threshold > 10 % off; 16 bits within 6 %",
         abs(summary["DC 200 mV 14 bits"]["threshold_rel"]["mean"]) > 0.10 and abs(summary["DC 200 mV 16 bits"]["threshold_rel"]["mean"]) <= 0.06,
         f"14 bits {summary['DC 200 mV 14 bits']['threshold_rel']['mean']:+.4f}, 16 bits {summary['DC 200 mV 16 bits']['threshold_rel']['mean']:+.4f}"),
        ("L7", "12 bits: other detections >= 10 x the reference",
         summary["DC 200 mV 12 bits"]["other_own"]["mean"] >= 10 * max(summary["reference"]["other_own"]["mean"], 1e-9),
         f"{summary['DC 200 mV 12 bits']['other_own']['mean']:.2f} against {summary['reference']['other_own']['mean']:.2f} per s"),
        ("L8", "turn the gain down to 50 mV: clipped <= 1 % and |difference| <= 0.02",
         summary["AC 0.1 Hz span 50 mV"]["clipped"]["mean"] <= 0.01 and abs(S("AC 0.1 Hz span 50 mV")["mean"]) <= 0.02,
         f"clipped {summary['AC 0.1 Hz span 50 mV']['clipped']['mean']*100:.3f} %, difference {S('AC 0.1 Hz span 50 mV')['mean']:+.4f}"),
        ("L9", "AC 300 Hz without jumps loses >= 0.03",
         S("AC 300 Hz no jumps")["mean"] <= -0.03, f"{S('AC 300 Hz no jumps')['mean']:+.4f}"),
        ("L10", "floor rise of 16 over 20 bits at 200 mV: saline >= 5 %, tissue < 1 %",
         rise["saline"]["mean"] >= 0.05 and rise["tissue"]["mean"] < 0.01, f"saline {rise['saline']['mean']*100:+.2f} %, tissue {rise['tissue']['mean']*100:+.3f} %"),
        ("L11", "jump rate: AC 0.1 Hz loss grows 1 < 4 < 10 jumps; reset within 0.01 at every rate",
         S("1 jump: AC 0.1 Hz")["mean"] > S("AC 0.1 Hz")["mean"] > S("10 jumps: AC 0.1 Hz")["mean"]
         and all(abs(S(a)["mean"]) <= 0.01 for a in ["1 jump: AC 0.1 Hz reset", "10 jumps: AC 0.1 Hz reset", "1 jump: AC 1 Hz reset", "10 jumps: AC 1 Hz reset"]),
         f"1: {S('1 jump: AC 0.1 Hz')['mean']:+.3f}, 4: {S('AC 0.1 Hz')['mean']:+.3f}, 10: {S('10 jumps: AC 0.1 Hz')['mean']:+.3f}"),
        ("L12", "jump size: AC 0.1 Hz loss larger at 50 mV than at 10 mV; reset within 0.01 at both",
         S("50 mV jumps: AC 0.1 Hz")["mean"] < S("10 mV jumps: AC 0.1 Hz")["mean"]
         and all(abs(S(a)["mean"]) <= 0.01 for a in ["10 mV jumps: AC 0.1 Hz reset", "50 mV jumps: AC 0.1 Hz reset", "10 mV jumps: AC 1 Hz reset", "50 mV jumps: AC 1 Hz reset"]),
         f"10 mV: {S('10 mV jumps: AC 0.1 Hz')['mean']:+.3f}, 50 mV: {S('50 mV jumps: AC 0.1 Hz')['mean']:+.3f}"),
        ("L13", "300 Hz cause: trough loss larger for broader cells, and the control's hit loss broad > narrow",
         tc["0.9"]["ratio"] < tc["0.35"]["ratio"] and width_loss["0.6 ms or more"]["mean"] < width_loss["narrower than 0.33 ms"]["mean"],
         f"trough kept {tc['0.35']['ratio']:.3f} / {tc['0.6']['ratio']:.3f} / {tc['0.9']['ratio']:.3f}; hit loss narrow {width_loss['narrower than 0.33 ms']['mean']:+.4f}, broad {width_loss['0.6 ms or more']['mean']:+.4f}"),
    ]
    result = {"worlds": worlds, "summary": summary, "events": events, "floors": floors, "floor_rise": rise,
              "template": tc, "width_loss": width_loss, "rule_share": {w: runs[w]["rule_share"] for w in worlds},
              "jumps": {w: runs[w]["jumps"] for w in worlds},
              "lines": [{"line": a, "text": b, "passed": bool(c), "value": d} for a, b, c, d in lines],
              "process_seconds": time.process_time() - t0}
    if len(worlds) == len(WORLDS):
        with open("finals.json", "w", encoding="utf-8") as fh:
            json.dump(result, fh, indent=1)
    sys.stdout.reconfigure(encoding="utf-8")
    print(f"worlds {worlds[0]}-{worlds[-1]}; module-range hits at the reference's threshold, minus the reference, mean [95 % t interval]")
    for arm in arms:
        d = S(arm)
        print(f"  {arm:34s} {d['mean']:+.3f} [{d['low']:+.3f}, {d['high']:+.3f}]  clipped {summary[arm]['clipped']['mean']*100:6.2f} %  "
              f"other {summary[arm]['other_own']['mean']:6.2f}/s (shared {summary[arm]['other_shared']['mean']:6.2f})  thr {summary[arm]['threshold']['mean']:5.1f} uV")
    print("template check (trough depth after the band, 300 Hz over reference):",
          ", ".join(f"{tc[k]['ttp']:.3f} ms {tc[k]['ratio']:.3f}" for k in tc))
    print("300 Hz control, loss by trough-to-peak:", ", ".join(f"{k} {v['mean']:+.4f} ({v['cells']} cells)" for k, v in width_loss.items()))
    print("floors (uV r.m.s., 300-6000 Hz):", {p: {k: round(v['mean'], 3) for k, v in floors[p].items()} for p in floors})
    for l in result["lines"]:
        print(f"{l['line']:4s} {'passed' if l['passed'] else 'FAILED'}  {l['text']}  ->  {l['value']}")
    print(f"processor time {result['process_seconds']:.1f} s")


if __name__ == "__main__":
    main()
