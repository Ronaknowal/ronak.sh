"""python -B check_claims.py : labs against Python, results against the saved runs, page against programs and printed output."""
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/episodic")
sys.path[:0] = [CODE, HERE]
from deal import DEALS, chance_of_a_near_rival

read = lambda f: open(os.path.join(ROOT, f), encoding="utf8").read()
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)

# 1. Pull lab: loss, each rival's pull and the total, against the slope worked out here
worst = 0
for jars, pinch, loss, pull, total in v["jars"]:
    c, x = np.array(jars), np.array(pinch)
    s = -((c - x) ** 2).sum(1)
    q = np.exp(s - s.max()); q /= q.sum()
    vectors = -2 * q[:, None] * (c - c[0])
    worst = max(worst, abs(loss + np.log(q[0])), np.abs(np.array(pull) - vectors).max(), np.abs(np.array(total) - vectors.sum(0)).max())
print(f"pull lab: largest difference {worst:.1e} in {len(v['jars'])} cards"); assert worst < 1e-9

# 2. Deal lab: chances, bills, and dealt cards against the formula
near = max(abs(x - chance_of_a_near_rival(n, k)) for n, k, x in v["near"]); assert near < 1e-9
for n, k, q, b in v["bills"]:
    M = 120 // (n * (k + q))
    want = [M, M * n * q, n - 1, 120 - M * n * (k + q)]
    got = [b["cards"], b["judged"], b["rivals"], b["left"]] if isinstance(b, dict) else b[:4]
    assert got == want or M == 0, (n, k, q, b, want)
for n, k, share in v["dealt"]:
    p = chance_of_a_near_rival(n, k); assert abs(share - p) < .03, (n, k, share, p)
print(f"deal lab: chances within {near:.1e}, {len(v['bills'])} bills equal, dealt shares", [round(s, 3) for *_, s in v["dealt"]])

# 3. The results file is exactly what the saved runs give, with only the planned worlds
import make_results
out, settings = make_results.build()
want = json.loads(json.dumps(dict(make_results.tidy(out), settings=settings)))
assert "STANDIN" not in v["results"] and want == v["results"], "episodic-results.js was not written from these runs"
for part, worlds in (("search", {490}), ("again", {491, 492}), ("side", {490, 491}), ("more", {490, 491})):
    assert {r["world"] for r in make_results.load(part)} == worlds, part
for part in ("bare", "tuned", "long", "side", "five", "more"):
    rows = make_results.load("final-" + part)
    assert {r["world"] for r in rows} == set(range(400, 412)) and len({r["device"] for r in rows}) == 1, part
    label = {"long": "tuned"}.get(part, part)
    for r in rows:
        cell = settings[label][r["way"]]["cell"]
        assert all(r[k] == cell[k] for k in ("form", "rate", "decay", "smoothing", "shifted", "writers")), (part, r["way"])
        assert r["steps"] == (3000 if part == "long" else 1000)
print("results file = saved runs = chosen settings; final worlds 400 to 411 only")

# 4. Page: no stand-ins, code and printed output equal to the files
page = read("src/learn/data/topics/episodic.jsx")
for mark in ("STAND-IN", "STANDIN", "TODO", "{/* READINESS */}"):
    for f in ("src/learn/data/topics/episodic.jsx", "src/learn/data/episodic-results.js", "public/learn-code/episodic/README.md", "public/learn-code/episodic/data-provenance.md"):
        assert mark not in read(f), (f, mark)
shown = 0
for name, code in re.findall(r'filename="from ([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert code.strip() in read("public/learn-code/episodic/" + name), name; shown += 1
for name, text in re.findall(r'<Output file="([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert text.strip() == read("public/learn-code/episodic/" + name).strip(), name; shown += 1
print(shown, "pieces of code or output on the page equal their files")
bills = {n: (d["cards"] * d["ways"] * d["queries"], d["ways"] - 1, d["cards"] * d["ways"] * d["queries"] * d["ways"]) for n, d in DEALS.items()}
for judged, rivals, all_ in bills.values():
    assert f"'{judged}', '{rivals}', '{all_:,}'" in page, (judged, rivals, all_)
for f in sorted(os.listdir(CODE)):
    if f.endswith((".py", ".md", ".txt", ".json")):
        assert "Users" not in open(os.path.join(CODE, f), encoding="utf8").read(), f
print("table of section 5 = deal.py; no private paths. All claims checked.")
