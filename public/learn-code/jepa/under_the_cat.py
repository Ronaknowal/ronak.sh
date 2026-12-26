"""Every number of the hand case. Four threads of one hidden piece; every offset equally likely. NumPy."""
import numpy as np

CLOTH = {"narrow": [1, -1, 1, -1], "wide": [1, 1, -1, -1]}


def ways(cloth, offsets):
    return np.array([np.roll(CLOTH[cloth], -o) for o in offsets], float)


def changes(threads):
    return (np.diff(threads, axis=-1) != 0).sum(-1).astype(float)


def best(answers):
    """Squared error: the best single answer is the mean, and what is left is the variance."""
    a = np.asarray(answers, float).reshape(len(answers), -1)
    return a.mean(0), a.var(0).mean()


for title, offsets in (("two ways to sew it in", (0, 2)), ("all four offsets", (0, 1, 2, 3))):
    print(title.upper())
    for cloth in CLOTH:
        w = ways(cloth, offsets if cloth == "wide" or len(offsets) == 4 else (0, 1))
        for name, answers in (("drawing", w), ("count of changes", changes(w)), ("one word for all", np.zeros(len(w)))):
            a, left = best(answers)
            print(f"  {cloth:6s} {name:17s} best answer {np.round(a, 2).tolist()}, cost that remains {left:.2f}")

print("ENERGY: cost of a pair (rows: what is seen; columns: what is hidden)")
hidden = {"narrow A": ways("narrow", [0])[0], "narrow B": ways("narrow", [1])[0], "wide A": ways("wide", [0])[0],
          "wide B": ways("wide", [2])[0], "grey": np.zeros(4)}
print(" " * 34, *(f"{k:>9s}" for k in hidden))
for seen, count in (("narrow", 3), ("wide", 1)):
    for name, energy in (("drawing", lambda v: (v**2).mean()), ("count", lambda v: (count - changes(v)) ** 2), ("one word", lambda v: 0.0)):
        print(f"  seen {seen:7s} {name:20s}", *(f"{energy(v):9.2f}" for v in hidden.values()))
