"""The reader: a small network that reads a table's readings and writes a line.

It sees the K readings of a table, in the order she took them (she works up the
notches), and writes a pace and a set.  It is trained by episodes on the
notebook: the 2K readings of one past table are split into a half it may look
at and a half whose stopping places it must forecast.  Nothing but the notebook
is used, and the squared error on the forecast half is the only signal.

Readers of many sizes and many notebooks are trained side by side as one stack,
because at these sizes NumPy spends most of its time on call overhead.

Run `python reader.py` to check the gradients against finite differences.
"""
import os

for _v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS',
           'NUMEXPR_NUM_THREADS'):
    os.environ.setdefault(_v, '1')

import numpy as np

NOTCH_SCALE = 6.0        # notches are 1..6
PLACE_SCALE = 100.0      # stopping places are a few hundred centimetres
PACE_SCALE = 10.0        # the pace output moves in tens of centimetres
SET_SCALE = 60.0         # the set output moves in tens of centimetres


def sort_by_notch(x, y):
    """She works up the notches, so the readings reach the reader in order."""
    order = np.argsort(x, axis=-1)
    return (np.take_along_axis(x, order, axis=-1),
            np.take_along_axis(y, order, axis=-1))


class Readers:
    """A stack of `n_readers` independent readers of the same shape.

    `start` (n_readers, 2) is the line each reader writes before it is trained:
    its own notebook's average line, so that an untrained reader is exactly the
    "no correction" rule of that notebook and every arm starts in the same place.
    """

    def __init__(self, n_readers, K, width, start, rng, linear=False):
        self.n, self.K, self.width, self.linear = n_readers, K, width, linear
        self.start = np.asarray(start, dtype=float).reshape(n_readers, 2)
        d_in = 2 * K
        if linear:
            # no hidden layer at all: a learned straight-line rule
            self.W = [np.zeros((n_readers, d_in, 2)), np.zeros((n_readers, 1, 2))]
        else:
            edge = 1.0 / np.sqrt(d_in)
            self.W = [rng.uniform(-edge, edge, (n_readers, d_in, width)),
                      np.zeros((n_readers, 1, width)),
                      np.zeros((n_readers, width, 2)),
                      np.zeros((n_readers, 1, 2))]
        self.m = [np.zeros_like(w) for w in self.W]
        self.v = [np.zeros_like(w) for w in self.W]
        self.t = 0

    def n_weights(self):
        return sum(w[0].size for w in self.W)

    def _inputs(self, x, y):
        return np.concatenate([x / NOTCH_SCALE, y / PLACE_SCALE], axis=2)

    def line(self, x, y):
        """x, y (n_readers, batch, K) -> the line each reader writes, (n, b, 2)."""
        inp = self._inputs(x, y)
        if self.linear:
            out = np.einsum('abi,aij->abj', inp, self.W[0]) + self.W[1]
            hidden = None
        else:
            h = np.tanh(np.einsum('abi,aip->abp', inp, self.W[0]) + self.W[1])
            out = np.einsum('abp,apj->abj', h, self.W[2]) + self.W[3]
            hidden = h
        pace = self.start[:, None, 0] + PACE_SCALE * out[:, :, 0]
        st = self.start[:, None, 1] + SET_SCALE * out[:, :, 1]
        return np.stack([pace, st], axis=2), (inp, hidden)

    def loss_and_grad(self, xs, ys, xq, yq):
        line, (inp, h) = self.line(xs, ys)
        predicted = line[:, :, 0:1] * xq + line[:, :, 1:2]
        resid = predicted - yq
        n, b, kq = resid.shape
        dpred = 2.0 * resid / (b * kq)
        dout = np.stack([(dpred * xq).sum(2) * PACE_SCALE,
                         dpred.sum(2) * SET_SCALE], axis=2)
        if self.linear:
            grads = [np.einsum('abi,abj->aij', inp, dout),
                     dout.sum(1, keepdims=True)]
        else:
            dW2 = np.einsum('abp,abj->apj', h, dout)
            db2 = dout.sum(1, keepdims=True)
            dh = np.einsum('abj,apj->abp', dout, self.W[2]) * (1.0 - h * h)
            grads = [np.einsum('abi,abp->aip', inp, dh), dh.sum(1, keepdims=True),
                     dW2, db2]
        # one loss per reader; the gradients are the gradients of their sum,
        # which is what the finite-difference check below compares against.
        return (resid ** 2).mean(axis=(1, 2)), grads

    def step(self, xs, ys, xq, yq, rate, decay):
        """One Adam step.  `decay` is a penalty added to the gradient inside
        Adam, not the decoupled weight decay of the published work."""
        losses, grads = self.loss_and_grad(xs, ys, xq, yq)
        self.t += 1
        c1 = 1 - 0.9 ** self.t
        c2 = 1 - 0.999 ** self.t
        for w, g, m, v in zip(self.W, grads, self.m, self.v):
            g = g + decay * w
            m *= 0.9
            m += 0.1 * g
            v *= 0.999
            v += 0.001 * g * g
            w -= rate * (m / c1) / (np.sqrt(v / c2) + 1e-8)
        return losses


