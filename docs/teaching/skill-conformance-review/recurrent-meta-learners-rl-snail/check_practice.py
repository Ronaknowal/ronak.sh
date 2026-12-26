"""python -B check_practice.py : every number of the page's hand calculations and practice, recomputed."""
import sys
from math import comb
from pathlib import Path
import numpy as np
CODE = Path(__file__).resolve().parents[4] / "public/learn-code/recurrent-meta"
sys.path.insert(0, str(CODE))
from cats import always_dry, best_with_one_meal, FISH_CATS, fish, from_list, greedy, one_line, plain, plan, value
near = lambda a, b, d: round(a, d) == b
z = [np.zeros(1, int)] * 4
P = .95 / 3 + .05 * 2 / 3; love = .95 / 3 / P; nxt = love * .95 + (1 - love) * .05; bad = (.05 / 3) / (1 - P)
print("S1", near(P, .35, 10), near(love, .905, 3), near(nxt, .864, 3), near(bad * .95 + (1 - bad) * .05, .026 + 0 * bad, 2) or bad, "fish next after refusal", bad * .95 + (1 - bad) * .05,
      "gain", P * (nxt - .6), "from", .25 / (P * (nxt - .6)), "g/(1-g)", [round(g / (1 - g), 2) for g in (.7, .72, .73)])
print("S2 states", comb(23, 4), "note", value(fish, one_line), "plan", value(fish, plan(fish)), "3 meals", value(fish, plan(fish, 3), 3), "4:", plan(fish, 4)(*z, 0), "tie with 3 left goes dry", plan(fish)(z[0], z[0], z[0] + 8, z[0] + 8, 16), "4 left", plan(fish)(z[0], z[0], z[0] + 8, z[0] + 8, 15))
print("S3 flag", 1 / 1.3)
shade = from_list([[.5, .9], [.5, .1]], [.25, .75])
print("P1", .25 * .9 + .75 * .1, .225 / .3, .75 * .9 + .25 * .1, .3 * .2, .2 / .06, [(T, round(value(shade, plan(shade, T), T), 4), plan(shade, T)(*z, 0)[0]) for T in (3, 4, 5)], "one test only:", 2 - .2 + .18, 2.5 - .2 + .24)
print("P3", value(plain, greedy) / value(plain, plan(plain)), 10 / value(plain, plan(plain)))
town = from_list([[.6, .95], [.6, .30]], [1 / 3, 2 / 3]); r = plan(town)
print("P4", value(town, r), value(town, one_line), "one refusal in eaten bowls", np.log(.7 / .05) / np.log(.95 / .3), "fish only, eaten needed for 1, 2, 3 refusals", [next(e for e in range(15) if r(z[0], z[0], z[0] + e, z[0] + f, e + f)[0]) for f in (1, 2, 3)])
print("P5", comb(23, 4), comb(15, 6), comb(29, 20))
rabbits = from_list([[.65, .8], [.65, 0]], [.4, .6]); first = .4 * .8; again = .8; got = first * again + (1 - first) * .65
print("P7", first, again, got, first + got, value(rabbits, plan(rabbits, 2), 2), value(rabbits, plan(rabbits, 2), 2) - first - got, "parsley first at 20 meals", plan(rabbits)(*z, 0), "note", "after a refusal", plan(rabbits)(z[0], z[0], z[0], z[0] + 1, 1), "after eaten", plan(rabbits)(z[0], z[0], z[0] + 1, z[0], 1))
print("one meal of memory", best_with_one_meal(*FISH_CATS), "always dry", value(fish, always_dry))
