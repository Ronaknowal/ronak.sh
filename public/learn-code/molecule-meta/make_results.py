"""Turn the saved scores of every world into the tables of the lesson.

    python make_results.py <folder with the raw result files> <output .js file> [<output .json file>]

Per world: the mean over its 30 exam waters. Over worlds: the median, and a 95% t interval
of paired differences. Nothing is rounded here; the page rounds once.
"""
import glob, json, os, sys
import numpy as np

RAW, OUT_JS = sys.argv[1], sys.argv[2]
OUT_JSON = sys.argv[3] if len(sys.argv) > 3 else None
sys.stdout.reconfigure(encoding="utf-8")
T975 = {1: 12.706205, 2: 4.302653, 3: 3.182446, 4: 2.776445, 5: 2.570582, 6: 2.446912, 7: 2.364624, 8: 2.306004, 9: 2.262157}
WITH, WITHOUT = "0.5", "0.0"
OWN = ["nearest", "smooth", "line", "forest"]
PRACTISED = ["pull to the average", "learned directions", "directions plus fingerprint", "similar past waters", "similar past waters plus fingerprint"]


def load(pattern):
    files = sorted(glob.glob(os.path.join(RAW, pattern)))
    return [json.load(open(f)) for f in files]


def per_world(runs, arm, share, part="s24"):
    return np.array([np.nanmean(np.array(r["arms"][arm][share][part], dtype=float)) for r in runs])


def miss(runs, arm, share, which="cliff_miss"):
    return np.array([r["arms"][arm][share][which] for r in runs])


def interval(d):
    d = np.asarray(d, dtype=float); n = len(d)
    half = T975[n - 1] * d.std(ddof=1) / np.sqrt(n)
    return dict(mean=float(d.mean()), lo=float(d.mean() - half), hi=float(d.mean() + half), median=float(np.median(d)), worlds=[float(x) for x in d])


def summary(v):
    v = np.asarray(v, dtype=float)
    return dict(median=float(np.median(v)), mean=float(v.mean()), min=float(v.min()), max=float(v.max()), worlds=[float(x) for x in v])


def table(runs, arms=None):
    arms = arms or list(runs[0]["arms"])
    out = {}
    for a in arms:
        if a not in runs[0]["arms"]:
            continue
        out[a] = {}
        for name, share in (("with", WITH), ("without", WITHOUT)):
            if share not in runs[0]["arms"][a]:
                continue
            out[a][name] = dict(all=summary(per_world(runs, a, share)), known=summary(per_world(runs, a, share, "known")),
                                fresh=summary(per_world(runs, a, share, "fresh")), cliff=summary(miss(runs, a, share)),
                                other=summary(miss(runs, a, share, "other_miss")),
                                settings=[r["arms"][a][share]["setting"] for r in runs],
                                at_end=[r["arms"][a][share]["best"] in (0, r["arms"][a][share]["n_settings"] - 1) and r["arms"][a][share]["n_settings"] > 1 for r in runs])
        if "with" in out[a] and "without" in out[a]:
            out[a]["lost"] = interval(per_world(runs, a, WITH) - per_world(runs, a, WITHOUT))
    return out


def floors(runs):
    f = np.array([np.nanmean(np.array(r["floors"], dtype=float)[:, :3], 0) for r in runs])
    return dict(all=summary(f[:, 0]), known=summary(f[:, 1]), fresh=summary(f[:, 2]))


def best_of(runs, names, share):
    """Per world: the arm of `names` with the best CHOOSING score (never the exam score)."""
    picks, scores = [], []
    for r in runs:
        have = [n for n in names if n in r["arms"]]
        ch = {n: max(r["arms"][n][share]["along"]) for n in have}
        b = max(ch, key=ch.get); picks.append(b)
        scores.append(np.nanmean(np.array(r["arms"][b][share]["s24"], dtype=float)))
    return picks, np.array(scores)


def diff(runs, a, b, share, part="s24"):
    return interval(per_world(runs, a, share, part) - per_world(runs, b, share, part))


