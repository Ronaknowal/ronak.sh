"""Checks for glyphs.py, rivals.py, exact.py and net.py. Run: python -B test_glyphs.py
Needs reference.npz beside it: 240 drawings of world 0, to measure a difference if there is one."""
import hashlib
import itertools
import time
from pathlib import Path
import numpy as np
import glyphs
from glyphs import (SIZE, PEN, Hand, make_glyphs, split_signs, rows_of, sample_episodes,
                    disjoint_episodes, render, _blur)
from rivals import centre, stroke_features, nearest_mean_accuracy
from exact import exact_one_shot, count_ties

WORLD_0 = "62d6eb585bb1483e3519e89bca0a139ff57e42b9b5826e9db3af5f2df84ae429"


def refuses(call, *args, **named):
    try:
        call(*args, **named)
    except ValueError:
        return True
    raise AssertionError(f"accepted: {call.__name__} {args[1:]} {named}")


# ---------------------------------------------------------------- 1. the pictures
def compare_pictures(images):
    """Identical, or how far off: rounding on another machine may move a pixel by 1 of 255."""
    if hashlib.sha256(images.tobytes()).hexdigest() == WORLD_0:
        return "identical to the owner's"
    stored = np.load(Path(__file__).with_name("reference.npz"))["images"].astype(int)
    off = np.abs(images[::10, ::5].astype(int) - stored)
    message = (f"DIFFERENT from the owner's: in 240 stored drawings the largest pixel difference is "
               f"{off.max()} of 255, and {(off > 0).mean():.4%} of the pixels differ")
    if off.max() > 2:
        raise AssertionError(message + ". These are other pictures.")
    return message + ". Rounding only: expect the last digit of a score to move."


start = time.perf_counter()
world = make_glyphs(0)
print(f"made {world.images.shape} in {time.perf_counter() - start:.1f} s, {world.images.nbytes / 1e6:.1f} MB")
print("sha256 of the pictures", hashlib.sha256(world.images.tobytes()).hexdigest())
print("pictures of world 0:", compare_pictures(world.images))
nudged = world.images.copy()                                      # does the comparison itself work?
nudged[0, 0, 0, 0] ^= 1
assert "difference is 1 of 255" in compare_pictures(nudged)
try:
    compare_pictures(make_glyphs(1).images)
    raise SystemExit("another world passed as world 0")
except AssertionError:
    pass

# more scripts or more writers keep the earlier drawings; more signs per script need not
small = make_glyphs(0, scripts=3, writers=7)
assert np.array_equal(small.images, world.images[:60, :7])
wide = make_glyphs(0, scripts=12, signs=40, writers=1).images
same_script = [np.array_equal(wide[40 * s:40 * s + 20], world.images[20 * s:20 * s + 20, :1]) for s in range(12)]
assert same_script[0]
print(f"with 40 signs a script, {sum(same_script)} of 12 scripts keep their first 20 signs")

# a family that finds no room is dropped and started again; world 9003 needs this
def clean_signs(seed, scripts=30, min_gap=2.0):
    points, used, drawn = [], [], np.empty((0, SIZE * SIZE), np.float32)
    for s in range(scripts):
        p, u, drawn = glyphs._script(np.random.default_rng([seed, 1, s]), 20, 6, min_gap, drawn)
        points.append(p); used.append(u)
    return np.concatenate(points), np.concatenate(used), drawn


def one_stroke_apart(a, b):
    """All strokes but one agree, after one common move and resize (every sign is fitted to the same size)."""
    def shape(p):
        p = p.reshape(-1, 2) - p.reshape(-1, 2).mean(0)
        return p / np.sqrt((p ** 2).sum())
    return any(np.allclose(shape(np.delete(a, j, 0)), shape(np.delete(b, j, 0)), atol=1e-6) for j in range(len(a)))


def check_families(points, used):
    for first in range(0, len(points), glyphs.FAMILY):
        for k in range(first + 1, first + glyphs.FAMILY):
            assert (used[k] == used[first]).all() and one_stroke_apart(points[first][used[first]], points[k][used[k]])


def nearest_gap(drawn):
    squared = (drawn ** 2).sum(1)
    apart = squared[:, None] + squared - 2 * drawn @ drawn.T
    np.fill_diagonal(apart, np.inf)
    return np.sqrt(apart.min())


