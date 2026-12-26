"""Practice 5, one possible solution: the turning exam on drone photographs, audited. About two minutes.

python fields_solution.py --singles    also prints the three trainings behind each row
"""
import sys

import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

import fields
import prints
import ssl_eval
from turns import network, pixels_in, run

torch.set_num_threads(1)


def cover_corners(x):
    x = x.copy()
    for rows in (slice(0, 8), slice(24, 32)):
        for columns in (slice(0, 8), slice(24, 32)):
            x[..., rows, columns] = .5
    return x


ARMS = {"as taken": (dict(), lambda x: x), "corners covered": (dict(), cover_corners), "covered, cloudy day": (dict(shadow=False), cover_corners)}
print(f"{'':22}{'exam':>6}{'mark alone':>12}{'shadow alone':>14}{'rows alone':>12}{'crop':>7}{'untrained':>11}")
for name, (how, repair) in ARMS.items():
    rows = []
    for seed in range(3):
        torch.manual_seed(seed)
        x = pixels_in(repair(fields.photos(3000, 10 * seed, **how)[0]))
        (a, ya), (b, yb) = [fields.photos(n, 10 * seed + part, **how) for n, part in ((600, 1), (1000, 2))]
        a, b = repair(a), repair(b)
        encoder, head = network(); net = nn.Sequential(encoder, head)
        draws = ssl_eval.few_label_draws(ya, np.arange(600), 20, 20, seed)
        crop = lambda: (ssl_eval.few_label_probe(run(encoder, a), ya, run(encoder, b), draws) == yb).mean()
        exam = lambda y: np.mean([(run(net, prints.turn(y, k)).argmax(1) == k).mean() for k in range(4)])
        before = crop(); optimiser = torch.optim.Adam(net.parameters(), .003)
        for _ in range(600):
            batch = x[torch.randint(0, 3000, (16,))]
            loss = F.cross_entropy(net(torch.cat([torch.rot90(batch, k, (2, 3)) for k in range(4)])), torch.arange(4).repeat_interleave(16))
            optimiser.zero_grad(); loss.backward(); optimiser.step()
        parts = [fields.photos(500, 10 * seed + 3, shadow=s, mark=m)[0] for s, m in ((False, True), (True, False), (False, False))]
        rows.append([exam(b), *[exam(repair(p)) for p in parts], crop(), before])
    m = np.mean(rows, 0)
    print(f"{name:22}{m[0]:6.2f}{m[1]:12.2f}{m[2]:14.2f}{m[3]:12.2f}{m[4]:7.2f}{m[5]:11.2f}", flush=True)
    if "--singles" in sys.argv:
        for seed, r in enumerate(rows): print(f"  seed {seed:<15}" + "{:6.3f}{:12.3f}{:14.3f}{:12.3f}{:7.3f}{:11.3f}".format(*r), flush=True)
