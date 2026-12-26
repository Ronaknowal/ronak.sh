"""python -B check_claims.py [page.jsx] : drawings and labs against Python, results file against the saved runs, sentences of the page against the numbers. Writes nothing.
The optional argument checks another copy of the page (to show that a changed sentence fails)."""
import contextlib
import io
import json
import os
import re
import subprocess
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/graph-meta")
sys.path[:0] = [CODE, HERE]
import make_results
import rules as r

read = lambda f: open(os.path.join(ROOT, f), encoding="utf8").read()
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True, encoding="utf8").stdout)

# 1. Drawings and labs against own calculations
worst = 0
for loose, by_tau in zip(v["loose"], v["names"]):
    x = np.array([2., 7.] + loose)
    for tau, seen in zip(v["taus"], by_tau):
        s = -(x[:, None] - x) ** 2 / tau
        np.fill_diagonal(s, -np.inf)
        a, y = r.shares(s), np.array([1., 0] + [.5] * len(loose))
        for step in seen:
            worst = max(worst, np.abs(y[2:] - step).max())
            y = np.concatenate([[1., 0], (a @ y)[2:]])
for loose, seen in zip(v["loose"], v["averages"]):
    x, centre = np.array(loose, float), np.array([2., 7.])
    for step in seen:
        gap = (x[:, None] - centre) ** 2
        worst = max(worst, np.abs(gap - step["gap"]).max(), np.abs(centre - step["centre"]).max())
        assert (gap.argmin(1) == step["name"]).all()
        centre = np.array([np.append(x[gap.argmin(1) == n], [2., 7.][n]).mean() for n in (0, 1)])
X = np.array(v["named"], float)[None, :, None]
for counts, Q, truth, name, right in v["tables"]:
    Q, truth = np.array(Q)[None], np.array(truth)
    own = {"average": r.average(X, Q), "renewed": r.renewed(X, Q, 1., 1.), "equal": r.equal_totals_only(X, Q, 1.)}
    for k, s in own.items():
        assert (s[0].argmax(-1) == name[k]).all() and (s[0].argmax(-1) == truth).sum() == right[k], (counts, k)
named = np.array(v["light"], float)
for h, shift, x, truth, fixed, batch, right in v["lights"]:
    x = np.array(x)
    a, b = ((x[:, None] - named) ** 2).argmin(1), ((x[:, None] - x.mean() - named + named.mean()) ** 2)
    level = np.isclose(b[:, 0], b[:, 1])
    assert (a == fixed).all() and ((b.argmin(1) == batch) | level).all() and (np.array(fixed) == truth).sum() == right[0], (h, shift)
print(f"labs: largest difference {worst:.1e}; {len(v['tables'])} tables and {len(v['lights'])} lamps agree")
assert worst < 1e-9
with contextlib.redirect_stdout(io.StringIO()) as printed:
    exec(compile(read("public/learn-code/graph-meta/table.py"), "table.py", "exec"), {"__name__": "__main__"})
assert printed.getvalue().strip() == read("public/learn-code/graph-meta/table.stdout.txt").strip()

# 2. Results file = saved runs
out = json.loads(json.dumps(make_results.build()))
assert out == v["results"], "graph-meta-results.js was not written from these runs"
one, five, g, g5, x, w = out["right"]["1 named"], out["right"]["5 named"], out["gain"]["1 named"], out["gain"]["5 named"], out["extra"], out["whose gain"]
m = lambda a: 100 * float(np.mean(a))
sure = lambda d: abs(d[0]) > d[1]

