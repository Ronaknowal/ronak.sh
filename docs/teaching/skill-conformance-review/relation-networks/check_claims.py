"""python -B check_claims.py : labs against Python, results file against the saved runs, page against programs and printed output. Writes nothing."""
import contextlib
import io
import json
import os
import re
import runpy
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/relation")
sys.path[:0] = [CODE, HERE]
import by_hand
import make_results

read = lambda f: open(os.path.join(ROOT, f), encoding="utf8").read()
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)

# 1. Labs against the shipped rule and against the integral of the law
worst = 0
for q, e, s, r, d, d2 in v["cards"]:
    q, e = np.array(q), np.array(e)
    want = by_hand.ruler(q, e)
    worst = max(worst, abs(want[0] - s), abs(want[1] - r), abs(by_hand.squared_distance(q, e) - d), abs(by_hand.squared_distance(q + [2, 0], e) - d2))
assert worst < 1e-9
assert v["found"] == by_hand.found.tolist() and v["morning"] == by_hand.morning.tolist()
from scipy.integrate import quad
whole = quad(lambda w: np.exp(-w / 2) / 2, 0, 7)[0]
for n, steps in v["steps"].items():
    for a, step, seen in zip(range(-5, 7), steps, v["dropped"][n]):
        true = quad(lambda w: np.exp(-w / 2) / 2, max(a, 0), max(a + 1, 0))[0] / whole
        assert abs(true / (true + (int(n) - 1) / 12) - step) < 1e-9 and abs(seen - step) < .01, (n, a, step, seen)
print(f"labs: largest difference {worst:.1e} in 500 pairs; boxes agree with the integral and with 200,000 dropped cards")

# 2. Results file = saved runs
want = json.loads(json.dumps(make_results.for_page(make_results.build())))
assert "DRAFT" not in read("src/learn/data/relation-results.js") and want == v["results"], "relation-results.js was not written from these runs"
settings = json.loads(read("public/learn-code/relation/settings.json"))
for s in make_results.SEEDS:
    run = make_results.load(f"runs/pencils-{s}.json")
    assert {k for k in run if k.count("|") == 2} >= {f"{k}|{r}" for k, r in settings["pencils"].items()}, s
for w in make_results.WORLDS:
    run = make_results.load(f"runs/signs-{w}.json")
    assert {f"{p}|{k}" for p in ("usual", "wear", "strokes") for k in run[p] if "|" in k} >= {f"{k}|{r}" for k, r in settings["signs"].items()}, w
runs, states = [make_results.load(f"runs/pencils-{s}.json") for s in make_results.SEEDS], 0
for state in v["lab"]:
    three = np.array([r["slide"][state["kind"]][state["way"]][state["step"]] for r in runs])
    assert state["right"] == sum(max(range(3), key=lambda i: row[i]) == 1 for row in three), state
    assert f"{state['low']:.2f} {state['high']:.2f}" == f"{three[:, 1].min():.2f} {three[:, 1].max():.2f}", state
    states += 1
print(states, "states of the outside lab equal the runs")
print("results file equals the saved runs; every final run used settings.json")

# 3. Page: no stand-ins, code and printed output equal to the files
page = read("src/learn/data/topics/relation.jsx")
assert not re.findall(r"[A-Z]{4,}TEXT|CUBSM|CUBBIG|TODO", page)
shown = 0
for name, code in re.findall(r'filename="from ([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert code.strip() in read("public/learn-code/relation/" + name), name; shown += 1
for name, text in re.findall(r'<Output file="([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert text.strip() == read("public/learn-code/relation/" + name).strip(), name; shown += 1
with contextlib.redirect_stdout(io.StringIO()) as printed:
    runpy.run_path(os.path.join(CODE, "by_hand.py"), run_name="__main__")
assert printed.getvalue().strip() == read("public/learn-code/relation/by_hand.stdout.txt").strip()
print(shown, "pieces of code or output on the page equal their files")
for folder, _, files in os.walk(CODE):
    for f in files:
        if f.endswith((".py", ".md", ".txt", ".json")):
            assert "Users" not in open(os.path.join(folder, f), encoding="utf8").read(), f
print("no private paths. All claims checked.")
