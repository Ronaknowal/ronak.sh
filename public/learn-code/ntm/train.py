"""python train.py <task> <machine> <rate> <steps> <first seed> <number of runs> [out folder]

Practises and tests, one run after another, and adds one line for each run to <out folder>/<task>.jsonl.
Example: python train.py copy ntm 0.003 2500 200 5 my-runs
"""
import json
import os
import sys
import time

from memory_machines import attention, dnc, jax, lstm, ntm, practise, random, test

MACHINES = {
    "ntm": lambda: ntm(),
    "ntm-learned": lambda: ntm(learned_memory=True),
    "ntm-both-starts": lambda: ntm(open_reading=True, moving_writing=True),
    "tape": lambda: ntm(tape=True),
    "tape-learned": lambda: ntm(tape=True, learned_memory=True),
    "tape-open-reading": lambda: ntm(tape=True, open_reading=True),
    "dnc": lambda: dnc(),
    "lstm-96": lambda: lstm(96),
    "lstm-192": lambda: lstm(192),
    "attention-ordinary": lambda: attention(48, "ordinary"),
    "attention-rotary": lambda: attention(48, "rotary"),
    "attention-restart-32": lambda: attention(32, "restart"),
    "attention-restart-48": lambda: attention(48, "restart"),
    "attention-none": lambda: attention(48, "none"),
}
LENGTHS = (5, 10, 20, 40)


def main(task, machine, rate, steps, first, runs, out="my-runs"):
    import numpy as np
    start, run = MACHINES[machine]()
    go, tests = practise(run, task, steps), {n: test(run, task, n) for n in LENGTHS}
    os.makedirs(os.path.join(out, "weights"), exist_ok=True)
    for seed in range(first, first + runs):
        clock = time.time()
        p = start(random.PRNGKey(seed))
        p, bad, losses = go(p, rate, random.PRNGKey(1000 + seed))
        losses = np.asarray(losses)
        wrong = {n: np.asarray(f(p)) for n, f in tests.items()}
        row = {"task": task, "machine": machine, "rate": rate, "steps": steps, "seed": seed,
               "weights": int(sum(q.size for q in jax.tree_util.tree_leaves(p))), "steps_without_finite_slope": int(bad),
               "nights_right": {n: int((w == 0).sum()) for n, w in wrong.items()},
               "wrong_ticks": {n: int(w.sum()) for n, w in wrong.items()},
               "loss": [round(float(q), 5) for q in losses.reshape(50, -1).mean(1)], "seconds": round(time.time() - clock)}
        with open(os.path.join(out, task + ".jsonl"), "a", encoding="utf8") as f:
            f.write(json.dumps(row) + "\n")
        if machine.startswith("ntm") or machine.startswith("tape"):
            flat = {f"{a}/{b}" if isinstance(q, dict) else a: v for a, q in p.items() for b, v in (q.items() if isinstance(q, dict) else [(0, q)])}
            np.savez(os.path.join(out, "weights", f"{task}_{machine}_{rate}_{steps}_{seed}.npz"), **{k: np.asarray(v) for k, v in flat.items()})
        print(task, machine, rate, steps, "seed", seed, "nights right of 200:", row["nights_right"], "seconds", row["seconds"], flush=True)


if __name__ == "__main__":
    a = sys.argv[1:]
    main(a[0], a[1], float(a[2]), int(a[3]), int(a[4]), int(a[5]), *a[6:7])
