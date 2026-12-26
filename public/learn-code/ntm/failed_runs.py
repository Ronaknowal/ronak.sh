"""python failed_runs.py <weights folder> <task> <machine> : where do the wrong slips sit?

For each saved run, on 200 nights with 10 slips (and 64 holes): nights right, apart for nights with and without a slip that has
no ticks at all; how many slips are wrong and of how many of the 64 kinds; wrong ticks beside the majority answer.
"""
import glob
import os
import sys

import numpy as np

from memory_machines import jax, jnp, night, random
from train import MACHINES
from traces import load

if __name__ == "__main__":
    folder, task, machine = sys.argv[1:4]
    _, run = MACHINES[machine]()

    @jax.jit
    def go(p):
        def one(key):
            x, y, asked, _ = night(key, 10, 10, task)
            out, _ = run(p, x, 10, holes=64)
            return (out[11:] > 0) != (y[11:] > 0.5), y[11:], x[:10, :6]
        return jax.vmap(one)(random.split(random.PRNGKey(5010), 200))

    for path in sorted(glob.glob(os.path.join(folder, f"{task}_{machine}_0*.npz"))):
        wrong, slips, came = (np.asarray(a) for a in go(load(path)))
        bad = wrong.any(2)
        most = came.mean(1, keepdims=True) > 0.5                 # the majority answer of each night
        floor = (most != (slips > 0.5)).mean()
        kinds = {tuple(s) for s in slips[bad].astype(int).tolist()}
        has = (came.sum(2) == 0).any(1)
        good = ~bad.any(1)
        print(f"seed {path.split('_')[-1][:-4]}  nights right {good.sum():3d} of 200: with an empty slip {(good & has).sum():2d} of {has.sum()}, without {(good & ~has).sum():3d} of {(~has).sum()}  "
              f"wrong slips {bad.sum():4d} of {len(kinds):2d} kinds  wrong ticks {100 * wrong.mean():5.2f}% (majority answer {100 * floor:.2f}%)")
