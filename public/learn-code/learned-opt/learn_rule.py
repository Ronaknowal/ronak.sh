"""python learn_rule.py network 21 100 300     rule, outer seed, turns, updates: writes runs/network_21_100.npz"""
import json, sys, time
import numpy as np
from rules import RULES, Net, learn, exam

for job in " ".join(sys.argv[1:]).split(","):
    name, seed, turns, updates = job.split(); seed, turns, updates = int(seed), int(turns), int(updates); c = time.process_time()
    step, memory, _ = json.load(open("runs/tune_home.json"))["best"]["2 dials"]
    rule = RULES[name](); first = rule.common_start(step, memory)
    theta, history = learn(rule, first, Net(), updates, turns, seed)
    np.savez(f"runs/{name}_{seed}_{turns}.npz", theta=theta, start=first, history=history, cpu=time.process_time() - c)
    print(f"{name} {seed}, {turns} turns, {len(theta)} numbers: mean log10 error of the first and last 30 updates {history[:30].mean():.3f} {history[-30:].mean():.3f}, {time.process_time() - c:.1f} s", flush=True)
