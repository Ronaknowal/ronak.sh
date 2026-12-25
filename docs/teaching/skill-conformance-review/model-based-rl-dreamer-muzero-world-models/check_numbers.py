"""python -B check_numbers.py : the numbers printed on the page against the programs and their saved results."""
import json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
page = open(os.path.join(ROOT, "src/learn/data/topics/model-based-rl.jsx"), encoding="utf8").read()
os.chdir(os.path.join(ROOT, "public/learn-code/model-based-rl")); sys.path.insert(0, os.getcwd())
import dyna
from maze import *
from race import choose, load, middle
bad = done = 0
def has(*texts):
    global bad, done
    for t in texts:
        done += 1
        if t not in page: bad += 1; print("NOT ON THE PAGE:", t)
for name, block in re.findall(r'<Output file="([\w.]+): output">\{`(.*?)`\}</Output>', page, re.S):
    same = block.strip() == open(name.replace(".py", ".stdout.txt"), encoding="utf8").read().replace("\r", "").strip()
    done += 1; bad += not same; print("output of", name, "ok" if same else "DIFFERS")
V, Q = plan(SHUT); g = GAMMA
has(f"0.95^{{15}} = {V[S]:.3f}", "231 moves", f"is promised {g**11:.3f} in place of {V[S]:.3f}", "10 moves to the hedge, one push and 18 moves round, 29 in place of 16")
V7, Q7 = plan(SHUT, opens=.7); has(f"worth {V7[S]:.3f} against {V[S]:.3f}", f"{10 + 1/.7 + 1:.2f} moves on average")
lim = [p for p in np.arange(.15, .22, .0005) if (lambda q: q[S, LEFT] > q[S, RIGHT])(plan(SHUT, opens=p)[1])][0]; print("limit for the left way", lim); assert round(lim, 2) == .18
has(f"= {g**15/(1-g):.2f}", f"it promises {g**15/(1-g*g):.2f}", f"promises {g**15*.99**15:.3f}, {100*(1-.99**15):.0f}% too little", f"0.7^3 = {.7**3:.3f}", "With chance 0.027", f"= {np.sqrt(.21):.3f}")
r = {a: json.load(open(f"results/maze-{a}.json")) for a in dyna.ARMS}
G = {a: np.where(np.array(x["good"]) < 0, 10**6, x["good"]) for a, x in r.items()}
W = [G[a] - np.array(r[a]["first"]) for a in ("last-50", "replay-50")]
m, a, b = dyna.spread(np.stack(W, 1), lambda v: np.median(v[..., 0], 1) / np.median(v[..., 1], 1))
has(f"{m:.2f} times that of the pile (95% interval {a:.2f} to {b:.2f}", f"In {int((W[0] == W[1]).sum())} of the 100 runs", f"in {int((G['none-0'] == 10**6).sum())} of 100 runs")
fine = json.load(open("results/maze-fine.json")); w = [np.where(np.array(fine[k]["good"]) < 0, 10**6, np.array(fine[k]["good"]) - fine[k]["first"]) for k in ("last", "replay")]
m, a, b = dyna.spread(np.stack(w, 1), lambda v: np.median(v[..., 0], 1) / np.median(v[..., 1], 1))
has(f"the median wait is {np.median(w[0]):.0f} steps for the notebook and {np.median(w[1]):.0f} for the pile", f"the ratio is {m:.2f} ({a:.2f} to {b:.2f}). Then the notebook was earlier in {(w[0] < w[1]).sum()} runs and the pile in {(w[0] > w[1]).sum()}")
none = G["last-50"] == 10**6; both = W[0] == W[1]
has(f"{none.sum()} never became good with either, and {(both & ~none).sum()} were good at the same 100-step check", f"with 50 to {np.median(W[0]):.0f} for the notebook and {np.median(W[1]):.0f} for the pile")
slow = {a: json.load(open(f"results/slower-{a}.json")) for a in ("none-0", "last-50", "replay-50")}
wait = {a: np.median(np.where(np.array(x["good"]) < 0, 10**6, np.array(x["good"]) - x["first"])) for a, x in slow.items()}
assert not any(g < 0 for a in ("last-50", "replay-50") for g in slow[a]["good"]) and all(r[a]["alpha"] == 0.1 for a in ("none-0", "last-5", "last-50", "replay-5", "replay-50"))
has(f"the median waits were {wait['last-50']:.0f} and {wait['replay-50']:.0f} steps", f"still waited about {round(wait['none-0'], -2):,.0f} steps")
sets = lambda arm: "{} and {}".format(r[arm]["alpha"], r[arm]["epsilon"])
has(f"{sets('none-0')} for real moves only, {sets('last-5')} for the notebook with 5 updates, {sets('replay-5')} for the pile with 5, and {sets('last-50')} for both with 50"); assert sets("last-50") == sets("replay-50")
assert [sets("gate-" + a) for a in ("last", "counts", "replay")] == ["0.03 and 0.1", "0.03 and 0.1", "0.01 and 0.1"] == ["{} and {}".format(*dyna.choose("gate-" + a)[0]) for a in ("last", "counts", "replay")]
stuck = [set(np.where(G[a] == 10**6)[0]) for a in ("last-50", "replay-50")]; assert stuck[0] == stuck[1] and len(stuck[0]) == 6
assert all(abs(r[a]["checks"][i][-1] - g**27) < 1e-3 for a in ("last-50", "replay-50") for i in stuck[0])
mean, S_ = (lambda v: v.mean(1)), {}
for n in ("maze", "again", "first"):
    share = {a: np.array(json.load(open(f"results/{n}-gate-{a}.json"))["late_share"]) for a in ("last", "counts", "replay")}
    S_[n] = [dyna.spread(share["counts"] - share[x], mean)[:3] for x in ("last", "replay")]
