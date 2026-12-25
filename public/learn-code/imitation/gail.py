"""GAIL in table form: a judge learns to tell the porter's visits from the learner's, and pays the learner.

The judge is the best possible one for the counted visits, so nothing is trained but the learner.
Published GAIL uses networks for both.
"""
import numpy as np
from mountain_path import GAMMA, MountainPath, best, outcome, value, visits, walk

PAYS = {"difference": lambda J: np.log(J) - np.log(1 - J),   # both signs
        "log": np.log,                                       # never positive
        "minus log": lambda J: -np.log(1 - J)}               # never negative


def exact_shares(world, pi):
    """Shares of discounted visits: d[s, a], and e for the two ends, which last for ever."""
    d = visits(world, pi)[:, None] * pi
    e = GAMMA * np.einsum("sa,sak->k", d, world.P[:, :, world.n:]) / (1 - GAMMA)
    return d * (1 - GAMMA), e * (1 - GAMMA)


def counted_shares(world, walks):
    """The same from walks. An end counts for all later steps; a cut adds nothing."""
    d, e = np.zeros((world.n, 4)), np.zeros(2)
    for steps, end, _ in walks:
        for t, (s, a) in enumerate(steps):
            d[s, a] += GAMMA ** t
        if end < 2:
            e[end] += GAMMA ** len(steps) / (1 - GAMMA)
    total = d.sum() + e.sum()
    return d / total, e / total


def judge(expert, learner, floor):
    return (expert + floor) / (expert + learner + 2 * floor)


def policy(logits):
    p = np.exp(logits - logits.max(1, keepdims=True))
    return p / p.sum(1, keepdims=True)


def js(p, q):
    p, q = (np.concatenate([x[0].ravel(), x[1]]) for x in (p, q))
    m = (p + q) / 2
    part = lambda a: (a[a > 0] * np.log(a[a > 0] / m[a > 0])).sum()
    return (part(p) + part(q)) / 2


def match_exactly(world, expert, pay="difference", end_is_place=True, rounds=400, step=0.5, floor=1e-6, look=()):
    """Every quantity from the map: the learner's visits, the judge and the value of each move."""
    logits, seen = np.zeros((world.n, 4)), {}
    for k in range(rounds + 1):
        pi = policy(logits)
        d, e = exact_shares(world, pi)
        if k in look:
            seen[k] = (js((d, e), expert), *outcome(world, pi))
        r = PAYS[pay](judge(expert[0], d, floor))
        end = PAYS[pay](judge(expert[1], e, floor)) / (1 - GAMMA) if end_is_place else np.zeros(2)
        r = r + GAMMA * world.P[:, :, world.n:] @ end
        v = value(world, pi, r)
        q = r + GAMMA * world.P[:, :, :world.n] @ v
        logits = logits + step * (q - v[:, None])
        logits = np.maximum(logits - logits.max(1, keepdims=True), -30)
    return pi, seen


def gail(world, notes_walks, seed, pay="difference", end_is_place=True, step=0.1, floor=1e-3, per_round=10, rounds=200):
    """Walks instead of the map. Returns one row per round: own steps, own walks, own falls, hut, ravine, still walking.

    The row holds the policy AFTER the round. After a cut the sum goes on with the learner's value of the last place;
    after an end it takes the pay for the end, for ever, or 0.
    """
    rng = np.random.default_rng(seed)
    expert = counted_shares(world, notes_walks)
    logits, V, history = np.zeros((world.n, 4)), np.zeros(world.n), []
    own_steps = own_walks = own_falls = 0
    for k in range(rounds):
        pi = policy(logits)
        walks = [walk(world, pi, rng) for _ in range(per_round)]
        own_steps += sum(len(steps) for steps, _, _ in walks)
        own_walks += per_round
        own_falls += sum(end == 1 for _, end, _ in walks)
        d, e = counted_shares(world, walks)
        r = PAYS[pay](judge(expert[0], d, floor))
        ends = PAYS[pay](judge(expert[1], e, floor)) / (1 - GAMMA) if end_is_place else np.zeros(2)
        total, tried = np.zeros((world.n, 4)), np.zeros((world.n, 4))
        for steps, end, last in walks:
            g = ends[end] if end < 2 else V[last]
            for s, a in reversed(steps):
                g = r[s, a] + GAMMA * g
                total[s, a] += g
                tried[s, a] += 1
        been, did = tried.sum(1) > 0, tried > 0
        V[been] += (0.2 if k else 1.0) * (total.sum(1)[been] / tried.sum(1)[been] - V[been])
        better = np.where(did, total / np.maximum(tried, 1) - V[:, None], 0.0)
        logits += step * np.clip(better, -10, 10)
        logits = np.maximum(logits - logits.max(1, keepdims=True), -12)
        history.append((own_steps, own_walks, own_falls, *outcome(world, policy(logits))))
    return np.array(history)


def note_walks(world, porter, labels, rng):
    """Whole walks of the porter, the last one stopped when the labels are used up (a cut, not an end)."""
    walks, left = [], labels
    while left:
        steps, end, last = walk(world, porter, rng)
        if len(steps) > left:
            steps, end, last = steps[:left], 2, steps[left][0]
        walks.append((steps, end, last))
        left -= len(steps)
    return walks


if __name__ == "__main__":
    world = MountainPath()
    porter = best(world)[2]
    d, e = exact_shares(world, porter)
    print(f"porter's share of time in the hut {e[0]:.3f}, in the ravine {e[1]:.3f}, on the path {d.sum():.3f}")
    back = d.sum(1) > 0
    print(f"dividing d(s, a) by the sum over a gives the porter's moves back: {np.allclose((d / d.sum(1, keepdims=True).clip(1e-300))[back], porter[back])}")
    print("shares 0.3 and 0.1: judge 0.75, pays " + ", ".join(f"{name} {f(np.array(0.75)):.3f}" for name, f in PAYS.items()))
    r, g = -np.log(0.5), GAMMA
    print(f"judge always 0.5, pay -log(1 - judge): 11 steps {r * (1 - g ** 11) / (1 - g):.2f}, wandering for ever {r / (1 - g):.2f}")
    print("matching with the map, 400 rounds            hut   ravine  still walking   after 3 rounds: hut, ravine")
    for end in (True, False):
        for pay in PAYS:
            _, look = match_exactly(world, (d, e), pay, end, look=(3, 400))
            print(f"  {pay:10}  {'end as a place' if end else 'end worth 0':15} " + "  ".join(f"{x:8.3f}" for x in look[400][1:]) + f"         {look[3][1]:.3f}, {look[3][2]:.3f}")
    calm = MountainPath(slide=0.0)
    pi, look = match_exactly(world, exact_shares(calm, porter), look=(400,))
    print(f"visits of a calm day, matched on the wet path: hut {look[400][1]:.3f}")
