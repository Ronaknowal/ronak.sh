"""Made after the final runs: in books of 100 the strongest pull, 3, was chosen several times. Do still stronger ones help?"""
import sys
import numpy as np
import network
from clocks import cell_shares, draw_clocks, summary

network.DECAYS = (0.0, 0.3, 1.0, 3.0, 10.0, 30.0)
for seed in map(int, sys.argv[1:]):
    _, x, off = draw_clocks(np.random.default_rng(seed), 100, "two makers")
    net, wobble, stop, decay = network.learn(x, off, 2, seed)
    c, u, w, s, us = summary(network.mark_net(net, wobble), cell_shares())
    print(f"book {seed}, 2 bells, {stop} steps, decay {decay}: {c:.1%} {u:.1%} {w:.1f} {s:.3f} {us:.3f}", flush=True)
