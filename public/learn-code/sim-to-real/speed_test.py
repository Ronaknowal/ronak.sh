"""Do the policies know the STRENGTH of the machine, or do they only react to SPEED?

In test 1 of memory_test.py a strong machine has also just moved further, so a rule that
brakes for speed and knows nothing of strength could pass. Here both cases have the same speed:
two early pushes, then three zeros. The tray rests again; only the older looks tell how far
the early pushes moved it.
"""
import numpy as np

from learn import PUSHES
from memory_test import clearly, load, looks_back, push_next, sorting_next

COUNT, WEAK, STRONG = 500, 0.6, 1.8


def brake_rule(looks, share=0.2):
    """Aims at the place where the tray will be if it moves on as in the last step. No strength in it."""
    return np.clip(share * (2 * looks[:, 0] - looks[:, 1]) / 4, -1, 1)


def pasts(rng, early):
    """Weak and strong past of the same pushes; the first `early` pushes are not 0."""
    now = rng.uniform(3, 7, COUNT)
    pushes = np.zeros((PUSHES, COUNT))
    pushes[:early] = rng.uniform(*((0.2, 0.6) if early == PUSHES else (0.3, 0.8)), (early, COUNT))
    return [looks_back(s, pushes, now) for s in (WEAK, STRONG)], pushes


if __name__ == "__main__":
    rng = np.random.default_rng(36002)
    arms = {"C2": "+ past looks", "C300": "+ past looks", "C": "+ past looks"}
    for title, early in (("Test 1 again: five pushes, the strong machine is faster", PUSHES),
                         ("Speed-matched test: two early pushes, then three zeros", 2)):
        (weak, strong), pushes = pasts(rng, early)
        move = [np.abs(x[:, 0] - x[:, 1]).mean() for x in (weak, strong)]
        way = [np.abs(x[:, 0] - x[:, -1]).mean() for x in (weak, strong)]
        print(title)
        print(f"  newest movement {move[0]:.2f} / {move[1]:.2f} cm, whole way {way[0]:.1f} / {way[1]:.1f} cm (weak / strong past)")
        for name, rule in (("sorting rule", lambda x: sorting_next(x, pushes)), ("braking rule", brake_rule)):
            a, b = (rule(x).mean() for x in (weak, strong))
            print(f"  {name}: mean next push {a:.2f} / {b:.2f}, clearly softer: {'yes' if clearly(a, b) else 'no'}")
        for arm, sees in arms.items():
            actor = load(arm)
            a, b = (push_next(actor, sees, x, pushes[::-1].T).mean(1) for x in (weak, strong))
            print(f"  {arm:5s} weak   " + " ".join(f"{x:5.2f}" for x in a) + "\n        strong " + " ".join(f"{x:5.2f}" for x in b) +
                  f"\n        clearly softer in {clearly(a, b).sum()} of {len(a)} runs, clearly harder in {clearly(b, a).sum()}")
        print()
