"""python -B make_results.py [out-folder]

Builds, from the raw runs beside the programs (public/learn-code/signalling/runs/):

    finals.txt               every world of the finals and the success lines, judged
    signalling-results.js    the page's data module

Without an argument they are written to public/learn-code/signalling/finals.txt and
src/learn/data/signalling-results.js.  check_claims.py passes a temporary folder and
compares, so that nothing in the repository is rewritten by a check.
Nothing is rounded here.  The page rounds once, where it prints.
"""
import io
import json
import math
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "signalling")
RUNS = os.path.join(CODE, "runs")
T975 = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365}
SPREAD = list(range(3010, 3018))
KINDS = list(range(3010, 3014))
ARMS = ["limit_all", "limit_audible", "units", "depth_split", "bands+level", "bands", "crossings", "level", "random_split"]
med = statistics.median


def load(name):
    return json.load(open(os.path.join(RUNS, name), encoding="utf-8"))


def stats(v):
    """Median, mean and the 95 % t interval of the mean, over worlds."""
    n = len(v)
    m = sum(v) / n
    sd = math.sqrt(sum((x - m) ** 2 for x in v) / (n - 1)) if n > 1 else float("nan")
    half = T975[n - 1] * sd / math.sqrt(n) if n > 1 else float("nan")
    return dict(median=med(v), mean=m, half=half, lo=m - half, hi=m + half, min=min(v), max=max(v), worlds=v, n=n)


