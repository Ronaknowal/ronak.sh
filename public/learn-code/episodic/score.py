"""The exam: nearest class mean on vectors of length 1, for all ways of training alike. Needs PyTorch.

One-shot scores are exact means over every possible exam of the box (the rule of exact.py, written
again for a graphics card and compared with it in test_episodic.py). Five-shot scores are means over
600 dealt exams with 10 queries per sign, the same exams for every method.
"""
from math import comb

import numpy as np
import torch
import torch.nn.functional as F

from glyphs import sample_episodes

OLD, NEW = range(20), range(20, 40)             # writers seen in training, and writers never seen
CARDS = 600


def one_shot(table, ways):
    """table [signs, writers, numbers] of one box -> exact mean accuracy for each number of ways."""
    signs, writers, _ = table.shape
    rows = table.reshape(signs * writers, -1).double()
    length = rows.square().sum(1)
    query, example = torch.nonzero(~torch.eye(writers, dtype=torch.bool, device=table.device), as_tuple=True)
    loses = []                                      # for each query and example: how often does each other sign lose?
    for c in range(signs):
        mine = slice(c * writers, (c + 1) * writers)
        distance = (length[mine, None] + length[None] - 2 * rows[mine] @ rows.T).view(writers, signs, writers)
        own = distance[query, c, example]
        share = (distance[query] > own[:, None, None]).double().mean(2)
        loses.append(torch.cat([share[:, :c], share[:, c + 1:]], 1))
    loses = torch.cat(loses)                        # [signs * pairs, signs - 1]
    # sums[:, k] = sum over all sets of k rivals of the product of their shares
    sums = torch.zeros(len(loses), max(ways), dtype=torch.float64, device=table.device)
    sums[:, 0] = 1
    for i in range(signs - 1):
        sums[:, 1:] += sums[:, :-1] * loses[:, i:i + 1]
    return [(sums[:, w - 1].mean() / float(comb(signs - 1, w - 1))).item() for w in ways]


def dealt(table, episodes):
    """table [rows, numbers], rows as in world.flat(); share of right answers on each card."""
    means = F.normalize(table[torch.as_tensor(episodes.support, device=table.device)].mean(2), dim=-1)
    asked = table[torch.as_tensor(episodes.query, device=table.device)]                 # [T, N, Q, numbers]
    likeness = torch.einsum("tnqd,tmd->tnqm", asked, means)
    truth = torch.arange(means.shape[1], device=table.device)[None, :, None]
    return (likeness.argmax(-1) == truth).float().mean((1, 2)).cpu().numpy()


def five_shot_exams(world, signs):
    """The dealt exams of a world. Their seeds are fixed here: [77, world, ways]."""
    return {ways: sample_episodes(world, np.random.default_rng([77, world.seed, ways]), signs, CARDS, ways, 5, 10, writers=np.array(OLD))
            for ways in (5, 20)}


def exam(table, world, signs, exams=None, one_script=True):
    """All scores of one description. table [rows of world.flat(), numbers]; signs: the new signs of the exam."""
    count = world.images.shape[1]
    table = F.normalize(table.float(), dim=-1)
    box = table.view(-1, count, table.shape[1])
    five, twenty = one_shot(box[signs][:, OLD], [5, 20])
    out = {"5-way 1-shot": five, "20-way 1-shot": twenty}
    for ways, cards in (exams or five_shot_exams(world, signs)).items():
        out[f"{ways}-way 5-shot"] = float(dealt(table, cards).mean())
    if one_script:
        parts = [signs[world.script[signs] == s] for s in np.unique(world.script[signs])]
        out["one script, 5-way 1-shot"] = float(np.mean([one_shot(box[p][:, OLD], [5])[0] for p in parts]))
    out["new writers, 20-way 1-shot"] = one_shot(box[signs][:, NEW], [20])[0]
    return out
