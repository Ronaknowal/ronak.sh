"""python traces.py <weights folder> <out.json> id=task:machine:file ...: the shares of saved runs, turn by turn.

Every trace uses the same night: slips 0 to n - 1, with an empty slip (no ticks) as slip 3, in a rack with 24 holes.
"""
import json
import os
import sys

import numpy as np

from memory_machines import jnp
from train import MACHINES


def fixed_night(n, task, seed=7):
    """A night in the form of memory_machines.night, but always with an empty slip as slip 3."""
    rng = np.random.default_rng(seed)
    slips = (rng.random((n, 6)) < 0.5).astype(float)
    slips[(slips.sum(1) == 0)] = 1.0
    slips[3] = 0.0
    x, wanted = np.zeros((2 * n + 1, 13)), slips
    x[:n, :6] = slips
    x[n, 6] = 1
    if task == "copy":
        x[:n, 7] = 1
    if task == "lookup":
        codes = rng.permutation(64)[:n]
        rooms = np.array([[(c >> b & 1) * 2.0 - 1 for b in range(6)] for c in codes])
        order = rng.permutation(n)
        x[:n, 7:], x[n + 1:, 7:], wanted = rooms, rooms[order], slips[order]
    return jnp.array(x), wanted


def load(path):
    p = {}
    for name, value in np.load(path).items():
        a, _, b = name.partition("/")
        if b:
            p.setdefault(a, {})[b] = jnp.array(value)
        else:
            p[a] = jnp.array(value)
    return p


def digits(shares):
    return ["".join(str(int(round(9 * float(v)))) for v in row) for row in shares]


def trace(task, machine, path, n):
    _, run = MACHINES[machine]()
    x, wanted = fixed_night(n, task)
    out, (reading, writing) = run(load(path), x, n, holes=24)
    wrong = (np.asarray(out[n + 1:]) > 0) != (wanted > 0.5)
    return {"n": n, "write": digits(np.asarray(writing)), "read": digits(np.asarray(reading)),
            "right": [int(not w.any()) for w in wrong], "wrong_ticks": int(wrong.sum())}


if __name__ == "__main__":
    folder, out, rows = sys.argv[1], sys.argv[2], []
    for item in sys.argv[3:]:
        name, rest = item.split("=")
        task, machine, file = rest.split(":")
        for n in (10, 20, 30):
            rows.append({"id": name, "task": task, "machine": machine, "file": file, **trace(task, machine, os.path.join(folder, file), n)})
            print(name, n, "right", sum(rows[-1]["right"]), "of", n, "wrong ticks", rows[-1]["wrong_ticks"])
    json.dump(rows, open(out, "w"), separators=(",", ":"))