def draw_episodes(nx, ny, batch, K, rng):
    """Deal `batch` episodes from each reader's own notebook.

    nx, ny are (n_readers, tables, 2K).  A table's 2K readings are shuffled,
    the first K become the half the reader sees (sorted by notch) and the last
    K the half it has to forecast.
    """
    n, tables, two_k = nx.shape
    idx = rng.integers(0, tables, size=(n, batch))
    rows = np.arange(n)[:, None]
    px, py = nx[rows, idx], ny[rows, idx]
    order = np.argsort(rng.random((n, batch, two_k)), axis=2)
    px = np.take_along_axis(px, order, axis=2)
    py = np.take_along_axis(py, order, axis=2)
    sx, sy = sort_by_notch(px[:, :, :K], py[:, :, :K])
    return sx, sy, px[:, :, K:], py[:, :, K:]


def falling_rate(step, total, start_rate):
    """A straight line from `start_rate` down to 0 over the training length."""
    return start_rate * (1.0 - step / total)


def train(nx, ny, start, K, width, steps, batch, start_rate, decay, rng,
          linear=False, read_at=()):
    """Train a stack and return it, with the scores asked for along the way."""
    readers = Readers(len(nx), K, width, start, rng, linear=linear)
    marks = {}
    for t in range(1, steps + 1):
        xs, ys, xq, yq = draw_episodes(nx, ny, batch, K, rng)
        readers.step(xs, ys, xq, yq, falling_rate(t - 1, steps, start_rate), decay)
        if t in read_at:
            marks[t] = [w.copy() for w in readers.W]
    return readers, marks


def forecast(readers, x, y, weights=None):
    """The line each reader writes for the same new tables.  x, y are (m, K)."""
    keep = None
    if weights is not None:
        keep, readers.W = readers.W, weights
    n = readers.n
    sx, sy = sort_by_notch(x, y)
    line, _ = readers.line(np.tile(sx, (n, 1, 1)), np.tile(sy, (n, 1, 1)))
    if keep is not None:
        readers.W = keep
    return line


def _check_gradients():
    """Every gradient against a central difference, in double precision."""
    rng = np.random.default_rng(1)
    n, K, width, batch = 3, 3, 5, 7
    nx = rng.uniform(1, 6, (n, 20, 2 * K))
    ny = rng.normal(150, 40, (n, 20, 2 * K))
    xs, ys, xq, yq = draw_episodes(nx, ny, batch, K, rng)
    worst = 0.0
    for linear in (False, True):
        r = Readers(n, K, width, np.tile([58.0, 0.0], (n, 1)), rng, linear=linear)
        for w in r.W:
            w += rng.normal(0, 0.1, w.shape)
        _, grads = r.loss_and_grad(xs, ys, xq, yq)
        for which, (w, g) in enumerate(zip(r.W, grads)):
            flat, gflat = w.reshape(-1), g.reshape(-1)
            for i in rng.choice(flat.size, size=min(12, flat.size), replace=False):
                h = 1e-6 * max(1.0, abs(flat[i]))
                keep = flat[i]
                flat[i] = keep + h
                up = r.loss_and_grad(xs, ys, xq, yq)[0].sum()
                flat[i] = keep - h
                down = r.loss_and_grad(xs, ys, xq, yq)[0].sum()
                flat[i] = keep
                worst = max(worst, abs((up - down) / (2 * h) - gflat[i])
                            / max(1.0, abs(gflat[i])))
    return worst


if __name__ == '__main__':
    import sys

    sys.stdout.reconfigure(encoding='utf-8')
    print('largest relative gap between gradient and central difference: %.2e'
          % _check_gradients())
    rng = np.random.default_rng(0)
    r = Readers(1, 3, 8, np.array([[58.0, 0.0]]), rng)
    print('weights in a width-8 reader at K = 3:', r.n_weights())
    r = Readers(1, 3, 0, np.array([[58.0, 0.0]]), rng, linear=True)
    print('weights in a straight-line reader at K = 3:', r.n_weights())
