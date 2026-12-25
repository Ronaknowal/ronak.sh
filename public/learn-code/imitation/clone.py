"""Cloning: copy the porter's move wherever there is a note, and decide what to do elsewhere."""
import numpy as np
from mountain_path import LIMIT, MountainPath, best, outcome, value, visits, walk


def clone(world, notes, rule):
    """A policy from notes, a list of (place, porter's move).

    rule: what to do at places without notes. 'commonest': the commonest move in all the notes.
    'nearest': the move of the nearest noted place (several nearest places: their moves with equal chance).
    'random': an even random step.
    """
    count = np.zeros((world.n, 4))
    for s, a in notes:
        count[s, a] += 1
    seen = count.sum(1) > 0
    pi = np.full((world.n, 4), 0.25)
    pi[seen] = np.eye(4)[count[seen].argmax(1)]
    if rule == "commonest":
        pi[~seen] = np.eye(4)[count.sum(0).argmax()]
    elif rule == "nearest":
        rc = np.array(world.places)
        noted = np.flatnonzero(seen)
        for s in np.flatnonzero(~seen):
            far = abs(rc[noted] - rc[s]).sum(1)
            pi[s] = pi[noted[far == far.min()]].mean(0)
    return pi


def take_notes(world, porter, labels, rng):
    """The porter walks until `labels` steps are written down. Also returns how many walks ended in the ravine."""
    notes, falls = [], 0
    while len(notes) < labels:
        steps, end, _ = walk(world, porter, rng)
        falls += end == 1 and len(notes) + len(steps) <= labels
        notes += steps
    return notes[:labels], falls


if __name__ == "__main__":
    world = MountainPath()
    v, q, porter = best(world)
    loss = v[:, None] - q                                  # what a wrong move costs, in value
    d_E = visits(world, porter)

    def five_walks(seed):
        rng = np.random.default_rng(seed)
        return [step for _ in range(5) for step in walk(world, porter, rng)[0]]

    def report(notes, rule):
        pi = clone(world, notes, rule)
        wrong = 1 - (pi * porter).sum(1)
        own1, exp1 = visits(world, pi, 1.0), visits(world, porter, 1.0)
        return dict(places=len({s for s, _ in notes}), hut=outcome(world, pi)[0],
                    agree_E=1 - exp1 @ wrong / exp1.sum(), agree_own=1 - own1 @ wrong / own1.sum(),
                    gap=(v - value(world, pi))[world.start],
                    own=(visits(world, pi)[:, None] * pi * loss).sum(), expert=(d_E[:, None] * pi * loss).sum())

    notes = five_walks(3)
    print(f"notes of five walks (set 3): {len(notes)} labels at {len({s for s, _ in notes})} of {world.n} places")
    for rule in ("commonest", "nearest", "random"):
        x = report(notes, rule)
        print(f"  {rule:10} agrees on the porter's visits {x['agree_E']:.3f}, on its own visits {x['agree_own']:.3f}; reaches the hut {x['hut']:.3f}")
        print(f"             gap in value {x['gap']:.3f} = losses over its own visits {x['own']:.3f}; over the porter's visits {x['expert']:.3f}")
    many = [report(five_walks(s), "commonest") for s in range(2000, 2200)]
    mean = lambda k: np.mean([x[k] for x in many])
    print(f"200 other sets of five walks, commonest move: mean gap {mean('gap'):.2f}, over the porter's visits {mean('expert'):.2f}")
    print(f"largest loss of one move where the porter can be seen: {loss[visits(world, porter, 1.0) > 1e-12].max():.1f}")
    calm = MountainPath(slide=0.0)
    calm_notes = walk(calm, porter, np.random.default_rng(0))[0]
    print(f"notes from calm days: {len(calm_notes)} places, however many days")
    for rule in ("commonest", "nearest", "random"):
        print(f"  {rule:10} reaches the hut on the wet path: {outcome(world, clone(world, calm_notes, rule))[0]:.3f}")
