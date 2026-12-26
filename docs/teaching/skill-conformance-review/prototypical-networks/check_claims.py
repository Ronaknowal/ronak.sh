"""python -B check_claims.py : labs against Python, results against the saved runs, page against programs, output and hand numbers. Writes nothing."""
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/prototypes")
sys.path[:0] = [CODE, HERE]
import rules

read = lambda f: open(os.path.join(ROOT, f), encoding="utf8").read()
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)

# 1. Labs
for xs, a, cost, best in v["stand"]:
    x = np.array(xs)
    assert np.allclose([cost["squared"], cost["plain"], cost["largest"]], [((x - a) ** 2).sum(), abs(x - a).sum(), abs(x - a).max()])
    line = np.linspace(0, 10, 2001)[:, None]
    for name, all_ in (("squared", ((line - x) ** 2).sum(1)), ("plain", abs(line - x).sum(1)), ("largest", abs(line - x).max(1))):
        assert abs(line[all_.argmin(), 0] - best[name]) <= .0051, (xs, name)
for c, x, s, near in v["lines"]:
    w, b = rules.linear_form(np.array(c))
    assert np.allclose(w @ x + b, s) and np.allclose(near["d"], ((np.array(c) - x) ** 2).sum(1))
    assert abs(s[0] - s[1]) < 1e-9 or near["answer"] == int(np.argmax(s))
for kept, x, near in v["club"]:
    d = [min(((np.array(c) - x) ** 2).sum() for c in group) for group in kept]
    assert np.allclose(d, near["d"]) and near["answer"] == int(np.argmin(d))
# the uneven lab against 40,000 pairs of the same kind
rng, d, K0 = np.random.default_rng(3), v["shop"]["numbers"], v["shop"]["K0"]
P = 40000
centre = rng.normal(size=(P, 2, d)) / K0 ** .5
asked = centre + rng.normal(size=centre.shape)
for rule, K, few, many, mfew, mmany in v["uneven"]:
    n = np.array([K, 10.])
    c = centre + rng.normal(size=centre.shape) / np.sqrt(n)[None, :, None]
    if rule == "pulled": c *= (n / (n + K0))[None, :, None]
    dist = ((asked[:, :, None] - c[:, None]) ** 2).sum(-1) - (d / n if rule == "corrected" else 0)
    for q, share in ((0, few), (1, many)):
        big = (dist[:, q, 1 - q] > dist[:, q, q]).mean()
        assert abs(big - share) < 4 * (big * (1 - big) / 1500) ** .5 + .004, (rule, K, q, share, big)
        print(f"uneven lab, {rule:9s} {K:2d} against 10, question of the {'first' if q == 0 else 'second':6s}: lab {share:.3f}, 40,000 pairs {big:.3f}")

# 2. The results file is exactly what the saved runs give
import make_results
settings = json.load(open(os.path.join(CODE, "settings.json")))
want = json.loads(json.dumps(dict(make_results.tidy(make_results.build()), settings=settings)))
assert want == v["results"], "prototypes-results.js was not written from these runs"
import runs
tune = [json.load(open(os.path.join(CODE, "runs", f"tune-{w}.json"))) for w in (1090, 1091, 1092)]
assert runs.choose(tune) == settings
assert sorted(f for f in os.listdir(os.path.join(CODE, "runs")) if f.startswith("final")) == [f"final-{w}.json" for w in range(1000, 1010)]
print("results file = saved runs; settings = best on the tuning worlds; final worlds 1000 to 1009 only")

# 3. Page: no place-holders; code and output equal to the files; no private paths
page = read("src/learn/data/topics/prototypes.jsx")
for mark in ("SECTION FOUR", " RESULTS</", "WOOL OUTPUT", "TODO", "PULLKZERO", "COSINE RESULT"):
    assert mark not in page, mark
shown = 0
for name, code in re.findall(r'filename="from ([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert code.strip() in read("public/learn-code/prototypes/" + name), name; shown += 1
for name, text in re.findall(r'<Output file="([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert text.strip() == read("public/learn-code/prototypes/" + name).strip(), name; shown += 1
fresh = subprocess.run([sys.executable, "-B", "wool.py"], cwd=CODE, capture_output=True, text=True, check=True).stdout
assert fresh.strip() == read("public/learn-code/prototypes/wool.stdout.txt").strip()
for folder, _, names in os.walk(CODE):
    for f in names:
        if f.endswith((".py", ".md", ".txt", ".json")):
            text = open(os.path.join(folder, f), encoding="utf8").read()
            assert "Users" not in text, f
print(shown, "pieces of code or output on the page equal their files; no private paths")
