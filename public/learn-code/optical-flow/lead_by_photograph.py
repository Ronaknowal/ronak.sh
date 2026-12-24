"""Where does the small networks' lead over DIS come from? Reads the saved error of every pair; scores nothing."""
import json

import numpy as np

r = json.load(open("small-raft-results.json"))
sky = np.array(["hubble_deep_field" in pair for pair in r["photographs"]])
dis = np.array(r["per_pair"]["DIS"])
draws = np.random.default_rng(0)

w = r["where_dis"]
near, far = sum(w["near"]), sum(w["far"])
print(f"--- why mean and median disagree: DIS is within half a pixel on {near / (near + far):.0%} of the visible pixels")
for name, (on_near, on_far) in w["total_error"].items():
    print(f"{name:10s} mean error there {sum(on_near) / near:.2f} px, on the other visible pixels {sum(on_far) / far:.2f} px")
for name, on in (("all pairs", sky | True), ("Hubble picture as ground or shape", sky), ("cat and coins only", ~sky)):
    n = int(on.sum())
    print(f"--- {name}: {n} pairs, mean error of DIS {dis[on].mean():.2f}, middle pair {np.median(dis[on]):.2f}, over 2 px on {(dis[on] > 2).sum()}")
    for seed in range(3):
        net = np.array(r["per_pair"][f"network {seed}"])
        gap = (net - dis)[on]
        low, high = np.quantile(gap[draws.integers(0, n, (5000, n))].mean(1), (0.025, 0.975))
        print(f"network {seed}: mean {net[on].mean():.2f}, middle pair {np.median(net[on]):.2f}, over 2 px on {(net[on] > 2).sum()}; network minus DIS {gap.mean():+.2f} "
              f"(95% interval over pairs {low:+.2f} to {high:+.2f}); network lower on {(gap < 0).sum()} of {n}")
