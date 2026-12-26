"""python -B make_results.py : writes src/learn/data/neural-processes-results.js from the saved runs."""
import json, os, re, sys
import numpy as np
from scipy.stats import t as student
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/neural-processes"); os.chdir(CODE)
runs = {w: [json.load(open(f"runs/{w}-{r}.json")) for r in range(5)] for w in ("steady", "fault")}
fed = [json.load(open(f"runs/fed-back-{r}.json")) for r in range(3)]
def every(world, k, arm, mark, part=None):
    v = [r[k][arm] for r in runs[world] if arm in r[k]]
    return np.array([(a[part] if part else a)[mark] for a in v])
def half(d): return student.ppf(.975, len(d) - 1) * d.std(ddof=1) / len(d) ** .5
def say(name, d): print(f"{name}: {d.mean():.3f}, 95% t interval {d.mean() - half(d):.3f} to {d.mean() + half(d):.3f}, runs {np.round(d, 3).tolist()}")
arms = ["exact", "one kernel", "one kind", "kinds", "similar nights", "average night", "cnp", "attentive", "latent"]
def scores(world, mark): return {a: {k: round(float(every(world, k, a, mark).mean()), 4) for k in runs[world][0] if k.isdigit()} for a in arms + ["kernel from 10 nights", "cnp 16", "cnp 256"] if a in runs[world][0]["3"] and mark in runs[world][0]["3"][a]}
gaps = {k: {a: np.round(every("fault", k, "exact", "one_bell") - every("fault", k, a, "one_bell"), 4).tolist() for a in arms[1:] if a != "average night"} for k in ("3", "10")}
chance = {k: {f"{a} | {p}": {m: round(float(every("fault", k, a, m, p).mean()), 4) for m in ("distance", "above_02", "brier")} for a in arms for p in ("place_by_place", "whole") if p in runs["fault"][0][k][a]} for k in ("2", "3", "10")}
same_nights = json.load(open("runs/same-nights.json"))
feeding = {k: {"place by place": same_nights[k], **{o: [round(f[k][o]["distance"], 4) for f in fed] for o in fed[0][k]}} for k in fed[0]}
same = [[float(a), float(b), float(c)] for a, b, c in re.findall(r"fault\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)", open("by_hand.stdout.txt").read())]
data = dict(steady=scores("steady", "one_bell"), fault=scores("fault", "one_bell"), faultShape=scores("fault", "full_shape"), steadyMiss=scores("steady", "miss_at_readings"), faultMiss=scores("fault", "miss_at_readings"),
            coverage=scores("fault", "coverage"), gaps=gaps, chance=chance, feeding=feeding, sameReading=same)
out = os.path.join(ROOT, "src/learn/data/neural-processes-results.js")
open(out, "w", encoding="utf8", newline="\n").write("// Written by docs/teaching/skill-conformance-review/conditional-neural-processes-cnp-neural-processes/make_results.py from public/learn-code/neural-processes/.\nexport default {\n"
    + ",\n".join(f"  {k}: {json.dumps(v)}" for k, v in data.items()) + "\n};\n")
for k in ("3", "10"):
    say(f"fault {k}: kinds minus attentive", every("fault", k, "kinds", "one_bell") - every("fault", k, "attentive", "one_bell"))
    say(f"fault {k}: attentive minus similar nights", every("fault", k, "attentive", "one_bell") - every("fault", k, "similar nights", "one_bell"))
    say(f"fault {k}: attentive minus cnp", every("fault", k, "attentive", "one_bell") - every("fault", k, "cnp", "one_bell"))
    say(f"fault {k}: attentive minus one kind", every("fault", k, "attentive", "one_bell") - every("fault", k, "one kind", "one_bell"))
    say(f"steady {k}: one kernel minus attentive", every("steady", k, "one kernel", "one_bell") - every("steady", k, "attentive", "one_bell"))
    say(f"steady {k}: attentive minus kinds", every("steady", k, "attentive", "one_bell") - every("steady", k, "kinds", "one_bell"))
    say(f"steady {k}: miss, attentive over cnp", every("steady", k, "attentive", "miss_at_readings") / every("steady", k, "cnp", "miss_at_readings"))
say("fault 20: kinds minus attentive", every("fault", "20", "kinds", "one_bell") - every("fault", "20", "attentive", "one_bell"))
for a in ("cnp 16", "cnp", "cnp 256"): print("steady 10", a, "score", every("steady", "10", a, "one_bell").tolist(), "miss", every("steady", "10", a, "miss_at_readings").tolist())
for k in ("2", "3", "10"):
    say(f"chance {k}: place by place minus latent whole (distance)", every("fault", k, "attentive", "distance", "place_by_place") - every("fault", k, "latent", "distance", "whole"))
    print("  fed back", feeding[k])
print({k: v for k, v in data.items() if k not in ("gaps", "sameReading")})
print("chosen", [r["notes"]["kinds"][:20] for w in runs for r in runs[w]]); print("scoring seconds", sum(r["processor_seconds"] for w in runs for r in runs[w]))
