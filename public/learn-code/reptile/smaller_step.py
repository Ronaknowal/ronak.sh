"""A look afterwards: is the inner step 0.01 already small enough? The same training with 0.005, judged on the validation tasks.

  python smaller_step.py      trains nine runs (about ten minutes on one processor thread) and prints the comparison

It chooses nothing: the final runs keep 0.01, and the test tasks are not touched.
"""
import json

import numpy as np

import results
import sine_tasks as st
import train_walk as tw

saved = json.load(open("settings.json"))
print("validation error, mean of three runs, each number with the best of the seven step sizes; training step 0.01 and 0.005")
for arm in ("reptile5", "maml", "first"):
    outer = saved["arms"][arm]["outer"]
    theta = tw.train(arm, [(outer, 0.005, s) for s in tw.SETTING_SEEDS], saved["calls"])
    for K in results.POINTS:
        tasks = st.fixed_tasks("validation", K)
        now = np.array([st.score(results.evaluate(theta, tasks, a, [1, 10]))[0].mean(0) for a in results.ALPHAS]).min(0)
        old = saved["arms"][arm]["cells"][f"{outer},0.01"][str(K)]
        print(f"{arm:<9} outer {outer:<6} {K:>2} points   " + "   ".join(f"{s:>2} steps: {min(old[str(s)]):.3f} -> {v:.3f}" for s, v in zip((1, 10), now)), flush=True)
