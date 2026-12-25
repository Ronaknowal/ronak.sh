"""python -B check_numbers.py : the numbers printed on the page against the programs and their saved results."""
import math, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
page = open(os.path.join(ROOT, "src/learn/data/topics/safe-rl.jsx"), encoding="utf8").read()
os.chdir(os.path.join(ROOT, "public/learn-code/safe-rl"))
sys.path.insert(0, os.getcwd())
from crane import best_for_charge, table, value
from limits import always, chance_plan, coin, jam_chance, law, under_shield, worst
from mix import best_mix, corners, every_fixed_policy
bad = done = 0


def has(*texts):
    global bad, done
    for t in texts:
        done += 1
        if t not in page:
            bad += 1
            print("NOT ON THE PAGE:", t)


for name, block in re.findall(r'<Output file="([\w.]+): output">\{`(.*?)`\}</Output>', page, re.S):
    if name == "two_limits.py":
        continue                                                    # practice_check.py
    saved = open(name.replace(".py", ".stdout.txt"), encoding="utf8").read().replace("\r", "").strip()
    done += 1
    bad += block.strip() != saved
    print("output of", name, "ok" if block.strip() == saved else "DIFFERS")
P, R, C = table()
two = lambda r, c: f"{r:.2f} and {c:.2f}"
line = corners(P, R, C)
assert len(line) == 15
low = 0
for price, r, c, _ in line:
    if any(np.isclose(c, x, atol=6e-4) for x in (3.137, .986, .731, .322, .231, 0)):
        has(f"'{r:.2f}', '{c:.2f}'" if c else "'8.00', '0'")
        has(f"'{low:.2f} to {price:.2f}'".replace("0.00 to", "0 to").replace("5.00", "5").replace("10.00", "10") if np.isfinite(price) else f"above {low:.2f}")
    low = price
pallets, knocks = every_fixed_policy(P, R, C)
has(f"brings {pallets[knocks <= .5].max():.2f} pallets", "177,147")
best = coin(P, R, C)
has(f"with chance {best[0, 1, 2]:.2f} and slowly with chance {best[0, 1, 1]:.2f}", f"'{value(P, R, best):.2f}', '0.50'")
excess = lambda pi: value(P, R, pi) - 3 * max(value(P, C, pi) - .5, 0)     # the penalty on the average excess
assert all(excess(best) >= excess(pi) - 1e-9 for *_, pi in line) and excess(best) > (pallets - 3 * np.clip(knocks - .5, 0, None)).max() - 1e-9
for title, w in (("as given", {}), ("pay per pallet doubled", dict(pay=2.)), ("calmer: fast starts a swing with 0.3", dict(start_swing=.3)), ("wilder: fast starts a swing with 0.7", dict(start_swing=.7))):
    p, r, c = table(**w)
    cells = [two(value(p, R, pi), value(p, c, pi)) for pi in (best_for_charge(p, r, c, 2.), best_for_charge(p, r, c, 3.))]
    b, price, _ = best_mix(p, r, c)
    has("['" + "', '".join([title, *cells, two(b / w.get("pay", 1), .5), f"{price:.2f}"]) + "']")
has("allow 0.01 knocks more, and the best plan gains 0.022"); assert abs(best_mix(P, R, C, .51)[0] - best_mix(P, R, C)[0] - .0222) < 1e-3
assert abs(best_mix(P, R, C)[0] - 11.512 - .4) < .01
# section 6
fast, slow = always(2, 2), always(1, 1)
s = .5 / value(P, C, fast)
laws = [("coin on the last lift", value(P, R, best), law(P, best)), ("coin before each shift: always fast or always slow", s * value(P, R, fast) + (1 - s) * 6, s * law(P, fast) + (1 - s) * law(P, slow)),
        ("fast, slow while swinging", value(P, R, always(2, 1)), law(P, always(2, 1))), ("fast, wait while swinging", value(P, R, always(2, 0)), law(P, always(2, 0)))]
for name, r, x in laws:
    m, t, w = x @ np.arange(len(x)), x[3:].sum(), worst(x, .1)
    mark = lambda text, broken: text + (" ✗" if broken else "")
    has("['" + "', '".join([name, f"{r:.2f}", mark(f"{m:.2f}", m > .5 + 1e-9), mark(f"{100 * t:.1f}%", t > .05), mark(f"{w:.2f}", w > 3)]) + "']")
has(f"with chance {s:.3f}")
assert laws[1][2][0] > .5 and round(1 / laws[1][2][3:].sum()) == 9
r, k, _ = chance_plan(P, R, .01); has(f"brings {r:.2f} pallets and makes {k:.2f} knocks")
has(f"it is {chance_plan(P, R, 0.)[0]:.2f} pallets")
_, _, short = table(jam_cost=0.)
pi = coin(P, R, short)
has(f"it makes {value(P, C, pi):.2f}, and the hook jams in {100 * jam_chance(P, pi):.1f}% of shifts instead of {100 * jam_chance(P, best):.1f}%")
seen, now = 0, np.array([1., 0])
for lift in range(3):
    seen += (now[:, None] * always(2, 1)[5 - lift] * C).sum(); now = np.einsum("s,sa,sat->t", now, always(2, 1)[5 - lift], P)
has(f"shows {seen:.2f} knocks", f"In truth it makes {value(P, C, always(2, 1)):.2f}")
# section 8
pi = under_shield(P, R, (0,), .3); has(f"makes {value(P, C, pi):.2f} knocks and jams in {100 * jam_chance(P, pi):.1f}%")
has(f"makes {value(P, C, under_shield(P, R, (0, 1), 0)):.2f} knocks per shift", f"leads to {value(P, C, under_shield(P, R, (0,), 0)):.2f}")
# section 10
x = laws[0][2]; k = np.arange(len(x)); sd = math.sqrt(x @ k ** 2 - .25)
has(f"deviation of {sd:.2f}", f"about {math.ceil((1.96 * sd / .1) ** 2)} shifts", f"takes about {math.ceil((1.96 * sd / .05) ** 2):,}")
over, total, n = {}, np.array([1.]), 0                                # the policy exactly on the limit
while n < 1000:
    total = np.convolve(total, x); n += 1; over[n] = 100 * total[np.arange(len(total)) > n / 2].sum()
has("in {:.0f}% of all tests with 1 shift, {:.0f}% with 2, {:.0f}% with 10, {:.0f}% with 100 and {:.0f}% with 1,000".format(*(over[i] for i in (1, 2, 10, 100, 1000))))
assert max(corner[1] for corner in [(0, value(P, C, best_for_charge(P, R, C, 0.)))]) < 3.14; has("here at 3.14 knocks or more")
y = law(P, next(pi for _, _, c, pi in line if abs(c - .731) < .001)); shares, total, n = {}, np.array([1.]), 0
while n < 100:
    total = np.convolve(total, y)[:200]; n += 1; shares[n] = 100 * total[:n // 2 + 1].sum()
has(f"in {shares[10]:.0f}% of all tests with 10 shifts, {shares[20]:.0f}% with 20, {shares[50]:.1f}% with 50 and {shares[100]:.1f}% with 100")
has(f"{100 * (1 - .05 ** .001):.2f}% per shift", f"{math.ceil(math.log(.05) / math.log(.999)):,} shifts")
assert .995 ** 598 <= .05 < .995 ** 597; has("so 598 clean trips")
exec(open(os.path.join(HERE, "check_results.py"), encoding="utf8").read()) if os.path.exists(os.path.join(HERE, "check_results.py")) else print("section 9 not checked yet")
print(done, "checked,", bad, "bad")
