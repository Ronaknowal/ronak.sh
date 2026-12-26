"""python -B check_practice.py : practice 4 (faulty, repaired, each fault alone) and the numbers of practices 1, 2, 3, 5 and 6."""
import os
import numpy as np, torch
os.chdir(os.path.dirname(os.path.abspath(__file__)))
read = lambda f: open(f, encoding="utf-8").read()
bad, good = read("faulty.py"), read("repaired.py")
cases = {"faulty": bad, "repaired": good, "only fault 1": good.replace("hessian(support_loss", "hessian(query_loss"), "only fault 2": good.replace("H / pull", "pull * H")}
for name, code in cases.items():
    space = {}
    exec(code + "\n" + read("tests.py"), space)
    out = []
    for t in [k for k in space if k.startswith("test_")]:
        try: space[t](); out.append("pass")
        except AssertionError: out.append("FAIL")
    print(name, out)
    assert out == {"faulty": ["FAIL", "FAIL"], "repaired": ["pass", "pass"], "only fault 1": ["FAIL", "pass"], "only fault 2": ["pass", "FAIL"]}[name]
# practices 1 and 2: two boats, mooring at 5, line 1
a, c, q, at = np.array([5., 2]), np.array([11., 2]), np.array([6., 7]), 5.
end = lambda t, l=1.: (a * c + l * t) / (a + l)
miss = lambda t, l=1.: ((end(t, l) - q) ** 2).mean() / 2
h = 1e-5
shares = 1 / (1 + a)
assert np.allclose(end(at), [10, 3]) and np.allclose(shares, [1 / 6, 1 / 3]) and np.allclose(end(at) - q, [4, -4]) and np.allclose(shares * (end(at) - q), [2 / 3, -4 / 3])
assert abs((miss(at + h) - miss(at - h)) / 2 / h + 1 / 3) < 1e-6 and abs(miss(at) - 8) < 1e-9
best = min(np.arange(0, 12, .001), key=miss)
assert abs(best - 9.8) < 1e-6 and np.allclose(end(9.8), [10.8, 4.6]) and abs(miss(9.8) - 7.2) < 1e-9
assert np.allclose((end(at, 1 + h) - end(at, 1 - h)) / 2 / h, [-5 / 6, 2 / 3]) and abs((miss(at, 1 + h) - miss(at, 1 - h)) / 2 / h + 3) < 1e-6
# no answer of practice 1 or 2 is a number of the goats (places, shares, slopes there, felt at the peg, mean, resting peg)
goats = {8, 2, .2, .5, 1, -2, -1, -.4, 6.759, .698}
mine = [*end(at), *shares, *(end(at) - q), *(shares * (end(at) - q)), -1 / 3, 9.8, 10.8, 4.6, 7.2, 8, -5 / 6, 2 / 3, -3]
clash = sorted({round(float(v), 3) for v in mine if any(abs(v - g) < 1e-9 for g in goats)})
print("answers of practices 1 and 2 that are also numbers of the goats:", clash)
assert clash == [8.0], clash  # 8 is the miss before the mooring moves; the goats' 8 is Berta's place
# practice 3: copies held, by the rule of section 4 (one pass, plus a copy for each stored place, plus ten recomputed places)
assert (200 * 60, 60 + 200, 60 + 20 + 10) == (12000, 260, 90) and 90 < 150 < 260 and abs((.7 - 1) + .3) < 1e-12
# practice 5
assert np.allclose([2 * (u / p - 1) for p, u in ((25, 31), (6, 4.5), (1.2, -.6))], [.48, -.5, -3])
# practice 6: the report's own count must follow the same rule
assert 250 * 200 == 50000 and 200 + 250 == 450 < 600 and 200 + 25 + 10 == 235
print("practices 1, 2, 3, 5 and 6 agree")
