"""python -B make_results.py : writes src/learn/data/meta-bayes-results.js from the exact beliefs and the saved runs."""
import glob, json, os, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/meta-bayes"); sys.path.insert(0, CODE); os.chdir(CODE)
from books import past_habits
from clocks import draw_clocks, mark, one_maker, two_makers
_, x, off = draw_clocks(np.random.default_rng(12), 20)
played = [[round(float(m), 3), round(float(y), 1)] for m, y in zip(x.mean(1), off)]
at = np.arange(-3, 3.01, 0.1)
curve = [[round(float(m), 1), round(float(c), 4)] for m, c in zip(at, mark(one_maker(at), two_makers(at))[0])]
books = {}
for key, name, seed in (("one", "one maker", 7000), ("two", "two makers", 7000)):       # 100 past clocks; "two" is the first book of the runs
    _, x, off = draw_clocks(np.random.default_rng(seed), 100, name)
    habit, wobble = past_habits(x, off)
    books[key] = dict(wobble=round(float(wobble), 4), habits=[round(float(h), 3) for h in habit])
names = [("one answer", "one adapted answer"), ("bell", "one bell, plain averages"), ("two bells", "two fitted bells"), ("the book itself", "the book itself"),
         ("network, one bell", "network, writes one bell"), ("network, two bells", "network, writes two bells")]
runs = [json.load(open(f)) for f in sorted(glob.glob("runs/second-1000-seed*.json"))]
side = [[label, [round(r["rows"][key][1], 4) for r in runs]] for key, label in names]
def mean(size):
    every = [json.load(open(f))["rows"] for f in sorted(glob.glob(f"runs/second-{size}-seed*.json"))]
    return {k: [round(float(np.mean([e[k][j] for e in every])), 6) for j in range(5)] for k in every[0]} if every else {}
first = {}
for f in glob.glob("runs/first-*.json"):
    v = np.array(json.load(open(f))).mean(0)
    first[f.split("-")[1]] = [[round(float(x), 6) for x in v[k:k + 3]] for k in (0, 3, 6)]      # bell, averaged, the book itself
data = dict(compare={str(n): mean(n) for n in (100, 1000)}, first=first, playedBack=played, coverCurve=curve, books=books, sideBySide=side)
out = os.path.join(ROOT, "src/learn/data/meta-bayes-results.js")
body = ",\n".join(f"  {k}: {json.dumps(v, separators=(', ', ': '))}" for k, v in data.items())
open(out, "w", encoding="utf8", newline="\n").write("// Written by docs/teaching/skill-conformance-review/bayesian-meta-learning-bmaml-versa/make_results.py from public/learn-code/meta-bayes/.\nexport default {\n" + body + "\n};\n")
hit = lambda reach: sum(abs(y - 22.5 * m) <= reach for m, y in played)
print("played back: one answer", hit(21.47), "belief", hit(62.6), "of 20;", len(runs), "books;", os.path.getsize(out), "bytes")
