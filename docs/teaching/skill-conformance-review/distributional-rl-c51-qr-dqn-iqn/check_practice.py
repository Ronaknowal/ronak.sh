"""python -B check_practice.py : computes the practice answers and runs the code printed in the lesson."""
import contextlib, io, os, re, sys
from itertools import product
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, "public/learn-code/distributional-rl")
from backup_and_project import project_c51
from kiln import exact_law, law, mean, quantile, worst_share
page = open("src/learn/data/topics/distributional-rl.jsx", encoding="utf8").read()
near = lambda a, b: np.testing.assert_allclose(a, b, atol=1e-9)
P, w = np.array([0, 4, 8, 12.0]), np.array([.1, .2, .3, .4])
# 1
near(project_c51((2 + .5 * P, w), P)[1], [.05, .4, .55, 0]); near(project_c51((8 + .5 * P, w), P)[1], [0, 0, .2, .8])
near([w @ (8 + .5 * P), 11.2], [12, np.array([0, 0, .2, .8]) @ P])
# 2: faulty text, its sum, the repair, random atoms agree
code = re.search(r'filename="light_target.py">\{`(.*?)`\}', page, re.S).group(1); box = {}; exec(code, box)
near(box["project"](2 + .5 * P, w, P).sum(), .4)
fixed = code.replace("lower, upper = int(np.floor(b)), int(np.ceil(b))", "lower = min(int(np.floor(b)), len(places) - 2); upper = lower + 1"); good = {}; exec(fixed, good); assert fixed != code
rng = np.random.default_rng(0)
for _ in range(200):
    y = rng.uniform(.01, 11.99, 5); q = rng.dirichlet(np.ones(5)); z = law(y, q)
    near(box["project"](y, q, P), project_c51(z, P)[1])
    y = rng.integers(-2, 9, 5) * 2.0; near(good["project"](y, q, P), project_c51(law(y, q), P)[1])
# 3
near(.1 * (.8 - .7), .01); z = law([1, 4, 9], [.2, .5, .3]); assert quantile(z, .8) == 9
# 4: atom 5, level .1, targets 0 and 10
right, swapped = np.mean([.1 - (y < 5) for y in (0, 10)]), np.mean([.9 - (y < 5) for y in (0, 10)]); assert right < 0 < swapped
# 5: the four plans
def score(after0, after8):
    v = {"sure": [2, 2], "toss": [0, 5]}; return worst_share(law([a + b for a, g in ((0, after0), (8, after8)) for b in v[g]], [.25] * 4), .5)
s = {p: score(*p) for p in product(("sure", "toss"), repeat=2)}; near([s["toss", "sure"], s["toss", "toss"], s["sure", "sure"], s["sure", "toss"]], [2.5, 2.5, 2, 2]); assert worst_share(law([0, 5], [.5, .5]), .5) == 0
# 6a: entropy of one kiln law on 51 and 101 places; 6c
h = [-(p[p > 0] * np.log(p[p > 0])).sum() for p in (project_c51(exact_law(lambda k: 1), np.linspace(-10, 10, m))[1] for m in (51, 101))]
smooth = lambda m: (lambda p: -(p * np.log(p)).sum())((lambda x: np.exp(-x**2 / 8) / np.exp(-x**2 / 8).sum())(np.linspace(-10, 10, m)))
print("entropy on 51 and 101 places: kiln", np.round(h, 3), " smooth law", round(smooth(51), 3), round(smooth(101), 3), " log 2 =", round(np.log(2), 3))
near(np.array([[4, 4], [1, 9]]).max(0).mean(), 6.5)
# 7
raw = lambda n: re.search(r"const " + n + r" = `(.*?)`;", page, re.S).group(1)
out = io.StringIO()
with contextlib.redirect_stdout(out): exec(raw("PARCEL"), {})
assert out.getvalue().strip() == raw("PARCEL_OUT").strip(), out.getvalue()
z = law([2, 4, 9, 5], [.21, .28, .21, .3]); near([quantile(z, t) for t in (.1, .5, .9)], [2, 5, 9]); near(mean(z), 4.93)
print("all practice answers agree")
