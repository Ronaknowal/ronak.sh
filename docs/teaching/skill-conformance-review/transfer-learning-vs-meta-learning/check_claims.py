"""python -B check_claims.py : numbers of the page against the saved runs and the arithmetic. Writes nothing into the repository."""
import os, re, subprocess, sys, tempfile, json
os.environ["OMP_NUM_THREADS"] = "1"
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/transfer-meta")
sys.path[:0] = [HERE, CODE]; sys.dont_write_bytecode = True
import make_results, results as r, clients
page = open(os.path.join(ROOT, "src/learn/data/topics/transfer-meta.jsx"), encoding="utf8").read()
bad = 0
def ok(name, good, seen=""):
    global bad
    bad += not good; print("ok " if good else "BAD", name, seen)
def says(name, text, value, digits):
    ok(name, text in page and f"{value:.{digits}f}" in text, f"{value:.4f}")

ok("results.js is what the runs give", open(os.path.join(ROOT, "src/learn/data/transfer-meta-results.js"), encoding="utf8").read() == make_results.text())
for name in ("clients.py", "plans.py"):                             # program outputs, word for word
    out = subprocess.run([sys.executable, "-B", name], cwd=CODE, capture_output=True, text=True).stdout.rstrip("\n")
    ok(name + " output on the page", out in page); ok(name + " saved output", out == open(os.path.join(CODE, name.replace(".py", ".stdout.txt"))).read().rstrip("\n"))
for name in ("results.py", "test_painter.py"):
    out = subprocess.run([sys.executable, "-B", name], cwd=CODE, capture_output=True, text=True).stdout
    ok(name + " saved output", out == open(os.path.join(CODE, name.replace(".py", ".stdout.txt"))).read())

out, worlds = r.load(); m = lambda cell, arm, K, h="habit": r.scores(out[cell][arm], h, K).mean()
O, S, P, G, A, T, H = "one answer", "shared plus correction", "practise", "products", "marks alone", "same ten", r.THREE
ok("five worlds", worlds == [920, 921, 922, 923, 924])
says("closes 97%", "corrections close 97% of", 100 * (m("0/200", O, "5") - m("0/200", S, "5")) / (m("0/200", O, "5") - m("0/200", P, "5")), 0)
c, w, h, d = make_results.build()
ok("lead settled at 200", d["shared-practise"][1] > 0); ok("agreeing: alike within .02", all(abs(v) < .02 for k in ("agree one-practise", "agree shared-one") for v in d[k][1:3]))
ok("same marks: settled, and behind the corrections", d["same-practise"][1] > 0 and d["few same-practise"][1] > 0 and m("0/200", T, "5") > m("0/200", S, "5") and m("0/20", T, "5") > m("0/20", S, "5"))
few5 = r.scores(out["0/20"][S], "habit", "5") - r.scores(out["0/20"][P], "habit", "5")
ok("20 clients: three worlds for the corrections, two for practising, not settled at 5 and 10", (few5 < 0).sum() == 3 and all(d[f"few shared-practise {K}"][1] < 0 < d[f"few shared-practise {K}"][2] for K in ("5", "10")), few5)
ok("not settled at any number of marks", all((lambda i: i[1] < 0 < i[2])(r.interval(r.scores(out["0/20"][S], "habit", K) - r.scores(out["0/20"][P], "habit", K))) for K in r.KS[1:]))
ok("all steps, 10 marks: just settled", 0 < d["few all-practise 10"][1] < .01)
ok("version 2: practising ahead in all", d["few one decay-practise 5"][3] > 0 > d["few one decay-practise 5"][1])
ok("products lose to both at 20 at every number", all(min(m("0/20", G, K), m("0/20", A, K, "own")) > max(m("0/20", S, K), m("0/20", P, K)) for K in r.KS[1:]))
ok("products beat both own rules at 3, transfer's at 1 and 5; practising's at 1 not settled", d["products-own 3"][2] < 0 and all(d[f"products-shared own {K}"][2] < 0 for K in ("1", "3", "5")) and d["products-own 1"][4] < 0 < d["products-own 1"][2])
ok("practising with three marks: a little better at 3, still behind", m("0/200", H, "3", "own") < m("0/200", P, "3", "own") and d["products-three own 3"][2] < 0)
ok("one pull hurts", r.control()["practise", 1]["3"] > 2 * m("0/200", P, "3") and abs(r.control()["practise", 0]["3"] - m("0/200", P, "3")) < 1e-6)
ok("habit: both plans ahead of the products at every K", all(max(m("0/200", P, K), m("0/200", S, K)) < m("0/200", G, K) for K in r.KS[1:]))
ok("habit: practising leads at every K", all(m("0/200", P, K) < min(m("0/200", G, K), m("0/200", S, K)) for K in r.KS[1:]))
ok("products lose in both worlds", all(m("1/200", G, K) > max(m("1/200", a, K) for a in (O, S, P)) for K in r.KS))
far = lambda a, K="100": m("0/200", a, K, "far")
ok("stranger: products win at 100, same ten best, practising near .5", far(G) < min(far(S), far(P)) and far(T) < far(G) and abs(far(P) - .5) < .01 and abs(far(A) - far(G)) < .01)
g = r.gloss(); ok("gloss lost and kept", max(g[S] + g[P]) < .3 < .6 < min(g["untrained"]) and min(g[T] + g[G]) > .8 and all(len(v) == 5 for v in g.values()))
ok("one answer ends below the untrained eye", all(a < b for a, b in zip(h["0/200"][O], h["0/200"]["untrained"])))
for word in ("practise with as many marks", "Practise with the number of examples", "drew level", "ahead in all five of our"):
    ok("withdrawn: " + word, word not in page)
