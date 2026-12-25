"""How much is each memory worth? Exact returns, no sampling. About 3 minutes."""
import json
from itertools import product

import numpy as np
from scipy.optimize import Bounds, LinearConstraint, milp
from scipy.sparse import coo_matrix

from belief import update, weigh
from belief_value import best_return, leaving
from bridges import COST, LOOKS, P, PRIZE, START, Z
from histories import crossing, exact_return, listing

TABLE = listing()


def best_window(k, road, seconds=100):
    """The best fixed policy that sees its last k observations, and a proof: an integer program.

    One yes/no number per window: wait or not (at the lamp), north or not (at the river).
    One flow per history: the share of its chance that goes north, goes south, or waits.
    """
    names = list(TABLE)
    row_of = {h: i for i, h in enumerate(names)}
    lamp = lambda h: h[-k:]                            # what is in view when it may wait
    flashes = k - road                                 # on arrival the road fills part of the window
    river = lambda h: h[-flashes:] if flashes > 0 else ()
    waits = {w: i for i, w in enumerate(dict.fromkeys(map(lamp, names)))}
    norths = {w: len(waits) + i for i, w in enumerate(dict.fromkeys(map(river, names)))}
    first, n = len(waits) + len(norths), len(names)
    gain, upper = np.zeros(first + 3 * n), np.ones(first + 3 * n)
    entries, low, high = [], np.full(5 * n, -np.inf), np.zeros(5 * n)
    for h, i in row_of.items():
        north, south, wait = range(first + 3 * i, first + 3 * i + 3)
        gain[north], gain[south] = crossing(TABLE[h], road)
        gain[wait] = -COST * TABLE[h].sum()
        w, g = waits[lamp(h)], norths[river(h)]
        entries += [(5 * i, x, 1) for x in (north, south, wait)]
        if len(h) == 1:
            low[5 * i] = high[5 * i] = 1               # every episode starts here ...
        else:
            entries.append((5 * i, first + 3 * row_of[h[:-1]] + 2, -1))
            low[5 * i] = 0                             # ... or comes from a wait
        last = len(h) == LOOKS
        entries += [(5 * i + 1, wait, 1), (5 * i + 1, w, -1)]
        entries += [(5 * i + 2, north, 1), (5 * i + 2, south, 1), (5 * i + 2, w, 0 if last else 1)]
        high[5 * i + 2] = 1
        entries += [(5 * i + 3, north, 1), (5 * i + 3, g, -1)]
        entries += [(5 * i + 4, south, 1), (5 * i + 4, g, 1)]
        high[5 * i + 4] = 1
        if last:
            upper[wait] = 0
    r, c, x = zip(*entries)
    whole = np.zeros(len(gain))
    whole[:first] = 1
    found = milp(-gain, integrality=whole, bounds=Bounds(0, upper),
                 constraints=LinearConstraint(coo_matrix((x, (r, c)), (5 * n, len(gain))).tocsr(), low, high),
                 options={"time_limit": seconds})
    if found.x is None:
        raise RuntimeError(found.message)
    wait, north = found.x[:len(waits)] > 0.5, found.x[len(waits):first] > 0.5

    def policy(h, looks_left):
        if looks_left and wait[waits[lamp(h)]]:
            return "wait"
        return "north" if north[norths[river(h)] - len(waits)] else "south"
    return exact_return(policy, road), -found.mip_dual_bound


def last_one_and_steps(road):
    """The best fixed policy that sees one observation and the number of steps so far.

    After every look it leaves on some set of readings. Try all 8 sets for each of the 7 looks.
    On the road the reading is gone, so the look number alone picks the bridge. Returns the best
    return, and for each look the chance of north minus the chance of south among those who leave.
    """
    far = np.linalg.matrix_power(P, road)
    waiting, total = START[None], np.zeros(1)          # one row for every choice of sets so far
    for t in range(LOOKS):
        there, best = [], []
        for leave in product([True, False], repeat=3) if t < LOOKS - 1 else [(True,) * 3]:
            gone = (waiting[:, None] * Z.T)[:, list(leave)]            # chance of each such reading, by bridge
            gain = PRIZE * np.subtract(*np.moveaxis(gone @ far, -1, 0))
            chance = gone.sum((1, 2))
            ride = abs(gain).sum(1) if road == 0 else abs(gain.sum(1))  # on the road the reading is gone
            stay = waiting * Z.T[[not x for x in leave]].sum(0)
            best.append(total + ride - road * COST * chance - COST * stay.sum(1))
            there.append(stay @ P)
        waiting, total = np.concatenate(there), np.concatenate(best)
    which, sides, joint = int(total.argmax()), [], START
    for t in range(LOOKS):                             # play the winner once more
        leave = np.ones(3, bool)
        if t < LOOKS - 1:                              # the first look is the fastest digit of `which`
            leave = np.array(list(product([True, False], repeat=3))[which // 8 ** t % 8])
        gone = joint * Z.T[leave].sum(0)
        sides.append(float(np.subtract(*(gone @ far))))
        joint = (joint * Z.T[~leave].sum(0)) @ P
    return total.max(), sides


BELIEF = {(o,): weigh(START, o)[0] for o in range(3)}
for h in TABLE:
    if len(h) > 1:
        BELIEF[h] = update(BELIEF[h[:-1]], h[-1])


def cutoff_policy(cut):
    """Belief, but no count of the looks: leave once one bridge is surer than the cut."""
    def policy(h, looks_left):
        b = BELIEF[h][0]
        if looks_left and max(b, 1 - b) < cut:
            return "wait"
        return "north" if b >= 0.5 else "south"
    return policy


if __name__ == "__main__":
    results = {}
    for road in (0, 3):
        print(f"road = {road}")
        blind = float((leaving(road) @ START).max())
        print(f"  nothing                      {blind:8.3f}")
        row = {"nothing": blind, "window": {}}
        for k in range(1, 8):
            got, bound = best_window(k, road)
            row["window"][k] = got
            print(f"  last {k} observation{'s' if k > 1 else ' '}          {got:8.3f}   no fixed policy exceeds {bound:.3f}", flush=True)
        row["counted"], sides = last_one_and_steps(road)
        print(f"  last 1, steps shown          {row['counted']:8.3f}   every one of them tried")
        if road:
            for name, sign in (("one bridge", 1), ("the other", -1)):
                print(f"      {name:10s} if it left after look", *[t + 1 for t, x in enumerate(sides) if sign * x * sides[0] > 0])
        cuts = np.arange(0.5, 1.0, 0.002)
        scores = [exact_return(cutoff_policy(cut), road) for cut in cuts]
        i = int(np.argmax(scores))
        same = cuts[np.isclose(scores, scores[i])]
        row["cutoff"], row["cut"] = scores[i], [float(same[0]), float(same[-1])]
        print(f"  belief, best fixed cut-off   {scores[i]:8.3f}   leave when surer than {same[0]:.3f} to {same[-1]:.3f}")
        for cut in (0.80, 0.90):
            row[f"cut{cut}"] = exact_return(cutoff_policy(cut), road)
            print(f"  belief, cut-off {cut:.2f}         {row[f'cut{cut}']:8.3f}")
        row["belief"] = best_return(road)[0]
        row["told"] = float(leaving(road)[0, 0])
        print(f"  belief and count (the best)  {row['belief']:8.3f}")
        print(f"  told the open bridge         {row['told']:8.3f}")
        results[road] = row
    json.dump(results, open("memory_ladder.json", "w"), indent=1)
