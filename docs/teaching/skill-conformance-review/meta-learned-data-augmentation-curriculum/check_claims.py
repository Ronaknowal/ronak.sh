"""python -B check_claims.py [folder with page.txt, links.json, states.txt] [--page copy.jsx] : results against raw scores, labs against Python, numbers in sentences, outputs, words, leaks, links. Writes nothing."""
import json, os, re, subprocess, sys
sys.dont_write_bytecode = True; sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/learned-data"); ARGS = sys.argv[1:]; PAGE = ARGS[ARGS.index("--page") + 1] if "--page" in ARGS else None; ARGS = [a for a in ARGS if a not in ("--page", PAGE)]; PAGE = PAGE and os.path.abspath(PAGE)
FOLDER = os.path.abspath(ARGS[0]) if ARGS else None
sys.path[:0] = [CODE, HERE]; os.chdir(CODE); import henhouse as h, weights as w, copies as c, one_step as one, make_results
bad = []
def ok(name, fine): print(("ok   " if fine else "BAD  ") + name); fine or bad.append(name)
load = lambda n: json.load(open(n + ".json", encoding="utf8"))
W, C, O, P = (load("results-" + n) for n in ("weights", "copies", "order", "past")); SW, SC, SO = (load("scores-" + n) for n in ("weights", "copies", "order"))

# 1. Means and intervals from the raw scores
ok("weights: means", all(abs(np.mean(v) - W[k]["mean"][a]) < .02 for k, r in SW.items() for a, v in r.items())); ok("weights: 1,000 flocks", all(len(v) == 1000 for r in SW.values() for v in r.values()))
ok("copies: means", all(abs(np.mean(SC[a]) - v) < .02 for a, v in C["mean"].items())); ok("order: means", all(abs(np.mean(SO[a]) - v) < .02 for a, v in O["mean"].items()))
fine = True
for k, r in SW.items():
    for name, v in W[k]["gaps"].items():
        a, b = name.split(" minus "); a = "walk: " + a[5:] if a.startswith("walk ") else a; b = "walk: " + b if name.startswith("walk ") else b
        fine &= np.allclose(h.gap(r[a], r[b]), v, atol=.02)
ok("weights: gaps and intervals", bool(fine))

# 2. Page data and labs
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True, encoding="utf8").stdout)
ok("page data is what make_results.py writes", open(os.path.join(ROOT, "src/learn/data/learned-data-results.js"), encoding="utf8").read() == make_results.text())
def same(y, f, a, r): s, j, p, q, new = one.one_step([(1, 2), (2, 1), (1, y)], (1, 2), f, a); return np.allclose(s, r["g"]) and np.allclose(q, r["w"]) and abs(new - r["next"]) < 1e-9 and abs(one.loss(new, (1, 2)) - r["after"]) < 1e-9
ok("step lab", all(same(*z) for z in v["steps"]))
for r in v["flocks"]:
    x, y, cx, cy = (np.array([r[a][b]]) for a, b in (("slip", "x"), ("slip", "y"), ("judge", "x"), ("judge", "y"))); q = w.learned(x, y, lambda s: (cx, cy), (40,))[40]; t = h.fit(x, y, q)
    ok("judge lab", np.allclose(q[0], r["w"], atol=1e-5) and abs(h.miss(t)[0] - r["miss"]) < .01 and abs(1000 * max(h.says(t, cx, cy)[0] - .0144, 0) ** .5 - r["says"]) < .05 and abs(h.miss(h.together(x, y, np.ones(y.shape), cx, cy, 8))[0] - r["one"]) < .01)
for r in v["policies"]:
    x, y = np.array([r["slip"]["x"]]), np.array([r["slip"]["y"]]); a, b, aa, bb = c.averages(x, y); z = r["z"]; pick = ((0, 0, z["turn"]), (4, 1, z["step"]), (2, 7, z["loud"]))
    ok("policy lab", np.allclose(c.solve(a + sum(s * aa[i, k] for i, k, s in pick), b + sum(s * bb[i, k] for i, k, s in pick))[0], r["rule"], atol=1e-6)); ok("turned copy at equal share gives a symmetric rule", np.allclose(r["even"][:8], r["even"][:8][::-1], atol=1e-9))
