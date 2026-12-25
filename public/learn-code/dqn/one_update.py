"""Correct one value once. Which other values move, in a table and in a network?

A small network plays Catch for 2,000 steps. Then its value for ONE picture and the
button "stay" is corrected once, by plain gradient descent with a step that moves this
value by about 0.1. The change is read at the 25 pictures with the ball in the same row.
"""
import json

import numpy as np
import torch

from catch_env import picture
from compare_arms import train

_, net, weights = train([4000], steps=2000, step_size=3e-3)
STAY, ROW, BALL, BAT = 2, 4, 1, 2
ball, bat = np.meshgrid(np.arange(5), np.arange(5))
row_of_pictures = torch.from_numpy(picture(np.full((5, 5), ROW), ball, bat).reshape(1, 25, 50))
one = torch.from_numpy(picture(ROW, BALL, BAT).reshape(1, 1, 50))

w = weights.clone().requires_grad_(True)
before = net(net.view(w), row_of_pictures)[0, :, STAY]
gradient, = torch.autograd.grad(net(net.view(w), one)[0, 0, STAY], w)
with torch.no_grad():
    after = net(net.view(w + 0.1 * gradient / (gradient ** 2).sum()), row_of_pictures)[0, :, STAY]
change = (after - before).detach().numpy().reshape(5, 5)

print(f"corrected picture: ball in row {ROW}, column {BALL}; bat in column {BAT}; button stay")
print("change of the network's values, one line per bat column, one number per ball column")
for bat_column in range(5):
    print("  bat", bat_column, "  " + " ".join(f"{x:+.3f}" for x in change[bat_column]))
others = np.delete(change.ravel(), BAT * 5 + BALL)
print(f"the corrected value moved by {change[BAT, BALL]:+.3f}; the 24 others by {others.min():+.3f} to {others.max():+.3f}")
print(f"others that moved by more than 0.01: {(abs(others) > 0.01).sum()} of 24. In a table: 0 of 24.")
with open("one-update.json", "w") as f:
    json.dump(change.round(4).tolist(), f)
