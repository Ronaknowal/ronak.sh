"""Checks of the fields, the whistles, the rules at ends and cuts, and the learners. A few seconds."""
import numpy as np
import goals
import plank
import whistles as w
from fields import GAMMA, GATE, NEXT, PLACE, S, START, TROUGH, corner_whistles, distances, gate_whistles, keep_going

options, d = gate_whistles(), distances(TROUGH)
assert S == 124 and d[START] == 19 and distances(GATE)[START] == 15 and (d >= 0).all()
for o in options + corner_whistles() + keep_going():           # every option ends, from every cell where it may start
    for s in o.start:
        z, k = o.run(s)
        assert o.ends[z] and 1 <= k <= 40
for o in options:                                              # a whistle takes the shortest way to its gate
    gate = next(s for s in range(S) if o.ends[s])
    assert all(o.run(s) == (gate, distances(gate)[s]) for s in o.start)
first = next(o for o in options if o.ends[PLACE["w"]] and START in o.start)
assert first.run(START, goal=int(NEXT[START, 1])) == (NEXT[START, 1], 1)       # reaching the goal ends the option too

# The value that follows an option: end of the walk, end of the option, cut while it runs, cut on its last step.
i, z = options.index(first), int(NEXT[NEXT[START, 1], 1])
x = w.Learner(TROUGH, options, "whole")
x.q[z][0], x.q[z][4 + i] = 0.6, 0.4
for terminated, stopped, value in ((True, False, GAMMA ** 1), (False, True, GAMMA ** 2 * 0.6), (False, False, GAMMA ** 2 * 0.4)):
    x.whole(START, i, 2, z, terminated, stopped)
    assert np.isclose(x.q[START][4 + i], value)
# Looking inside: the option goes on, so its own value follows, whether or not the walk is cut on this step.
for truncated in (False, True):
    x = w.Learner(TROUGH, options, "inside")
    x.q[z][0], x.q[z][4 + i] = 0.6, 0.4
    s = int(NEXT[START, 1])
    x.step(s, 1, z, False, truncated)
    assert np.isclose(x.q[s][4 + i], GAMMA * 0.4) and np.isclose(x.q[s][1], GAMMA * 0.6)

rows = [w.same_steps("gate", seed) for seed in (1, 2, 3)]
assert all(r["solved"][0] == r["solved"][1] for r in rows)     # looking inside never changes the moves
assert w.own_steps("gate", "gates, whole", 0.5, 4) == w.own_steps("gate", "gates, whole", 0.5, 4)

right = np.zeros((S, S, 4))                                    # exact values: every pair of start and goal arrives
for g in range(S):
    far = distances(g)
    for s in range(S):
        right[g, s] = [GAMMA ** far[NEXT[s, a]] for a in range(4)]
assert goals.share_arriving(right) == 1.0 and goals.share_arriving(np.zeros((S, S, 4))) == 0.0

for m in (1, 4):                                               # the formula against a count of sampled rows
    rng = np.random.default_rng(m)
    held = rng.random(200_000) < plank.P
    rows_far = np.where(held, 1 + m, 1)
    assert abs((rows_far * held).sum() / rows_far.sum() - plank.estimate(m)) < 0.005
for kind, low, high in (("later", 0.75, 0.87), ("random", 0.4, 0.6)):  # the learned value of the plank, its true worth is 0.5
    assert all(low < plank.run(s, kind, 4, walks=2_000)[0] < high for s in range(5))
print("all checks passed")
