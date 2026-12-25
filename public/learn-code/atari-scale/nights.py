"""Three bonuses in one building. A perfect planner picks the best walk of every night.

The building: a desk (room 0) and three wings with 3, 4 and 6 rooms in a row. A night has 8 steps:
stay, or go to a neighbouring room. All 13,729 walks are listed, so no learning is involved.
"""
import json
import sys

import numpy as np

WINGS, STEPS = (3, 4, 6), 8

doors, room = {0: []}, 1
for length in WINGS:
    before = 0
    for _ in range(length):
        doors[room] = [before]
        doors[before].append(room)
        before, room = room, room + 1
ROOMS = room


def all_walks(steps=STEPS):
    walks = [[0]]
    for _ in range(steps):
        walks = [w + [r] for w in walks for r in doors[w[-1]] + [w[-1]]]
    return np.array(walks)


walks = all_walks()
each = np.arange(len(walks))
visits = np.zeros((len(walks), ROOMS))            # steps spent in each room
fresh = np.zeros((len(walks), ROOMS))             # the same steps, each paid 1 / sqrt(times seen tonight)
for t in range(1, STEPS + 1):
    times = (walks[:, :t + 1] == walks[:, [t]]).sum(1)
    visits[each, walks[:, t]] += 1
    fresh[each, walks[:, t]] += 1 / np.sqrt(times)
different = np.array([len(set(w)) for w in walks])


def run(kind, seed, nights=60):
    rng, n = np.random.default_rng(seed), np.zeros(ROOMS)
    chosen, pay = [], []
    for _ in range(nights):
        life = 1 / np.sqrt(n + 1)                 # stands in for RND: fades with visits on earlier nights
        factor = np.clip(1 + 4 * life, 1, 5)      # held between 1 and 5; the 4 is our own choice
        value = {"tonight": fresh.sum(1), "lifetime": visits @ life, "product": fresh @ factor}[kind]
        i = rng.choice(np.flatnonzero(value > value.max() - 1e-9))    # equal walks: draw one
        np.add.at(n, walks[i, 1:], 1)
        chosen.append(i)
        pay.append(value[i])
    return np.array(chosen), np.array(pay)


def span(low, high):
    return f"{low}" if low == high else f"{low} to {high}"


if __name__ == "__main__":
    print(f"{ROOMS} rooms, {len(walks)} walks, at most {different.max()} different rooms in a night")
    print("20 runs of 60 nights each; ranges are over runs\n")
    saved = {}
    for kind in ("tonight", "lifetime", "product"):
        runs = [run(kind, seed) for seed in range(20)]
        per_night = [different[c][10:].mean() for c, _ in runs]
        seen = np.array([[len(set(walks[c[:n]].ravel())) for n in (1, 3, 5, 60)] for c, _ in runs])
        done = []
        for c, _ in runs:
            whole = [n for n in range(1, 61) if len(set(walks[c[:n]].ravel())) == ROOMS]
            done.append(whole[0] if whole else None)
        when = "not in 60 nights" if None in done else f"after {span(min(done), max(done))} nights"
        pay = np.mean([p for _, p in runs], 0)
        print(f"{kind:9s} different rooms a night, nights 11 to 60: "
              + span(f"{min(per_night):.1f}", f"{max(per_night):.1f}"))
        print("          rooms ever seen after 1, 3, 5, 60 nights: "
              + ", ".join(span(a, b) for a, b in zip(seen.min(0), seen.max(0))))
        print(f"          all rooms seen: {when}; bonus of night 1 and 60: {pay[0]:.2f}, {pay[-1]:.2f}")
        saved[kind] = walks[runs[0][0]].tolist()
    if len(sys.argv) > 1:
        json.dump(saved, open(sys.argv[1], "w"))  # the walks of the first run, for the lab
