"""python -B check_claims.py : compares the numbers on the page with the saved results. Writes nothing."""
import json, os, re, subprocess, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(HERE, "../../../.."))
P = "public/learn-code/warped-steps/"; sys.path.insert(0, P)
import summary
read = lambda p: open(p, encoding="utf-8").read()
tidy = lambda s: re.sub(r"\s+", " ", s).replace("−", "-").strip()
flat = tidy(read("src/learn/data/topics/warpgrad.jsx")); n = 0


def has(text, what):
    global n
    n += 1
    assert text in flat, (what, text)


row = lambda cells: "[" + ", ".join(f"'{c}'" for c in cells) + "]"
subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_data.py"), "--check"], check=True)
run = lambda f: subprocess.run([sys.executable, "-B", f], cwd=P, capture_output=True, text=True, check=True).stdout
for f in ("two_valves", "try_street"):
    assert tidy(run(f + ".py")) == tidy(read(P + f + ".stdout.txt")); has(tidy(read(P + f + ".stdout.txt")), f)
assert tidy(run("summary.py")) == tidy(read(P + "summary.stdout.txt"))
for f in ("faulty.py", "repaired.py", "tests.py"):
    has(tidy(read(os.path.join(HERE, "practice", f))), f)

# houses
s, w = summary.streets, summary.worlds
score = lambda c, a: [s[k][c][a]["mean"] for k in s]
mean = lambda c, a: float(np.mean(score(c, a)))
pump = [s[k]["plans vary"]["pump"] for k in s]
for a, name in (("nothing", "leave the valves"), ("one step, shrinking", "one step, smaller each evening"), ("momentum, shrinking", "the same with momentum"), ("learned step for each valve", "learned step for each valve"),
                ("one step for each evening", "one step for each evening"), ("curvature from nudges", "measured curvature, inverted"), ("learned box", "learned box")):
    d = 3 if a in ("curvature from nudges", "learned box") else 2
    v = np.mean([p[a]["mean"] for p in pump])
    has(row([name] + [f"{mean(c, a):.{d}f}" for c in ("one plan", "plans vary")] + [f"{v:.2f}" if v < 100 else "about 10¹³"]), "houses " + a)
    assert v < 100 or 10 ** 12.5 < v < 10 ** 13.5
ratio = lambda a, b, c: tuple(re.findall(r"[\d.]+", summary.compare(score(c, a), score(c, b))))
B, N, E, X = "learned box", "curvature from nudges", "one step for each evening", "curvature from exact plans"
one, vary = ratio(B, E, "one plan"), ratio(B, E, "plans vary")
has(f"the ratio is {one[0]} with one plan and {vary[0]} when plans vary", "box against pace"); has(f"Here it is {one[1]} to {one[2]} and {vary[1]} to {vary[2]}.", "intervals")
has("ratio %s (%s to %s) with one plan, %s (%s to %s) when plans vary" % (ratio(B, N, "one plan") + ratio(B, N, "plans vary")), "draw")
has("%.3f and %.3f, ratio %s (%s to %s)" % (mean("no noise", B), mean("no noise", N), *ratio(B, N, "no noise")), "no noise")
has("%.2f against %.2f for the box and %.2f for the measured curvature" % tuple(mean("all rooms alike", a) for a in ("one step, shrinking", B, N)), "alike")
assert all(.965 < float(ratio(X, N, c)[0]) < .995 for c in ("one plan", "plans vary")) and all(.965 < float(ratio("box learned on from nudges", N, c)[0]) < .985 for c in ("one plan", "plans vary"))
has(f"with one plan gave {mean('one plan', E + ', first search'):.2f}", "first search")
assert np.allclose(np.mean([summary.pacing[k]["setting"] for k in s], 0), [55, 16.5, 4.3, 1], rtol=.01) and 1850 < np.mean([summary.pacing[k]["last step 2% larger"] for k in s]) < 1950
assert sorted(s[k][c]["momentum, shrinking"]["setting"][3] for k in s for c in ("one plan", "plans vary")) == [.1] * 19 + [.3]; has("in 19 of the 20 searches", "momentum")
worse = lambda a, t: 100 * np.mean([p[a][t + "worse each evening"] for p in pump], 0); middle = np.median([p[B]["median each evening"] for p in pump], 0)
has("after one evening %.0f%% of them are <em>worse</em> off with the box than at the start, and %.0f%% with plain steps" % (worse(B, "ordinary houses, ")[0], worse("one step, shrinking", "ordinary houses, ")[0] + 1e-6), "first evening")
assert (worse(B, "") == 100).all() and 8500 < middle[0] < 9500 and round(middle[1] / 1e6) == 14
g = [p["guard"] for p in pump]; cost = lambda c: np.mean([q["past cost"][c] / q["past free"] for q in g])
has("In ordinary houses it costs little, %.3f instead of %.3f, and sends fewer than 1 house in 100 back. With a weak pump it sends every house back and ends at %.2f" % (np.mean([q["street"]["mean"] for q in g]), mean("plans vary", B), np.mean([q["pump"]["mean"] for q in g])), "guard")
assert cost("20") < 1.02 and 1.8 < cost("5") < 2 and [p["test street"]["share above 1"] for p in pump] == [0] * 10 and [p["test pump"]["share above 1"] for p in pump] == [1] * 10
assert "one step for all 0.60, inverse curvature 0.98" in read(P + "summary.stdout.txt")

