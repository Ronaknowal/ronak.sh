"""python test_linear_map.py : checks of linear_map.py (about a minute). Needs only NumPy."""
import numpy as np

from exact import exact_one_shot
from glyphs import Glyphs, make_glyphs, split_signs
from linear_map import NUMBERS, discriminant, fit_linear_map
from rivals import centre, stroke_features


def close(a, b, limit=1e-8):
    assert np.abs(np.asarray(a) - np.asarray(b)).max() < limit, np.abs(np.asarray(a) - np.asarray(b)).max()


def test_slow_formula():
    """The scatter by loops, and the defining equation of the directions."""
    rng = np.random.default_rng(0)
    x = rng.normal(size=(9, 5, 6)) * [1, 2, 3, 1, 1, 1] + rng.normal(size=(9, 1, 6))
    middle, weights = discriminant(x, numbers=3, ridge=0.2)
    W = np.zeros((6, 6))
    for sign in x:
        for drawing in sign:
            gap = drawing - sign.mean(0)
            W += np.outer(gap, gap) / (9 * 4)
    W += 0.2 * np.trace(W) / 6 * np.eye(6)
    means = x.mean(1)
    between = np.cov(means.T)
    close(middle, means.mean(0))
    close(weights.T @ W @ weights, np.eye(3))                       # variation within signs undone
    B = weights.T @ between @ weights
    close(B, np.diag(np.diag(B)))
    every = np.sort(np.linalg.eigvals(np.linalg.solve(W, between)).real)[::-1]
    close(np.diag(B), every[:3])                                    # and these are the largest three


def test_finds_the_useful_column():
    """One column tells signs apart, one is large and only noise."""
    rng = np.random.default_rng(1)
    sign = rng.normal(size=(50, 1, 1))
    x = np.concatenate([sign + 0.1 * rng.normal(size=(50, 8, 1)), 30 * rng.normal(size=(50, 8, 1))], 2)
    _, weights = discriminant(x, numbers=1, ridge=1e-6)
    assert abs(weights[0, 0]) > 100 * abs(weights[1, 0])


def test_nothing_but_past_drawings_enters(world):
    """Replace every validation and test sign, and every later writer, by noise: same map, bit for bit."""
    parts = split_signs(world)
    rng = np.random.default_rng(2)
    images = world.images.copy()
    later = np.concatenate([parts["val"], parts["test"]])
    images[later] = rng.integers(0, 256, images[later].shape)
    images[:, 15:] = rng.integers(0, 256, images[:, 15:].shape)
    changed = Glyphs(images, world.script, world.seed)
    one = fit_linear_map(world, parts["train"], writers=range(15))
    two = fit_linear_map(changed, parts["train"], writers=range(15))
    assert one.ridge == two.ridge and one.held_out == two.held_out
    assert np.array_equal(one.weights, two.weights) and np.array_equal(one.middle, two.middle)
    images[parts["train"][0], 0] = 0                                # the test can fail: a past drawing does matter
    three = fit_linear_map(Glyphs(images, world.script, world.seed), parts["train"], writers=range(15))
    assert not np.array_equal(one.weights, three.weights)


def test_refuses(world):
    past = split_signs(world)["train"]
    for bad in (lambda: fit_linear_map(world, past, writers=[0]), lambda: fit_linear_map(world, np.r_[past, past[:1]]),
                lambda: discriminant(np.zeros((30, 1, 200)))):
        try:
            bad()
        except ValueError:
            continue
        raise AssertionError("a bad call went through")


def test_other_past_sets_and_descriptions(world):
    past = split_signs(world)["train"]
    few = fit_linear_map(world, past[::12], writers=range(5), describe=centre)      # 30 signs of 18 scripts, 5 writers
    assert few.weights.shape == (400, 29) and few(world.images[:3] / 255.).shape == (60, 29)
    raw = fit_linear_map(world, past[:20], ridge=0.3, describe=lambda pictures: pictures)
    one_script = fit_linear_map(world, past[:20])
    assert one_script.ridge == 0.1 and one_script.held_out == {} and one_script.weights.shape == (200, 19)
    assert raw.ridge == 0.3 and raw.held_out == {}
    leak = np.r_[past[:40], split_signs(world)["test"][:4]]                         # test signs put back on purpose
    clean, leaky = (fit_linear_map(world, s, ridge=0.3) for s in (past[:44], leak))
    assert not np.array_equal(clean.weights, leaky.weights)


def test_better_than_untrained(world):
    parts = split_signs(world)
    fitted = fit_linear_map(world, parts["train"])
    table = fitted(world.flat())
    assert table.shape == (12000, NUMBERS) and table.dtype == np.float32
    close(np.linalg.norm(table, axis=1), 1, 1e-5)
    close(table[7:9], fitted(world.images[0, 7:9].astype(np.float32) / 255), 1e-6)
    plain = exact_one_shot(stroke_features(world.flat()), parts["test"], 20, [20])[0][0]
    mapped = exact_one_shot(table, parts["test"], 20, [20])[0][0]
    print(f"world 0, test signs, 20-way 1-shot: stroke directions {plain:.4f}, with the map {mapped:.4f}")
    assert mapped > plain + 0.05


if __name__ == "__main__":
    test_slow_formula()
    test_finds_the_useful_column()
    zero = make_glyphs(0)
    test_nothing_but_past_drawings_enters(zero)
    test_refuses(zero)
    test_other_past_sets_and_descriptions(zero)
    test_better_than_untrained(zero)
    print("all tests of linear_map.py passed")
