"""One crew, 12 of 16 seen, one seen change is an exception (4 minutes less). Error on ordinary unseen changes."""
import numpy as np, time, rivals as R; from world import *
rng = np.random.default_rng(3); n = 600; _, t, y = draw(rng, n, 0.); m = holes(rng, n, 12); mu, cov = R.sum_bell(16 / 3)
i = np.array([rng.choice(np.flatnonzero(q)) for q in m.reshape(n, 16)]); z = y.reshape(n, 16).copy(); z[np.arange(n), i] -= 4; z = z.reshape(y.shape)
def aside(y, m, cut):
    """drop each seen cell in turn; if the largest surprise is over the cut-off, leave that cell out"""
    out = np.empty_like(y); found = np.full(len(y), -1); v = y.reshape(-1, 16); s = m.reshape(-1, 16)
    for q in range(len(y)):
        P = np.linalg.inv(cov[np.ix_(s[q], s[q])]); e = P @ (v[q, s[q]] - mu) / np.sqrt(np.diag(P)); w = s[q].copy()   # leave-one-out surprise in its own spread
        if abs(e).max() > cut: found[q] = np.flatnonzero(s[q])[abs(e).argmax()]; w[found[q]] = False
        out[q] = R.condition(y[q:q + 1], w.reshape(1, 4, 4), mu, cov)[0]
    return out, found
print('no exception: plain rule %.2f' % typical_miss(R.condition(y, m, mu, cov), t, ~m), ' set aside %.2f' % typical_miss(aside(y, m, 4)[0], t, ~m))
p, f = aside(z, m, 4); print('exception: plain rule %.2f' % typical_miss(R.condition(z, m, mu, cov), t, ~m), ' set aside %.2f' % typical_miss(p, t, ~m), ' right cell found %.2f, wrong %.2f, none %.2f' % ((f == i).mean(), ((f != i) & (f >= 0)).mean(), (f < 0).mean()), ' memory %.2f' % typical_miss(R.nearest(z, m, 10), t, ~m))
print('an unseen exception: every rule that joins is off by 4'); print('s', time.process_time())