print("     lab world, equal weights, 40 flocks: %.0f g; table: %.0f g" % (v["wide"], W["two causes 0.4"]["mean"]["equal, checked hens not used"]))
g = np.random.default_rng(3); X, y, _, cx, cy = h.slips(g, 1, 60, .4, 12); q = np.ones(60); d = 1e-5   # slope through the finished fit
A = (X[0] * q[:, None]).T @ X[0] + h.RIDGE * 60 * h.PULL; loss = lambda q: ((cx[0] @ np.linalg.solve((X[0] * q[:, None]).T @ X[0] + h.RIDGE * 60 * h.PULL, X[0].T @ (q * y[0])) - cy[0]) ** 2).mean()
t = np.linalg.solve(A, X[0].T @ y[0]); gv = 2 * (cx[0] * (cx[0] @ t - cy[0])[:, None]).mean(0); s = X[0] @ np.linalg.solve(A, gv) * (y[0] - X[0] @ t)
ok("slope through the finished fit, by small changes", np.allclose(s, [(loss(q + d * e) - loss(q - d * e)) / 2 / d for e in np.eye(60)], atol=1e-6))

# 3. Numbers written into sentences
src = open(PAGE or os.path.join(ROOT, "src/learn/data/topics/learned-data.jsx"), encoding="utf8").read(); plain = src.replace("−", "-")
def need(text, true=True): ok("on the page: " + text, text in plain and bool(true))
M = {k: r["mean"] for k, r in W.items() if isinstance(r, dict) and "mean" in r}; a4, a6, ba, a2, a0 = (M[k] for k in ("two causes 0.4", "two causes 0.6", "basket only 0.4", "two causes 0.2", "two causes 0.0")); R = round; G = lambda k, n: W[k]["gaps"][n]
holds0 = lambda a, b: abs(h.gap(a, b)[0]) < h.gap(a, b)[1]; apart = lambda a, b, sign: abs(h.gap(a, b)[0]) > h.gap(a, b)[1] and sign * h.gap(a, b)[0] > 0
need("gets below 153 g", int(1000 * h.FLOOR ** .5) == 153); need("misses by 400 g", R(h.AVERAGE) == 400)
L, E = "before: learned", "equal, checked hens not used"; need("by 39 grams", R(a4[E] - a4[L]) == 39); need("saves 39 g against equal weights, and 19 g", R(a4["both, a checked hen counts once"] - a4[L]) == 19); need("comes within 2 grams of the learned weights", a4["before: one weight"] - a4[L] < 2); need("already saves 20 of those grams", R(a4[E] - a4["both, a checked hen counts once"]) == 20)
b = load("settings-weights"); need("8 times, or 11 times", [R(b[k]["one weight"]) for k in ("two causes 0.4", "two causes 0.6", "basket only 0.4")] == [8, 11, 11]); need("stops after two steps and counts a checked hen 12 times", b["two causes 0.6"]["learned"] == [2, 12.0])
gaps = [G(k, "before: learned minus before: one weight") for k in ("two causes 0.4", "two causes 0.6", "basket only 0.4")]; need("1.5 ± 0.5 g, 0.5 ± 0.3 g and 3.5 ± 0.7 g", [(R(-x, 1), R(e, 1)) for x, e in gaps] == [(1.5, .5), (.5, .3), (3.5, .7)] and all(-x > e for x, e in gaps)); need("One dial comes close.")
H3 = ("two causes 0.4", "two causes 0.6", "basket only 0.4"); dg = [h.gap(SW[k][L], SW[k]["before: drop"]) for k in H3]
need("comes as close as the one dial (at 40% not settled apart from the learned weights, 0.4 and 3.6 g behind them in the other two columns)", holds0(SW[H3[0]][L], SW[H3[0]]["before: drop"]) and all(apart(SW[k][L], SW[k]["before: drop"], -1) for k in H3[1:]) and [R(-x, 1) for x, e in dg[1:]] == [.4, 3.6] and all(abs(h.gap(SW[k]["before: drop"], SW[k]["before: one weight"])[0]) < 1 for k in H3))
need("gives 211 g, better than all weighing", R(ba["judge: offset"]) == 211 and ba["judge: offset"] < min(x for k, x in ba.items() if "offset" not in k and "limit" not in k)); need("With two causes this fails", a4["judge: offset"] > a4["both, a checked hen counts once"])
wide = [m["judge: one weight, wide list"] - m["judge: one weight, sensible list"] for m in (a4, a6, ba)]; print("     cost of the wide list", np.round(wide, 1))
need("costs 11 to 13 g", R(min(wide)) == 11 and R(max(wide)) == 13)
x, e = G("two causes 0.4", "judge: learned minus judge: one weight, sensible list"); need("are not settled apart at 40%: they differ by 1.0 ± 1.3 g", (R(x, 1), R(e, 1)) == (1.0, 1.3) and abs(x) < e and holds0(SW[H3[0]]["judge: learned"], SW[H3[0]]["judge: one weight, sensible list"])); need("the dial is 6 g ahead", R(G("two causes 0.6", "judge: learned minus judge: one weight, sensible list")[0]) == 6)
six = [k for k in a4 if k.startswith("judge: ") and "offset" not in k]; need("218 g, belongs to", R(a4["judge: drop, checked count 6"]) == 218 and min(six, key=a4.get) == "judge: drop, checked count 6")
B2, B0 = SW["two causes 0.2"], SW["two causes 0.0"]; worse2 = [k for k in six if k != "judge: drop"]
need("gives 200 g; five of the six choices by the twelve hens were worse, from 205 to 214 g; dropping, at 201 g, is not settled apart from it", len(six) == 6 and R(a2["both, a checked hen counts once"]) == 200 and (R(min(a2[k] for k in worse2)), R(max(a2[k] for k in worse2))) == (205, 214) and all(apart(B2[k], B2["both, a checked hen counts once"], 1) for k in worse2) and R(a2["judge: drop"]) == 201 and holds0(B2["judge: drop"], B2["both, a checked hen counts once"]))
need("180 against 191 to 204 g", (R(a0["both, a checked hen counts once"]), R(min(a0[k] for k in six)), R(max(a0[k] for k in six))) == (180, 191, 204) and all(apart(B0[k], B0["both, a checked hen counts once"], 1) for k in six))
need("20% wrong: 200 against 205 to 214, and dropping 201, not settled apart. None wrong: 180 against 191 to 204")
S = W["judge size"]; need("end within half a gram of each other, at 204 and 187 g (this side run kept means only, so no interval is given)", all(R(S[n][k]) == z for n, z in (("24", 204), ("48", 187)) for k in ("judge: one weight, sensible list", "judge: learned")) and all(abs(S[n]["judge: one weight, sensible list"] - S[n]["judge: learned"]) < .5 for n in ("24", "48")) and "scores" not in json.dumps(S)); need("ends at 216 g and the sixty learned weights at 215 g, against 213 and 212 g", (R(P["past"]["one weight, wide list"]["10"][0]), R(P["past"]["sixty learned weights"]["10"][0]), R(a4["before: one weight"]), R(a4[L])) == (216, 215, 213, 212)); need("misses by only 194 g", R(S["48"]["checked hens only"]) == 194); q = W["two causes 0.4"]["chosen"]["wide"]; need("0.3 in 207 of the 1,000 flocks and 300 in 55", (q[0], q[-1], len(q)) == (207, 55, 20))
J = {k: {r["step"]: r for r in z} for k, z in W["new judge"].items()}; T = lambda k, s: R(J[k][s]["true"])
need("from 252 to 216 g", (T("same 12", 0), T("same 12", 10)) == (252, 216)); need("After 40 steps nothing is left of the gain, and after 150 the miss is 304 g", T("same 12", 40) >= 252 and T("same 12", 150) == 304); need("goes down to 158 g", T("12 new each step", 150) == 158); need("1.34 on average, wrong ones 0.50", (R(J["12 new each step"][150]["right"], 2), R(J["12 new each step"][150]["wrong"], 2)) == (1.34, .5)); need("The sixty learned weights with a fixed judge of 48 hens fall to 186 g and creep up only a little afterwards", min(T("same 48", s) for s in J["same 48"]) == 186 and T("same 48", 150) <= 191)
K = C["mean"]; c12 = {r["tries"]: r for r in C["curves"]["six kinds, judge of 12"]}; x, e = h.gap(SC["judge of 12: 12 dials, 1000 tries"], SC["judge of 12: 12 dials, 25 tries"]); need("from 167 to 151 g. The true miss moves by 0.8 ± 0.9 g, which is not settled", (R(c12[25]["says"]), R(c12[1000]["says"]), R(-x, 1), R(e, 1)) == (167, 151, .8, .9) and abs(x) < e and np.isclose(c12[25]["true"] - c12[1000]["true"], -x, atol=.01))
says = [np.sqrt(np.mean(np.square(SC[f"  says, 12, 12 dials, {n} tries"]))) for n in (25, 1000)]; ok("judge line of the tries drawing is the root of the mean squared score", np.allclose(says, [c12[25]["says"], c12[1000]["says"]], atol=1)); need("saves 26 g", R(K["no copies"] - K["a random policy, six kinds"]) == 26)
x, e = C["gaps"]["judge of 12: 12 dials, 25 tries minus judge of 12: two dials, six kinds"]; need("8.7 ± 1.1 g", (R(-x, 1), R(e, 1)) == (8.7, 1.1)); need("give 186.6 g", R(K["before: two dials, two named kinds"], 1) == 186.6); x, e = h.gap(SC["before: two dials, two named kinds"], SC["before: one policy from 40 flocks"]); need("gives 186.4 g; the difference, 0.14 g with an interval from -0.001 to 0.27 g, is not settled", R(K["before: one policy from 40 flocks"], 1) == 186.4 and (R(x, 2), R(x - e, 3), R(x + e, 2)) == (.14, -.001, .27) and abs(x) < e)
need("A sentence is not settled apart from twelve dials learned from 40 past flocks.")
need("beats twelve dials chosen by the twelve hens, and is not settled apart from twelve dials searched on 40 past flocks", all(apart(SC["before: two dials, two named kinds"], SC[f"judge of 12: 12 dials, {n} tries"], -1) for n in (25, 1000)) and abs(x) < e)
need("one true sentence about the data was not settled apart from twelve dials learned from 40 past flocks", abs(x) < e); need("One sensible dial came within 4 g of sixty learned weights", max(a['before: one weight'] - a[L] for a in (a4, a6, ba)) < 4); need("reach 178 g, the best number", R(K["judge of 200: 12 dials, 1000 tries"]) == 178)
Q = O["mean"]; parts = [(n, p) for n in (300, 1800) for p in ("end", "averaged")]; gain = lambda a, b: [Q[f"{b} {n} {p}"] - Q[f"{a} {n} {p}"] for n, p in parts]
z = gain("calm first, set grows", "random"); need("gains 5 to 8 g", (R(min(z)), R(max(z))) == (5, 8)); x, e = h.gap(SO["calm first, set grows 300 end"], SO["random 300 end"]); need("no larger than the noise, 5.8 ± 5.9 g", (R(-x, 1), R(e, 1)) == (5.8, 5.9) and abs(x) < e); need("in the other three columns it is clear", all(sum(h.gap(SO[f"calm first, set grows {n} {p}"], SO[f"random {n} {p}"])) < 0 for n, p in parts[1:])); z = gain("end with the calm", "random"); need("gains 26 to 53 g", (R(min(z)), R(max(z))) == (26, 53)); z = gain("random, weight by mark", "end with the calm"); need("is 4 g better still", [R(q) for q in z[2:]] == [4, 4] and max(z[:2]) < 0); need("only 7% of its slips", R(O["heaps"]["teacher, gentle 300 end"][1][2], 2) == .07); x, e = h.gap(SO["teacher, gentle 300 averaged"], SO["random 300 averaged"]); need("Averaged, its difference from random order there, 2.6 ± 3.8 g, is not settled", (R(x, 1), R(e, 1)) == (2.6, 3.8) and abs(x) < e)
row = lambda *v: [R(q) for q in v]
need("Shift 211; one dial 218; learned weights 214", row(ba["judge: offset"], ba["before: one weight"], ba[L]) == [211, 218, 214] or print(row(ba["judge: offset"], ba["before: one weight"], ba[L]))); need("One dial 213; dropping 213; learned weights 212", row(a4["before: one weight"], a4["before: drop"], a4[L]) == [213, 213, 212])
need("One dial 223, with wild values 234; learned weights 224", row(a4["judge: one weight, sensible list"], a4["judge: one weight, wide list"], a4["judge: learned"]) == [223, 234, 224]); print("     wide list exactly", a4["judge: one weight, wide list"], "basket one weight", ba["before: one weight"])
need("187; a random policy 213; twelve dials chosen by 12 hens 194", row(K["before: two dials, two named kinds"], K["a random policy, six kinds"], K["judge of 12: 12 dials, 1000 tries"]) == [187, 213, 194]); need("264 against 317 for random order; a learned teacher 301", row(Q["end with the calm 300 end"], Q["random 300 end"], Q["teacher, gentle 300 end"]) == [264, 317, 301])
s, j, p, q, new = one.one_step([(1, 1), (1, 4), (2, 6)], (1, 3), 2, .2); need("about 2.67 and the loss from 0.5 to about 0.056", (R(new, 2), R(one.loss(new, (1, 3)), 3)) == (2.67, .056)); need("about 2.33, loss about 0.222", R(one.loss(2 + .2 * 5 / 3, (1, 3)), 3) == .222); need("12⁵ = 248,832", 12 ** 5 == 248832)
s, j, p, q, new = one.one_step([(1, 2), (2, 1), (1, 3)], (1, 2), 1, .3); fr = lambda v: {1/3: "1/3", 2/3: "2/3", 0: "0"}.get(min((1/3, 2/3, 0), key=lambda z: abs(z - v)))
need("</M>: -1, 2 and -2.", s == [-1, 2, -2]); need("<strong>Slope of the judge</strong>: -1.", j == -1); need("judge’s slope: 1, -2 and 2.", p == [-1 * -1, 2 * -1, -2 * -1])
need("That gives 1/3, 0 and 2/3.", [fr(v) for v in q] == ["1/3", "0", "2/3"] and np.allclose(q, [1/3, 0, 2/3])); need("The weighted slope is -5/3, so <M>{\"\\\\varphi\"}</M> goes to 1.5.", np.isclose(sum(a * b for a, b in zip(q, s)), -5/3) and np.isclose(new, 1.5))
need("The loss on the checked hen falls from 0.5 to 0.125.", (one.loss(1, (1, 2)), one.loss(new, (1, 2))) == (.5, .125)); eq = 1 - .3 * np.mean(s); need("would only reach 1.1, and the loss 0.405.", (R(eq, 3), R(one.loss(eq, (1, 2)), 3)) == (1.1, .405)); need("about 10<sup>32</sup>", 32 < np.log10(1760.) * 10 < 33)

