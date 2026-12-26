"""python tables.py folder world world ...   Write the 12,000 x 40 table of each world, for train.py."""
import sys, time
import numpy as np
from laundry import world_table
for seed in map(int, sys.argv[2:]):
    clock = time.process_time(); np.save(f"{sys.argv[1]}/w{seed}.npy", world_table(seed)); print(seed, round(time.process_time() - clock, 1), "s", flush=True)
