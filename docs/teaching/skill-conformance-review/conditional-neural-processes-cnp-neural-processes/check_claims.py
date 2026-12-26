"""python -B check_claims.py : numbers written into the text of the page, recomputed from the saved runs and formulas."""
import json, math, os, re, sys
sys.stdout.reconfigure(errors="replace")   # an ordinary Windows console cannot print every sign
import numpy as np
from scipy.stats import t as student
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
os.chdir(ROOT)
text = open("src/learn/data/topics/neural-processes.jsx", encoding="utf8").read()
R = {w: [json.load(open(f"public/learn-code/neural-processes/runs/{w}-{r}.json")) for r in range(5)] for w in ("steady", "fault")}
F = [json.load(open(f"public/learn-code/neural-processes/runs/fed-back-{r}.json")) for r in range(3)]
O = json.load(open("public/learn-code/neural-processes/runs/outside.json"))
bad = 0
def claim(what, value, digits, phrase):
    global bad
    said = f"{value:.{digits}f}".replace("-", "−")
    ok = phrase.replace("#", said) in text and text.count(phrase.replace("#", said)) >= 1
    bad += not ok; print("ok " if ok else "BAD", what, value, "|", phrase.replace("#", said).replace("−", "-"))
def d(w, k, a, b): return np.array([r[k][a]["one_bell"] - r[k][b]["one_bell"] for r in R[w]])
def ends(x): h = student.ppf(.975, 4) * x.std(ddof=1) / 5 ** .5; return x.mean() - h, x.mean() + h
x = d("steady", "10", "one kernel", "attentive"); claim("steady 10", x.mean(), 2, "by # on average over five runs"); claim("low", ends(x)[0], 2, "interval # to 0.25"); claim("high", ends(x)[1], 2, "0.16 to #:")
x = d("fault", "3", "kinds", "attentive"); claim("fault 3", x.mean(), 2, "network by # (95%"); claim("low", ends(x)[0], 2, "interval # to 0.12"); claim("high", ends(x)[1], 2, "0.07 to #)"); assert (x > 0).all()
x = d("fault", "10", "kinds", "attentive"); claim("fault 10", x.mean(), 2, "with ten by # ("); claim("low", ends(x)[0], 2, "(# to 0.16)"); claim("high", ends(x)[1], 2, "0.12 to #)"); assert (x > 0).all()
x = d("fault", "20", "kinds", "attentive"); claim("fault 20", x.mean(), 2, "shrunk to #"); claim("low", ends(x)[0], 2, "(# to 0.08)"); claim("high", ends(x)[1], 2, "to #)")
claim("similar 10", d("fault", "10", "attentive", "similar nights").mean(), 2, "leads them by # there"); claim("kernel 10", d("fault", "10", "attentive", "one kernel").mean(), 2, "one kernel by #.")
claim("steady kinds", d("steady", "10", "kinds", "attentive").mean(), 2, "network too, by # with ten")
def m(w, k, a, mark, part=None): return np.mean([(r[k][a][part] if part else r[k][a])[mark] for r in R[w]])
claim("cnp miss", m("steady", "10", "cnp", "miss_at_readings"), 2, "off by # °C"); print("quarter:", m("steady", "10", "attentive", "miss_at_readings") / m("steady", "10", "cnp", "miss_at_readings"))
e = {k: m("fault", k, "exact", "distance", "place_by_place") for k in ("2", "3", "10")}
claim("bells 2", e["2"], 2, "off by # on average with two"); claim("bells 3", e["3"], 2, "# with three and"); claim("bells 10", e["10"], 2, "and # with ten")
print("one in four:", m("fault", "2", "exact", "above_02", "place_by_place"))
claim("attentive 2", m("fault", "2", "attentive", "distance", "place_by_place"), 2, "place by place is off by #."); claim("latent 2", m("fault", "2", "latent", "distance", "whole"), 2, "brings its network to #,")
claim("fed 2", np.mean([f["2"]["random"]["distance"] for f in F]), 2, "attentive one to # (from"); claim("luck", np.mean([f["2"]["100 draws of the exact answer"]["distance"] for f in F]), 2, "about # is the luck")
for k in ("2", "3", "10"): claim("kinds whole " + k, m("fault", k, "kinds", "distance", "whole"), 2, "error of # throughout")
for name in ("exact", "one kernel", "attentive"):
    print(name, [round(float(np.mean([v[i] for v in O[w][name]])), 3) for w in ("steady 10", "quick 10") for i in (1, 0)])
