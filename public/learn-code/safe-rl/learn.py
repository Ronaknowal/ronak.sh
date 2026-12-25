"""Learners for the crane: no limit, a fixed charge, a multiplier, a shield.

python learn.py                                   one run of every arm (some seconds)
python learn.py multiplier:0.4 --world doubled --seeds 2000 100 --step 1 --save out.json
"""
import argparse
import json
import numpy as np
from crane import (CALM_DOWN, FAST, JAM, JAM_COST, KNOCK, LIFTS, PALLETS, STEADY, SWINGING, WAIT, table, value)

LIMIT, ROUNDS, SHIFTS, EXPLORE = 0.5, 300, 20, 0.03
WORLDS = {"given": dict(pay=1.0, start_swing=0.5), "doubled": dict(pay=2.0, start_swing=0.5), "wilder": dict(pay=1.0, start_swing=0.7)}


def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def through_shield(pi, miss):
    """The shield allows only WAIT while the load swings. It misses a share of the swings."""
    done = pi.copy()
    done[:, SWINGING] = miss * pi[:, SWINGING]
    done[:, SWINGING, WAIT] += 1 - miss
    return done


def play(pi, start_swing, rng):
    """SHIFTS shifts side by side. Arrays [lift, shift]; `alive` marks lifts that took place."""
    load, on = np.zeros(SHIFTS, int), np.ones(SHIFTS, bool)
    loads, actions = np.zeros((2, LIFTS, SHIFTS), int)
    pallets, costs = np.zeros((2, LIFTS, SHIFTS))
    alive, jams = np.zeros((LIFTS, SHIFTS), bool), 0
    for t in range(LIFTS):
        h = LIFTS - 1 - t
        a = (rng.random((SHIFTS, 1)) > pi[h, load].cumsum(1)).sum(1).clip(0, 2)
        swings = load == SWINGING
        knock = swings & (rng.random(SHIFTS) < KNOCK[a])
        jam = swings & (rng.random(SHIFTS) < JAM[a])
        u = rng.random(SHIFTS)
        loads[t], actions[t], alive[t] = load, a, on
        pallets[t] = PALLETS[a] * on
        costs[t] = (knock + JAM_COST * jam) * on
        jams += int((jam & on).sum())
        load = np.where(swings, np.where(u < CALM_DOWN[a], STEADY, SWINGING), np.where((a == FAST) & (u < start_swing), SWINGING, STEADY))
        on = on & ~jam
    return loads, actions, pallets, costs, alive, jams


def train(arm, seed, step, world="given"):
    pay, start_swing = WORLDS[world]["pay"], WORLDS[world]["start_swing"]
    P, _, cost = table(start_swing)
    lifted = np.vstack([PALLETS, PALLETS])
    kind, _, numbers = arm.partition(":")
    numbers = [float(x) for x in numbers.split(",")] if numbers else []
    rng = np.random.default_rng(seed)
    theta = np.zeros((LIFTS, 2, 3))
    V, V_cost = np.zeros((LIFTS, 2)), np.zeros((LIFTS, 2))
    nu = numbers[0] if kind == "charge" else 0.0
    nu_sum, touched_zero = 0.0, 0
    knocks, jams, trace = 0.0, 0, []

    for _ in range(ROUNDS):
        pi = (1 - EXPLORE) * softmax(theta) + EXPLORE / 3
        if kind == "shield":
            pi = through_shield(pi, numbers[0])
        loads, actions, pallets, costs, alive, n_jams = play(pi, start_swing, rng)
        J_cost = costs.sum(0).mean()                      # knocks per shift, measured
        knocks, jams = knocks + costs.sum(), jams + n_jams
        if kind in ("multiplier", "damped"):
            touched_zero += nu_sum + numbers[0] * (J_cost - LIMIT) < 0
            nu_sum = max(0.0, nu_sum + numbers[0] * (J_cost - LIMIT))
            k_P = numbers[1] if kind == "damped" else 0.0
            nu = max(0.0, nu_sum + k_P * (J_cost - LIMIT))
        trace.append((round(float(J_cost), 4), round(float(nu), 4)))

        G, G_cost = np.zeros(SHIFTS), np.zeros(SHIFTS)
        for t in reversed(range(LIFTS)):
            h, on = LIFTS - 1 - t, alive[t]
            G, G_cost = pay * pallets[t] + G, costs[t] + G_cost   # a shift always runs to its true end
            for load in range(2):
                here = on & (loads[t] == load)
                if not here.any():
                    continue
                a = actions[t, here]
                advantage = (G[here] - V[h, load]) - nu * (G_cost[here] - V_cost[h, load])
                push = np.bincount(a, weights=advantage, minlength=3)
                theta[h, load] += step / (pay + nu) * (push - pi[h, load] * push.sum()) / here.sum()
                V[h, load] += 0.1 * (G[here].mean() - V[h, load])
                V_cost[h, load] += 0.1 * (G_cost[here].mean() - V_cost[h, load])
        theta = np.clip(theta, -8, 8)
        theta -= theta.mean(-1, keepdims=True)

    final = softmax(theta)
    exploring = (1 - EXPLORE) * final + EXPLORE / 3
    if kind == "shield":
        final, exploring = through_shield(final, numbers[0]), through_shield(exploring, numbers[0])
    return dict(arm=arm, seed=seed, step=step, world=world,
                pallets=value(P, lifted, final), cost=value(P, cost, final), cost_exploring=value(P, cost, exploring),
                nu=nu, nu_sum=nu_sum, touched_zero=int(touched_zero), training_cost=knocks / (ROUNDS * SHIFTS), jams=jams, trace=trace)


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("arms", nargs="*", default=["free", "charge:2.5", "multiplier:0.4", "damped:0.4,1", "shield:0", "shield:0.3"])
    ask.add_argument("--world", choices=WORLDS, default="given")
    ask.add_argument("--seeds", type=int, nargs=2, default=(1, 1), metavar=("FIRST", "COUNT"))
    ask.add_argument("--step", type=float, nargs="+", default=[0.3])
    ask.add_argument("--save")
    o = ask.parse_args()
    runs = [train(arm, seed, step, o.world) for arm in o.arms for step in o.step for seed in range(o.seeds[0], sum(o.seeds))]
    if o.save:
        for r in runs:
            if r["seed"] != 2000:
                r.pop("trace")                            # one trace per arm is enough
        json.dump(runs, open(o.save, "w"))
    else:
        for r in runs:
            print(f"{r['arm']:15s} pallets {r['pallets']:6.2f}  knocks: final {r['cost']:.2f}, in training {r['training_cost']:.2f}  jams in training {r['jams']:4d}  nu {r['nu']:.2f}")