# 3. Sentences that rest on an order or a size
mixed, sizes = ["15 of each", "uneven", "very uneven", "one kind"], ["1 of each", "2 of each", "3 of each", "6 of each", "10 of each", "15 of each"]
claims = {
    "renewed gains most with many": all(g[a]["renewed"][0] < g[b]["renewed"][0] for a, b in zip(sizes, sizes[1:])) and sure(x["renewed: 15 minus 1"]),
    "equal totals gain most with few": all(g[a]["equal only"][0] > g[b]["equal only"][0] for a, b in zip(sizes, sizes[1:])) and sure(x["equal only: 1 minus 15"]),
    "careful loses a little with one of each": g["1 of each"]["careful"][0] < 0 and sure(g["1 of each"]["careful"]),
    "renewed ahead of spreading with equal numbers": all(x[f"renewed - spread, {e}"][0] > 0 and sure(x[f"renewed - spread, {e}"]) for e in sizes),
    "one name each level with equal totals, not settled": abs(x["one to one - equal only"][0]) < .005 and not sure(x["one to one - equal only"]),
    "elimination beats every rule told nothing; the rules told equal numbers are level": all(x[f"one to one - {k}"][0] > 0 and sure(x[f"one to one - {k}"]) for k in ("renewed", "careful", "spread", "counted")) and g["1 of each"]["one to one"][0] > 0 and sure(g["1 of each"]["one to one"]) and not sure(x["one to one - told"]) and not sure(x["one to one - equal only"]),
    "best of all when told the truth": one["15 of each"]["told"] and all(m(one["15 of each"]["told"]) > m(a) for k, a in one["15 of each"].items() if k != "told"),
    "told falls below the average": all(g[e]["told"][0] < -.1 for e in mixed[1:]),
    "three rules above the average on all four": all(g[e][k][0] > 0 and sure(g[e][k]) for e in mixed for k in ("careful", "spread", "counted")),
    "little to choose among them": all(max(m(one[e][k]) for k in ("careful", "spread", "counted")) - min(m(one[e][k]) for k in ("careful", "spread", "counted")) < 2.1 for e in mixed[:3]),
    "counting best on one kind": max(one["one kind"], key=lambda k: m(one["one kind"][k])) == "counted",
    "cautious told: less harm, less gain": m(one["15 of each"]["told mixed"]) < m(one["15 of each"]["told"]) and all(m(one[e]["told mixed"]) > m(one[e]["told"]) for e in mixed[1:]) and m(one["one kind"]["told mixed"]) < 30,
    "small gain with five": g5["15 of each"]["renewed"][0] < .03 and max(g5["15 of each"][k][0] for k in ("renewed", "careful", "spread", "counted", "counted usual")) - g5["15 of each"]["renewed"][0] < .001,
    "other drawings at least about as good, not settled": all(w[f"other drawings - questions | {k}"][0] > 0 and not sure(w[f"other drawings - questions | {k}"]) for k in ("usual", "mixed")),
    "strangers harm": all(w[f"strangers | {k}"][0] < 0 and sure(w[f"strangers | {k}"]) for k in ("usual", "mixed")),
    "nine settings level, then apart": len(out["tied"]) == 9 and max(t["15 of each"] for t in out["tied"]) - min(t["15 of each"] for t in out["tied"]) < .006 and max(t["one kind"] for t in out["tied"]) - min(t["one kind"] for t in out["tied"]) > .5,
    "batch average": g["1 of each"]["batch"][0] == max(g[e]["batch"][0] for e in sizes) and m(one["one kind"]["batch"]) < 30 and g["very uneven"]["batch"][0] < 0,
    "side by side ahead of spreading at every size": all(m(out["puzzle"][f"{n} of each"]["side by side"]) > m(out["puzzle"][f"{n} of each"]["spreading"]) for n in (1, 5, 10, 20)),
}
e6 = out["ears gain"]
claims.update({
    "open ears help with 20 and 10, not settled with 5, cost with 1": all(e6[f"{n} of each"][0] > 0 and sure(e6[f"{n} of each"]) for n in (20, 10)) and not sure(e6["5 of each"]) and e6["1 of each"][0] < 0 and sure(e6["1 of each"]),
    "spreading ahead of the network with 20 and 10, not settled with 5 and 1": all(out["ears - spreading"][f"{n} of each"][0] < 0 and sure(out["ears - spreading"][f"{n} of each"]) for n in (20, 10)) and not any(sure(out["ears - spreading"][f"{n} of each"]) for n in (5, 1)),
    "side by side beats the network at every size": all(out["ears - side by side"][f"{n} of each"][0] < 0 and sure(out["ears - side by side"][f"{n} of each"]) for n in (1, 5, 10, 20)),
    "side by side below 40% on one kind": m(out["puzzle"]["one kind"]["side by side"]) < 40,
    "side by side has the best mean at every size": all(m(out["puzzle"][f"{n} of each"]["side by side"]) > max(m(a) for k, a in {**out["puzzle"][f"{n} of each"], **out["ears"][f"{n} of each"]}.items() if k != "side by side") for n in (1, 5, 10, 20)),
    "both copies at the same step size, not at an end": out["rates"] == [.01, .01],
})
s = json.load(open(os.path.join(CODE, "runs/vote.json")))
claims["dial of the vote inside its list"] = 0 < s["taus"].index(s["chosen"]) < len(s["taus"]) - 1
pt = json.load(open(os.path.join(CODE, "runs/puzzle-tuning.json")))
claims["puzzle renewed: weakest weight of its list, 0.03"] = pt["chosen"]["renewed"]["weight"] == min(c["weight"] for c in pt["grid"]["renewed"]) == .03
st = json.load(open(os.path.join(CODE, "settings.json")))["1 named"]
claims["best on the usual exam is tau 0.025, weight 3 (a named drawing counts 1)"] = st["renewed"]["usual"] == {"tau": .025, "weight": 3}
tu = json.load(open(os.path.join(CODE, "runs/tuning.json")))
sg, near10 = tu["grid"]["spreading"], [c for c in tu["grid"]["spreading"] if c["near"] == 10]
best1 = sg[int(np.argmax(np.mean(tu["scores"]["1 named"]["1 of each"]["spreading"], 0)))]
claims["spreading: 10 neighbours the larger of two, only at alpha .8; alpha .5, the smallest, best with one of each"] = (
    st["spreading"]["mixed"]["near"] == 10 == max({c["near"] for c in sg}) and len({c["near"] for c in sg}) == 2 and {c["alpha"] for c in near10} == {.8}
    and best1["alpha"] == .5 == min(c["alpha"] for c in sg))
