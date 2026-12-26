"""python -B check_claims.py <page.txt> : lab models against Python, page numbers against the saved runs.

The numbers are computed here again from the runs, without make_results.py."""
import json, os, re, subprocess, sys
import numpy as np
from scipy.stats import t as student
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/meta-split"))
page = open(sys.argv[1], encoding="utf8").read().replace("−", "-").replace("\u00a0", " "); missing = []
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
H, worst, share = v["habit"], 0, []
for d in v["deals"]:
    for s in d["states"]:
        past = np.array(s["past"]); W = np.cov(past.T) + H["wobble"] ** 2 * np.eye(2); G = np.linalg.inv(W); ring = np.array(s["outline"])
        worst = max(worst, abs(W - s["W"]).max(), abs(G - s["ruler"]).max(), abs(np.einsum("ij,jk,ik->i", ring, G, ring) - 1).max())
        rng = np.random.default_rng(1); n = 60000; e = np.array(d["deal"]["examined"]); by = rng.integers(0, 2, n)
        centre = rng.normal(0, H["signs"], (n, 5, 2)); ex = centre + e[by][:, None] + rng.normal(0, H["wobble"], (n, 5, 2)); q = centre[:, 0] + e[1 - by] + rng.normal(0, H["wobble"], (n, 2))
        x = q[:, None] - ex; share.append((s["score"], (np.einsum("abi,ij,abj->ab", x, G, x).argmin(1) == 0).mean()))
print("writers lab: spread, ruler, outline differ by at most", worst, "; share right (random cards) by", max(abs(a - b) for a, b in share))
print("  average over 60 groups [nothing, seen, never seen]:", v["average"])
off = 0
for script, writer, (a, b), (c, d), out in v["splits"]:
    s = np.repeat([0, 1, 2], [12 - a - b, a, b]); w = np.repeat([0, 1, 2], [12 - c - d, c, d]); g = np.where(s[:, None] == w[None], s[:, None], -1)
    if not writer: g = np.repeat(s[:, None], 12, 1)
    if not script: g = np.repeat(w[None], 12, 0)
    if not script and not writer: g = np.zeros((12, 12))
    off += out["parts"] != [20 * int((g == k).sum()) for k in range(3)] or out["unused"] != 20 * int((g == -1).sum())
print("split lab: wrong counts", off, "of", len(v["splits"]))


def need(*texts):
    missing.extend(x for x in texts if x not in page)


pc = lambda x, n=1: f"{100 * np.mean(x):.{n}f}%"
sg = lambda x: f"{x:+.1f}" if abs(round(x, 1)) > 0 else "0.0"
def iv(values):
    z = 100 * np.asarray(values, float); h = student.ppf(.975, len(z) - 1) * z.std(ddof=1) / len(z) ** .5
    return f"{sg(z.mean())} ({sg(z.mean() - h)} to {sg(z.mean() + h)})"
load = lambda n, a, b: [json.load(open(f"{CODE}/runs/{n}-{w}.json")) for w in range(a, b)]

runs = load("overlaps", 300, 310); names = list(runs[0]["64"]["scores"]); nothing = np.array([r["floors"]["stroke directions"][0] for r in runs])
S = {(z, a): np.array([r[z]["scores"][a][str(r[z]["ridge"])][0] for r in runs]) for z in ("64", "264") for a in names}
for z in ("64", "264"): need(*[iv(S[z, a] - S[z, "clean"]) for a in names[1:]])
need(pc(nothing), pc(S["264", "clean"]), pc(S["64", "clean"]))
leaky = [max(r["64"]["scores"]["very drawings"].items(), key=lambda kv: kv[1][0])[0] for r in runs]
promised = [r["64"]["scores"]["very drawings"][k][0] for r, k in zip(runs, leaky)]; true = [r["64"]["scores"]["clean"][k][0] for r, k in zip(runs, leaky)]
need(pc(promised, 0), pc(true, 0), pc(true), pc(nothing, 0)); print("opening: ridges", leaky, "drop", iv(np.subtract(promised, true)), "true minus nothing", iv(true - nothing), "cost", iv(S["64", "clean"] - true))
for z, a in (("64", "very drawings"), ("64", "clean"), ("264", "clean")): need(iv([r[z]["scores"][a]["0.01"][0] - r[z]["scores"][a]["1.0"][0] for r in runs]))
need(iv([r["half"]["half leaked"]["mean"] - r["half"]["clean"]["mean"] for r in runs]))

