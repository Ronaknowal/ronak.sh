"""Train a student without a forecast, with a slow copy of your own choice, and measure the book. Needs no graphics card.
python your_copy.py --m FIRST SECOND --towns 1 2 3        (your own values in place of FIRST and SECOND; add --forecast to give the forecast back)"""
import argparse

import numpy as np
import torch

from houses import town
from networks import features, train
from score import scores
from ssl_eval import spread_and_rank

a = argparse.ArgumentParser()
a.add_argument("--m", type=float, nargs="+", required=True, help="one or more values of m that you chose yourself; there is no default"); a.add_argument("--towns", type=int, nargs="+", default=[1, 2, 3])
a.add_argument("--steps", type=int, default=2400); a.add_argument("--forecast", action="store_true")
a = a.parse_args()
torch.set_num_threads(2)
for number in a.towns:
    t = town(number)
    runs = [dict(m=m, forecast=int(a.forecast)) for m in a.m]
    w = train([t["pool"]], runs, [number] * len(runs), a.steps, device="cpu")[0]
    read = [features(np.stack([t[part]["x"]] * len(runs)), w, runs, "cpu") for part in ("train", "test")]
    for i, m in enumerate(a.m):
        z = read[1][1][i]; z = z / np.maximum(np.linalg.norm(z, axis=1, keepdims=True), 1e-12)
        spread, directions = spread_and_rank(z)
        few = scores(read[0][0][i], read[1][0][i], number, (t["train"]["has"], t["test"]["has"]))["few"]
        print(f"town {number}  m {m:<6g} spread of z {spread:.3f}  directions {directions:4.1f}  share right, 8 + 8 labels {few:.3f}", flush=True)
