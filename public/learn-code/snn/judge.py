"""Judge the lines written down before the final runs, from the saved runs (runs/*.json).
Prints every arm's accuracy per world, means with 95 % t intervals over the ten worlds, paired
differences, and each line as passed / failed / not run. Writes runs/judge.json.
"Settled" means the 95 % t interval of a paired difference excludes 0."""
import json, os, sys
import numpy as np
from scipy import stats
import plan as P

sys.stdout.reconfigure(encoding="utf-8")
load = lambda f: json.load(open(os.path.join(P.RUNS, f))) if os.path.exists(os.path.join(P.RUNS, f)) else None


def interval(v):
    v = np.asarray(v, float)
    m, se = v.mean(), v.std(ddof=1) / np.sqrt(len(v))
    h = stats.t.ppf(0.975, len(v) - 1) * se
    return dict(mean=float(m), lo=float(m - h), hi=float(m + h))


rv = load("finals-rivals.json")
nets = {m: load(f"finals-nets-{m}.json") for m in ("spike", "fixed", "twin")}
acc = {k: rv[k] for k in ("count reader", "linear bins", "MLP on bins", "coincidence table", "hand-wired limit")}
for m, r in nets.items():
    acc[r["arm"]] = r["acc"]
print("test accuracy per world (", " ".join(str(w) for w in P.FINAL_WORLDS), ")")
summary = {}
for k, v in acc.items():
    summary[k] = interval(v)
    s = summary[k]
    print(f"  {k}: " + " ".join(f"{a:.4f}" for a in v) + f"  mean {s['mean']:.4f} (95 % t interval {s['lo']:.4f} to {s['hi']:.4f})")
diff = lambda a, b: interval(np.array(acc[a]) - np.array(acc[b]))
D = {"SNN - fixed hidden layer": diff("SNN (surrogate)", "fixed hidden layer"),
     "twin - SNN": diff("non-spiking twin", "SNN (surrogate)"),
     "table - SNN": diff("coincidence table", "SNN (surrogate)"),
     "SNN - MLP on bins": diff("SNN (surrogate)", "MLP on bins"),
     "table - twin": diff("coincidence table", "non-spiking twin")}
print("paired differences over the ten worlds")
for k, d in D.items():
    print(f"  {k}: {d['mean']:+.4f} (95 % t interval {d['lo']:+.4f} to {d['hi']:+.4f}; {'settled' if d['lo'] * d['hi'] > 0 else 'not settled'})")
half = np.array(nets["spike"]["acc_dt_half"]) - np.array(nets["spike"]["acc"])
lib = load("library-route.json")
longer = {m: load(f"finals-longer-{m}.json") for m in ("spike", "twin")}
lines = {
    "L1": bool(all(abs(a - 0.5) <= 0.035 for a in acc["count reader"])),
    "L2": bool((summary["linear bins"]["lo"] <= 0.5 <= summary["linear bins"]["hi"]) or abs(summary["linear bins"]["mean"] - 0.5) <= 0.02),
    "L3": bool(D["SNN - fixed hidden layer"]["mean"] >= 0.15 and D["SNN - fixed hidden layer"]["lo"] > 0),
    "L4": bool(summary["SNN (surrogate)"]["mean"] >= 0.85),
    "L5": bool(D["twin - SNN"]["lo"] >= -0.02),
    "L6": bool(D["table - SNN"]["lo"] > 0),
    "L7": bool(D["SNN - MLP on bins"]["mean"] >= 0.10 and D["SNN - MLP on bins"]["lo"] > 0),
    "L8": bool(np.all(np.abs(half) < 0.02)),
    "L9": None if lib is None else bool(all(max(r["rel_W_in"], r["rel_W_out"]) < 1e-10 for r in lib)),
    "L10": None,
}
if longer["spike"] and longer["twin"]:
    ok = True
    for j, w in enumerate(P.LONGER_WORLDS):
        k = P.FINAL_WORLDS.index(w)
        s3, t3 = longer["spike"]["acc"][j], longer["twin"]["acc"][j]
        s1, t1, tab = acc["SNN (surrogate)"][k], acc["non-spiking twin"][k], acc["coincidence table"][k]
        ok &= np.sign(t3 - s3) == np.sign(t1 - s1) and np.sign(tab - s3) == np.sign(tab - s1)
        print(f"  world {w}: SNN {s1:.4f} -> {s3:.4f}, twin {t1:.4f} -> {t3:.4f} at three times the steps; table {tab:.4f}")
    lines["L10"] = bool(ok)
print("the SNN at dt 0.5 ms minus at dt 1 ms, per world:", " ".join(f"{h:+.4f}" for h in half))
word = {True: "passed", False: "failed", None: "not run"}
for k, v in lines.items():
    print(f"{k}: {word[v]}")
json.dump(dict(acc=acc, summary=summary, diff=D, lines=lines, half=half.tolist()), open(os.path.join(P.RUNS, "judge.json"), "w"))
