"""Checks of the kiln, the projections and the losses. python test_all.py"""
import numpy as np
import torch

import four_heads as heads
from backup_and_project import backup, middle_levels, project_c51, project_huber, project_quantiles, settle
from kiln import BOLD, CRACK, FIRED, GAMMA, PLAIN, RAW, SALES, Kiln, exact_law, law, mean, quantile, w1, worst_share
from sampled_updates import TRUE_MEAN, draw_sales, matched, quantile_step
from tail_choice import best_plan, rule, shortfall

rng = np.random.default_rng(5)


def random_law(low=-12, high=12, size=9):
    return law(rng.uniform(low, high, size), rng.dirichlet(np.ones(size)))


# the world
env = Kiln(limit=2)
s, info = env.reset(seed=3)
assert (s, info) == (RAW, {})
seen = set()
for _ in range(500):
    s, _ = env.reset()
    s1, reward, terminated, truncated, _ = env.step(0)
    assert reward == -1 and not terminated and not truncated
    s2, reward, terminated, truncated, _ = env.step(PLAIN)
    assert (reward, terminated, truncated) == ((3.0, True, False) if s1 == FIRED else (-1.0, False, True))
    seen.add((terminated, truncated))
assert seen == {(True, False), (False, True)}
for glaze, sale in ((BOLD, 5), (PLAIN, 3)):
    z = exact_law(lambda cracks: glaze)
    assert np.isclose(z[1].sum(), 1) and np.isclose(mean(z), (-1 + GAMMA * (1 - CRACK) * sale) / (1 - GAMMA * CRACK))
    assert w1(backup(law(*SALES[glaze]), z), z) < 1e-9      # the exact law solves its own equation
assert np.isclose(TRUE_MEAN, 2.65625)
print("world and exact law: ok")

# distances and tails, against slow versions
for _ in range(200):
    a, b = random_law(), random_law()
    levels = middle_levels(20_000)
    assert abs(w1(a, b) - np.abs(quantile(a, levels) - quantile(b, levels)).mean()) < 0.01
    c = rng.uniform(0.05, 1)
    assert abs(worst_share(a, c) - quantile(a, levels * c).mean()) < 0.01
print("distances and worst share: ok")

# projections
places = np.linspace(-10, 10, 21)
for _ in range(200):
    z = random_law()
    slow = np.zeros(21)
    for x, p in zip(*z):                                    # one atom at a time
        position = (min(max(x, -10), 10) + 10) / 1.0
        i = min(int(np.floor(position)), 19)
        slow[i] += p * (i + 1 - position)
        slow[i + 1] += p * (position - i)
    fast = project_c51(z, places)[1]
    assert np.allclose(fast, slow) and np.isclose(fast.sum(), 1)
    inside = random_law(-10, 10)
    assert np.isclose(project_c51(inside, places)[1] @ places, mean(inside))
    atoms = project_quantiles(z, 8)[0]                      # no other 8 equal atoms are closer in W_1
    best = w1(law(atoms, np.full(8, 1 / 8)), z)
    assert all(w1(law(atoms + rng.normal(0, 0.3, 8), np.full(8, 1 / 8)), z) >= best - 1e-9 for _ in range(5))
    assert np.abs(np.sort(project_huber(z, 8, 1e-6)[0]) - atoms).max() < 1e-3
print("projections: ok")

# updates and losses
x, levels, targets = rng.normal(size=5), middle_levels(5), rng.normal(size=7)
slow = [xi + 0.3 * np.mean([level - (y < xi) for y in targets]) for xi, level in zip(x, levels)]
assert np.allclose(quantile_step(x, levels, targets, 0.3), slow)
t = [torch.tensor(v)[None] for v in (x, levels, targets)]
slow = 0
for xi, level in zip(x, levels):
    for y in targets:
        u = y - xi
        huber = u * u / 2 / heads.WIDTH if abs(u) <= heads.WIDTH else abs(u) - heads.WIDTH / 2
        slow += abs(level - (u < 0)) * huber / 7
assert np.isclose(heads.quantile_huber(*t).item(), slow)
gap, _, _ = matched(np.linspace(-10, 10, 51), 0, steps=1000)
assert gap < 1e-9
for kind in ("sure", "coin (0 or 10)", "heavy tails", "one long tail"):
    sample = draw_sales(kind, 2_000_000, np.random.default_rng(1))
    assert abs(sample.mean() - 5) < 0.02 and (kind == "sure" or abs(sample.std() - 5) < 0.8), kind   # long tails: slow

# a sale ends the episode: whatever the old network says about the next state must not matter
for head in ("mean", "C51", "QR-DQN", "IQN"):
    make = lambda seed: torch.Generator().manual_seed(seed)
    net, old, other = heads.Net(head, make(0)), heads.Net(head, make(1)), heads.Net(head, make(2))
    s, a = torch.full((10, 4), FIRED), torch.ones(10, 4, dtype=torch.long)
    for ended, same in ((1.0, True), (0.0, False)):
        batch = s, a, torch.full((10, 4), 3.0), torch.full((10, 4), RAW), torch.full((10, 4), ended)
        one, two = (heads.loss(net, o, batch, 8, make(9)) for o in (old, other))
        assert one.shape == (10, 4) and torch.allclose(one, two) == same, head
print("updates, losses, ends of episodes: ok")

# plans: the budget method agrees with trying every rule
for c in (0.3, 0.5, 0.9):
    best = max(b - shortfall(b) / c for b in np.arange(-5, 8, 0.01))
    assert abs(best - worst_share(exact_law(rule(best_plan(c))), c)) < 0.01

# worst half asked step by step can be milder or harsher than for the whole return
half = lambda values, chances: worst_share(law(values, chances), 0.5)
assert np.isclose(half([1, 0, 100], [0.5, 0.05, 0.45]), 0.9)        # whole return of the coin and the lottery
assert np.isclose(half([1, half([0, 100], [0.1, 0.9])], [0.5, 0.5]), 1)
v = 0.0
for _ in range(200):                                                # kiln, always plain
    v = half([-1 + GAMMA * 3, -1 + GAMMA * v], [1 - CRACK, CRACK])
print(f"always plain, worst half: step by step {v:.2f}, whole return {worst_share(exact_law(lambda k: PLAIN), 0.5):.2f}")
assert v < worst_share(exact_law(lambda k: PLAIN), 0.5)
print("plans: ok")
