"""Learn the 20-day rope trail with two critics and several values of lambda.

  python train_trail.py tune    try ten step sizes for each arm on runs 1000 to 1059
  python train_trail.py score   train each arm with its chosen step on runs 2000 to 2199
  python train_trail.py print   print the tables from the saved results

The policy has one logit at the hut and one for each day, with and without the rope.
The score of a run is the exact expected number of points of its final policy.
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[name] = "1"                       # one thread, set before NumPy is loaded
import json
import sys
from pathlib import Path

import numpy as np

DAYS, WALKS, LEARN, WARM_UP = 20, 8, 150, 40
CRITIC_STEP = 0.2
STEPS = (0.0125, 0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4)
LAMBDAS = (0.0, 0.5, 0.9, 0.95, 0.98, 1.0)
ARMS = [("day", lam) for lam in LAMBDAS] + [("rope", lam) for lam in LAMBDAS] + [("none", 1.0)]
TUNE_RUNS, SCORE_RUNS = range(1000, 1060), range(2000, 2200)
START, WITHOUT_ROPE, BEST = 55.75, 65.0, 68.0
HERE = Path(__file__).resolve().parent


def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-x))


def expected_points(hut, path):
    """Exact value of each run's policy. hut: (runs,), path: (runs, days, 2)."""
    carry, days = sigmoid(hut), (2 + sigmoid(path)).sum(1)       # valley 2, ridge 3 on average
    return carry * (-2 + days[:, 1] + 10) + (1 - carry) * (days[:, 0] + 5)


def train(critic, lam, policy_step, runs, warm_up):
    """Train len(runs) independent policies side by side; policy_step has one entry per run."""
    R, updates = len(runs), WARM_UP + LEARN
    draws = [np.random.default_rng(run) for run in runs]
    each = np.arange(R)[:, None]
    hut, path = np.full(R, -np.log(3.0)), np.zeros((R, DAYS, 2))  # carry 1/4, ridge 1/2
    V = np.zeros((R, DAYS + 2, 2))                                # morning, rope seen or not
    mornings, day = np.arange(DAYS + 2), np.arange(DAYS)
    for update in range(updates):
        u = np.stack([g.random((WALKS, 2 * DAYS + 2)) for g in draws])
        carry = sigmoid(hut)[:, None]
        rope = (u[:, :, 0] < carry).astype(int)
        ridge_chance = sigmoid(path[each[:, :, None], day, rope[:, :, None]])
        ridge = u[:, :, 1:DAYS + 1] < ridge_chance
        sun, river = u[:, :, DAYS + 1:-1] < 0.5, u[:, :, -1] < 0.5
        reward = np.zeros((R, WALKS, DAYS + 2))
        reward[:, :, 0] = -2 * rope
        reward[:, :, 1:-1] = np.where(ridge, 6 * sun, 2)
        reward[:, :, -1] = np.where((rope == 1) | river, 10, 0)

        seen = rope if critic == "rope" else np.zeros_like(rope)
        column = np.where(mornings > 0, seen[:, :, None], 0)      # nobody has a rope before the choice
        value = np.zeros((R, WALKS, DAYS + 3))                    # 0 after the river: terminated
        if critic != "none":
            value[:, :, :-1] = V[each[:, :, None], mornings, column]
        delta = reward + value[:, :, 1:] - value[:, :, :-1]
        advantage, later = np.zeros_like(reward), 0.0
        for t in range(DAYS + 1, -1, -1):
            later = delta[:, :, t] + lam * later
            advantage[:, :, t] = later

        if warm_up == 0 or update >= warm_up:                     # advantages first, then both updates
            push = (ridge - ridge_chance) * advantage[:, :, 1:-1]
            hut = hut + policy_step * ((rope - carry) * advantage[:, :, 0]).mean(1)
            for k in (0, 1):
                path[:, :, k] += policy_step[:, None] * (push * (rope == k)[:, :, None]).mean(1)
        if critic != "none":
            returns = np.cumsum(reward[:, :, ::-1], axis=2)[:, :, ::-1]
            for k in (0, 1):
                here = column == k
                count = here.sum(1)
                gap = ((returns - V[:, None, :, k]) * here).sum(1) / np.maximum(count, 1)
                V[:, :, k] += CRITIC_STEP * gap
    return expected_points(hut, path), sigmoid(hut)


