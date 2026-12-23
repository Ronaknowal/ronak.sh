"""How far can the two judges be trusted on pictures that are too contrasty or too soft?"""
import numpy as np
import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

from head_critic import FRONT, HELD_OUT, looks_like_front

digits = load_digits()
pixels = digits.data / 8.0 - 1.0
order = np.random.default_rng(0).permutation(len(pixels))
train, test = order[:1500], order[1500:]
judge = LogisticRegression(max_iter=5000).fit(pixels[train], digits.target[train])


def harsh(p):                                   # contrast doubled, then cut off at black and white
    return (2 * p).clip(-1, 1)


def soft(p, side):                              # every pixel averaged with its neighbours
    q = np.pad(p.reshape(-1, side, side), ((0, 0), (1, 1), (1, 1)), mode="edge")
    return sum(q[:, 1 + a:side + 1 + a, 1 + b:side + 1 + b] for a in (-1, 0, 1) for b in (-1, 0, 1)).reshape(len(p), -1) / 9


heads, truth = HELD_OUT.flatten(0, 1).numpy(), FRONT.repeat(40).numpy()
print(f"{'held-out pictures':<22}{'digit judge right':>18}{'front judge right':>19}")
for name, change in (("unchanged", lambda p, s: p), ("contrast doubled", lambda p, s: harsh(p)), ("blurred", soft)):
    a = (judge.predict(change(pixels[test], 8)) == digits.target[test]).mean()
    b = (looks_like_front(torch.tensor(change(heads, 16), dtype=torch.float32))[0].numpy() == truth).mean()
    print(f"{name:<22}{a:18.3f}{b:19.3f}")
