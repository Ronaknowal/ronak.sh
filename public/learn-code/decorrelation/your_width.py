"""Train Barlow Twins at a width and with weights of your choice, on a few small offices.

python your_width.py --width 64 --weights .05 .5 --offices 3
"""
import argparse

import numpy as np

from cases import office
from networks import features, start, train
from ssl_eval import few_label_draws, few_label_probe, spread_and_rank


def score(train_h, test_h, data, number):
    """Share right from 8 + 8 labels: mean over the six properties and five draws of labels."""
    has, asked = data["train"]["has"], data["test"]["has"]
    return np.mean([(few_label_probe(train_h, has[:, k], test_h, few_label_draws(has[:, k], np.arange(len(has)), 8, 5, [number, k])) == asked[:, k]).mean()
                    for k in range(6)])


def look(w, data, number, names):
    (a, _), (b, z) = [features(data[s]["x"], w, 0.) for s in ("train", "test")]
    for i, name in enumerate(names):
        print(f"office {number}  {name:28s} directions of z {spread_and_rank(z[i])[1]:5.1f}   of h {spread_and_rank(b[i])[1]:5.1f}   share right {score(a[i], b[i], data, number):.3f}", flush=True)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--width", type=int, default=64)
    a.add_argument("--weights", type=float, nargs="+", default=[.05, .5])
    a.add_argument("--offices", type=int, default=3)
    a.add_argument("--rate", type=float, default=.001)
    a = a.parse_args()
    for number in range(1, a.offices + 1):
        data = office(number)
        look(start(number, 1, a.width), data, number, ["untrained"])
        runs = [("barlow", (1, off, 0), a.rate, 1e-4) for off in a.weights]
        w, _ = train(data["pool"], runs, a.width, number)
        look(w, data, number, [f"weight {off:g}, strictness {off * (a.width - 1):.2g}" for off in a.weights])
