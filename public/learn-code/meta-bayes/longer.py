"""Networks with three times the steps on the first three books of 1,000: does the picture change?"""
import sys
import numpy as np
from clocks import cell_shares, draw_clocks, summary
from network import STEPS, learn, mark_net

for seed in map(int, sys.argv[1:]):
    _, x, off = draw_clocks(np.random.default_rng(seed), 1000, "two makers")
    for bells in (1, 2):
        net, wobble, stop, decay = learn(x, off, bells, seed, 3 * STEPS)
        c, u, w, s, us = summary(mark_net(net, wobble), cell_shares())
        print(f"book {seed}, {bells} bell{'s' if bells > 1 else ''}, {stop} steps, decay {decay}: {c:.1%} {u:.1%} {w:.1f} {s:.3f} {us:.3f}", flush=True)
