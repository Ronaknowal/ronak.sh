"""Three ways in which notes mislead a copy: a cue that only goes along, an average, a noisy porter."""
import numpy as np
from clone import clone
from mountain_path import MountainPath, best, outcome, walk

BEGIN, STOP, CLEAR = 0.05, 0.25, 0.85     # stones begin to fall, stop falling, are seen rightly


def warning(copy, steps=200):
    """copy[seen][stood]: does the copy stand still? The porter stands exactly while stones fall."""
    P = np.array([[1 - BEGIN, BEGIN], [STOP, 1 - STOP]])
    share = np.array([STOP, BEGIN]) / (BEGIN + STOP)
    view = np.array([[CLEAR, 1 - CLEAR], [1 - CLEAR, CLEAR]])
    held_out = sum(share[m] * P[m, x] * view[x, y] * (copy[y][m] == x) for m in (0, 1) for x in (0, 1) for y in (0, 1))
    state = np.zeros((2, 2))                                  # stood before, stones now
    state[0, 0] = 1
    agree = hit = idle = 0.0
    for _ in range(steps):
        new = np.zeros((2, 2))
        for m in (0, 1):
            for x in (0, 1):
                for y in (0, 1):
                    p, a = state[m, x] * view[x, y], copy[y][m]
                    agree, hit, idle = agree + p * (a == x), hit + p * (x and not a), idle + p * (a and not x)
                    new[a] += p * P[x]
        state = new
    return held_out, agree / steps, hit, idle


def after_notes():
    """Chance that the porter stands, given what is seen and whether they stood one step before."""
    P = np.array([[1 - BEGIN, BEGIN], [STOP, 1 - STOP]])
    share = np.array([STOP, BEGIN]) / (BEGIN + STOP)
    view = np.array([[CLEAR, 1 - CLEAR], [1 - CLEAR, CLEAR]])
    return [[share[m] * P[m, 1] * view[1, y] / sum(share[m] * P[m, x] * view[x, y] for x in (0, 1)) for m in (0, 1)] for y in (0, 1)]


def noisy(world, porter, right, labels, seed):
    """The porter takes the right move with chance `right`, otherwise one of the other three."""
    rng = np.random.default_rng(seed)
    pi = np.where(porter > 0, right, (1 - right) / 3)
    count, notes = np.zeros((world.n, 4)), []
    while len(notes) < labels:
        notes += walk(world, pi, rng)[0]
    notes = notes[:labels]
    for s, a in notes:
        count[s, a] += 1
    drawn, seen = np.full((world.n, 4), 0.25), count.sum(1) > 0
    drawn[seen] = count[seen] / count[seen].sum(1, keepdims=True)
    return outcome(world, clone(world, notes, "random"))[0], outcome(world, drawn)[0]


if __name__ == "__main__":
    chance = after_notes()
    print("chance that the porter stands still")
    for y in (0, 1):
        print(f"  {'warning seen' if y else 'no warning  '}  walked before {chance[y][0]:.3f}   stood before {chance[y][1]:.3f}")
    both = [[int(c > 0.5) for c in row] for row in chance]
    print("copy looks at      agrees, porter's walks   agrees, own walk   walks into stones   needless stops   (200 steps)")
    for name, copy in (("the stones", [[0, 0], [1, 1]]), ("its last move", [[0, 1], [0, 1]]), ("both", both)):
        a, b, hit, idle = warning(copy)
        print(f"  {name:15}  {a:18.3f}  {b:20.3f}  {hit:17.1f}  {idle:15.1f}")
    print(f"half the notes steer +1, half -1: least squares steers {np.mean([1.0, -1.0]):.0f}")
    world = MountainPath()
    porter = best(world)[2]
    print(f"a porter who is right with chance 0.7 reaches the hut with chance {outcome(world, np.where(porter > 0, 0.7, 0.1))[0]:.3f}")
    print("copies of this porter, mean of 100 sets   commonest move   move drawn as noted")
    for labels in (200, 1000, 5000):
        x = np.array([noisy(world, porter, 0.7, labels, seed) for seed in range(3000, 3100)]).mean(0)
        print(f"  {labels:5} labels {x[0]:28.3f} {x[1]:20.3f}")
    rng = np.random.default_rng(0)
    print("right move 0.4, three others 0.2: is the commonest label right?")
    for m in (3, 30):
        c = rng.multinomial(m, [0.4, 0.2, 0.2, 0.2], 200000)
        top = c == c.max(1, keepdims=True)
        print(f"  {m:2} labels: {(top[:, 0] / top.sum(1)).mean():.2f}")