res, lines = {}, []
main = load("main_46*_K16_n100.json")
res["worlds"] = [r["seed"] for r in main]
res["main"] = table(main)
res["floors"] = floors(main)
res["share_cliff"] = summary([r["share_cliff"] for r in main])
res["skipped"] = dict(all=int(sum(sum(x is None for x in r["arms"]["line"][WITH]["s24"]) for r in main)),
                      known=int(sum(sum(x is None for x in r["arms"]["line"][WITH]["known"]) for r in main)),
                      fresh=int(sum(sum(x is None for x in r["arms"]["line"][WITH]["fresh"]) for r in main)), of=30 * len(main))

# ---- best own-outing rule against best practised arm (success line 3)
gain = {}
for name, share in (("with", WITH), ("without", WITHOUT)):
    po, so = best_of(main, OWN, share); pp, sp = best_of(main, PRACTISED, share)
    gain[name] = dict(own_picks=po, practised_picks=pp, own=summary(so), practised=summary(sp), gain=interval(sp - so))
gain["growth"] = interval(np.array(gain["without"]["gain"]["worlds"]) - np.array(gain["with"]["gain"]["worlds"]))
res["gain"] = gain

# ---- named differences
D = {}
for name, share in (("with", WITH), ("without", WITHOUT)):
    D[f"similar minus directions+fp, {name}"] = diff(main, "similar past waters", "directions plus fingerprint", share)
    D[f"similar+fp minus directions+fp, {name}"] = diff(main, "similar past waters plus fingerprint", "directions plus fingerprint", share)
    D[f"directions+fp minus line, {name}"] = diff(main, "directions plus fingerprint", "line", share)
    D[f"similar minus line, {name}"] = diff(main, "similar past waters", "line", share)
    D[f"past average unused minus line, {name}"] = diff(main, "past average, readings unused", "line", share)
    D[f"past outcomes minus directions+fp, known half, {name}"] = diff(main, "line on the fly's past outcomes", "directions plus fingerprint", share, "known")
    D[f"past outcomes minus own average, fresh half, {name}"] = diff(main, "line on the fly's past outcomes", "own average", share, "fresh")
    D[f"line: readings minus labels, {name}"] = diff(main, "line", "line on labels", share)
    D[f"directions+fp: readings minus labels, {name}"] = diff(main, "directions plus fingerprint", "directions plus fingerprint on labels", share)
    D[f"line on parts minus line, {name}"] = diff(main, "line on parts", "line", share)
    D[f"directions on parts minus directions, {name}"] = diff(main, "directions on parts", "learned directions", share)
    for net in ("network on parts", "network on fingerprint"):
        if net in main[0]["arms"]:
            D[f"{net} minus directions+fp, {name}"] = diff(main, net, "directions plus fingerprint", share)
            D[f"{net} minus similar, {name}"] = diff(main, net, "similar past waters", share)
            D[f"{net} minus line, {name}"] = diff(main, net, "line", share)
    D[f"cliff miss: directions+fp minus line, {name}"] = interval(miss(main, "directions plus fingerprint", share) - miss(main, "line", share))
    for a in ("nearest", "smooth", "line"):
        D[f"cliff miss: {a} minus own average, {name}"] = interval(miss(main, a, share) - miss(main, "own average", share))
D["shuffled minus expectation, all"] = interval(per_world(main, "shuffled", WITH) - np.array(res["floors"]["all"]["worlds"]))
D["shuffled minus expectation, known"] = interval(per_world(main, "shuffled", WITH, "known") - np.array(res["floors"]["known"]["worlds"]))
D["shuffled minus expectation, fresh"] = interval(per_world(main, "shuffled", WITH, "fresh") - np.array(res["floors"]["fresh"]["worlds"]))
res["diff"] = D

