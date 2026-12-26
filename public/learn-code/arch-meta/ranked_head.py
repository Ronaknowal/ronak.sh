"""The head of the ranked list of all 924 settings, in the first final world (likeness 0.5).

Run:  python -I -B ranked_head.py
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script folder out
import meta_arch as m  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
rng = np.random.default_rng(3601)
favourite = int(rng.choice(m.TRUE_SECONDS))
past = [m.draw_task(rng, 0.5, favourite) for _ in range(24)]
record = [m.score_task(task)[0] for task in past]
print("The first eight settings of the ranked list (world 3601, likeness 0.5)")
for place, index in enumerate(np.argsort(m.mean_ranks(record), kind="stable")[:8], 1):
    j, s, li, ri = (int(v) for v in np.unravel_index(int(index), m.SIZES))
    print(f"  {place}. first term {m.FIRSTS[j]}, second term {m.SECONDS[s][0]}, penalty {m.PENALTIES[li]}, share of jobs {m.RECENT[ri]}")
