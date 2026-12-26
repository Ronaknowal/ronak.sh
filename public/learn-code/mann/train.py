"""Train one network and score it.

    python train.py folder kind world seed rate steps [fixed]

Writes folder/<all settings>.json. A world numbered 2090 or more is a tuning world and is scored on the
80 choosing signs, any other on the 160 test signs.
"""
import json
import os
import sys
import time

import jax
import numpy as np
from jax import numpy as jnp, random

from laundry import PIECES, SIGNS, by_sight, days, two_days, world_table
from networks import BASKETS, LINES, run, start, trainer

folder, kind = sys.argv[1:3]
world, seed, rate, steps, fixed = int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6]), "fixed" in sys.argv[7:]
name = f"{kind}{'-fixed' if fixed else ''}-world{world}-seed{seed}-rate{rate}-steps{steps}"
table, clock = world_table(world) * 40 ** 0.5, time.process_time()


def inputs(row, basket):
    said = np.eye(BASKETS, dtype=np.float32)[basket]
    return table[row], np.concatenate([np.zeros_like(said[:, :1]), said[:, :-1]], 1)


forward = jax.jit(jax.vmap(lambda p, d, c: run(kind, p, d, c), (None, 0, 0)))


def right(day):
    scores = lstm.scores(*inputs(*day[:2])) if kind == "lstm" else np.asarray(forward(p, *inputs(*day[:2]))[0])
    return scores.argmax(-1) == day[1]


def score(day, first=0):
    good, sight = right(day)[:, first:], day[2][:, first:]
    return [round(float(x), 5) for x in (*by_sight(good, sight, 8), good.mean())]


new = SIGNS["val" if world >= 2090 else "test"]
exam = days(np.random.default_rng(77), new, 600)
rng, p = np.random.default_rng([seed, 5]), start(kind, random.PRNGKey(seed))
m = v = jax.tree_util.tree_map(jnp.zeros_like, p)
step, losses = trainer(kind, rate, steps), []
if kind == "lstm":
    from lstm_torch import TorchLSTM
    lstm = TorchLSTM(seed, rate, steps)
out = dict(kind=kind, fixed=fixed, world=world, seed=seed, rate=rate, steps=steps, weights=sum(q.size for q in jax.tree_util.tree_leaves(p)),
           untrained=score(exam), loss=[], second=[])
for i in range(1, steps + 1):
    row, basket, _ = days(rng, SIGNS["past"], 32, fixed=fixed)
    if kind == "lstm":
        value = lstm.step(*inputs(row, basket), basket)
    else:
        p, m, v, value = step(p, m, v, i, *inputs(row, basket), basket)
    losses.append(float(value))
    if i % 100 == 0:
        out["loss"].append(round(float(np.mean(losses[-100:])), 4))
    if i % 200 == 0:
        out["second"].append(score(exam)[1])
out["new"] = score(exam)
out["past_dealt"] = score(days(np.random.default_rng(77), SIGNS["past"], 600))
out["past_fixed"] = score(days(np.random.default_rng(78), SIGNS["past"], 600, fixed=True))
for title, same in (("others", False), ("returning", True)):
    both = two_days(np.random.default_rng(79 + same), new, 600, same)
    out[title + "_not_wiped"] = score(both, PIECES)
    out[title + "_wiped"] = score(tuple(z[:, PIECES:] for z in both))
if kind.startswith("slate"):
    gate, read, write = (np.asarray(z) for z in forward(p, *inputs(*exam[:2]))[1])
    every, owner = np.arange(600), np.full((600, LINES), -1)
    known, fresh, share, best = [], [], [], []
    for t in range(1, PIECES):
        last, now = exam[1][:, t - 1], exam[1][:, t]
        had = (owner == last[:, None]).any(1)
        known += gate[had, t].tolist()
        fresh += gate[~had, t].tolist()
        owner[every, write[:, t].argmax(1)] = last                            # the line written most now belongs to them
        mine = owner == now[:, None]
        again = mine.any(1)
        share += (read[:, t] * mine).sum(1)[again].tolist()
        best += mine[every, read[:, t].argmax(1)][again].tolist()
    out["inside"] = dict(old_line_if_known=np.mean(known), old_line_if_new=np.mean(fresh), reading_on_own=np.mean(share), best_line_own=np.mean(best))
    out["first_day"] = dict(basket=exam[1][0].tolist(), read=np.round(read[0], 2).tolist(), write=write[0].argmax(1).tolist())
out["seconds"] = round(time.process_time() - clock, 1)
json.dump(out, open(f"{folder}/{name}.json", "w"), default=float)
print(name, "new", out["new"][:5], out["new"][8], "past fixed", out["past_fixed"][:2], "loss", out["loss"][-1], out.get("inside", ""), out["seconds"], "s", flush=True)