def iqm(scores):
    """Mean of the middle half, along the last axis."""
    ordered = np.sort(scores, axis=-1)
    cut = ordered.shape[-1] // 4
    return ordered[..., cut:ordered.shape[-1] - cut].mean(-1)


def tune(warm_up):
    chosen = {}
    for critic, lam in ARMS:
        runs = list(TUNE_RUNS) * len(STEPS)
        steps = np.repeat(STEPS, len(TUNE_RUNS))
        scores, _ = train(critic, lam, steps, runs, warm_up)
        table = iqm(scores.reshape(len(STEPS), -1))
        chosen[f"{critic} {lam}"] = dict(step=STEPS[int(table.argmax())], iqm=table.round(4).tolist())
        print(warm_up, critic, lam, chosen[f"{critic} {lam}"], flush=True)
    return chosen


def score(warm_up, chosen):
    results = {}
    for critic, lam in ARMS:
        steps = np.full(len(SCORE_RUNS), chosen[f"{critic} {lam}"]["step"])
        points, carry = train(critic, lam, steps, list(SCORE_RUNS), warm_up)
        results[f"{critic} {lam}"] = dict(points=points.round(5).tolist(), carry=carry.round(5).tolist())
        print(warm_up, critic, lam, "done", flush=True)
    return results


def interval(points, against=None):
    """95% bootstrap interval of the IQM over runs, or of a difference on the same runs."""
    pick = np.random.default_rng(0).integers(len(points), size=(10_000, len(points)))
    values = iqm(points[pick]) - (0 if against is None else iqm(against[pick]))
    return np.percentile(values, [2.5, 97.5])


def show(name, chosen, results):
    print(f"{name}. Start {START}, best without a rope {WITHOUT_ROPE}, best {BEST}")
    print("critic  lambda  step   IQM    95% interval  median  carry     minus lambda 0      minus lambda 1")
    for critic, lam in ARMS:
        key = f"{critic} {lam}"
        points, carry = (np.array(results[key][k]) for k in ("points", "carry"))
        low, high = interval(points)
        line = f"{critic:6} {lam:6}  {chosen[key]['step']:4}  {iqm(points):5.2f}  {low:5.2f} to {high:5.2f}  {np.median(points):5.2f}  {np.mean(carry > 0.5):4.0%} "
        if critic != "none":
            for other in ("0.0", "1.0"):
                low, high = interval(points, np.array(results[f"{critic} {other}"]["points"]))
                line += f"  {low:+6.2f} to {high:+5.2f}  "
        print(line.rstrip())
    sees, day = (np.array(results[f"{critic} 1.0"]["points"]) for critic in ("rope", "day"))
    low, high = interval(sees, day)
    print(f"at lambda 1, critic that sees the rope minus critic that knows the day: {low:+.2f} to {high:+.2f}")
    print()


if __name__ == "__main__":
    task = sys.argv[1]
    for name, warm_up in (("With 40 warm-up updates", WARM_UP), ("Without warm-up", 0)):
        if len(sys.argv) > 2 and sys.argv[2] != str(warm_up):
            continue
        tuned, scored = HERE / f"steps_{warm_up}.json", HERE / f"scores_{warm_up}.json"
        if task == "tune":
            tuned.write_text(json.dumps(tune(warm_up), indent=1), encoding="utf8", newline="\n")
        elif task == "score":
            scored.write_text(json.dumps(score(warm_up, json.loads(tuned.read_text()))), encoding="utf8", newline="\n")
        elif task == "print":
            show(name, json.loads(tuned.read_text()), json.loads(scored.read_text()))