def build():
    sp = [load(f"world_{w}_spread_e16.json") for w in SPREAD]
    kind = {k: [load(f"world_{w}_{k}_e8.json") for w in KINDS] for k in ("aligned", "opposed")}
    exact = json.load(open(os.path.join(CODE, "exact.json"), encoding="utf-8"))
    frozen = json.load(open(os.path.join(CODE, "frozen.json"), encoding="utf-8"))
    R = dict(worlds=dict(spread=SPREAD, aligned=KINDS, opposed=KINDS), frozen=frozen, exact=exact,
             trials=sp[0]["trials"], sigmaBg=sp[0]["sigma_bg"], rStop=sp[0]["r_stop"])

    # ---- the sweep: for each count and arm, one value per world (the median over groups of electrodes)
    def per_world(runs, ne, arm, key, first=None):
        return [med(r["sweep"][str(ne)][arm][key][:first]) for r in runs]

    R["sweep"] = {str(ne): {a: stats(per_world(sp, ne, a, "r2")) for a in ARMS} for ne in (1, 2, 4, 8, 16)}
    # the cosine axis alone, in three kinds of world, on the same cells: electrodes 0-7 of worlds 3010-3013
    R["cosine"] = {}
    for ne, first in ((1, 8), (8, 1)):
        R["cosine"][str(ne)] = {
            "spread": {a: stats(per_world(sp[:4], ne, a, "cos", first)) for a in ARMS},
            **{k: {a: stats(per_world(kind[k], ne, a, "cos")) for a in ARMS} for k in kind}}

    # ---- line 1: sixteen electrodes
    def diff(a, b, ne, runs=sp, key="r2", first=None):
        x, y = per_world(runs, ne, a, key, first), per_world(runs, ne, b, key, first)
        return stats([p - q for p, q in zip(x, y)])

    L = {}
    pair = frozen["spread"]["pair"]["16"]
    u16, l16 = per_world(sp, 16, "units", "r2"), per_world(sp, 16, "level", "r2")
    L["1"] = dict(diff=diff("units", pair, 16), best=pair, bound=0.06, upper=0.10)
    L["1"]["holds"] = L["1"]["diff"]["median"] <= 0.06
    L["1"]["sortingPaysAt16"] = L["1"]["diff"]["hi"] > 0.10
    # the level against the units, three ways
    exchange = []
    for i, r in enumerate(sp):
        curve = [(ne, med(r["sweep"][str(ne)]["units"]["r2"])) for ne in (1, 2, 4, 8, 16)]
        x = None
        for (n0, s0), (n1, s1) in zip(curve, curve[1:]):
            if s0 <= l16[i] <= s1:
                x = 2 ** (math.log2(n0) + (l16[i] - s0) / (s1 - s0) * (math.log2(n1) - math.log2(n0)))
        exchange.append(x if x is not None else (1.0 if l16[i] < curve[0][1] else 16.0))
    L["1b"] = dict(share=stats([b / a for a, b in zip(u16, l16)]),
                   unexplained=stats([(1 - b) / (1 - a) for a, b in zip(u16, l16)]), exchange=stats(exchange),
                   bandsUnexplained=stats([(1 - b) / (1 - a) for a, b in zip(u16, per_world(sp, 16, pair, "r2"))]))
    for a in ("depth_split", "bands", "crossings", "level", "random_split", "limit_audible"):
        L["1"]["units_minus_" + a] = diff("units", a, 16)

    # ---- lines 2 and 3: one electrode
    def ahead(a, b):
        won = [x > y for r in sp for x, y in zip(r["sweep"]["1"][a]["r2"], r["sweep"]["1"][b]["r2"])]
        return sum(won), len(won)

    L["2"] = dict(diff=diff("units", "level", 1), ahead=ahead("units", "level"), aheadCrossings=ahead("units", "crossings"),
                  minusCrossings=diff("units", "crossings", 1), minusBest=diff("units", frozen["spread"]["pair"]["1"], 1),
                  aheadBest=ahead("units", frozen["spread"]["pair"]["1"]), bound=0.20)
    L["2"]["holds"] = L["2"]["diff"]["median"] >= 0.20 and L["2"]["ahead"][0] / L["2"]["ahead"][1] >= 0.9
    L["3"] = dict(diff=diff("units", "depth_split", 1), depthMinusLevel=diff("depth_split", "level", 1),
                  at16=diff("units", "depth_split", 16), depthMinusLevel16=diff("depth_split", "level", 16), bound=0.10)
    L["3"]["holds"] = L["3"]["diff"]["median"] <= 0.10
    u1, d1, l1 = (per_world(sp, 1, a, "r2") for a in ("units", "depth_split", "level"))
    L["3"]["shapeShare"] = stats([(u - d) / (u - l) for u, d, l in zip(u1, d1, l1)])   # of the units' lead over the level

    # ---- line 4: the crossing count on one electrode, cosine axis, three kinds of world
    c = {k: R["cosine"]["1"][k]["crossings"]["worlds"] for k in ("spread", "aligned", "opposed")}
    L["4a"] = dict(diff=stats([a - s for a, s in zip(c["aligned"], c["spread"])]), bound=0.20)
    L["4a"]["holds"] = L["4a"]["diff"]["median"] >= 0.20
    L["4b"] = dict(diff=stats([o - s for o, s in zip(c["opposed"], c["spread"])]), bound=0.10)
    L["4b"]["holds"] = abs(L["4b"]["diff"]["median"]) < 0.10
    for k in ("aligned", "opposed"):
        for a, b in (("level", "units"), ("bands+level", "units"), ("crossings", "units")):
            x, y = R["cosine"]["1"][k][a]["worlds"], R["cosine"]["1"][k][b]["worlds"]
            L[f"4_{k}_{a}_minus_{b}"] = stats([p - q for p, q in zip(x, y)])

    # ---- line 5: the refractory check, read from the simulation's record
    Q = {}
    for K in ("8", "16"):
        rows, per = [], []
        for w, r in zip(SPREAD, sp):
            units = [dict(u, world=w) for e in r["quality"] for u in e[K]]
            rows += units
            ok = [u for u in units if u["expected"] >= 5]
            imp = [u["short"] / u["expected"] for u in ok if u["purity"] < 0.5]
            pure = [u["short"] / u["expected"] for u in ok if u["purity"] >= 0.8]
            pool = lambda sel: (sum(u["short"] for u in sel) / max(sum(u["expected"] for u in sel), 1e-12)) if sel else None
            per.append(dict(world=w, units=len(units), enough=len(ok), impure=len(imp), pure=len(pure),
                            medianImpure=med(imp) if imp else None, medianPure=med(pure) if pure else None,
                            pooledImpure=pool([u for u in units if u["purity"] < 0.5]),
                            pooledPure=pool([u for u in units if u["purity"] >= 0.8])))
        both = [p for p in per if p["impure"] and p["pure"]]
        d = [p["medianImpure"] - p["medianPure"] for p in both]
        imp_all, pure_all = [u for u in rows if u["purity"] < 0.5], [u for u in rows if u["purity"] >= 0.8]
        under1 = lambda sel: sum(u["short"] / (u["n"] - 1) < 0.01 for u in sel) / len(sel)
        Q[K] = dict(perWorld=per, worldsWithBoth=len(both), diff=stats(d) if len(d) > 1 else None,
                    pooledDiff=stats([p["pooledImpure"] - p["pooledPure"] for p in per
                                      if p["pooledImpure"] is not None and p["pooledPure"] is not None]),
                    pooledImpure=stats([p["pooledImpure"] for p in per if p["pooledImpure"] is not None]),
                    pooledPure=stats([p["pooledPure"] for p in per if p["pooledPure"] is not None]),
                    units=len(rows), impure=len(imp_all), pure=len(pure_all),
                    enoughImpure=sum(u["expected"] >= 5 for u in imp_all), enoughPure=sum(u["expected"] >= 5 for u in pure_all),
                    enough=sum(u["expected"] >= 5 for u in rows),
                    under1Impure=under1(imp_all), under1Pure=under1(pure_all),
                    meanPurity=sum(u["purity"] for u in rows) / len(rows),
                    purityWorlds=stats([statistics.fmean(u["purity"] for u in rows if u["world"] == w) for w in SPREAD]),
                    split=statistics.fmean(x for r in sp for e in r["info"] for x in e["split"][K]),
                    dots=[[u["purity"], u["short"] / u["expected"], u["expected"]] for u in rows if u["expected"] >= 5])
        Q[K]["holds"] = bool(Q[K]["diff"] and Q[K]["diff"]["median"] >= 0.40)
    L["5"] = dict(bound=0.40, K8=Q["8"]["holds"], K16=Q["16"]["holds"])
    R["quality"] = Q

    # ---- line 6: audibility
    info = [e for r in sp for e in r["info"]]
    aud = [e["audible"] for e in info]
    share = lambda r, a, b: sum(e[a] for e in r["info"]) / sum(e[b] for e in r["info"])
    A = dict(audible=sorted(aud), median=med(aud), min=min(aud), max=max(aud),
             perWorld=stats([med(e["audible"] for e in r["info"]) for r in sp]),
             caught=stats([share(r, "caught_audible_per_s", "audible_true_per_s") for r in sp]),
             outside=stats([share(r, "caught_outside_per_s", "detections_per_s") for r in sp]),
             unowned=stats([share(r, "unowned_per_s", "detections_per_s") for r in sp]),
             threshold=stats([statistics.fmean(e["threshold_uv"] for e in r["info"]) for r in sp]),
             thresholdMin=min(e["threshold_uv"] for e in info), thresholdMax=max(e["threshold_uv"] for e in info),
             radius=stats([statistics.fmean(e["radius_um"] for e in r["info"]) for r in sp]),
             crossings=stats([statistics.fmean(e["crossings_per_s"] for e in r["info"]) for r in sp]),
             truePerS=stats([statistics.fmean(e["true_per_s"] for e in r["info"]) for r in sp]),
             audibleTruePerS=stats([statistics.fmean(e["audible_true_per_s"] for e in r["info"]) for r in sp]),
             level=stats([statistics.fmean(e["level_uv"] for e in r["info"]) for r in sp]),
             levelMin=min(e["level_uv"] for e in info), levelMax=max(e["level_uv"] for e in info),
             largest=max(e["largest_uv"] for e in info), electrodes=len(info),
             narrow=[sum(e["audible_narrow"] for e in info), sum(e["narrow"] for e in info)],
             broad=[sum(e["audible_broad"] for e in info), sum(e["broad"] for e in info)])
    A["broadOverNarrow"] = (A["broad"][0] / A["broad"][1]) / (A["narrow"][0] / A["narrow"][1])
    A["ratioAtEdge"] = 100e3 / A["threshold"]["median"]
    L["6"] = dict(holds=15 <= A["median"] <= 30 and A["caught"]["median"] >= 0.80 and 0.10 <= A["outside"]["median"] <= 0.25)
    R["audibility"] = A
    R["lines"] = L

    # ---- the check of the review's table, the settings worlds, the planted cell
    chk = {}
    for name, f in (("C", "check_3001_spread_e16_s21.8_r15.json"), ("AB", "check_3002_spread_e16_s21.8_r2.json")):
        r = load(f)
        chk[name] = dict(sixteen={a: med(r["sweep"]["16"][a]["r2"]) for a in ARMS}, one={a: med(r["sweep"]["1"][a]["r2"]) for a in ARMS},
                         largest=max(e["largest_uv"] for e in r["info"]), threshold=statistics.fmean(e["threshold_uv"] for e in r["info"]),
                         audible=med(e["audible"] for e in r["info"]))
    # the crossing count on the aligned settings world at the spread worlds' threshold (10 x MAD), one electrode, cosine axis
    chk["alignedCrossAt10"] = med(load("settings_3001_aligned_e8.json")["sweep"]["1"]["cross:10"]["cos"])
    # the tie at the end of the aligned crossing list: 2 x MAD (the lowest tried) against the chosen 3 x MAD
    wider = load("settings_wider_3001_aligned.json")["sweep"]
    chk["alignedCrossTie"] = {ne: {t: med(wider[ne][f"cross:{t}"]["cos"]) for t in ("2", "3")} for ne in ("1", "8")}
    R["check"] = chk
    R["planted"] = load("planted.json")["rows"]
    return R


