"""python -B check_practice.py : recomputes the answers of the practice tasks (task 6 takes about half a minute)."""
import os, sys
os.environ["OMP_NUM_THREADS"] = "1"; sys.dont_write_bytecode = True
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/meta-eval"))
C = np.array([[20., 16], [16, 20]]); r = np.array([10., 0])
print("2:", 10 * 16 / 20, 100 / 20, round(16 * 10 / 36, 2), round(r @ np.linalg.solve(C, r), 1))
print("3:", np.cumsum(np.array([7, 4, 2.5, 2, 1.5, 1.5, 1.5]) - 3), np.cumsum(np.array([3, 3, 3, 2, 1.5]) - 3))
print("4:", [(np.sqrt((g ** 2).mean()), round(float(np.sqrt(((g - g.mean()) ** 2).mean())), 2)) for g in (np.array([3., 3, 3, 3]), np.array([0., 0, 0, 6]))])
print("5:", .1 * 190, 8, round(8 / 27, 3))
from leaky_plan import STEPS, fine_tuned, learn_habit, misses, new_kiosks, past_notes
rows = []
for world in range(101, 121):
    past = {.2: learn_habit(*past_notes(world), .2)}; k, xs, chance = new_kiosks(world, 420, purpose=6)
    hill, drill = (misses(k.changed(*how), xs, chance, past) for how in (("cold", 3), ("drill", 2)))
    a, b = hill[:20].mean(0).argmin(), drill[:20].mean(0).argmin()
    rows.append([hill[:20].mean(0)[a], hill[:20].mean(0)[b], hill[20:].mean(0)[a], STEPS[a], STEPS[b]])
rows = np.array(rows); d = rows[:, 2] - rows[:, 0]
print("6: chosen on the 20 hill kiosks %.2f, on the drill %.2f, first choice on 400 others %.2f, difference %+.2f +- %.2f" % (*rows[:, :3].mean(0), d.mean(), 2.093 * d.std(ddof=1) / 20 ** .5))
print("   steps", sorted(rows[:, 3].astype(int).tolist()), "| drill", sorted(rows[:, 4].astype(int).tolist()))