points, used, drawn = clean_signs(9003)
check_families(points, used)
assert nearest_gap(drawn) >= 2.0 - 1e-3 and len(points) == 600
strangers = [one_stroke_apart(points[k][used[k]], points[m][used[m]]) for k in range(0, 600, 4)
             for m in range(k + 4, 600, 4) if (used[k] == used[m]).all() and used[k].sum() > 2]
assert np.mean(strangers) < 0.05                                   # signs of different families seldom pass this check
assert make_glyphs(9003, writers=1).images.shape == (600, 1, SIZE, SIZE)
allowed, glyphs.NEW_FAMILIES = glyphs.NEW_FAMILIES, 0              # without new families this world cannot be made
assert refuses(clean_signs, 9003)
glyphs.NEW_FAMILIES = allowed
print("world 9003 needs a new family; its families are whole and its closest two signs are "
      f"{nearest_gap(drawn):.2f} apart")

# with no variation every writer draws the same picture
plain = make_glyphs(0, scripts=2, writers=3, hand=Hand().scaled(0)).images
assert (plain == plain[:, :1]).all()

# ink matches a slow sum over 13 x strokes round spots
rng = np.random.default_rng(0)
p, u = rng.uniform(0.2, 0.8, (3, 4, 3, 2)), rng.random((3, 4)) < 0.7
fast, slow = render(p, u, np.full(3, PEN)), np.zeros((3, SIZE, SIZE))
for b in range(3):
    for s in np.flatnonzero(u[b]):
        c = np.array([(1 - t) ** 2 * p[b, s, 0] + 2 * t * (1 - t) * p[b, s, 1] + t ** 2 * p[b, s, 2]
                      for t in np.linspace(0, 1, 13)])
        gap = np.linalg.norm(np.diff(c, axis=0), axis=1)
        for j in range(13):
            share = ((gap[j - 1] if j else 0) + (gap[j] if j < 12 else 0)) / 2
            for r in range(SIZE):
                for k in range(SIZE):
                    d2 = ((k + .5) / SIZE - c[j, 0]) ** 2 + ((r + .5) / SIZE - c[j, 1]) ** 2
                    slow[b, r, k] += 1.5 * share * np.exp(-d2 / (2 * PEN ** 2)) / (np.sqrt(2 * np.pi) * PEN)
assert np.abs(fast - 255 * np.minimum(slow, 1)).max() < 0.6

# no two CLEAN signs are closer than the gap, in one script or in different ones
clean = make_glyphs(0, writers=1, hand=Hand().scaled(0))
B = _blur(clean.images[:, 0])
D = np.sqrt(np.maximum((B ** 2).sum(1)[:, None] + (B ** 2).sum(1)[None] - 2 * B @ B.T, 0))
D[np.diag_indices(len(D))] = np.inf
same = clean.script[:, None] == clean.script[None]
assert D.min() >= 1.99
print(f"closest clean pair within a script {D[same].min():.2f}, across scripts {D[~same].min():.2f}")
edge = (world.images[:, :, [0, -1]].max((2, 3)) > 128) | (world.images[:, :, :, [0, -1]].max((2, 3)) > 128)
print(f"drawings whose ink touches the picture's border: {edge.mean():.3f}")

# ---------------------------------------------------------------- 2. splits, rows, episodes
parts = split_signs(world)
assert [len(parts[k]) for k in ("train", "val", "test")] == [360, 80, 160]
assert not set(world.script[parts["train"]]) & set(world.script[parts["test"]])
test = parts["test"]

