"""python -B check_claims.py : labs against Python, results file against the saved runs, page against programs and printed output. Writes nothing."""
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/matching")
sys.path[:0] = [CODE, HERE]
import make_results
from vote import shares, squared_distance, vote

read = lambda f: open(os.path.join(ROOT, f), encoding="utf8").read()
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)

# 1. Labs against the shipped rules
worst = 0
for leaves, asked, tau, share, total, mean in v["ballots"]:
    x, y, d = np.array(leaves)[:, :2], np.array(leaves)[:, 2].astype(int), None
    d = -squared_distance(np.array([asked]), x)
    present = np.unique(y)
    each = np.zeros(3); each[present] = [vote(d, y, 3, tau)[0, k] / (y == k).sum() for k in present]
    worst = max(worst, np.abs(shares(d, tau)[0] - share).max(), np.abs(vote(d, y, 3, tau)[0] - total).max(), np.abs(each / each.sum() - mean).max())
for page, asked, spread, plain, weighted in v["pages"]:
    page, asked = np.array(page), np.array(asked); g = (page - asked) ** 2; s = page.var(0, ddof=1)
    worst = max(worst, np.abs(s - spread).max(), np.abs(g.sum(1) - plain).max(), np.abs(g @ s - weighted).max())
print(f"labs: largest difference {worst:.1e} in 600 cards"); assert worst < 1e-9
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()) as printed:
    import leaf
assert [l["at"] for l in v["album"]] == leaf.album.astype(int).tolist() and v["loose"] == leaf.leaf[0].tolist()
assert printed.getvalue().strip() == read("public/learn-code/matching/leaf.stdout.txt").strip()

# 2. Results file = saved runs = chosen settings
out = make_results.build()
want = json.loads(json.dumps(dict(out, count={"linear map": out["count"]["linear map"]})))
assert "DRAFT" not in read("src/learn/data/matching-results.js") and want == v["results"], "matching-results.js was not written from these runs"
rows = make_results.rows
chosen = {}
for kind, key, value in (("card", lambda r: (r["where"] == "built" or "signs", r["K"] if r["where"] != "built" else 1, r["arm"]), "right"), ("dial", lambda r: r["dial"], None)):
    steps = {"built": 2500}
    for r in rows(f"{kind}-test"):
        if r.get("arm") != "fixed":
            chosen.setdefault((kind, key(r)), set()).add((r["steps"], r["rate"]))
assert all(len(s) == 1 for s in chosen.values()), chosen
print("one setting for each trained arm in the final runs:", chosen)

splits = json.loads(re.search(r'"split - vote, linear map, 2 forms":(\[[^]]*\])', read("src/learn/data/prototypes-results.js"))[1])
strokes = json.loads(re.search(r'"split - vote, stroke directions, 2 forms":(\[[^]]*\])', read("src/learn/data/prototypes-results.js"))[1])
assert [f"{100 * n:.1f}" for n in splits] == ["0.8", "0.3"] and strokes[0] < -strokes[1], "the sentence about several averages no longer fits Prototypical Networks"

# 3. Page: no stand-ins, code and printed output equal to the files
page = read("src/learn/data/topics/matching.jsx")
for f in ("src/learn/data/topics/matching.jsx", "src/learn/data/matching-results.js", "public/learn-code/matching/README.md", "public/learn-code/matching/data-provenance.md"):
    for mark in ("STAND-IN", "TODO", "SECONDTABLE", "PULLED", "SIGNCONTEXT", "CORRECTEDGAIN", "UNEVENCORRECTED", "DIALCHECK", "LEAFOUTPUT", "DRAFT"):
        assert mark not in read(f), (f, mark)
shown = 0
for name, code in re.findall(r'filename="from ([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert code.strip() in read("public/learn-code/matching/" + name), name; shown += 1
for name, text in re.findall(r'<Output file="([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert text.strip() == read("public/learn-code/matching/" + name).strip(), name; shown += 1
print(shown, "pieces of code or output on the page equal their files")
for folder, _, files in os.walk(CODE):
    for f in files:
        if f.endswith((".py", ".md", ".txt", ".json", ".jsonl")):
            assert "Users" not in open(os.path.join(folder, f), encoding="utf8").read(), f
print("no private paths. All claims checked.")