old = open(os.path.join(CODE, "runs/earlier-trials.txt")).read()
five = lambda text: float(re.search(r" 5:([\d.]+)", text)[1])
def trial(part, arm, clients="n20", block="both"):
    lines = [x for x in old.split("## " + part)[1].split("\n## ")[0].split("\n") if arm in x and (clients in x) and "own rule" not in x]
    return min(five(x) for x in lines)
few = ("r5_few.log", "r5_few2_906.log", "r5_few2_907.log")
t, p = [trial(f, "both ") for f in few], [trial(f, "practise ") for f in few]
ok("first search", f"{min(t):.2f} {max(t):.2f} {min(p):.2f} {max(p):.2f}" == "0.95 1.07 0.31 0.57" and "0.95 to 1.07" in page and "0.31 to 0.57" in page, (t, p))
g = [trial("r5_same.log", a, s) for a in ("same marks", "practise ") for s in ("s905", "s906")]
ok("same twenty", [f"{x:.2f}" for x in g] == ["0.22", "0.24", "0.18", "0.17"], g)
ok("three times the steps", [f"{trial('r5_long.log', a, '4500'):.3f}" for a in ("one guest", "both ", "practise ")] == ["0.981", "0.235", "0.176"] and "0.981, corrections 0.235, practising 0.176" in page)
# arithmetic of text and practice
s, left = clients.best_single([2, 2, 2, -2]); pull = 1 / np.var([2, 2, 2, -2]); ok("practice 1", (s, left) == (1, .75) and abs(1 + (-1.5 - 1) / (1 + pull) + .875) < 1e-12)
ok("practice 3", 116 < 57 / .49 < 117 and f"{57/.49:.1f}" == "116.3" and 3 + 116 * .5 == 61 < 60 + 1.16 and 3 + 117 * .5 == 61.5 > 60 + 1.17)
way = lambda first, second: (np.mean(np.square(second)), np.mean(np.square(np.subtract(second, first))))
ok("practice 5", [f"{x:.1f}" for x in way([12, -11, 1], [10, -9, -3]) + way([12, 10, 1], [-11, -9, -3])] == ["63.3", "8.0", "70.3", "302.0"])
print("all good" if not bad else f"{bad} BAD"); sys.exit(bool(bad))
