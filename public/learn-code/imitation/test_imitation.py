"""Run with:  python test_imitation.py"""
import numpy as np
from clone import clone, take_notes
from cues import warning
from dagger import gather
from gail import counted_shares, exact_shares, judge, match_exactly, note_walks
from growth import all_first, cost, even as evenly
from maxent import counts, features, soft
from mountain_path import AHEAD, CHANGED, GAMMA, MountainPath, best, outcome, value, visits, walk

world, changed = MountainPath(), MountainPath(CHANGED)
v, q, porter = best(world)


def test_sizes():
    assert world.n == 46 and changed.n == 48
    for w in (world, changed):
        assert np.allclose(w.P.sum(2), 1) and (w.P >= 0).all()


def test_steps_agree_with_the_arrays():
    w, rng, back = MountainPath(), np.random.default_rng(0), {}
    s, _ = w.reset(0)
    for _ in range(200000):
        a = int(rng.integers(4))
        s2, r, terminated, truncated, _ = w.step(a)
        back.setdefault((s, a), []).append((s2, r))
        assert not (terminated and truncated)
        s = w.reset()[0] if terminated or truncated else s2
    s, a = w.start, AHEAD
    seen = np.array([x for x, _ in back[s, a]])
    for t in np.flatnonzero(w.P[s, a]):
        assert abs((seen == t).mean() - w.P[s, a, t]) < 0.02
    assert abs(np.mean([r for _, r in back[s, a]]) - w.r[s, a]) < 0.05


def test_limit_cuts_and_ends_end():
    w = MountainPath(limit=3, slide=0.0)
    w.reset(0)
    assert [w.step(0)[2:4] for _ in range(3)] == [(False, False), (False, False), (False, True)]
    w = MountainPath(slide=0.0)
    w.reset(0)
    out = [w.step(1) for _ in range(3)][-1]
    assert out[2] and not out[3] and out[1] == -42.0


def test_a_cut_walk_keeps_its_last_observation():
    w = MountainPath(limit=2, slide=0.0)
    steps, end, last = walk(w, np.eye(4)[np.full(w.n, AHEAD)], np.random.default_rng(0))
    assert end == 2 and [w.places[s] for s, _ in steps] == [(2, 0), (2, 1)] and w.places[last] == (2, 2)


def test_bound():
    rng = np.random.default_rng(1)
    for _ in range(300):
        T = int(rng.integers(1, 40))
        eps = rng.random(T) * rng.random() * 0.2
        assert cost(eps, rng.random() * (rng.random() < 0.7)) <= min(T, T * T * eps.mean()) + 1e-12
    assert np.isclose(cost(all_first(0.01, 50), 0), 25)
    assert cost(evenly(0.01, 50), 0) < 25


def test_gap_is_own_visits_times_losses():
    rng = np.random.default_rng(2)
    for _ in range(20):
        pi = rng.dirichlet(np.ones(4), world.n)
        own = (visits(world, pi)[:, None] * pi * (v[:, None] - q)).sum()
        assert np.isclose((v - value(world, pi))[world.start], own)


def test_all_arms_pay_the_same_labels():
    for method in ("clone", "dagger"):
        out = gather(world, porter, "commonest", [7, 30], 5, method)
        assert sorted(out) == [7, 30]
        assert (out[30][1] == 0) == (method == "clone")
    assert len(take_notes(world, porter, 31, np.random.default_rng(0))[0]) == 31
    walks = note_walks(world, porter, 31, np.random.default_rng(0))
    assert sum(len(steps) for steps, _, _ in walks) == 31
    assert walks[-1][1] == 2 or sum(len(s) for s, _, _ in walks[:-1]) + len(walks[-1][0]) == 31


def test_dagger_labels_are_the_porters():
    out = gather(world, porter, "nearest", [2000], 3, "dagger")
    assert out[2000][0] > 0.99


def test_copy_of_everything_is_the_porter():
    notes = [(s, porter[s].argmax()) for s in range(world.n)]
    assert np.array_equal(clone(world, notes, "random"), porter)


def test_visits_give_the_policy_back():
    d, e = exact_shares(world, porter)
    assert np.isclose(d.sum() + e.sum(), 1)
    been = d.sum(1) > 0
    assert np.allclose(d[been] / d[been].sum(1, keepdims=True), porter[been])


def test_counted_visits_approach_the_exact_ones():
    rng = np.random.default_rng(4)
    w = MountainPath(limit=2000)
    d, e = counted_shares(w, [walk(w, porter, rng) for _ in range(6000)])
    D, E = exact_shares(world, porter)
    assert abs(d - D).max() < 0.004 and abs(e - E).max() < 0.004


def test_an_end_counts_for_ever_and_a_cut_adds_nothing():
    steps = [(world.start, AHEAD)] * 2
    d, e = counted_shares(world, [(steps, 1, None)])                     # two steps, then the ravine for ever
    assert np.isclose(e[1], GAMMA ** 2) and np.isclose(d.sum(), 1 - GAMMA ** 2)
    d, e = counted_shares(world, [(steps, 2, world.start)])
    assert not e.any() and np.isclose(d.sum(), 1)


def test_judge():
    assert judge(0.2, 0.2, 0.01) == 0.5 and np.isclose(judge(0.3, 0.1, 0), 0.75)


def test_wandering_appears_without_the_end_rule():
    expert = exact_shares(world, porter)
    kept, dropped = (match_exactly(world, expert, "minus log", end)[0] for end in (True, False))
    assert outcome(world, kept)[0] > 0.99 and outcome(world, dropped)[0] < 0.1 and outcome(world, dropped)[2] > 0.8


def test_entropy_gradient():
    x, psi = features(world), np.array([-1.0, -2.0, -3.0, 5.0, -5.0])
    pi = soft(world, x @ psi)[1]
    for k in range(5):
        h = 1e-4 * np.eye(5)[k]
        slope = (soft(world, x @ (psi + h))[0] - soft(world, x @ (psi - h))[0])[world.start] / 2e-4
        assert abs(slope - counts(world, pi)[k]) < 1e-4


def test_cue_table_by_simulation():
    rng, n = np.random.default_rng(5), 200000
    for copy in ([[0, 0], [1, 1]], [[0, 1], [0, 1]]):
        x = m = hit = idle = 0
        for _ in range(n):
            y = x if rng.random() < 0.85 else 1 - x
            a = copy[y][m]
            hit += x and not a
            idle += a and not x
            m, x = a, int(rng.random() < 0.05) if x == 0 else int(rng.random() >= 0.25)
        _, _, h, i = warning(copy, 5000)
        assert abs(hit / n - h / 5000) < 0.006 and abs(idle / n - i / 5000) < 0.006


if __name__ == "__main__":
    tests = [(name, f) for name, f in list(globals().items()) if name.startswith("test_")]
    for name, f in tests:
        f()
        print("ok  ", name[5:].replace("_", " "))
    print(len(tests), "tests passed")
