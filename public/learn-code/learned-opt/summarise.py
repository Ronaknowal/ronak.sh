"""Reads runs/ and prints every table of the page; writes results.json. The page uses the second exam (runs/again_*); "first exam" repeats the first.

Differences are in log10 of the error, first rule minus second. Two 95% t intervals: over pianos (a learned rule is first
averaged over its outer seeds) and, where learned rules take part, over the five outer seeds.
"""
import json, os, sys
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"): os.environ.setdefault(name, "1")
import numpy as np
from scipy.stats import t as student
sys.stdout.reconfigure(encoding="utf-8")

SEEDS = (21, 22, 23, 24, 25)
USES = ["home", "25 turns", "400 turns", "1000 turns", "48 hidden units", "two hidden layers", "ReLU", "5 times louder"]
LEARNED = ["network", "blocks", "schedule"]


def interval(d):
    d = np.asarray(d); return [float(d.mean()), float(student.ppf(.975, len(d) - 1) * d.std(ddof=1) / len(d) ** .5)]


def rows(z, name): return np.array([z[f"{name}_{s}"] for s in SEEDS]) if f"{name}_21" in z else z[name][None]


def versus(z, a, b):
    A, B = rows(z, a), rows(z, b); out = {"pianos": interval(A.mean(0) - B.mean(0))}
    if len(A) > 1 or len(B) > 1: out["seeds"] = interval(A.mean(1) - B.mean(1)); out["each seed"] = (A.mean(1) - B.mean(1)).tolist()
    return out


def show(d): return "; ".join(f"{k} {v[0]:+.3f} ± {v[1]:.3f}" for k, v in d.items() if k != "each seed")


R = {"errors": {}, "seeds": {}, "over10": {}, "differences": {}, "tuning": {}, "cpu": {}, "first exam": {}}
for use in USES:
    tag = use.replace(" ", "_"); z = {k: v.astype(float) for k, v in np.load(f"runs/again_{tag}.npz").items()}; T, T4 = (json.load(open(f"runs/{k}_{tag}.json")) for k in ("tune", "tune4"))
    T["best"].update(T4["best"]); T["settings tried"].update(T4["settings tried"]); R["cpu"]["second memory " + use] = T4["cpu"]
    old = np.load(f"runs/exam_{tag}.npz"); R["first exam"][use] = {n: float(10 ** rows(old, n).mean()) for n in dict.fromkeys(k[:-3] if k[-3:] in [f"_{q}" for q in SEEDS] else k for k in old.files)}
    names = list(dict.fromkeys(k[:-3] if k[-3:] in [f"_{s}" for s in SEEDS] else k for k in z))
    R["errors"][use] = {n: float(10 ** rows(z, n).mean()) for n in names}
    R["seeds"][use] = {n: (10 ** rows(z, n).mean(1)).tolist() for n in names if f"{n}_21" in z}
    R["over10"][use] = {n: float((rows(z, n) > 1).mean()) for n in names}
    R["tuning"][use] = {"best": T["best"], "tried": T["settings tried"], "axes": T["axes"]}; R["cpu"]["tune " + use] = T["cpu"]
    pairs = [("network", b) for b in names if b != "network"] + [("blocks", b) for b in names if b == "schedule" or "dials" in b]
    pairs += [("schedule", b) for b in names if "dials" in b]
    if use == "home": pairs += [("network, extra ratio", b) for b in ("blocks", "4 dials", "blocks, second memory tuned", "network, second memory tuned")] + [("equal speeds", "schedule")] + [(f"{a}, second memory tuned", b) for a in LEARNED for b in (a, "4 dials")]
    if use in ("ReLU", "5 times louder"): pairs += [(f"ratio {q}", "ratio 1") for q in (.25, .5, 2, 4)]
    if use == "5 times louder": pairs += [("3 dials", "2 dials, small list")]
    R["differences"][use] = {f"{a} - {b}": versus(z, a, b) for a, b in pairs}
    print(f"\n{use}: geometric mean error of {len(z['3 dials'])} pianos")
    for n in names:
        more = "  each seed " + " ".join(f"{v:.4f}" for v in R["seeds"][use][n]) if n in R["seeds"][use] else f"  {T['best'][n]}, {T['settings tried'][n]} settings" if n in T["best"] else ""
        print(f"  {n:28s} {R['errors'][use][n]:.4f}{more}" + (f"  above 10: {R['over10'][use][n]:.1%}" if R["over10"][use][n] else ""))
    for k, v in R["differences"][use].items(): print(f"    {k:44s} {show(v)}")

s = np.load("runs/speeds.npz"); R["speeds"] = {}
R["learned rules, tuning pianos"] = {k: {a: 10 ** e for a, e in v.items()} for k, v in json.load(open("runs/tune4_learned.json")).items()}
print("\nfinished rules on the 30 tuning pianos: second memory as a dial, extra ratio")
for k, v in R["learned rules, tuning pianos"].items(): print(f"  {k:16s}", ", ".join(f"{a}: {e:.4f}" for a, e in v.items()))
print("\nspeed of each block, mean over 100 turns: first layer weights, offsets, last layer weights, offset; first over last")
for k in s.files:
    m = s[k].mean(0); R["speeds"][k] = [*m.tolist(), float(m[:2].mean() / m[2:].mean())]; print(f"  {k:12s}", " ".join(f"{v:.3f}" for v in m), f"  {R['speeds'][k][-1]:.1f}")
R["speed curves"] = {n: np.mean([s[f"{n}_{q}"] for q in SEEDS], 0).round(5).tolist() for n in ("network", "blocks")}; R["speed curves"]["start"] = s["start"].round(5).tolist()
for name in LEARNED:
    R["cpu"][name] = [float(np.load(f"runs/{name}_{q}_100.npz")["cpu"]) for q in SEEDS]
b = np.array([np.load(f"runs/blocks_{q}_100.npz")["theta"][11:] for q in SEEDS]); R["block factors"] = np.exp(b).tolist()
print("\nlearned block factors of the 15 numbers, one row per seed\n" + "\n".join("  " + " ".join(f"{v:.2f}" for v in r) for r in np.exp(b)))
json.dump(R, open("results.json", "w"), indent=1)