claims["the drawing's seed (500, 20) is neither a tuning nor a final seed"] = "default_rng([500, 20])" in open(os.path.join(HERE, "make_results.py"), encoding="utf8").read() and 500 not in pt["seeds"] + json.load(open(os.path.join(CODE, "runs/puzzle-final.json")))["seeds"]
for name, true in claims.items():
    print("ok  " if true else "NO  ", name)
assert all(claims.values())

# 4. Page: each sentence that rests on a claim above stands on the page, tied to its numbers; replaced wordings are gone
page = open(sys.argv[1], encoding="utf8").read() if len(sys.argv) > 1 else read("src/learn/data/topics/graph-meta.jsx")
prov = read("public/learn-code/graph-meta/data-provenance.md")
sentences = {
    "the small graph network that we trained lost to the best of them at every size, and to plain label spreading when there were many pieces": ["side by side beats the network at every size", "spreading ahead of the network with 20 and 10, not settled with 5 and 1"],
    "with 5 and with 1 the difference is not settled (network minus label spreading: {pair(results['ears - spreading']['5 of each'])} and {pair(results['ears - spreading']['1 of each'])})": ["spreading ahead of the network with 20 and 10, not settled with 5 and 1"],
    "did at least about as well as the questions ({bare(wg['other drawings - questions | mixed'])} points more for the careful rule and {bare(wg['other drawings - questions | usual'])} for the other, not settled)": ["other drawings at least about as good, not settled"],
    "level with equal totals ({avg(one['1 of each']['equal only'])}; the difference, {bare(extra['one to one - equal only'])} points, is not settled)": ["one name each level with equal totals, not settled"],
    "elimination beats every rule that was told nothing; the two rules told “equal numbers”, in the settings of the table, are level with it": ["elimination beats every rule told nothing; the rules told equal numbers are level"],
    "label spreading did better with 10 and 20 pieces of each than the small network that we trained, and a rule that knew how the pictures lie beat that network at every size": ["spreading ahead of the network with 20 and 10, not settled with 5 and 1", "side by side beats the network at every size"],
    "on our puzzles a rule told only that won at every equal size (but fell to ${p(mean(puzzle['one kind']['side by side']), 0)} on one kind)": ["side by side has the best mean at every size", "side by side below 40% on one kind"],
    "on our puzzles it lost to side by side at every size and to label spreading with 10 and 20 pieces": ["side by side beats the network at every size", "spreading ahead of the network with 20 and 10, not settled with 5 and 1"],
    "where three pictures lie as long bands without a centre (section 4), a rule that only knew how the pictures lie; it beat our trained graph network at every size, and label spreading beat that network with 10 and 20 pieces of each": ["side by side beats the network at every size", "spreading ahead of the network with 20 and 10, not settled with 5 and 1"],
    "It counts a loose piece only 0.03 as much as a known one, the weakest weight in its list": ["puzzle renewed: weakest weight of its list, 0.03"],
    "'Loose drawings count three times a named one (tau 0.025, weight 3)'": ["best on the usual exam is tau 0.025, weight 3 (a named drawing counts 1)"],
}
for text, rest in sentences.items():
    assert text in page, "sentence missing or changed: " + text[:70]
    assert all(claims[c] for c in rest), text[:70]
