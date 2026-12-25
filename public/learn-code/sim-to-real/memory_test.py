"""Does a policy with memory react to HOW the tray moved, or only to which pushes it sent?

Every tray starts from rest and gets the same five pushes. Test 1: the newest look is the same,
the looks before it belong to a weak (0.6) or a strong (1.8) machine. Test 2: the looks are the
same, the last two pushes were 0 or 0.8. What does the policy push next?
In test 1 the newest movement differs too: speed_test.py holds it equal.
"""
import glob

import numpy as np
import torch

from hand_rules import SortingRule
from learn import LOOKS, PUSHES, forward, policy_of, untrained, view
from slide import draw_machines, draw_starts, good_trays, move, per_tray, play

COUNT = 500
rng = np.random.default_rng(36001)


def load(arm):
    parts = [np.load(f) for f in sorted(glob.glob(f"results/{arm}-*.npz"))]
    return [torch.from_numpy(np.concatenate([p[k] for p in parts])) for k in parts[0].files]


def looks_back(strength, pushes, now):
    """Looks 0 (newest) to 5 of a tray that started from rest and is now at `now`."""
    m = dict(strength=strength, delay=0, lag=0.05, stick=0.0)
    d, v, path = np.zeros(len(now)), np.zeros(len(now)), [np.zeros(len(now))]
    for k in range(PUSHES):
        d, v = move(d, v, pushes[k], m)
        path.append(d)
    path = np.array(path)
    return (path - path[-1] + now)[::-1].T                     # newest first


def push_next(actor, sees, looks, sent):
    x = torch.from_numpy(view(looks, sent, PUSHES, sees))[None].expand(actor[0].shape[0], -1, -1)
    with torch.no_grad():
        return np.clip(forward(actor, x).numpy(), -1, 1)


def sorting_next(looks, pushes):
    """The sorting rule sees the same looks; its own pushes are replaced by the fixed ones."""
    rule = SortingRule(0.9, len(looks))              # the step share chosen by hand_scores.py
    for t in range(LOOKS):
        before = rule.moved.copy(), rule.speed.copy(), rule.sent.copy()
        push = rule(t, looks[:, LOOKS - 1 - t])
        if t < PUSHES:                                         # redo the bookkeeping with the fixed push
            rule.moved, rule.speed, rule.sent = before
            g = rule.grid
            rule.sent = np.concatenate([pushes[t][None], rule.sent[:-1]])
            goal = 40.0 * g["strength"] * rule.sent[g["delay"]].T
            rule.moved = rule.moved + goal * 0.1 + (rule.speed - goal) * g["lag"] * (1 - rule.fade)
            rule.speed = goal + (rule.speed - goal) * rule.fade
    return push


def clearly(a, b):
    """b is softer than a by at least a fifth and by at least 0.05 of a full push."""
    return (a - b >= 0.2 * np.abs(a)) & (a - b >= 0.05)


if __name__ == "__main__":
    now = rng.uniform(3, 7, COUNT)
    pushes = rng.uniform(0.2, 0.6, (PUSHES, COUNT))                # pushes[0] is the oldest
    sent = pushes[::-1].T
    weak, strong = (looks_back(s, pushes, now) for s in (0.6, 1.8))
    arms = {"C2": "+ past looks", "C300": "+ past looks", "C": "+ past looks", "G2": "+ own pushes"}
    print("Test 1. Mean next push. Past of a weak machine / of a strong one / share kept (strong : weak)")
    print("  clearly softer: by at least a fifth and by at least 0.05 of a full push")
    print("  counting exactly would give one third as much for a machine three times as strong")
    row = [sorting_next(x, pushes).mean() for x in (weak, strong)]
    print(f"  sorting rule   {row[0]:.2f} / {row[1]:.2f} / {row[1] / row[0]:.2f}")
    for arm, sees in arms.items():
        actor = load(arm)
        a, b = (push_next(actor, sees, x, sent).mean(1) for x in (weak, strong))
        print(f"  {arm:5s} weak   " + " ".join(f"{x:5.2f}" for x in a) + "\n        strong " + " ".join(f"{x:5.2f}" for x in b) +
              f"\n        softer after the strong past in {(b < a).sum()} of {len(a)} runs; clearly softer in {clearly(a, b).sum()}")
    actor = untrained(range(9000, 9010))
    a, b = (push_next(actor, "+ past looks", x, sent).mean(1) for x in (weak, strong))
    print(f"  untrained: largest change {np.abs(a - b).max():.3f}")

    print("\nTest 2. Same looks (a tray at rest since the start, so nothing was felt yet); the last two pushes were 0 or 0.8")
    still = np.repeat(now[:, None], LOOKS, 1)
    idle, busy = np.zeros((COUNT, PUSHES)), np.zeros((COUNT, PUSHES))
    busy[:, :2] = 0.8
    for arm, sees in arms.items():
        actor = load(arm)
        a, b = (push_next(actor, sees, still, x).mean(1) for x in (idle, busy))
        print(f"  {arm:5s} after 0   " + " ".join(f"{x:5.2f}" for x in a) + "\n        after 0.8 " + " ".join(f"{x:5.2f}" for x in b) +
              f"\n        clearly softer with pushes under way in {clearly(a, b).sum()} of {len(a)} runs")

    print("\nTest 3. Play the 200 inside machines, but show the policy a frozen memory of looks (every past look = the newest)")
    inside = draw_machines(np.random.default_rng(32001), "wide", 200)
    for arm in ("C2", "C300", "C"):
        actor, out = load(arm), []
        for frozen in (False, True):
            r = np.random.default_rng(35000)
            policy = policy_of(actor, "+ past looks", freeze_looks=frozen)
            path, _ = play(policy, per_tray(inside, 20), np.tile(draw_starts(r, 4000), (policy.runs, 1)), r)
            out.append((good_trays(path).reshape(-1, 200, 20).sum(-1) >= 18).mean(1))
        print(f"  {arm:5s} works on, own memory    " + " ".join(f"{100 * x:4.0f}" for x in out[0]) +
              "\n        works on, frozen looks  " + " ".join(f"{100 * x:4.0f}" for x in out[1]))
