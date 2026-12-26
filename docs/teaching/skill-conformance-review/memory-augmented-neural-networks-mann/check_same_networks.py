"""python -B check_same_networks.py <folder with w2000.npy> : after the unused arm was taken out of networks.py, does training still give the saved numbers?

Repeats the first 200 of 800 steps of the saved run slate-fixed, world 2000, seed 1, and compares it with the saved file. Writes nothing.
"""
import json, os, sys, time
import jax
import numpy as np
from jax import numpy as jnp, random
os.environ["LAUNDRY_TABLES"] = os.path.abspath(sys.argv[1])
CODE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/mann"); sys.path.insert(0, CODE); os.chdir(CODE)
saved = json.load(open("runs/final/slate-fixed-world2000-seed1-rate0.004-steps800.json"))
source = open("train.py", encoding="utf8").read()
source = source.replace("for i in range(1, steps + 1):", "for i in range(1, 201):").split('out["new"] = ')[0]
sys.argv = ["train.py", "nowhere", "slate", "2000", "1", "0.004", "800", "fixed"]; clock = time.process_time()
space = {"__name__": "train"}; exec(compile(source, "train.py", "exec"), space); out = space["out"]
for key, n in (("untrained", 9), ("loss", 2), ("second", 1)):
    print(key, out[key][:n], "saved", saved[key][:n]); assert out[key][:n] == saved[key][:n]
print("the same numbers;", round(time.process_time() - clock, 1), "processor seconds")