rows, labels = rows_of(world, [7, 3], writers=[4, 0])
assert rows.tolist() == [144, 140, 64, 60] and labels.tolist() == [0, 0, 1, 1]
rows, labels = rows_of(world, test)
assert len(np.unique(rows)) == 3200 and (test[labels] == rows // 20).all()
assert np.array_equal(world.flat()[rows[21]] * 255, world.images[test[1], 1].ravel())


def sound(ep, way, shot, query):
    """Shapes, rows that belong to their class, and no drawing twice in an episode."""
    assert ep.support.shape[1:] == (way, shot) and ep.query.shape[1:] == (way, query)
    everything = np.concatenate([ep.support, ep.query], 2)
    assert (everything // 20 == ep.signs[..., None]).all()
    assert all(len(np.unique(a)) == way * (shot + query) for a in everything)
    assert all(len(np.unique(a)) == way for a in ep.signs)
    return everything


for one in (False, True):
    ep = sample_episodes(world, rng, test, 300, 5, 5, 15, one_script=one)
    sound(ep, 5, 5, 15)
    assert np.isin(ep.signs, test).all()
    if one:
        assert (world.script[ep.signs] == world.script[ep.signs[:, :1]]).all()
ep = sample_episodes(world, rng, test, 50, 5, 1, 4, writers=np.arange(15, 20))
assert (sound(ep, 5, 1, 4) % 20 >= 15).all()

# support from some writers, queries from others
ep = sample_episodes(world, rng, test, 200, 5, 5, 4, query_writers=[2, 9, 11, 19])
sound(ep, 5, 5, 4)
assert np.isin(ep.query % 20, [2, 9, 11, 19]).all() and not np.isin(ep.support % 20, [2, 9, 11, 19]).any()
ep = sample_episodes(world, rng, test, 200, 20, 1, 1, writers=[3], query_writers=[8], one_script=True)
sound(ep, 20, 1, 1)                                               # one writer's page against another's
assert (ep.support % 20 == 3).all() and (ep.query % 20 == 8).all()

# fixed labels: label n always comes from group n, and every sign gets its turn
groups = [test[0:3], test[3:10], test[10:11]]
ep = sample_episodes(world, rng, None, 400, 3, 2, 5, label_groups=groups)
sound(ep, 3, 2, 5)
for n, group in enumerate(groups):
    assert set(ep.signs[:, n]) == set(group)

# each sign dealt once
ep = disjoint_episodes(world, rng, test[:158], 5, 1, 15)
everything = sound(ep, 5, 1, 15)
assert len(ep.signs) == 31 and len(np.unique(ep.signs)) == 155
assert len(np.unique(everything)) == everything.size
ep = disjoint_episodes(world, rng, test, 5, 1, 4, query_writers=[0, 1, 2, 3])
assert (sound(ep, 5, 1, 4)[..., 1:] % 20 < 4).all() and (ep.support % 20 >= 4).all()

# the same random numbers give the same episodes, and chance is fair
a, b = (sample_episodes(world, np.random.default_rng(5), test, 4000, 5, 1, 1) for _ in range(2))
assert np.array_equal(a.support, b.support) and np.array_equal(a.query, b.query)
turns = np.bincount(a.signs.ravel(), minlength=600)[test]         # expected 125 each
assert abs(turns.mean() - 125) < 1e-9 and 0.7 < turns.var() / 125 < 1.4

# wrong use is refused
S = sample_episodes
for call, args, named in [
        (S, (world, rng, [1, 2, 3, 4, 4], 9, 5, 1, 1), {}),       # a sign twice
        (S, (world, rng, [1, 2, 3, 4], 9, 5, 1, 1), {}),          # too few signs
        (S, (world, rng, [1, 2, 3, 4, 600], 9, 5, 1, 1), {}),     # no such sign
        (S, (world, rng, [1, 2, 3, 4, -1], 9, 5, 1, 1), {}),
        (S, (world, rng, np.arange(600) < 9, 9, 5, 1, 1), {}),    # a mask instead of numbers
        (S, (world, rng, [], 9, 5, 1, 1), {}),
        (S, (world, rng, test, 9, 5, 6, 15), {}),                 # too few writers
        (S, (world, rng, test, 9, 5, 1, 1), dict(writers=[4, 4])),
        (S, (world, rng, test, 9, 5, 1, 1), dict(writers=[4, 20])),
        (S, (world, rng, test, 9, 5, 1, 1), dict(writers=[4, 5], query_writers=[5, 6])),
        (S, (world, rng, test, 9, 5, 1, 3), dict(query_writers=[5, 6])),
        (S, (world, rng, test, 9, 5, 3, 1), dict(writers=[4, 5], query_writers=[6])),
        (S, (world, rng, test, 9, 5, 1, 1), dict(query_writers=np.arange(20))),
        (S, (world, rng, test, 9, 5, 0, 1), {}),
        (S, (world, rng, test, 9, 5, 1, 0), {}),
        (S, (world, rng, test, 9, 1, 1, 1), {}),
        (S, (world, rng, test, 0, 5, 1, 1), {}),
        (S, (world, rng, test, 9, 5.0, 1, 1), {}),
        (S, (world, rng, test[::5], 9, 5, 1, 1), dict(one_script=True)),
        (S, (world, rng, None, 9, 5, 1, 1), {}),
        (S, (world, rng, None, 9, 3, 1, 1), dict(label_groups=[[1], [2]])),
        (S, (world, rng, None, 9, 2, 1, 1), dict(label_groups=[[1, 2], [2]])),
        (S, (world, rng, None, 9, 2, 1, 1), dict(label_groups=[[1], []])),
        (S, (world, rng, test, 9, 2, 1, 1), dict(label_groups=[[1], [2]])),
        (disjoint_episodes, (world, rng, [1, 2, 2, 3, 4], 5, 1, 1), {}),
        (disjoint_episodes, (world, rng, [1, 2, 3], 5, 1, 1), {}),
        (disjoint_episodes, (world, rng, test, 5, 1, 20), {}),
        (rows_of, (world, [1, 1]), {}),
        (rows_of, (world, [1], [0, 0]), {}),
        (split_signs, (world, 18, 4, 9), {}),
        (split_signs, (world, 18, -4, 8), {}),
        (make_glyphs, (0,), dict(scripts=0)),
        (make_glyphs, (0,), dict(scripts=1, signs=12, writers=1, min_gap=30.0)),
        (exact_one_shot, (world.flat(), [1, 1, 2], 20, [2]), {}),
        (exact_one_shot, (world.flat(), [1, 2], 20, [3]), {}),
        (exact_one_shot, (world.flat(), [1, 600], 20, [2]), {})]:
    refuses(call, *args, **named)

# ---------------------------------------------------------------- 3. the untrained rivals
some = world.images[::50, 0].astype(np.float32) / 255
moved = centre(some).reshape(-1, SIZE, SIZE)
for ink, new in zip(some, moved):                                 # one pixel at a time
    total = ink.sum()
    down = sum(r * ink[r].sum() for r in range(SIZE)) / total - 9.5
    right = sum(k * ink[:, k].sum() for k in range(SIZE)) / total - 9.5
    old = lambda r, k: ink[r, k] if 0 <= r < SIZE and 0 <= k < SIZE else 0.0
    for r, k in itertools.product(range(SIZE), repeat=2):
        y, x = r + down, k + right
        i, j = int(np.floor(y)), int(np.floor(x))
        value = ((i + 1 - y) * (j + 1 - x) * old(i, j) + (i + 1 - y) * (x - j) * old(i, j + 1)
                 + (y - i) * (j + 1 - x) * old(i + 1, j) + (y - i) * (x - j) * old(i + 1, j + 1))
        assert abs(value - new[r, k]) < 1e-4
blob = np.zeros((2, SIZE, SIZE), np.float32)
blob[0, 3:9, 4:7] = blob[1, 9:15, 11:14] = 1                      # one shape at two places
assert np.allclose(*centre(blob)) and np.allclose(*stroke_features(blob))
assert np.allclose(centre(centre(blob)), centre(blob), atol=1e-5)
bars = np.zeros((2, SIZE, SIZE), np.float32)
bars[0, 9:11, 3:17] = bars[1, 3:17, 9:11] = 1                     # a level bar and an upright one
strength = (stroke_features(bars).reshape(2, 8, 25) ** 2).sum(2)
assert strength[0, [2, 6]].sum() > 0.7 and strength[1, [0, 4]].sum() > 0.7
assert np.allclose(strength[0], np.roll(strength[1], 2), atol=1e-4)     # turned by a quarter
features = stroke_features(world.flat())
assert features.shape == (12000, 200) and features.dtype == np.float32
assert np.allclose(np.linalg.norm(features, axis=1), 1, atol=1e-5)
assert np.allclose(features[:20], stroke_features(world.images[0]), atol=1e-5)       # 0..255 or 0..1
empty = np.zeros((1, 400))
assert (centre(empty) == 0).all() and (stroke_features(empty) == 0).all()

# ---------------------------------------------------------------- 4. every small episode, listed
tiny = make_glyphs(77, scripts=1, signs=4, writers=3)
pixels = tiny.images.reshape(12, -1).astype(np.int64)             # whole numbers: no rounding
apart = ((pixels[:, None] - pixels[None]) ** 2).sum(2)
ways = [2, 3, 4]
mean, per_sign = exact_one_shot(pixels, np.arange(4), 3, ways)
for w, way in enumerate(ways):
    hits, asked = np.zeros(4), np.zeros(4)
    for true in range(4):
        for rivals in itertools.combinations([c for c in range(4) if c != true], way - 1):
            for query, example in itertools.permutations(range(3), 2):
                for others in itertools.product(range(3), repeat=way - 1):
                    own = apart[true * 3 + query, true * 3 + example]
                    hits[true] += all(apart[true * 3 + query, c * 3 + o] > own for c, o in zip(rivals, others))
                    asked[true] += 1
    assert np.allclose(hits / asked, per_sign[:, w]) and np.isclose((hits / asked).mean(), mean[w])
    print(f"4 signs x 3 writers, {way} ways: all {int(asked.sum())} cases listed {hits.sum() / asked.sum():.4f}, "
          f"formula {mean[w]:.4f}")

# ties lose, in the formula and in the sampled score
twins = np.array([[0.], [1.], [2.], [0.], [9.], [9.]])            # sign 1's first drawing copies sign 0's
mean, per_sign = exact_one_shot(twins, [0, 1], 3, [2])
hits = [abs(twins[c * 3 + q, 0] - twins[(1 - c) * 3 + o, 0]) > abs(twins[c * 3 + q, 0] - twins[c * 3 + e, 0])
        for c in (0, 1) for q, e in itertools.permutations(range(3), 2) for o in range(3)]
assert np.isclose(mean[0], np.mean(hits)) and count_ties(twins, [0, 1], 3) == (5, 36)     # five, counted by hand
everyone_alike = sample_episodes(world, rng, test, 5, 5, 1, 5)
assert (nearest_mean_accuracy(np.ones((12000, 3)), everyone_alike) == 0).all()

# ---------------------------------------------------------------- 5. the floors on test signs
raw = world.flat()
ties, comparisons = count_ties(world.images.reshape(12000, -1), test, 20)
print(f"raw pixels, test signs: {ties} exact ties in {comparisons} comparisons; they count as wrong")
cards = {(way, shot): sample_episodes(world, np.random.default_rng(1), test, 600, way, shot, 15)
         for way, shot in ((5, 1), (5, 5), (20, 1), (20, 5))}
print("test signs                 5w1s exact / dealt   20w1s exact / dealt   5w5s   20w5s")
for name, table in (("raw pixels", raw), ("centred pixels", centre(raw)), ("stroke directions", features)):
    mean, _ = exact_one_shot(table, test, 20, [5, 20])
    dealt = {k: nearest_mean_accuracy(table, ep) for k, ep in cards.items()}
    for way, value in zip((5, 20), mean):
        d = dealt[way, 1]
        assert abs(d.mean() - value) < 4 * d.std(ddof=1) / np.sqrt(len(d))
    print(f"  {name:22s}   {mean[0]:.4f} / {dealt[5, 1].mean():.4f}      {mean[1]:.4f} / {dealt[20, 1].mean():.4f}"
          f"      {dealt[5, 5].mean():.4f} {dealt[20, 5].mean():.4f}")

# ---------------------------------------------------------------- 6. the encoder (if PyTorch is there)
try:
    import torch
except ImportError:
    print("PyTorch is not installed: net.py not checked")
else:
    from net import make_encoder, feats, train
    torch.set_num_threads(1)
    rows, labels = rows_of(world, parts["train"][:20])
    start_again = [feats(train(raw[rows], labels, seed=3, passes=2), raw[:50]) for _ in range(2)]
    assert np.array_equal(*start_again)
    encoder = make_encoder(3)
    before = feats(encoder, raw[:50])
    assert before.shape == (50, 128) and encoder.training and not np.allclose(before, start_again[0])
    assert np.allclose(before[7], feats(encoder, raw[7:8])[0], atol=1e-5)      # alone or in company
    assert np.allclose(np.linalg.norm(feats(encoder, raw[:50], unit_length=True), axis=1), 1, atol=1e-5)
    encoder = train(raw[rows], labels, seed=3, passes=10)
    x = feats(encoder, raw[rows], unit_length=True)
    named = np.stack([x[labels == c].mean(0) for c in range(20)])
    share = ((x @ named.T).argmax(1) == labels).mean()
    print(f"encoder after 10 passes over 400 drawings: {share:.3f} of them nearest to their own class mean")
    assert share > 0.6
    refuses(train, raw[rows], labels + 1, 0)
    refuses(train, raw[rows], labels[:-1], 0)
print("all checks passed")
