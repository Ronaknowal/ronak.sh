"""python test_laundry.py : tests of the stream, the lists, the wiping rules and (with JAX) the networks. Draws its own small table; no world is needed."""
import numpy as np

from laundry import BASKET_COUNT, PIECES, SIGNS, days, evidence_list, first_sight_ceiling, line_per_basket, one_line, two_days, usage_by_hand
from slate import still_there, stream

rng = np.random.default_rng(1)
middle = rng.normal(size=(600, 1, 40))
table = (middle + 0.9 * rng.normal(size=(600, 20, 40))).reshape(-1, 40)
table /= np.linalg.norm(table, axis=1, keepdims=True)

row, basket, sight = day = days(rng, SIGNS["test"], 300)
assert all(len(set(zip(r // 20, b))) == len(set(r // 20)) == len(set(b)) for r, b in zip(row, basket))        # one basket per customer
assert all(len(set(r)) == PIECES or max(s) > 20 for r, s in zip(row, sight))                                  # no drawing twice
old = days(rng, SIGNS["past"], 300, fixed=True)
assert (old[0] // 20 % 5 == old[1]).all()
for same in (False, True):
    r, b, s = two_days(rng, SIGNS["test"], 300, same)
    shared = [len(set(x[:PIECES] // 20) & set(x[PIECES:] // 20)) for x in r]
    assert (min(shared) >= 1) if same else (max(shared) == 0)
    assert (s[:, PIECES] == 1).all()

# The lists, against a slow version written straight from the sentences of the lesson.
dial, right = ((-4.0, 9.0, 0.5), 0.75), {}
for name, got in (("cut", one_line(table, day, 0.3)), ("sum", evidence_list(table, day, dial)), ("mean", line_per_basket(table, day, 0.3))):
    agree = 0
    for d in range(60):
        for t in range(PIECES):
            score = []
            for b in range(BASKET_COUNT):
                mine = [table[row[d, i]] for i in range(t) if basket[d, i] == b]
                like = [float(v @ table[row[d, t]]) for v in mine]
                if not mine:
                    score.append(0.0)
                elif name == "cut":
                    score.append(max(like) - 0.3)
                elif name == "sum":
                    score.append(sum(-4 + 9 * x + 0.5 * x * x for x in like) / len(like) ** 0.75)
                else:
                    m = np.mean(mine, 0)
                    score.append(float(m @ table[row[d, t]] / np.linalg.norm(m)) - 0.3)
            if sorted(score)[-1] > sorted(score)[-2]:                                                          # ties go by lot
                assert got[d, t] == (int(np.argmax(score)) == basket[d, t]), (name, d, t)
                agree += 1
    assert agree > 1000

seen = []
for _ in range(20000):
    taken = []
    for c in rng.integers(5, size=PIECES):
        if c not in taken:
            seen.append(1 / (5 - len(taken)))
            taken.append(c)
assert abs(np.mean(seen) - first_sight_ceiling()) < 0.004
assert usage_by_hand()[-1][-1] == "AAC" and usage_by_hand(known="old line, wipe")[-1][-1] == "A-C" and usage_by_hand(known="old line")[-1][-1] == "ABC"
for kind in ("even", "favourites", "visits"):
    made = stream(rng, kind, 5, 60)
    assert still_there(made, 5, "recent", "old line") == still_there(made, 60, "order") == still_there(made, 6, "usage", "old line, wipe", 0.99) == 1                  # enough lines: nothing is lost
print("lists and rules: all tests passed")

try:
    import jax
    from networks import FADE, run, start, write_down
except ImportError:
    raise SystemExit("JAX not found: networks not tested")
drawing, called = rng.normal(size=(9, 40)).astype("f"), np.eye(5, dtype="f")[rng.integers(5, size=9)]
for kind in ("slate", "lstm", "list"):
    p = start(kind, jax.random.PRNGKey(3))
    full, look = run(kind, p, drawing, called)
    later, silent = drawing.copy(), called.copy()
    later[6:], silent[6:] = 0, 0
    assert np.allclose(run(kind, p, later, silent)[0][:6], full[:6], atol=1e-5), kind                         # later turns are not seen
    if look:
        assert np.allclose(look[1].sum(1), 1, atol=1e-5) and np.allclose(look[2][1:].sum(1), 1, atol=1e-5)    # shares add up to 1


def network_rule(day, lines):
    """The writing rule of networks.py itself with perfect eyes: letters as notes, exact reading, gate open for a customer still there."""
    slate, usage, read = np.zeros((lines, 10)), np.zeros(lines), np.zeros(lines)
    seen, found, asked = set(), 0, 0
    for t, c in enumerate(day):
        write = np.zeros(lines)
        if t:
            slate, write = map(np.asarray, write_jit(slate, usage, read, float(read.any()), np.eye(10)[day[t - 1]]))
        places = np.flatnonzero(slate[:, c] > 0)
        assert len(places) < 2
        read = np.zeros(lines)
        read[places] = 1
        if c in seen:
            asked, found = asked + 1, found + len(places)
        seen.add(c)
        usage = FADE * usage + read + write
    return found / max(asked, 1)


write_jit = jax.jit(write_down)
for kind in ("even", "favourites", "visits"):
    for customers, lines in ((5, 5), (10, 6), (10, 3)):
        for _ in range(3):
            made = stream(rng, kind, customers, 60).tolist()
            assert abs(network_rule(made, lines) - still_there(made, lines, "usage", "old line, wipe", FADE)) < 1e-9
print("networks: all tests passed; their writing rule is the published rule of slate.py")

from networks import trainer
try:
    from lstm_torch import TorchLSTM
except ImportError:
    raise SystemExit("PyTorch not found: the LSTM in PyTorch not tested")
twin, p = TorchLSTM(3, 0.01, 400), start("lstm", jax.random.PRNGKey(3))
m = v = jax.tree_util.tree_map(np.zeros_like, p)
step, x, c, y = trainer("lstm", 0.01, 400), rng.normal(size=(8, 9, 40)).astype("f"), np.eye(5, dtype="f")[rng.integers(5, size=(8, 9))], rng.integers(5, size=(8, 9))
for i in range(1, 21):
    p, m, v, value = step(p, m, v, i, x, c, y)
    assert abs(float(value) - twin.step(x, c, y)) < 1e-3, i
print("the two LSTMs agree over 20 steps, last loss", round(float(value), 3))
