"""E1: the simple rules in many worlds. Writes runs/rules.json."""
import json, sys, time
import numpy as np
from scales import *

SHARES, PASTS = [0, 0.25, 0.5, 0.75, 0.9, 1], [10, 20, 40, 200]


def one_world(seed, past, share, noise):
    w = make_world(seed, past, share, noise)
    truth, own = w["new_line"], own_line(w["new_examples"])
    v = noise_of_line(w["photos"])
    out = {}
    held, table = choose(w)
    for rule, (_, ridge, left) in held.items():
        a, t = answer(w, ridge, left)
        out[rule] = typical_miss(a, truth)
        if rule in ("pull", "look + trust"):
            out[rule + ": trust"] = [float(x) for x in t]
    _, ridge, _ = held["look + trust"]
    out["ridge"] = ridge
    same, seen = choose(w, how="same photos")
    left = LEFTOVER[int(seen[RIDGE.index(ridge)].argmin())]
    out["trust on seen scales"] = typical_miss(answer(w, ridge, left)[0], truth)
    for name, picked in (("both on the same photos", same), ("both on fresh photos", choose(w, how="fresh photos")[0])):
        _, r2, l2 = picked["look + trust"]
        a, t = answer(w, r2, l2)
        out[name] = typical_miss(a, truth)
        out[name + ": trust"] = [float(x) for x in t]
    out["list"] = typical_miss(list_rule(own_line(w["photos"].mean(2)), own, v), truth)
    out["exact best"] = typical_miss(exact_best(w)[0], truth)
    return out


if __name__ == "__main__":
    worlds = int(sys.argv[1]) if len(sys.argv) > 1 else 100
    t0, results = time.process_time(), {}
    for noise, shares in ((30.0, SHARES), (20.0, [0, 1])):
        for share in shares:
            for past in PASTS:
                results[f"{noise:g}|{share}|{past}"] = [one_world(1000 + s, past, share, noise) for s in range(worlds)]
    results["seconds"] = round(time.process_time() - t0, 1)
    if worlds == 100:
        json.dump(results, open("runs/rules.json", "w"))
    print("processor seconds", results["seconds"])
