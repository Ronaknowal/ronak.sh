"""The rival without an exam: the same network trained on the labelled prints alone.

python labels_only.py tune <folder>
python labels_only.py final <folder> <file of the tuning>
Same boxes ("both" repairs), same labelled prints as the first two draws of score.py. Step size, number of
steps and changed copies (mirrored, moved by up to 2 pixels) are chosen on other seeds and prints.
"""
import json
import os
import sys
import time

import numpy as np
import torch
import torch.nn.functional as F

import prints
import ssl_eval
from runs import FINAL, TUNING, Nets, device, per_seed

LOOKS, DRAWS = (150, 300, 600, 1200, 2400), 2
WIDER = (150, 300, 600, 1200, 2400, 4800)        # a second round, because the first chose values at the edge
job, folder = sys.argv[1:3]
seeds = TUNING if job == "tune" else FINAL


def changed(x, g):                              # one move and mirror for a batch is enough: batches are small
    dy, dx = torch.randint(-2, 3, (2,), generator=g).tolist()
    y = torch.roll(x, (dy, dx), (-2, -1))
    return y.flip(-1) if torch.rand(1, generator=g) < .5 else y


def learn(n, rate, copies, looks):
    """Answers for the held prints at every look: groups (seed x draw) x prints."""
    f = prints.REPAIRS["both"]
    x = per_seed(lambda s: f(prints.make(1600, 10 * s + 2)[0]), seeds); y = per_seed(lambda s: prints.make(1600, 10 * s + 2)[1], seeds)
    held = 1 if job == "tune" else 3; m = 1000 if job == "tune" else 1500
    test = per_seed(lambda s: f(prints.make(m, 10 * s + held)[0]), seeds); truth = per_seed(lambda s: prints.make(m, 10 * s + held)[1], seeds)
    pick = [ssl_eval.few_label_draws(y[i], np.arange(1600), n, 20 if n < 100 else 5, s)[d] for i, s in enumerate(seeds) for d in range(DRAWS)]
    group = np.repeat(np.arange(len(seeds)), DRAWS)
    X = torch.tensor(np.stack([x[i][p] for i, p in zip(group, pick)]), device=device, dtype=torch.float32) * 4 - 2
    Y = torch.tensor(np.stack([y[i][p] for i, p in zip(group, pick)]), device=device)
    nets = Nets([10 * seeds[i] + d for i, d in zip(group, list(range(DRAWS)) * len(seeds))], 8)
    optimiser, g, said = torch.optim.Adam(nets.w, rate), torch.Generator().manual_seed(n), {}
    rows = torch.arange(nets.R, device=device)
    for step in range(1, max(looks) + 1):
        i = torch.randint(0, X.shape[1], (64, nets.R), generator=g).to(device)
        batch = X[rows, i]
        loss = F.cross_entropy(nets.answer(changed(batch, g) if copies else batch).flatten(0, 1), Y[rows, i].reshape(-1)) * nets.R
        optimiser.zero_grad(); loss.backward(); optimiser.step()
        if step in looks: said[step] = nets.over(np.repeat(test, DRAWS, 0), nets.answer).argmax(-1)
    return {t: (a == np.repeat(truth, DRAWS, 0)).mean(1).reshape(len(seeds), DRAWS).tolist() for t, a in said.items()}


start = time.time()
if job == "tune":                               # one line for every setting; settings already there are left out
    file = f"{folder}/labels-only-tuning.jsonl"; there = set()
    if os.path.exists(file): there = {(r["labels"], r["copies"], r["rate"]) for r in map(json.loads, open(file))}
    for n in (5, 20, 100):
        for copies in (False, True):
            for rate in (.0003, .001, .003, .01):
                if (n, copies, rate) in there or time.time() - start > 480: continue
                rows = [dict(labels=n, copies=copies, rate=rate, steps=t, share=round(float(np.mean(v)), 4)) for t, v in learn(n, rate, copies, LOOKS).items()]
                with open(file, "a") as out: out.writelines(json.dumps(r) + "\n" for r in rows)
                print(n, copies, rate, [r["share"] for r in rows], flush=True)
    for n in (20, 100):
        for rate in (.003, .01, .03):
            if (n, "wider", rate) in there or time.time() - start > 480: continue
            rows = [dict(labels=n, copies="wider", rate=rate, steps=t, share=round(float(np.mean(v)), 4)) for t, v in learn(n, rate, True, WIDER).items()]
            with open(file, "a") as out: out.writelines(json.dumps(r) + "\n" for r in rows)
            print(n, "wider", rate, [r["share"] for r in rows], flush=True)
else:
    tuning = [json.loads(line) for line in open(sys.argv[3])]; out = {}
    for n in (5, 20, 100):
        best = max((r for r in tuning if r["labels"] == n), key=lambda r: r["share"])
        shares = learn(n, best["rate"], best["copies"], (best["steps"],))[best["steps"]]
        out[n] = dict(rate=best["rate"], copies=best["copies"], steps=best["steps"], shares=shares); print(n, out[n], round(float(np.mean(shares)), 3), flush=True)
    json.dump(out, open(f"{folder}/labels-only.json", "w"))
print("on", device, f"{time.time() - start:.0f} s")
