"""python -B check_practice.py : recomputes every number of the practice tasks and of the hand examples."""
import os
import sys
from math import comb, exp, log

import numpy as np
import torch

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/episodic"))
from deal import card_batches, chance_of_a_near_rival, deal
from two_ways import new_encoder

means, slopes = np.array([1., 3., 8.]), []
for query, own in ((1.5, 0), (6, 1)):
    d = (query - means) ** 2
    q = np.exp(-(d - d.min())); q /= q.sum()
    loss = lambda x: -log(exp(-(x - means[own]) ** 2) / sum(exp(-(x - m) ** 2) for m in means))
    slope = sum(2 * q * (means - means[own]))
    slopes.append(slope)
    print("task 1: distances", d, "chances", q.round(4), "loss", round(loss(query), 4), "slope", round(slope, 4),
          "by differences", round((loss(query + 1e-5) - loss(query - 1e-5)) / 2e-5, 4))
print("  ratio of the slopes", round(slopes[1] / slopes[0], 1))
print("task 2:", [(m * n * 4, round((n - 1) / 199, 4)) for m, n in ((1, 30), (2, 15), (6, 5))])
print("task 3:", [round(1 - comb(16, n - 1) / comb(19, n - 1), 4) for n in (5, 10)], [round((n - 1) / 19, 3) for n in (5, 10)])
print("task 4:", [round(((m - 1) / m) ** 2, 4) for m in (2, 4, 8)])
rng = np.random.default_rng(0); z = rng.normal(size=(4, 3)); print("  by example", round(((z[0] - z.mean(0)) ** 2).sum() / ((z[0] - z[1:].mean(0)) ** 2).sum(), 4))


def moved(line, change, training):
    """Task 4: how far the class means move when one query changes, in the picture or in z."""
    torch.manual_seed(0)
    encoder, x = new_encoder().train(training), torch.rand(120, 1, 20, 20)
    M, N, K, Q = 3, 5, 1, 7
    def means(x, bump):
        z = encoder(x).view(M, N, K + Q, -1).clone()
        z[0, 0, K] += bump
        return line(z, K)
    y = x.clone()
    if change == "picture":
        y[K] = 1 - y[K]
    with torch.no_grad():
        return float((means(y, float(change == "z")) - means(x, 0.)).abs().max())


right, wrong = (lambda z, K: z[:, :, :K].mean(2)), (lambda z, K: z.mean(2))
rows = {(change, mode): (moved(right, change, mode), moved(wrong, change, mode)) for change, mode in (("z", True), ("picture", True), ("picture", False))}
for (change, mode), (a, b) in rows.items():
    print("  test: change in", change, "| training mode" if mode else "| evaluation mode", "| repaired line moves", round(a, 4), "| colleague's line", round(b, 4))
assert rows["z", True][0] == 0 < rows["z", True][1] and rows["picture", True][0] > 0 and rows["picture", False][0] < 1e-6 < rows["picture", False][1]
print("task 6: 20 + 10 + 10 =", 20 + 10 + 10)
print("section 10, Chen: steps", 400 * 38400 // 16, "pictures", 400 * 38400, "episodes' pictures", 40000 * 5 * (5 + 16))
print("task 5:", 60000 * 80 / 1e6, 100 * 38400 / 1e6, round(4.8 / 3.84, 3))
plan = deal(2, 12, 1, 4); signs, who = card_batches(rng, plan, 5)
print("task 7: judged", 2 * 12 * 4, "comparisons", 2 * 12 * 4 * 12, "near", round(chance_of_a_near_rival(12), 4),
      "different drawings", {len(set(zip(s, w))) for s, w in zip(signs, who)}, "different signs", {len(set(s)) for s in signs})