# network
err = lambda a: [w[k][a]["mean"][-1] for k in w if a in w[k]]
F, L, LB, LF, O = "fixed layers, through the walk", "learned start", "learned start and steps for each block", "learned start and fixed layers", "ordinary start, "
for a, name in ((O + "plain steps", O + "plain steps"), (O + "momentum", O + "momentum"), (O + "average curvature", O + "average curvature"), ("steps for each block", O + "learned step for each block"), (F, O + "fixed layers"), (L, L), (LB, "learned start, step for each block"), (LF, LF), ("no network", "no network")):
    has(f"['{name}', '{np.mean(err(a)):.4f}', '{np.mean([w[k][a]['median'][-1] for k in w]):.4f}'", "network " + a)
for a, b, form in ((F, O + "plain steps", "They halve the error: {} ({} to {})"), (L, F, "beats fixed layers.</strong> {} ({} to {})"), (LF, L, "beat the start alone:</strong> {} ({} to {})"), (LF, LB, "still bring something: {} ({} to {})"), ("no network", LF, "leave {} ({} to {}) of the best"), ("fixed layers, local full", "fixed layers, local without", "left {} times the error of the cheaper one ({} to {})")):
    m = len(err(a)); r = re.findall(r"[\d.]+", summary.compare(err(a), err(b)[:m])); has(form.format(*r), a + " / " + b); assert float(r[2]) < 1
r = re.findall(r"[\d.]+", summary.compare(err(F), err(O + "momentum"))); has("against momentum, the best plain way here, {} ({} to {})".format(*r), "fixed / momentum"); assert float(r[2]) < 1 and np.mean(err(O + "momentum")) < np.mean(err(O + "plain steps"))
LW, LU = "fixed layers, local without", "fixed layers, local full"; m = len(err(LU))
cheap = re.findall(r"[\d.]+", summary.compare(err(F), err(LW))); full = re.findall(r"[\d.]+", summary.compare(err(F)[:m], err(LU)))
assert m == 3 and float(cheap[2]) < 1 and float(full[1]) < 1 < float(full[2]) and all(x < y for x, y in zip(err(F)[:m], err(LU)))
has("clearly better than the cheaper target, and ahead of the full one in all three worlds; with three worlds that last comparison is not settled ({}, {} to {})".format(*full), "walk / local")
med = [[w[k][a]["median"][-1] for k in w] for a in (F, O + "average curvature")]
has("leave {} ({} to {}) of the error of the average curvature".format(*re.findall(r"[\d.]+", summary.compare(*med))), "medians")
assert float(re.findall(r"[\d.]+", summary.compare(err(F), err(O + "average curvature")))[2]) > 1
assert [w[k][O + "average curvature"]["capped"] for k in w] == [0, 0, 0, 2, 0] and sum(w[k][a]["capped"] for k in w for a in w[k] if isinstance(w[k][a], dict)) == 2
has(f"makes its mean {w[424][O + 'average curvature']['mean'][-1]:.3f} there", "blown up"); has(f"has an error of {np.mean([w[k]['average curve'] for k in w]):.3f}", "average curve")
pace = [w[k][F]["steps"][0] / np.mean(w[k][F]["steps"][1:]) for k in w]; assert 2.4 < min(pace) < 2.6 and 4.9 < round(max(pace), 1) == 5.2; has('2.5 to 5.2 times', 'pace')
has("%.4f against %.4f for the best network" % (np.mean(err("no network")), np.mean(err(LF))), "closing"); has("%.4f against %.4f'" % (np.mean(err(LB)), np.mean(err(F))), "closing 2")
has("K-FAC, which uses no past at all, is highest with 56.0", "K-FAC"); assert "['K-FAC, no past', '56.0', '56.0']" in flat
assert sorted(q["limit"] for q in g) == [20] * 9 + [50] and all(q["pump"]["sent home"] == 1 for q in g); has("20 in nine streets, 50 in one", "limits"); has("fewer than 1 house in 100", "sent back"); assert .005 < np.mean([q["street"]["sent home"] for q in g]) < .015
assert 125 <= w[421]["clock"] < 126; has("It took 125, and we left it out", "clock"); assert all(w[k][O + "momentum"]["setting"][1] == .3 for k in w)
print(n, "statements agree with the saved results")