def log(y, mu, s): return -(y - mu) ** 2 / 2 / s / s - math.log(s) - .5 * math.log(2 * math.pi)
claim("Ada", log(5.6, 5, 1), 2, "0.92 = #. Ben"); claim("Ben", log(5.6, 6, .25), 2, "0.92 = #. Ben is"); claim("lead", log(5.6, 6, .25) - log(5.6, 5, 1), 2, "ahead by #."); claim("Ben 5.3", log(5.3, 6, .25), 2, "scored # and Ada"); claim("Ada 5.3", log(5.3, 5, 1), 2, "and Ada #.")
print("river", 1 - .99 ** 168); x = d("steady", "3", "one kind", "attentive"); claim("joint 3", x.mean(), 2, "by # with three readings (0.05"); claim("low", ends(x)[0], 2, "readings (# to 0.10)"); claim("high", ends(x)[1], 2, "(0.05 to #)")
x = d("steady", "10", "one kind", "attentive"); claim("joint 10", x.mean(), 2, "and # with ten (0.15"); claim("low", ends(x)[0], 2, "ten (# to 0.25)"); claim("high", ends(x)[1], 2, "(0.15 to #)")
x = d("steady", "1", "one kernel", "attentive"); claim("kernel 1", x.mean(), 2, "both leads are #"); claim("joint 1", d("steady", "1", "one kind", "attentive").mean(), 2, "both leads are #"); claim("low", ends(x)[0], 3, "kernel: # to 0.065"); claim("high", ends(x)[1], 3, "0.002 to #)")
x = d("fault", "1", "similar nights", "attentive"); claim("similar 1", x.mean(), 2, "attentive network, by # ("); claim("low", ends(x)[0], 2, "(# to 0.07)"); claim("high", ends(x)[1], 2, "(0.02 to #)")
claim("similar whole 2", m("fault", "2", "similar nights", "distance", "whole"), 2, "similar nights, at #, are")
S = json.load(open("public/learn-code/neural-processes/runs/same-nights.json")); claim("same nights", np.mean(S["2"]), 2, "(from # on the same 200")
print("early to late minus place by place:", [round(np.mean([f[k]["early to late"]["distance"] for f in F]) - np.mean(S[k]), 3) for k in S])
T = open("public/learn-code/neural-processes/tonight.stdout.txt").read()
for world, a, b in re.findall(r"(\w+) +lost: whole nights ([\d.]+), place by place ([\d.]+)", T): claim(world, 100 * float(a), 0, "'#%', '" + f"{100 * float(b):.0f}%'")
for v, s in re.findall(r"hours ([\d.]+) \+- ([\d.]+)", T): claim("nine hours", float(v), 1, f"'# ± {float(s):.1f}'")
P = "public/learn-code/neural-processes/pilot/"
w = re.findall(r"^K +(\d+) mse ([\d.]+)", open(P + "waves.stdout.txt").read(), re.M)
claim("waves CNP", float(w[0][1]), 3, "'#', '" + w[1][1] + "'"); claim("waves attentive", float(w[2][1]), 3, "'#', '" + w[3][1] + "'")
line = re.search(r"switch k 3 exact (-[\d.]+).*?similar1000\(.*?\) (-[\d.]+)", open(P + "base.stdout.txt").read())
claim("pilot similar", float(line[2]), 2, "'similar nights, full shape', '#', '" + f"{float(line[1]) - 1e-9:.2f}'".replace("-", "−")); claim("pilot similar behind", float(line[1]) - float(line[2]), 2, "within # of the exact")
for file, name, col in (("one-draw", "one draw for the night, full shape", 1), ("attentive", "attentive network, one bell", 2)):
    v = re.search(r"k +3 score exact (-[\d.]+) bell (-[\d.]+) net (-[\d.]+)", open(P + f"small-wobble-{file}.stdout.txt").read())
    claim("pilot " + file, float(v[3]), 2, name + "', '#', '" + f"{float(v[col]):.2f}'".replace("-", "−")); print("   behind exact", round(float(v[col]) - float(v[3]), 3))
print("BAD claims:", bad)
