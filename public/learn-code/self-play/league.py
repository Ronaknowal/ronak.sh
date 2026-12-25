"""A main player that moves one scout at a time, and exploiters that start somewhere else."""
import json
from functools import lru_cache
import numpy as np
from posts import balance, name, plans, share, table

P = plans(); win = table(P); N = len(P)
NEXT_TO = [[j for j in range(N) if sum(abs(a - b) for a, b in zip(P[i], P[j])) == 2] for i in range(N)]


def climb(plan, mix):
    """Move one scout as long as the average result against the mix rises. Returns the path."""
    results, path = win @ mix, [plan]
    while True:
        best = max(NEXT_TO[path[-1]], key=lambda j: results[j])
        if results[best] <= results[path[-1]] + 1e-9: return path
        path.append(best)


@lru_cache(None)
def balanced(pool):
    """The balanced mix of the pool, and its true gap."""
    mix = np.zeros(N); mix[list(pool)] = balance(win[np.ix_(pool, pool)])
    return mix, float((win @ mix).max())


def league(turns, start, rng, climbs=60):
    """turns: who climbs, in order and over again. Returns the true gap after each climb."""
    pool, main, gaps = {start}, start, []
    for t in range(climbs):
        who, (mix, _) = turns[t % len(turns)], balanced(tuple(sorted(pool)))
        if who == "main":
            main = climb(main, mix)[-1]; pool.add(main)
        else:
            target = np.eye(N)[main] if who == "main exploiter" else mix
            found = climb(int(rng.integers(N)), target)[-1]
            if win[found] @ target > 1e-9: pool.add(found)
        gaps.append(balanced(tuple(sorted(pool)))[1])
    return gaps


ARMS = {"main player only": ["main"], "with a main exploiter": ["main", "main exploiter"],
        "with a league exploiter": ["main", "league exploiter"],
        "with both": ["main", "main exploiter", "main", "league exploiter"]}

if __name__ == "__main__":
    hole = np.eye(N)[P.index((2, 2, 1))]
    print("From 5-0-0 against 2-2-1:", " then ".join(f"{name(P[i])} ({int(win[i] @ hole)})" for i in climb(0, hole)))
    print("Starts that find a plan which beats 2-2-1:", sum(win[climb(s, hole)[-1]] @ hole > 0 for s in range(N)), "of 21")
    found = [sum(win[climb(s, np.eye(N)[m])[-1], m] > 0 for s in range(N)) for m in range(N)]
    print("The same count for every main plan: from", min(found), "to", max(found))
    curves = {}
    print("Share of 2,100 runs with a gap of 0, after 10, 20, 40, 60 climbs; largest gap at the end")
    for k, (label, turns) in enumerate(ARMS.items()):
        g = np.array([league(turns, s % N, np.random.default_rng([k, s])) for s in range(100 * N)])
        solved = (g < 1e-9).mean(0); curves[label] = [round(float(x), 4) for x in solved]
        print(f"  {label:24s}" + " ".join(f"{solved[t - 1]:6.1%}" for t in (10, 20, 40, 60)) + f"   {g[:, -1].max():.2f}   after 60: {share(int((g[:, -1] < 1e-9).sum()), len(g))}")
    json.dump(curves, open("league.json", "w"))
