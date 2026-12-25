"""python -B practice_check.py : the answers of the practice tasks, and the code of task 6 as printed."""
import os, re
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
page = open(os.path.join(HERE, "../../../../src/learn/data/topics/model-based-rl.jsx"), encoding="utf8").read()
def drift(f, n):
    e = [0]
    for _ in range(n): e.append(f * e[-1] + .2)
    return np.round(e[1:], 3)
assert (drift(.9, 3) == [.2, .38, .542]).all() and (drift(1.2, 3) == [.2, .44, .728]).all() and abs(drift(.9, 400)[-1] - 2) < 1e-6
worth, wrong = np.array([6, 5, 5, 3, 2]), np.array([0, 1, -1, 2.5, 5]); shown = worth + wrong
assert shown.argmax() == 4 and shown[4] == 7 and wrong.mean() == 1.5
for visit in range(5):
    after = shown.copy(); after[visit] = worth[visit]
    picks = worth[after == after.max()]; assert (picks.min() >= 5) == (visit == 4), visit
def target(c, g=.9): return 1 + g * c[0] * (0 + g * c[1] * (2 + g * c[2] * 10))
assert np.allclose([target(c) for c in ([1, 1, 1], [1, 1, 0], [1, 0, 1], [1, .5, 1])], [9.91, 2.62, 1, 5.455])
assert abs(.8**4 - .4096) < 1e-12 and round(.8**10, 3) == .107
def tram(change, goal):
    nxt = {(s, d): min(6, max(1, s + d)) for s in range(1, 7) for d in (-1, 1)}; nxt.update(change); V = dict.fromkeys(range(1, 7), 0.)
    for _ in range(300): V = {s: 0 if s == goal else max(1. if nxt[s, d] == goal else .9 * V[nxt[s, d]] for d in (-1, 1)) for s in V}
    return V, {(s, d): 1. if nxt[s, d] == goal else .9 * V[nxt[s, d]] for s in V for d in (-1, 1)}
wrongbook = {(1, 1): 6, (2, 1): 5}
a, b = tram({}, 4), tram(wrongbook, 4); assert np.allclose(list(a[0].values()), list(b[0].values())) and np.allclose([a[0][s] for s in (1, 2, 3, 5, 6)], [.81, .9, 1, 1, .9])
t, w = tram({}, 6), tram(wrongbook, 6); assert abs(t[0][1] - .9**4) < 1e-9 and w[0][1] == 1 and w[1][2, -1] == w[1][2, 1]
code = {n: re.search(r'filename="' + n + r'">\{`(.*?)`\}</CodeBlock>', page, re.S)[1] for n in ("dyna_faulty.py", "dyna_repaired.py", "test_dyna.py")}
import contextlib, io
def run(version):                         # version and tests, exactly as printed
    out = io.StringIO()
    with contextlib.redirect_stdout(out): exec(code[version] + "\n" + code["test_dyna.py"], {})
    return [line.split()[0] for line in out.getvalue().splitlines()]
print("repaired:", run("dyna_repaired.py"), "faulty:", run("dyna_faulty.py"))
assert run("dyna_repaired.py") == ["ok"] * 3 and run("dyna_faulty.py") == ["FAILED"] * 3
# the values that the comments name
ns = {}; exec(code["dyna_faulty.py"] + "\n" + code["test_dyna.py"].split("for test in")[0], ns); Q = ns["after_a_night"](True, False)[0]; assert Q[1, 0] > 1 and Q[1, 1] > 0
print("practice numbers agree")