f3 = "{:.3f} more than the last result (95% interval {:.3f} to {:.3f}) and {:.3f} more than the pile ({:.3f} to {:.3f})"
has(f3.format(*S_["maze"][0], *S_["maze"][1]), "got {:.3f} ({:.3f} to {:.3f}) and {:.3f} ({:.3f} to {:.3f})".format(*S_["again"][0], *S_["again"][1]), f"ahead of the last result by {S_['first'][0][0]:.3f}")
miss = {a: G["gate-" + a] == 10**6 for a in ("last", "counts")}
has(f"{miss['counts'].sum()} runs with counts, {miss['last'].sum()} with last results, and {(miss['counts'] & miss['last']).sum()} of these are the same seeds")
push = np.array(r["gate-counts"]["pushes"])[miss["counts"]]; assert push.min() > 2000; has(f"In all of those {len(push)} runs")
out = open("missing_lines.stdout.txt").read(); has(*["opens with chance " + " to ".join(re.search(r"counts: ([\d.]+) to ([\d.]+)", out).groups())]); assert "at least 1," in out
d = np.array(json.load(open("results/doubt.json"))); med = np.median(d, 0); assert (d[:, 4] > 4 * d[:, 5]).all()
has(f"{med[4]:.3f}, more than five times the disagreement of {med[5]:.3f}"); assert med[4] > 5 * med[5]
look = [l.split() for l in open("look_ahead.stdout.txt") if l.startswith("CEM")]; L = {l[-4]: round(float(l[-2])) for l in look}
has("mean return was −{} with 10 steps ahead, −{} with 15, −{} with 20 and −{} with 30".format(*[-L[h] for h in ("10", "15", "20", "30")]))
from race import ratio
model, sac, sixteen, four = [load(f"race-{n}-*.json") for n in ("final-model", "final-sac", "sixteen-sac", "four-sac")]
print("settings", choose("model"), choose("sac")); assert choose("model") == (200, 20) and choose("sac") == (200, 32)
q, lo, hi = ratio(model, sac); w = sorted(x["works"] for x in sac)
med_ = lambda runs: np.median([x["works"] or 10**9 for x in runs])
has(f"With 32 updates SAC’s median is {med_(sac):.0f}. That is {q:.1f} times the model’s, with a 95% interval from {lo:.1f} to {hi:.1f}", f"anything from {w[0]} to {w[-1]:,} steps", f"{med_(model):.0f} real steps against {med_(four):,.0f}")
again = lambda runs: sum(any(c[0] > (x["works"] or 10**9) and c[1] < -200 for c in x["checks"]) for x in runs)
upto = lambda runs, t: [dict(x, checks=[c for c in x["checks"] if c[0] <= t]) for x in runs]
assert again(upto(sac, 1400)) == 2 and again(four) == 0 and w.count(400) == 3 and again(sac) == 3 and again(model) == 0 and sum(x["works"] is None for x in sixteen) == 2 and sum(x["works"] <= 600 for x in model) == 9
has(f"600 against {(med_(sac) - 200) * 32:,.0f} with 32 updates and {(med_(four) - 200) * 4:,.0f} with 4")
S1, S2 = middle([x["last"] for x in model]), middle([x["last"] for x in four]); gap = np.percentile(S1[3] - S2[3], [2.5, 97.5])
has(f"higher by {-gap[1]:.1f} to {-gap[0]:.1f} points")
print("last scores", S1[:3], S2[:3], "difference", S1[0] - S2[0], gap, "true", load("race-true.json"), "alone", load("race-alone-*.json"))
print("checked", done, "bad", bad); sys.exit(bad > 0)