def report(R):
    out = io.StringIO()
    p = lambda *a: print(*a, file=out)
    f = lambda s: f"{s['median']:+.3f} (mean {s['mean']:+.3f}, 95% t interval {s['lo']:+.3f} to {s['hi']:+.3f}, worlds {s['min']:+.3f} to {s['max']:+.3f})"
    L, A, Q = R["lines"], R["audibility"], R["quality"]
    p("THE FINALS.  Everything here is a simulation; no recording is used.")
    p(f"Spread worlds {SPREAD[0]} to {SPREAD[-1]}, 16 electrodes each; aligned and opposed worlds {KINDS[0]} to {KINDS[-1]}, 8 electrodes each.")
    p("Settings frozen beforehand on worlds 3001 and 3002 (frozen.json).  R^2 of the dial; one value per world,")
    p("the median over that world's groups of electrodes.\n")
    for ne in (1, 2, 4, 8, 16):
        p(f"SPREAD, {ne} electrode(s): one row per reading, one column per world, then the median over worlds")
        for a in ARMS:
            s = R["sweep"][str(ne)][a]
            p(f"  {a:14}" + "".join(f"{v:7.3f}" for v in s["worlds"]) + f"   | {s['median']:.3f}")
        p()
    for ne in (1, 8):
        for k in ("aligned", "spread", "opposed"):
            p(f"COSINE AXIS ALONE, {k}, {ne} electrode(s), worlds {KINDS[0]} to {KINDS[-1]}")
            for a in ARMS:
                s = R["cosine"][str(ne)][k][a]
                p(f"  {a:14}" + "".join(f"{v:7.3f}" for v in s["worlds"]) + f"   | {s['median']:.3f}")
            p()
    yes = lambda b: "HOLDS" if b else "FAILS"
    p("SUCCESS LINES, as frozen in research.md before these worlds were opened")
    p(f"  1.  16 electrodes: units minus {L['1']['best']}: {f(L['1']['diff'])}")
    p(f"      median at most .06: {yes(L['1']['holds'])}.  Upper end of the interval over .10 (sorting pays at 16): {'YES' if L['1']['sortingPaysAt16'] else 'no'}")
    p(f"  1b. the level at 16 electrodes, as a share of the units' score: {L['1b']['share']['min']:.3f} to {L['1b']['share']['max']:.3f} over worlds")
    p(f"      unexplained variance, level over units: {L['1b']['unexplained']['min']:.2f} to {L['1b']['unexplained']['max']:.2f} times (median {L['1b']['unexplained']['median']:.2f})")
    p(f"      unexplained variance, {L['1']['best']} over units: {L['1b']['bandsUnexplained']['min']:.2f} to {L['1b']['bandsUnexplained']['max']:.2f} times (median {L['1b']['bandsUnexplained']['median']:.2f})")
    p(f"      the level with 16 electrodes scores like units with: {L['1b']['exchange']['min']:.1f} to {L['1b']['exchange']['max']:.1f} electrodes (median {L['1b']['exchange']['median']:.1f})")
    p(f"  2.  one electrode: units minus level: {f(L['2']['diff'])}")
    p(f"      units ahead of the level on {L['2']['ahead'][0]} of {L['2']['ahead'][1]} electrodes, of the crossing count on {L['2']['aheadCrossings'][0]}, "
      f"of the best no-sorting reading on {L['2']['aheadBest'][0]}")
    p(f"      median at least .20 and ahead on at least 90 %: {yes(L['2']['holds'])}")
    p(f"      units minus the best no-sorting reading, one electrode: {f(L['2']['minusBest'])}")
    p(f"  3.  one electrode: units minus depth split: {f(L['3']['diff'])}")
    p(f"      median at most .10: {yes(L['3']['holds'])}")
    p(f"      depth split minus level, one electrode: {f(L['3']['depthMinusLevel'])}")
    p(f"      share of the units' lead over the level that the depth split does not reach: {L['3']['shapeShare']['min']:.2f} to {L['3']['shapeShare']['max']:.2f} (median {L['3']['shapeShare']['median']:.2f})")
    p(f"      at 16 electrodes: units minus depth split {f(L['3']['at16'])}")
    p(f"  4a. crossing count, one electrode, cosine axis: aligned minus spread: {f(L['4a']['diff'])}")
    p(f"      at least .20: {yes(L['4a']['holds'])}")
    p(f"  4b. the same: opposed minus spread: {f(L['4b']['diff'])}")
    p(f"      differ by less than .10: {yes(L['4b']['holds'])}")
    p(f"      aligned world, one electrode: level minus units {f(L['4_aligned_level_minus_units'])}")
    p(f"      opposed world, one electrode: level minus units {f(L['4_opposed_level_minus_units'])}")
    for K in ("16", "8"):
        q = Q[K]
        p(f"  5.  refractory check at K = {K}: {q['units']} units; {q['impure']} impure (purity under .5), {q['pure']} nearly pure (.8 or more);")
        p(f"      5 or more short intervals expected by chance: {q['enough']} units ({q['enoughImpure']} impure, {q['enoughPure']} nearly pure)")
        if q["diff"]:
            p(f"      median observed/expected, impure minus nearly pure, over the {q['worldsWithBoth']} worlds that have both: {f(q['diff'])}")
        else:
            p(f"      worlds with a qualifying unit of both classes: {q['worldsWithBoth']}: the line cannot be judged at this K")
        p(f"      at least .40: {yes(q['holds'])}")
        p(f"      pooled observed/expected: impure {q['pooledImpure']['min']:.2f} to {q['pooledImpure']['max']:.2f} (median {q['pooledImpure']['median']:.2f}); "
          f"nearly pure {q['pooledPure']['min']:.2f} to {q['pooledPure']['max']:.2f} (median {q['pooledPure']['median']:.2f}); difference {f(q['pooledDiff'])}")
        p(f"      under 1 % of intervals short: {100 * q['under1Impure']:.0f} % of impure units, {100 * q['under1Pure']:.0f} % of nearly pure ones")
        p(f"      mean purity {q['meanPurity']:.3f}; an audible cell is spread over {q['split']:.2f} units on average")
        for w in q["perWorld"]:
            g = lambda v: "   -  " if v is None else f"{v:6.2f}"
            p(f"        world {w['world']}: {w['units']:3d} units, {w['enough']:2d} with 5 or more expected ({w['impure']} impure, {w['pure']} nearly pure); "
              f"medians {g(w['medianImpure'])} {g(w['medianPure'])}; pooled {g(w['pooledImpure'])} {g(w['pooledPure'])}")
    p(f"  6.  audible cells per electrode, {A['electrodes']} electrodes: median {A['median']}, {A['min']} to {A['max']}; per world {f(A['perWorld'])}")
    p(f"      share of the audible cells' spikes caught: {f(A['caught'])}")
    p(f"      share of detections owned by cells outside the audible set: {f(A['outside'])}")
    p(f"      15 to 30 cells, at least 80 % caught, 10 to 25 % from outside: {yes(L['6']['holds'])}")
    p(f"      threshold {A['threshold']['median']:.1f} uV after the band ({A['thresholdMin']:.0f} to {A['thresholdMax']:.0f} over electrodes); listening radius {A['radius']['median']:.1f} um;")
    p(f"      crossings {A['crossings']['median']:.1f} a second of {A['truePerS']['median']:.0f} true events a second in the sphere, {A['audibleTruePerS']['median']:.1f} of them from audible cells")
    p(f"      level {A['level']['median']:.1f} uV r.m.s. after the band ({A['levelMin']:.0f} to {A['levelMax']:.0f} over electrodes); largest spike {A['largest']:.0f} uV after the band")
    p(f"  F6. audible among broad cells (width setting over 0.75): {A['broad'][0]} of {A['broad'][1]}; among narrow (under 0.5): {A['narrow'][0]} of {A['narrow'][1]};")
    p(f"      ratio of the two shares {A['broadOverNarrow']:.3f}; the gains predict {R['exact']['band_groups']:.3f}")
    return out.getvalue()


JS_KEYS = ("worlds", "frozen", "exact", "trials", "sigmaBg", "rStop", "sweep", "cosine", "lines", "quality", "audibility",
           "check", "planted")


def main():
    R = build()
    text = report(R)
    out = sys.argv[1] if len(sys.argv) > 1 else None
    txt = os.path.join(out or CODE, "finals.txt")
    js = os.path.join(out or os.path.join(ROOT, "src", "learn", "data"), "signalling-results.js")
    open(txt, "w", encoding="utf-8", newline="\n").write(text)
    body = json.dumps({k: R[k] for k in JS_KEYS}, indent=1)
    open(js, "w", encoding="utf-8", newline="\n").write(
        "// Written by docs/teaching/skill-conformance-review/neurons-synapses-neural-signaling/make_results.py\n"
        "// from public/learn-code/signalling/runs/. Everything here is a simulation. Do not edit by hand.\n"
        f"const results = {body};\nexport default results;\n")
    if not out:
        sys.stdout.reconfigure(encoding="utf-8")
        print(text)


if __name__ == "__main__":
    main()