# ---- the three control worlds
res["controls"] = {}
for mode in ("unrelated", "farcliff", "meanonly"):
    runs = load(f"{mode}_46*_K16_n100.json")
    if not runs:
        continue
    c = dict(worlds=[r["seed"] for r in runs], table=table(runs), floors=floors(runs), diff={})
    for name, share in (("with", WITH), ("without", WITHOUT)):
        c["diff"][f"directions+fp minus line, {name}"] = diff(runs, "directions plus fingerprint", "line", share)
        c["diff"][f"similar minus line, {name}"] = diff(runs, "similar past waters", "line", share)
        c["diff"][f"pull minus directions+fp, {name}"] = diff(runs, "pull to the average", "directions plus fingerprint", share)
        c["diff"][f"past average unused minus directions+fp, {name}"] = diff(runs, "past average, readings unused", "directions plus fingerprint", share)
        c["diff"][f"past average unused minus line, {name}"] = diff(runs, "past average, readings unused", "line", share)
        c["diff"][f"cliff miss: directions+fp minus line, {name}"] = interval(miss(runs, "directions plus fingerprint", share) - miss(runs, "line", share))
        if "network on parts" in runs[0]["arms"]:
            c["diff"][f"cliff miss: network on parts minus line, {name}"] = interval(miss(runs, "network on parts", share) - miss(runs, "line", share))
            c["diff"][f"network on parts minus directions+fp, {name}"] = diff(runs, "network on parts", "directions plus fingerprint", share)
    res["controls"][mode] = c

# ---- other sizes, and fewer past waters (same exam; paired with the same worlds at K = 16, 100 past waters)
res["sizes"], res["past"] = {}, {}
for K in (8, 32):
    runs = load(f"main_46*_K{K}_n100.json")
    if runs:
        res["sizes"][str(K)] = dict(worlds=[r["seed"] for r in runs], table=table(runs), floors=floors(runs))
for n in (10, 30):
    runs = load(f"main_46*_K16_n{n}.json")
    if runs:
        res["past"][str(n)] = dict(worlds=[r["seed"] for r in runs], table=table(runs))
shares = load("shares_46*.json")
if shares:      # the same worlds at four supports: none, a quarter, half or all of the 16 readings from the exam bodies
    same = [r for r in main if r["seed"] in [x["seed"] for x in shares]]
    res["dial"] = dict(worlds=[r["seed"] for r in shares], floor=float(np.mean(floors(same)["all"]["worlds"])), arms={
        a: {"0": summary(per_world(same, a, WITHOUT)), "0.25": summary(per_world(shares, a, "0.25")),
            "0.5": summary(per_world(same, a, WITH)), "1": summary(per_world(shares, a, "1.0"))} for a in shares[0]["arms"]})

# ---- units
units = load("units_46*.json")
if units:
    names = list(units[0]["rows"])
    res["units"] = dict(worlds=[u["seed"] for u in units], shift=units[0]["shift"],
                        rows={k: summary([np.nanmean(u["rows"][k]) for u in units]) for k in names},
                        copies_exact=int(sum(u["copies_exact"] for u in units)), copies_other=int(sum(u["copies_other"] for u in units)))

# ---- the thirteen success lines, each passed or failed
def line(n, text, ok, detail):
    lines.append(dict(n=n, text=text, passed=bool(ok), detail=detail))
    print(f"line {n:2d}: {'PASSED' if ok else 'FAILED'}  {text}\n         {detail}")


iv = lambda d: f"{d['mean']:+.3f} [{d['lo']:+.3f}, {d['hi']:+.3f}] (median {d['median']:+.3f})"
T = res["main"]
d1 = [abs(D[k]["mean"]) for k in ("shuffled minus expectation, all", "shuffled minus expectation, known", "shuffled minus expectation, fresh")]
line(1, "shuffled arm within .02 of the exact expectation (24 flies, known half, fresh half)", max(d1) <= .02, "mean differences " + ", ".join(f"{D[k]['mean']:+.4f}" for k in list(D)[-3:]))
ok2 = all(T[a]["lost"]["median"] >= .05 and T[a]["lost"]["lo"] > 0 for a in OWN if a in T)
line(2, "with siblings minus without, for nearest, smooth, line and forest: median at least +.05, interval above 0", ok2, "; ".join(f"{a} {iv(T[a]['lost'])}" for a in OWN if a in T))
g = res["gain"]
line(3, "best practised arm minus best rule of the own outing, without siblings: interval above 0", g["without"]["gain"]["lo"] > 0,
     f"without {iv(g['without']['gain'])}; with {iv(g['with']['gain'])}; growth {iv(g['growth'])} -> 'the gain grows without siblings' {'may' if g['growth']['lo'] > 0 else 'may NOT'} be written")
