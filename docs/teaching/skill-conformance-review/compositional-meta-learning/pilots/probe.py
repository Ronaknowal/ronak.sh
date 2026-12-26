"""Short probe before the plan is frozen: the repaired told-sum rule on list 98, and timings of the faster programs."""
import os, sys, time
os.environ["OMP_NUM_THREADS"] = "1"
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../../public/learn-code/compose-meta"))
import numpy as np
import festival as F, rivals as R, plain_nets as P
clock = time.process_time
old = F.past(1, (1.0, 0.0))
cells = {(q, s): F.test_list(98, q, s, 200) for q in (1.0, 0.0) for s in F.SEENS}
print("told the sum".ljust(30), " | ".join(" ".join("%5.2f" % F.miss(R.told_sum(y, m), t, m) for s in F.SEENS for t, y, m in [cells[q, s]]) for q in (1.0, 0.0)))
rng = np.random.default_rng(3); x = R.turned(rng, old[:-400], 8); t0 = clock(); R.fit_bells(rng, x, 8, rounds=10); print("bells: %.2f ms per bell and round" % ((clock() - t0) / 80 * 1000))
t, y, m = cells[0.0, 12]; t0 = clock(); p = P.alone(y, m, 1, steps=100); print("alone, 200 festivals: %.2f ms a step" % ((clock() - t0) * 10))
t0 = clock(); p = P.pooled_small(y[:40], m[:40], 1, 1, steps=100); print("40 pools of 1: %.2f ms a step" % ((clock() - t0) * 10))
t0 = clock(); p = P.pooled_small(y[:80], m[:80], 1, 20, steps=100); print("4 pools of 20: %.2f ms a step" % ((clock() - t0) * 10))
print("processor s %.1f" % clock())
