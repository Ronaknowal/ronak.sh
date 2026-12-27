"""Choose every arm's settings on the settings worlds 3191 and 3192 (validation split: train on 1500
of the 2000 training examples, score on the other 500). Nothing is chosen on a final world.

    python settings.py cheap   # logistic rivals, random features, feed-forward rules
    python settings.py ep      # equilibrium propagation, one-sided and symmetric
    python settings.py exact   # the guarded exact gradient on the settling network

Full grid on 3191; the best 4 of each arm again on 3192 (cheap arms: full grid on both); the
setting with the higher mean of the two scores wins; a tie goes to the first in list order.
Writes settings_<group>.json beside this file."""
import json, sys, time
import numpy as np
import creditlib as cl

sys.stdout.reconfigure(encoding="utf-8")
group = sys.argv[1]
W1, W2 = (cl.validation_split(cl.make_world(w)) for w in (3191, 3192))

# Lists after the edge rule (first grid: feed-forward lr from 0.01, KP decay to 1e-2, random-feature
# bias scale from 0.5 and ridge from 1e-2, EP learning-rate pairs from (0.1, 0.05)). Each was widened
# because some arm's choice sat at that end; the widening applies to every arm with that kind of dial.
LR_FF = (0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2)
LR_EP = ((0.03, 0.015), (0.1, 0.05), (0.3, 0.1), (1.0, 0.3))
RF = [dict(s_b=s, ridge=l) for s in (0.25, 0.5, 1.0, 2.0) for l in (1e-4, 1e-2, 1.0, 1e2, 1e4)]
GRIDS = {
    "linear readout": [dict(C=C) for C in (1e-2, 1.0, 1e2)],
    "random features, 32": RF,
    "random features, 1024": RF,
    "pairwise rule": [dict(C=C) for C in (1.0, 10.0, 1e2, 1e3, 1e4)],
    "backprop": [dict(lr=lr) for lr in LR_FF],
    "feedback alignment": [dict(lr=lr) for lr in LR_FF],
    "sign symmetry": [dict(lr=lr) for lr in LR_FF],
    "Kolen-Pollack": [dict(lr=lr, lam_kp=l) for lr in LR_FF for l in (1e-4, 1e-3, 1e-2, 3e-2, 1e-1)],
    "EP, one-sided": [dict(beta=b, lrs=lr) for b in (0.05, 0.2, 0.5, 1.0) for lr in LR_EP],
    "EP, symmetric": [dict(beta=b, lrs=lr) for b in (0.05, 0.2, 0.5, 1.0) for lr in LR_EP],
    "exact gradient": [dict(lrs=lr) for lr in ((0.01, 0.005), (0.03, 0.015), (0.1, 0.05), (0.3, 0.1), (1.0, 0.3))],
}
GROUPS = {"cheap": ["linear readout", "random features, 32", "random features, 1024", "pairwise rule",
                    "backprop", "feedback alignment", "sign symmetry", "Kolen-Pollack"],
          "ep1": ["EP, one-sided"], "ep2": ["EP, symmetric"], "exact": ["exact gradient"]}

# Scores already computed for a setting (an earlier, narrower grid) are reused, not recomputed.
import glob
CACHE = {}
for f in glob.glob("settings_*.json"):
    for arm, v in json.load(open(f)).items():
        for r in v["grid"]:
            CACHE[(arm, json.dumps(r["cfg"]), 3191)] = (r["w3191"], r.get("extra3191", {}))
            if "w3192" in r:
                CACHE[(arm, json.dumps(r["cfg"]), 3192)] = (r["w3192"], r.get("extra3192", {}))
RULE = {"backprop": "bp", "feedback alignment": "fa", "sign symmetry": "ss", "Kolen-Pollack": "kp"}


def score(arm, cfg, world):
    key = (arm, json.dumps(cfg), world["w"])
    if key in CACHE:
        return CACHE[key]
    return compute(arm, cfg, world)


def compute(arm, cfg, world):
    if arm == "linear readout":
        return cl.logistic(world["xtr"], world["ytr"], world["xte"], world["yte"], cfg["C"])[0], {}
    if arm == "pairwise rule":
        return cl.logistic(cl.pair_features(world["xtr"]), world["ytr"], cl.pair_features(world["xte"]), world["yte"], cfg["C"])[0], {}
    if arm.startswith("random features"):
        return cl.random_features(world, int(arm.split(", ")[1]), cfg["s_b"], cfg["ridge"], seed=0), {}
    if arm in RULE:
        return cl.train_ff(world, RULE[arm], cfg["lr"], lam_kp=cfg.get("lam_kp", 0.0), seed=0)["test"], {}
    if arm.startswith("EP"):
        o = cl.train_settling(world, "ep1" if arm == "EP, one-sided" else "ep2", cfg["lrs"], beta=cfg["beta"], seed=0)
        return o["test"], dict(train=o["train"])
    o = cl.train_settling(world, "exact", cfg["lrs"], seed=0)
    return o["test"], dict(train=o["train"], skip_share=o["skip_share"])


out = {}
for arm in GROUPS[group]:
    t0 = time.process_time()
    rows = []
    for i, cfg in enumerate(GRIDS[arm]):
        a, extra = score(arm, cfg, W1)
        rows.append(dict(index=i, cfg=cfg, w3191=a, extra3191=extra))
    full_both = group == "cheap"
    order = sorted(rows, key=lambda r: (-r["w3191"], r["index"]))
    again = rows if full_both else order[:4]
    for r in again:
        r["w3192"], r["extra3192"] = score(arm, r["cfg"], W2)
    scored = [r for r in rows if "w3192" in r]
    best = sorted(scored, key=lambda r: (-(r["w3191"] + r["w3192"]) / 2, r["index"]))[0]
    at_edge = {}
    for key, val in best["cfg"].items():
        values = sorted({json.dumps(c[key]) for c in GRIDS[arm]}, key=lambda v: json.loads(v))
        at_edge[key] = "lowest" if json.dumps(val) == values[0] else "highest" if json.dumps(val) == values[-1] else "inside"
    out[arm] = dict(grid=rows, chosen=best["cfg"], chosen_index=best["index"], chosen_mean=(best["w3191"] + best["w3192"]) / 2,
                    edge=at_edge, cpu_s=time.process_time() - t0)
    print(f"{arm}: chosen {best['cfg']} (mean validation {out[arm]['chosen_mean']:.4f}); "
          f"edge {at_edge}; scores on 3191 along the list: {' '.join(f'{r['w3191']:.3f}' for r in rows)}; cpu {out[arm]['cpu_s']:.0f} s", flush=True)
json.dump(out, open(f"settings_{group}.json", "w"), indent=1)