line(4, "similar past waters against directions plus fingerprint, both supports (printed; no sign promised)", True,
     f"with {iv(D['similar minus directions+fp, with'])}; without {iv(D['similar minus directions+fp, without'])}")
fresh_equal = max(abs(x) for k in ("with", "without") for x in D[f"past outcomes minus own average, fresh half, {k}"]["worlds"])
line(5, "known half: line on a fly's past outcomes against directions plus fingerprint (printed); fresh half equal to the own average", fresh_equal < 1e-9,
     f"known, with {iv(D['past outcomes minus directions+fp, known half, with'])}; without {iv(D['past outcomes minus directions+fp, known half, without'])}; largest fresh-half difference {fresh_equal:.2e}")
if "unrelated" in res["controls"]:
    u = res["controls"]["unrelated"]["diff"]; med = D["directions+fp minus line, without"]["median"]
    a, b = u["directions+fp minus line, with"], u["directions+fp minus line, without"]
    line(6, "unrelated waters: interval of the gain of directions plus fingerprint over the line contains 0 under both supports, upper end below the main worlds' median gain without siblings",
         a["lo"] <= 0 <= a["hi"] and b["lo"] <= 0 <= b["hi"] and max(a["hi"], b["hi"]) < med, f"with {iv(a)}; without {iv(b)}; main median gain without siblings {med:+.3f}")
if "meanonly" in res["controls"]:
    m = res["controls"]["meanonly"]["diff"]
    line(7, "shared average only: the directions do not lead without siblings (pull and past average with readings unused against directions plus fingerprint)",
         m["pull minus directions+fp, without"]["mean"] >= 0 and m["past average unused minus directions+fp, without"]["mean"] >= 0,
         f"pull minus directions+fp: with {iv(m['pull minus directions+fp, with'])}, without {iv(m['pull minus directions+fp, without'])}; readings unused minus directions+fp: with {iv(m['past average unused minus directions+fp, with'])}, without {iv(m['past average unused minus directions+fp, without'])}")
if "farcliff" in res["controls"]:
    f = res["controls"]["farcliff"]["diff"]["cliff miss: directions+fp minus line, with"]; mm = D["cliff miss: directions+fp minus line, with"]
    line(8, "miss on cliff flies with siblings, directions plus fingerprint minus line: main worlds below -.2, far-cliff worlds within ±.15",
         mm["mean"] < -.2 and abs(f["mean"]) <= .15, f"main {iv(mm)}; far cliffs {iv(f)}")
d9 = {a: D[f"cliff miss: {a} minus own average, without"] for a in ("nearest", "smooth", "line")}
line(9, "nearest, smooth, line without siblings on cliff flies: median miss within .15 of the own average's", all(abs(v["median"]) <= .15 for v in d9.values()),
     "; ".join(f"{a} {iv(v)}" for a, v in d9.items()))
line(10, "label rows for line and directions plus fingerprint, with intervals (printed)", True,
     f"line: with {iv(D['line: readings minus labels, with'])}, without {iv(D['line: readings minus labels, without'])}; directions+fp: with {iv(D['directions+fp: readings minus labels, with'])}, without {iv(D['directions+fp: readings minus labels, without'])}")
