"""python test_neural_processes.py : checks of the formulas and the networks, a few seconds."""
import numpy as np
import torch
from van import G, WORLDS, condition, exact, hours_above, log_bell, log_shape, lost, nights, one_bell, pick_readings, whole_nights
from networks import PLACES, as_one_bell, ask, everywhere, new_weights
from rivals import fit_kinds
from whole import feed_back

rng = np.random.default_rng(0)
Y = nights(rng, 200, 'steady')
idx = pick_readings(rng, 200, 4)
y = np.take_along_axis(Y, idx, 1)

# the belief after readings is the textbook formula, and a given reading is known
m, s = one_bell(exact(idx, y, 'steady'))
K = WORLDS['steady'][1]
i = idx[0]
assert np.allclose(m[0], K[:, i] @ np.linalg.inv(K[np.ix_(i, i)]) @ y[0])
assert np.allclose(np.take_along_axis(m, idx, 1), y)

# fault nights: weighing many drawn nights by how well they fit gives the same answer
belief = exact(np.array([[8, 28]]), np.array([[-1., 2.]]), 'fault')
m, s = one_bell(belief)
many = nights(rng, 400000, 'fault')
near = many[(np.abs(many[:, [8, 28]] - [-1, 2]) < 0.25).all(1)]
assert np.abs(near.mean(0) - m[0]).max() < 0.15, np.abs(near.mean(0) - m[0]).max()
drawn = whole_nights(rng, belief, 5000)[0]
assert np.abs(drawn.mean(0) - m[0]).max() < 0.1 and np.abs(drawn.std(0) - s[0]).max() < 0.1

# the full shape of one kind of night is its bell; more than 2 hours means at least 9 readings
b = exact(idx, y, 'steady')
assert np.allclose(log_shape(Y, b), log_bell(Y, *one_bell(b)))
night = np.full((2, G), -1.0)
night[0, :8], night[1, :9] = 2.0, 2.0
assert list(hours_above(night)) == [2.0, 2.25] and list(lost(night)) == [False, True]

# one kind of night by EM is the plain average and covariance
P = nights(rng, 900, 'steady')
a = fit_kinds(P, 1, 0, rng)(idx, y)
c = condition(idx, y, P.mean(0)[None], np.cov(P.T, bias=True)[None] + 1e-4 * np.eye(G))
assert np.allclose(one_bell(a)[0], one_bell(c)[0], atol=1e-6)

# networks: order does not matter; the plain average forgets repeats
for kind in ('cnp', 'attentive', 'latent'):
    W = new_weights(kind, [0, 1], 64)
    one = as_one_bell(*everywhere(kind, W, idx, y))[0]
    two = as_one_bell(*everywhere(kind, W, idx[:, ::-1].copy(), y[:, ::-1].copy()))[0]
    assert np.allclose(one, two, atol=1e-4)
W = new_weights('cnp', [0], 64)
assert np.allclose(everywhere('cnp', W, idx, y)[0], everywhere('cnp', W, np.repeat(idx, 2, 1), np.repeat(y, 2, 1))[0], atol=1e-5)

# feeding back: the shortcut that keeps the features equals asking the whole network again
W = new_weights('attentive', [0], 64)
out = feed_back(W, idx[:2], y[:2], 1, 'early to late', np.random.default_rng(3))
again, r = np.random.default_rng(3), np.random.default_rng(3)
night, known = out[:, 0], [sorted(set(range(G)) - set(map(int, i))) for i in idx[:2]]
z = r.normal(size=2)
for n in range(2):
    g = known[n][0]
    with torch.no_grad():
        m, s = ask('attentive', W, PLACES[idx[n]][None, None], torch.tensor(y[n], dtype=torch.float32)[None, None, :, None], PLACES[[g]][None, None])
    assert abs(float(m) + float(s) * z[n] - night[n, g]) < 1e-4
print('all checks passed')
