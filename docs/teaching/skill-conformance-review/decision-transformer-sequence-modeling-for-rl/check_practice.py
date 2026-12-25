"""python -B check_practice.py : works out every practice answer and runs the code printed on the page."""
import io, os, re, sys
from contextlib import redirect_stdout
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/decision-transformer"))
page = open(os.path.join(ROOT, "src/learn/data/topics/decision-transformer.jsx"), encoding="utf8").read()
print("1:", 6 / 15, 9 / 15, 14 / 17, 3 / 17, (6 * 40 + 14 * 20) / 20, (9 * 40 + 3 * 20) / 12)
print("2:", 80 * .05, (5 + 15) / 2, 10 / 80)
g = [8]; h = [8]
for r in (2, 0, 4): g.append((g[-1] - r) / .5); h.append(h[-1] - r)
print("3:", g[1:], h[1:], 2 + .5 * 0 + .25 * g[2])
c = np.array([3, 0, 2]); print("5b:", c.sum() - np.cumsum(c), c.sum() - np.cumsum(c) + c)
code = re.search(r'filename="hasty.py">\{`(.*?)`\}', page, re.S).group(1)
out = io.StringIO()
with redirect_stdout(out): exec(code, {})
print("8:", out.getvalue()); shown = re.search(r'file="hasty.py: output">\{`(.*?)`\}', page, re.S).group(1)
print("page shows the same:", shown.strip() == out.getvalue().strip())

# 5: each test in words, run on the faulty and on the repaired line
def verdict(got, want): return "passes" if list(got) == want else "fails"
coins, start, context = c, 0, 2; shown = re.search(r'filename="three_faults.py">\{`(.*?)`\}', page, re.S).group(1).replace("\\`", "`")
box = dict(np=np, coins=c, start=0, context=2); exec(shown.split("# (b)")[0], box); print("5a faulty", box["ask"], verdict(box["ask"], [5, 2]))
whole = np.cumsum(c[::-1])[::-1]; print("5a repaired", verdict(whole[start:start + context], [5, 2]))
box = dict(np=np, coins=c); exec("# (b)" + shown.split("# (b)")[1].split("# (c)")[0], box); print("5b faulty", box["to_go"], verdict(box["to_go"], [5, 2, 2])); print("5b repaired", verdict(box["to_go"] + c, [5, 2, 2]))
box = dict(np=np, context=3); exec(shown.split("# (c)")[1].split("\n", 1)[1], box); print("5c faulty", box["time"], verdict(box["time"], [3, 4, 5])); print("5c repaired", verdict(box["time"] + 3, [3, 4, 5]))