runs = load("dials", 320, 330)
gap = {n: np.array([[np.mean(r[n][p]["same"]) - np.mean(r[n][p]["other"]) for p in ("2", "3", "5", "10", "20")] for r in runs]) for n in ("writers", "scripts plain", "scripts ruled")}
need(*[iv(gap["writers"][:, i]) for i in range(5)], iv((gap["scripts ruled"] - gap["scripts plain"])[:, 1:4].mean(1)))
for n, g in gap.items(): print(n, "few minus many", iv(g[:, :2].mean(1) - g[:, 4]), [iv(g[:, i]) for i in range(5)], "strangers minus nothing", [iv([np.mean(r[n][p]["other"]) - np.mean(r[n]["nothing"]) for r in runs]) for p in ("2", "3", "5", "10", "20")])
for p in ("2", "20"): need(*["%.2f" % np.mean([np.mean(r["writers"][p]["spread " + k]) for r in runs]) for k in ("same", "other")])

runs = load("choose", 330, 340); T = {}
for w in ("past drawings", "past signs, new hands", "new signs"):
    k = [int(np.argmax(r[w])) for r in runs]; assert k == [r["picks"][w] for r in runs]; T[w] = np.array([r["true"][w] for r in runs]); P = np.array([r[w][i] for r, i in zip(runs, k)])
    need(pc(P), pc(T[w]), iv(T[w] - [r["nothing"] for r in runs])); print(w, "ridge, numbers:", [(r["ridges"][i // 6], r["numbers"][i % 6]) for r, i in zip(runs, k)], "promise minus true", iv(P - T[w]))
need(iv(T["new signs"] - T["past drawings"]), iv(T["new signs"] - T["past signs, new hands"]), iv([r["peek"][0] - r["peek"][1] for r in runs]))
for b in ("20", "40", "80"): need(*[pc([r["price"][b][k] for r in runs]) for k in ("without them", "learned again from all")], iv([r["price"][b]["learned again from all"] - r["price"][b]["without them"] for r in runs]))
people = load("people", 320, 329); few = np.array([np.mean(r["same"]) - np.mean(r["other"]) for r in people]); need(iv(few)); print("20 people, 720 drawings: gap", iv(few), "; 2 people minus this", iv(gap["writers"][:len(few), 0] - few))
strange = lambda n, p: iv([np.mean(r[n][p]["other"]) - np.mean(r[n]["nothing"]) for r in load("dials", 320, 330)])
need(strange("scripts plain", "2"), *[strange("scripts ruled", p) for p in ("2", "3", "5")])

for passes in (24,):
    net = [json.load(open(f"{CODE}/runs/encoder-64signs-{passes}passes-{w}.json")) for w in range(300, 306) if os.path.exists(f"{CODE}/runs/encoder-64signs-{passes}passes-{w}.json")]
    if not net: print("network", passes, "passes: no runs"); continue
    q = {k: np.array([r[k][0] for r in net]) for k in ("untrained", "clean", "same signs", "very drawings")}; print("network", passes, len(net), {k: pc(x) for k, x in q.items()}, "signs - clean", iv(q["same signs"] - q["clean"]), "drawings - signs", iv(q["very drawings"] - q["same signs"]))
    need(*[pc(x) for x in q.values()], iv(q["clean"] - nothing[:len(net)]))
for f in ("split.stdout.txt", "audit.stdout.txt"): need(*[re.sub(r"\s+", " ", x) for x in open(f"{CODE}/{f}", encoding="utf8").read().strip().splitlines() if re.sub(r"\s+", " ", x) not in re.sub(r"[ \t]+", " ", page)])
print("numbers missing from the page:", missing)
