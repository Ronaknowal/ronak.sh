"""A start for practice 5: one training on drawn keys with a short change list, measured with the ruler.

python keys_start.py          about two minutes on a processor

The keys keep their 12 x 28 pixels. The encoder expects three colours, so the grey picture is given three times.
Not here, and yours to add: more changes, leaving them out one at a time, a feature written by hand, the coin toss,
at least five trainings with intervals.
"""
import numpy as np
import torch

from encoder import features, pretrain, start
from keys import H, W, drawer, photographs
from ssl_eval import blank_columns, check_groups, few_label_draws, few_label_probe, twin_score

SEED = 1


def views(x, reach, rng):
    """The change list. x: networks x pictures x 3 x 12 x 28. reach is the colour dial of the buttons, not used here.
    Moved by up to one pixel, lighter or darker, a little noise."""
    n, b = x.shape[:2]
    flat = x.flatten(0, 1)
    dy, dx = torch.randint(0, 3, (2, n * b), generator=rng)
    big = torch.nn.functional.pad(flat, (1, 1, 1, 1), mode="replicate")
    rows, cols = dy[:, None] + torch.arange(H), dx[:, None] + torch.arange(W)
    y = big[torch.arange(n * b)[:, None, None], :, rows[:, :, None], cols[:, None, :]].permute(0, 3, 1, 2)
    light = .85 + .3 * torch.rand(n * b, 1, 1, 1, generator=rng)
    return (y * light + .03 * torch.randn(y.shape, generator=rng)).view(x.shape)


def three_colours(x):
    return torch.tensor(np.repeat(x[:, None], 3, 1))[None]


if __name__ == "__main__":
    rng = np.random.default_rng(SEED)
    keys = drawer(900, rng)
    parts = {"pool": (0, 400, 2), "train": (400, 600, 4), "test": (600, 900, 4)}     # from key, to key, photographs of each
    data = {}
    for name, (a, b, each) in parts.items():
        x, number = photographs(keys[a:b], each, rng)
        data[name] = dict(x=x, key=number + a, bow=keys[number + a, 5])
    check_groups(**{name: part["key"] for name, part in data.items()})
    train, test = data["train"], data["test"]

    fresh = start([SEED], size=(H, W))
    trained, losses = pretrain(three_colours(data["pool"]["x"]), fresh, [0], steps=800, seed=SEED, views=views)
    print(f"loss {losses[0, 0]:.2f} at the first step, {losses[0, -20:].mean():.2f} at the end")

    tables = {name: [features(w, three_colours(part["x"]))[0] for part in (train, test)]
              for name, w in (("untrained", fresh), ("trained", trained))}
    tables["pixels"] = [part["x"].reshape(len(part["x"]), -1) for part in (train, test)]
    draws = few_label_draws(train["bow"], train["key"], per_class=8, repeats=20, seed=SEED)
    print(f"{'':12s}{'copy first':>12s}{'head':>8s}{'dropped':>9s}")
    for name, (a, b) in tables.items():
        head = (few_label_probe(a, train["bow"], b, draws) == test["bow"]).mean()
        print(f"{name:12s}{twin_score(b, test['key']):12.3f}{head:8.3f}{blank_columns(a).sum():9d}")
