"""How long a dog that chooses at random needs to reach a goal for the first time. Exact, by linear equations."""
import json
import numpy as np
from fields import CUT, GATE, NEXT, S, START, TROUGH, corner_whistles, gate_whistles, keep_going


def available(options):
    return [[o for o in options if s in o.start] for s in range(S)]


def mean_wait(goal, options):
    """Never cut: the mean from a cell is the mean over its choices of (steps + mean from where the choice ends)."""
    a, b, here = np.eye(S), np.zeros(S), available(options)
    for s in range(S):
        if s == goal:
            continue
        ends = [(z, 1) for z in NEXT[s]] + [o.run(s, goal) for o in here[s]]
        for z, k in ends:
            b[s] += k / len(ends)
            if z != goal:
                a[s, z] -= 1 / len(ends)
    return np.linalg.solve(a, b)[START]


def mean_wait_cut(goal, options, cut=CUT):
    """Cut after `cut` steps and sent back to D: (mean steps of one walk) / (chance that a walk arrives)."""
    here = available(options)
    leads = [[(z, 1) for z in NEXT[s]] + [o.run(s, goal) for o in here[s]] for s in range(S)]
    arrive, steps, at = 0.0, 0.0, [np.zeros(S) for _ in range(cut + 1)]
    at[0][START] = 1.0
    for t in range(cut):
        for s in np.nonzero(at[t])[0]:
            ends = leads[s]
            p = at[t][s] / len(ends)
            for z, k in ends:
                if t + k > cut:
                    steps += p * cut
                elif z == goal:
                    arrive += p
                    steps += p * (t + k)
                elif t + k == cut:
                    steps += p * cut
                else:
                    at[t + k][z] += p
    return steps / arrive


if __name__ == "__main__":
    sets = [("moves", []), ("moves and gates", gate_whistles()), ("moves and keep going", keep_going()), ("moves and corners", corner_whistles())]
    print("mean steps from D to the first arrival      trough   gate s")
    for name, options in sets:
        print(f"{name:22s} never cut         {mean_wait(TROUGH, options):8,.0f} {mean_wait(GATE, options):8,.0f}")
    for name, options in sets:
        print(f"{name:22s} cut at {CUT} steps  {mean_wait_cut(TROUGH, options):8,.0f} {mean_wait_cut(GATE, options):8,.0f}")
    names = ("moves", "gates", "keep", "corners")
    waits = {n: [0.0 if g == START else mean_wait(g, options) for g in range(S)] for n, (_, options) in zip(names, sets)}
    for name in names[1:]:
        sooner = sum(w < m for w, m in zip(waits[name], waits["moves"]))
        print(f"{name}: the faster way to look for {sooner} of {S - 1} goal cells (never cut)")
    with open("results/waits.json", "w") as f:
        json.dump({n: [round(x, 1) for x in w] for n, w in waits.items()}, f, separators=(",", ":"))
