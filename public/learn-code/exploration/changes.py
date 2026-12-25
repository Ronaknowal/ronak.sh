"""A world that changes: how fast should old mornings fade?

After 1,000 of 2,000 pulls one route changes. Either the route in use gets worse (Market falls to 0.3)
or a route given up long ago gets better (Hill rises to 0.9). Every rule meets the same luck.
python changes.py            about 2 minutes; writes results/changes.npz and changes.json
"""
import json
import numpy as np
from bandits import averages, best_with_ties, epsilon_greedy, interval, thompson, ucb_totals

RUNS, PULLS, CHANGE, BIN = 1000, 2000, 1000, 50
BEFORE = np.array([0.5, 0.6, 0.7])
WORLDS = {"no change": BEFORE, "Market falls": np.array([0.5, 0.6, 0.3]), "Hill rises": np.array([0.9, 0.6, 0.7])}
KEEPS = [1, 0.999, 0.998, 0.995, 0.99, 0.98, 0.95]
STEPS = ["average", 0.01, 0.02, 0.05, 0.1, 0.2]
luck = np.random.default_rng(9200).random((PULLS, RUNS, 3))


def learner(rule, memory, after):
    """rule: 'thompson' or 'bonus' with fading counts, or 'epsilon' with a step size. Returns regret and pulls per 50 pulls."""
    rng, r = np.random.default_rng(9210), np.arange(RUNS)
    on_time, pulls, q_step = np.zeros((RUNS, 3)), np.zeros((RUNS, 3)), np.full((RUNS, 3), 0.5)
    regret, share = np.zeros((PULLS // BIN, RUNS), np.float32), np.zeros((PULLS // BIN, 3))
    for t in range(PULLS):
        q = BEFORE if t < CHANGE else after
        if rule == "thompson":
            a = thompson(on_time, pulls, t, rng)
        elif rule == "bonus":                     # t is replaced by the faded number of pulls
            a = best_with_ties(ucb_totals_faded(on_time, pulls), rng)
        elif memory == "average":
            a = epsilon_greedy(on_time, pulls, t, rng, 0.1)
        else:
            a = epsilon_greedy(q_step, np.ones((RUNS, 3)), t, rng, 0.1)
        reward = luck[t, r, a] < q[a]
        if rule == "epsilon" and memory != "average":
            q_step[r, a] += memory * (reward - q_step[r, a])
        elif rule != "epsilon":
            on_time *= memory                     # every old morning counts a little less
            pulls *= memory
        on_time[r, a] += reward
        pulls[r, a] += 1
        regret[t // BIN] += q.max() - q[a]
        share[t // BIN] += np.bincount(a, minlength=3) / (RUNS * BIN)
    return regret, share


def ucb_totals_faded(on_time, pulls):
    total = np.maximum(pulls.sum(1, keepdims=True), 1)
    q = averages(on_time, pulls)
    return np.where(pulls > 0, q + 0.5 * np.sqrt(np.log(total) / np.maximum(pulls, 1e-12)), np.inf)


if __name__ == "__main__":
    saved, table = {}, {}
    half = CHANGE // BIN
    for rule, memories in (("thompson", KEEPS), ("bonus", KEEPS), ("epsilon", STEPS)):
        print(f"\n{rule}: regret of pulls 1,001 to 2,000, with 95% interval; and of all 2,000 pulls without a change")
        print("memory     Market falls            Hill rises              no change      no change, all pulls")
        for memory in memories:
            cells = {}
            for world, after in WORLDS.items():
                regret, share = learner(rule, memory, after)
                late, everything = regret[half:].sum(0), regret.sum(0)
                key = f"{rule}/{memory}/{world}"
                saved[key] = np.array([late, everything], np.float32)
                cells[world] = {"late": late.mean(), "interval": interval(late).tolist(), "all": everything.mean(),
                                "curve": regret.mean(1).tolist(), "share": share.tolist()}
            table[f"{rule}/{memory}"] = cells
            show = lambda c: f"{c['late']:6.1f} ({c['interval'][0]:.1f} to {c['interval'][1]:.1f})"
            print(f"{str(memory):9} {show(cells['Market falls']):23} {show(cells['Hill rises']):23} {show(cells['no change']):20} {cells['no change']['all']:6.1f}")

    print("\nDifferences on the same runs (95% interval), pulls 1,001 to 2,000")
    for world in ("Market falls", "Hill rises"):
        for a, b in (("thompson/0.995", "thompson/1"), ("epsilon/0.05", "epsilon/average"), ("thompson/0.995", "epsilon/0.05"), ("bonus/0.995", "bonus/1")):
            d = saved[f"{a}/{world}"][0].astype(float) - saved[f"{b}/{world}"][0]
            low, high = interval(d)
            table[f"{a} - {b} | {world}"] = [d.mean(), low, high]
            print(f"   {world:13} {a} minus {b}: {d.mean():.1f} ({low:.1f} to {high:.1f})")
    np.savez_compressed("results/changes.npz", **saved)
    json.dump(table, open("results/changes.json", "w"), default=float)
