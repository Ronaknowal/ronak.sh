"""Three ways to seed, and what each one really repeats."""
import numpy as np

from dock import Dock

env = Dock()
print("one seed, then plain resets:", [env.reset(seed=7 if k == 0 else None)[0] for k in range(10)])
print("the same seed every time:   ", [env.reset(seed=7)[0] for _ in range(10)])

# A batch given seed k uses k, k+1, k+2, ... for its environments.
runs, size = range(3), 8
neighbours = [set(range(run, run + size)) for run in runs]
print("environment seeds shared by run 0 and run 1:", len(neighbours[0] & neighbours[1]), "of", size)

spawned = [{tuple(s.generate_state(4)) for s in np.random.SeedSequence(run).spawn(size)} for run in runs]
print("shared after SeedSequence(run).spawn(8):    ", len(spawned[0] & spawned[1]), "of", size)