assert len(results_card := out["card"]["named"]) == 3, "three pictures"
for gone in ("did not beat the best of them", "cannot be told apart", "the same as equal totals", "serve as well as", "beats them all", "version", "mixed in one box", "Counting ten times"):
    assert gone not in page, "replaced wording still on the page: " + gone
for text, c in {"label spreading (10 neighbours, the larger of two values and tried only at alpha .8; with one unnamed drawing of each, alpha .5, the smallest, was best on the tuning worlds)": "spreading: 10 neighbours the larger of two, only at alpha .8; alpha .5, the smallest, best with one of each",
                "one card drawn with a seed of its own (500, 20), neither a tuning seed nor a seed of the page": "the drawing's seed (500, 20) is neither a tuning nor a final seed",
                "For renewed averages the weakest weight (.03) was best": "puzzle renewed: weakest weight of its list, 0.03"}.items():
    assert text in prov and claims[c], "data-provenance.md: " + text[:60]
for gone in ("version", "have no setting.", "one card of a tuning seed"):
    assert gone not in prov, "data-provenance.md still says: " + gone
print(f"{len(sentences)} changed sentences of the page and 3 of data-provenance.md tied to their claims")

# 5. Page: no stand-ins, code and printed output equal to the files
for mark in ("EARS_", "TABLE_OUTPUT", "TODO", "DRAFT"):
    for f in ("src/learn/data/topics/graph-meta.jsx", "public/learn-code/graph-meta/README.md", "public/learn-code/graph-meta/data-provenance.md"):
        assert mark not in read(f), (f, mark)
for name, code in re.findall(r'filename="from ([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert code.strip() in read("public/learn-code/graph-meta/" + name), name
for name, text in re.findall(r'<Output file="([\w.]+)">\{`(.*?)`\}', page, re.S):
    assert text.strip() == read("public/learn-code/graph-meta/" + name).strip(), name
for folder, _, files in os.walk(CODE):
    for f in files:
        if f.endswith((".py", ".md", ".txt", ".json")):
            assert "Users" not in open(os.path.join(folder, f), encoding="utf8").read(), f
print("All claims checked.")
