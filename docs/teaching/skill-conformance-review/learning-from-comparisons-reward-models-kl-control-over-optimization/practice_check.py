"""python -B practice_check.py : numbers and code of the practice tasks."""
import os, re
import numpy as np
from math import comb, exp, log, sqrt
HERE = os.path.dirname(os.path.abspath(__file__)); page_file = os.path.join(HERE, "../../../../src/learn/data/topics/reward-models.jsx")
t = .5
late = t * log(.9 + .1 * exp(1.5 / t)); start = t * log(.7 * exp(late / t) + .3 * exp(.6 / t))
print("1:", round(late, 3), round(start, 3), "late", round(.7 * exp((late - start) / t), 3), "ten minutes", round(.1 * exp((1.5 - late) / t), 3))
ref, h, r = np.array([.6, .3, .1]), np.array([0, 1, 2.]), np.array([0, 2., -1])
def at(tau): q = ref * np.exp(h / tau); return q / q.sum()
x = (-.12 + sqrt(.12 ** 2 + 4 * .09 * .36)) / .18
cov = lambda q: q @ (h * r) - (q @ h) * (q @ r)
print("2: cov0", cov(ref), "x", round(x, 3), "tau", round(1 / log(x), 2), [(tau, round(at(tau) @ r, 3), round(cov(at(tau)), 3)) for tau in (1 / log(x), 1)], ref @ r)
n = 3; ref3 = np.array([.5, .3, .2]); b = np.array([.5 ** n, (1 - .5 ** n) * .6, (1 - .5 ** n) * .4]); print("3:", b, "KL", round((b * np.log(b / ref3)).sum(), 3), "formula", round(log(n) - (n - 1) / n, 3), "factors", b / ref3)
def wilson(k, n, z=1.96):
    p = k / n; m = p + z * z / 2 / n; d = z * sqrt(p * (1 - p) / n + z * z / 4 / n / n); return [round((m + s * d) / (1 + z * z / n), 3) for s in (-1, 1)]
for name, k in (("A agree", 124), ("B agree", 106), ("C agree", 158), ("A wins", 104), ("B wins", 118), ("C wins", 109)): print("5:", name, k / 200, wilson(k, 200))
d = (118 - 104) / 200; s = sqrt(.59 * .41 / 200 + .52 * .48 / 200); print("5: B-A", d, round(d - 1.96 * s, 3), round(d + 1.96 * s, 3))
if os.path.exists(page_file):
    page = open(page_file, encoding="utf8").read()
    block = lambda f: re.search(r'filename="%s">\{`(.*?)`\}</CodeBlock>' % re.escape(f), page, re.S).group(1)
    tests = block("test_credit.py")
    for f in ("credit.py", "repaired_credit.py"):
        g = {}; exec(block(f) + "\n" + tests, g); res = {}
        for k, v in list(g.items()):
            if k.startswith("test_"):
                try: v(); res[k] = "pass"
                except AssertionError: res[k] = "FAIL"
        print("6:", f, res)