need("67.97% and learned weights 86.92 ± 0.19%"); need("86.55 ± 0.24%"); need("61.34 ± 2.06% against 58.54 ± 0.52%"); need("86.8%, learned frequencies 87.4% and AutoAugment 87.7%"); need("97.3, 97.4 and 97.4%"); need("an error of 2.6%. Random frequencies and strengths gave 3.0%, a wholly random policy 3.1%")   # seen on page images, saved beside review.md

# 4. Outputs, words, leaks, links
out = subprocess.run([sys.executable, "-B", "one_step.py"], capture_output=True, text=True, check=True).stdout; saved = open("one_step.stdout.txt", encoding="utf8").read(); ok("output of one_step.py", out.split() == saved.split() and saved.replace("\r", "").strip() in src)
body = re.sub(r"<details>.*?</details>", "", src, flags=re.S)
for word in ("next lesson", "in this module", "(planned)", "fixture", "canonical", "receipt", "obviously", "simply adding the twelve", "state of the art", "does as well", "does the same", "level as well", "again end level", "same within the noise", "gains nothing", "version"): ok("without: " + word, word not in src.lower())
programs = " ".join(open(f, encoding="utf8").read() for f in os.listdir(".") if f.endswith((".py", ".md", ".stdout.txt")))
for leak in ("0.056", "2.67", "0.222", "248,832", "0.4 and 0.1", "196 g", "112 g", "288 g", "254 against"): ok("not in the body or programs: " + leak, leak not in body and leak not in programs)
if FOLDER:
    nav = open(os.path.join(ROOT, "src/learn/data/generated/navigation.js"), encoding="utf8").read(); text = open(os.path.join(FOLDER, "page.txt"), encoding="utf8").read()
    for l in json.load(open(os.path.join(FOLDER, "links.json"))):
        if l and l.startswith("/learn/topic/"): ok("link " + l, f'"id":"{l[13:]}"' in nav)
        elif l and l.startswith("/learn-code/"): ok("file " + l, os.path.exists(os.path.join(ROOT, "public" + l)))
    states = open(os.path.join(FOLDER, "states.txt"), encoding="utf8").read(); ok("no NaN or undefined", not re.search(r"NaN|undefined|Infinity", text + states)); ok("no lab state gives task 1 away", not re.search(r"goes to 2\.67.*→ 0\.056", states))
print(len(bad), "faults", bad); sys.exit(bool(bad))
