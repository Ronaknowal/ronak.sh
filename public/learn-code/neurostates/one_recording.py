"""One simulated recording: how much of each cell's trial-to-trial variation can a reading predict?

80 cells, 600 trials, one of two gratings on every trial. The shares are held out: the trials are cut
into five contiguous blocks, each block is predicted from a fit on the other four. Every setting is a
choice of ours (world.py); run 1 of the final runs uses this seed.
    OMP_NUM_THREADS=1 python one_recording.py
"""
import numpy as np

import world as W
from f1_readings import arms_for

rng = np.random.default_rng(20101)
w = W.recording(rng, trials=600, cells=80, q_inner=0.25)
counts, grating = w['counts'], w['grating']

cell = 0
on_a = counts[grating == 0, cell]
print(f"cell 0, grating A, {len(on_a)} showings: counts from {on_a.min():.0f} to {on_a.max():.0f} spikes, "
      f"mean {on_a.mean():.2f}, variance {on_a.var(ddof=1):.2f}")
print(f"variance / mean (the Fano factor of a 1 s count): {on_a.var(ddof=1) / on_a.mean():.2f}; "
      "Poisson spiking alone gives 1")
print()
print("held-out share of single-trial variation explained, 80 cells pooled:")
for name, predictor in arms_for(w).items():
    share, _ = W.held_out_share(counts, grating, predictor)
    print(f"  {name:22s} {share:6.3f}")
