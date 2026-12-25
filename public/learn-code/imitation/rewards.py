"""Which rewards explain the porter's walk, and what would each do after the rockfall?"""
import numpy as np
from clone import clone
from mountain_path import CHANGED, GAMMA, GROUND, MountainPath, best, even, outcome, value, visits

old, changed = MountainPath(), MountainPath(CHANGED)
porter = best(old)[2]
seen = visits(old, porter, 1.0) > 1e-12


def fits(r):
    """Is the porter's move a best move, wherever the porter can be seen? Is it the only one?"""
    v, q, _ = best(old, r)
    top = q >= v[:, None] - 1e-9
    return bool(top[seen, porter[seen].argmax(1)].all()), bool((top[seen].sum(1) == 1).all())


def carried(r):
    """A table of numbers carried to the changed path; places that did not exist get 0."""
    return np.array([r[old.index[p]] if p in old.index else np.zeros(4) for p in changed.places])


def line(name, r, r_changed):
    ok, only = fits(r)
    text = f"{name:34} fits: {'yes' if ok else 'no':3}  only best move: {'yes' if only else 'no':3}"
    if r_changed is not None:
        pi = best(changed, r_changed)[2]
        text += f"  on the changed path: true value {value(changed, pi)[changed.start]:7.2f}, hut {outcome(changed, pi)[0]:.3f}"
    print(text)


if __name__ == "__main__":
    line("the true reward", old.r, changed.r)
    line("0 everywhere", 0 * old.r, None)
    for mud in (2, 3, 4):
        ground = dict(GROUND, m=-float(mud))
        line(f"mud costs {mud} instead of 6", MountainPath(ground=ground).r, MountainPath(CHANGED, ground=ground).r)
    fine = porter - 1.0
    line("1 fined for every other move", fine, carried(fine))
    phi = np.append(np.random.default_rng(1).normal(0, 5, old.n), [0.0, 0.0])
    line("true + shaping, score 0 at ends", old.r + GAMMA * old.P @ phi - phi[:old.n, None], None)
    ends = old.P[:, :, old.n:].sum(2)
    print("a constant c for every step:")
    for c in (-1.0, 1.0):
        pi = best(old, 0 * old.r + c)[2]
        hut, fall, on = outcome(old, pi)
        print(f"  {c:+.0f} and nothing else:           fits {'yes' if fits(0 * old.r + c)[0] else 'no':3} hut {hut:.3f}, ravine {fall:.3f}, still walking {on:.3f}")
    for c in (-1.0, 5.0):
        pi = best(old, old.r + c)[2]
        print(f"  true reward {c:+.0f}:               fits {'yes' if fits(old.r + c)[0] else 'no':3} hut {outcome(old, pi)[0]:.3f}")
        same = fits(old.r + c + ends * GAMMA * c / (1 - GAMMA))[0]
        print(f"  the same, paid after the end too: fits {'yes' if same else 'no'}")
    print("for comparison, on the changed path:")
    often = visits(old, porter, 1.0) * 10000                 # as many notes at each place as 10,000 walks give on average
    notes = [(changed.index[p], porter[s].argmax()) for s, p in enumerate(old.places) for _ in range(int(np.ceil(often[s] - 1e-6))) if p in changed.index]
    for rule in ("commonest", "nearest"):
        pi = clone(changed, notes, rule)
        print(f"  copy with endless old notes, {rule:9}: true value {value(changed, pi)[changed.start]:7.2f}, hut {outcome(changed, pi)[0]:.3f}")
    print(f"  even random steps: {value(changed, even(changed))[changed.start]:.2f}")
