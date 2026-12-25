"""Train the two table learners and save the score of every single run.

    python compare.py tune  TASK LIMIT COPY [CONSTANT]
    python compare.py final TASK LIMIT COPY [CONSTANT] [STEPS]

COPY is "keeps" or "stops". LIMIT is the time limit during training. CONSTANT is
added to every reward; the table then starts at the value of receiving it for
ever, and a true ending is credited with that same value, so that the ranking
of policies stays the same. Results go to the folder runs/.
"""
import os
os.environ["OMP_NUM_THREADS"] = "1"
import json
import sys
from pathlib import Path

import numpy as np

from tasks import TASKS, evaluate

STEPS = {"CartPole": 30_000, "Pendulum": 60_000, "Mountain Car": 60_000, "Grid": 1_000}
STEP_SIZES = (0.05, 0.1, 0.3, 0.5, 0.7, 0.9)
EXPLORE, TUNING_RUNS, FINAL_RUNS = 0.1, 30, 200
TASK_SEED = {("CartPole", 50): 1, ("Pendulum", 50): 2, ("CartPole", 500): 3,
             ("Mountain Car", 200): 4, ("Grid", 20): 5}
COPY_SEED = {"keeps": 1, "stops": 2}


def train(name, limit, copy, step_size, constant, steps, runs, seed):
    task = TASKS[name]()
    for_ever = constant / (1 - task.gamma)
    rng, run = np.random.default_rng(np.random.SeedSequence(seed)), np.arange(runs)
    state = task.start(rng, runs)
    Q = for_ever + 1e-6 * rng.random((runs, task.cells, task.actions))
    cell, played = task.cell(state), np.zeros(runs, int)
    for _ in range(steps):
        action = np.where(rng.random(runs) < EXPLORE,
                          rng.integers(task.actions, size=runs), Q[run, cell].argmax(1))
        state, reward, terminated = task.step(state, action, rng)
        played += 1
        truncated = played >= limit
        reward = reward + np.where(terminated, for_ever, constant)
        no_future = terminated if copy == "keeps" else terminated | truncated
        next_cell = task.cell(state)
        target = reward + task.gamma * (~no_future) * Q[run, next_cell].max(1)
        Q[run, cell, action] += step_size * (target - Q[run, cell, action])
        over = terminated | truncated
        if over.any():
            state[over] = task.start(rng, int(over.sum()))
            played[over] = 0
            next_cell = task.cell(state)
        cell = next_cell
    test_rng = np.random.default_rng(np.random.SeedSequence(list(seed) + [1]))
    return evaluate(task, lambda s: Q[run, task.cell(s)].argmax(1), runs, test_rng)


def middle_half(scores):
    x = np.sort(scores)
    return x[len(x) // 4: len(x) - len(x) // 4].mean()


def path(kind, name, limit, copy, constant, steps):
    return Path("runs") / f"{kind} {name} {limit} {copy} {constant:g} {steps}.json"


def main(kind, name, limit, copy, constant=0.0, steps=None):
    limit, constant = int(limit), float(constant)
    usual = STEPS[name]
    steps = int(steps or usual)
    seeds = TASK_SEED[name, limit], COPY_SEED[copy]
    if kind == "tune":
        result = {size: train(name, limit, copy, size, constant, steps, TUNING_RUNS,
                              (90210, *seeds, i)).tolist() for i, size in enumerate(STEP_SIZES)}
    else:
        # "keeps" cannot react to the constant, so it is tuned once
        tuned = json.loads(path("tune", name, limit, copy, 0 if copy == "keeps" else constant,
                                usual).read_text())
        size = float(max(tuned, key=lambda k: middle_half(np.array(tuned[k]))))
        scores = train(name, limit, copy, size, constant, steps, FINAL_RUNS, (70707, *seeds, steps))
        result = {"step_size": size, "scores": scores.tolist()}
    target = path(kind, name, limit, copy, constant, steps)
    target.parent.mkdir(exist_ok=True)
    target.with_suffix(".part").write_text(json.dumps(result))
    target.with_suffix(".part").replace(target)


if __name__ == "__main__":
    main(*sys.argv[1:])