if units:
    r = res["units"]["rows"]
    book, writer, truth, fl = (r[k]["mean"] for k in ("line, scored against the book", "writer only, scored against the book",
                                                      "line fitted on the book, scored against the truth", "expected score of a shuffled list"))
    line(11, "units: writer-only rule within .03 of the line's score against the book; score against the truth within .02 of the expected score of a shuffled list",
         abs(writer - book) <= .03 and abs(truth - fl) <= .02, f"book {book:+.3f}, writer only {writer:+.3f}, truth {truth:+.3f}, shuffled expectation {fl:+.3f}")
nets = [a for a in ("network on parts", "network on fingerprint") if a in T]
if nets:
    ends = {a: int(sum(T[a]["with"]["at_end"]) + sum(T[a]["without"]["at_end"])) for a in nets}
    line(12, "network: chosen ridge not at an end of its list in any world (spread over three starts: tuning world 0, see data-provenance.md)", all(v == 0 for v in ends.values()),
         "; ".join(f"{a}: {v} of {2 * len(main)} choices at an end" for a, v in ends.items()))
line(13, "choosing score along every list printed on the tuning worlds and widened before world 4601", True, "see data-provenance.md and raw/tuning")
res["lines"] = lines
ends_all = {a: int(sum(sum(T[a][s]["at_end"]) for s in ("with", "without") if s in T[a])) for a in T}
res["ends"] = ends_all
print("choices at an end of the list, of %d (arm: count): " % (2 * len(main)) + ", ".join(f"{a}: {v}" for a, v in ends_all.items() if v))

print("\nMain worlds, 16 readings, score over 24 exam flies, median of %d worlds (with / without siblings), known and fresh halves" % len(main))
print(f"expected score of a shuffled list: 24 flies {res['floors']['all']['mean']:+.3f}, known half {res['floors']['known']['mean']:+.3f}, fresh half {res['floors']['fresh']['mean']:+.3f}")
for a, t in T.items():
    print(f"  {a:40s} {t['with']['all']['median']:+.3f} / {t['without']['all']['median']:+.3f}   known {t['with']['known']['median']:+.3f} / {t['without']['known']['median']:+.3f}   "
          f"fresh {t['with']['fresh']['median']:+.3f} / {t['without']['fresh']['median']:+.3f}   cliff miss {t['with']['cliff']['median']:.2f} / {t['without']['cliff']['median']:.2f}  other {t['with']['other']['median']:.2f} / {t['without']['other']['median']:.2f}"
          + (f"   lost {iv(t['lost'])}" if "lost" in t else ""))
for mode, c in res["controls"].items():
    print(f"\nControl world '{mode}' ({len(c['worlds'])} worlds), median with / without siblings")
    for a, t in c["table"].items():
        print(f"  {a:40s} {t['with']['all']['median']:+.3f} / {t['without']['all']['median']:+.3f}   cliff miss {t['with']['cliff']['median']:.2f} / {t['without']['cliff']['median']:.2f}")
    for k, v in c["diff"].items():
        print(f"    {k:55s} {iv(v)}")
for key, title in (("sizes", "readings"), ("past", "past waters")):
    for k, c in res[key].items():
        print(f"\n{k} {title} ({len(c['worlds'])} worlds), median with / without siblings")
        for a, t in c["table"].items():
            print(f"  {a:40s} {t['with']['all']['median']:+.3f} / {t['without']['all']['median']:+.3f}")
print("\nNamed differences (mean [95% t interval] over worlds)")
for k, v in D.items():
    print(f"  {k:60s} {iv(v)}")
if units:
    print("\nUnits (%d worlds of 60 waters with nothing to learn)" % len(units))
    for k, v in res["units"]["rows"].items():
        print(f"  {k:70s} {v['mean']:+.3f}")

with open(OUT_JS, "w", encoding="utf-8") as fh:
    fh.write("// Written by public/learn-code/molecule-meta/make_results.py from the saved scores. Do not edit.\nexport default ")
    json.dump(res, fh)
    fh.write(";\n")
if OUT_JSON:
    json.dump(res, open(OUT_JSON, "w"))
