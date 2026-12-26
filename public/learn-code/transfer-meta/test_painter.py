"""Checks of painter.py: slopes against finite differences, the world's exact numbers, the habit, repeatability."""
import numpy as np
import painter as p


def slopes():
    rng = np.random.default_rng(0)
    world = p.World(1, .3, 6)
    x, y = world.x.astype(float), world.y.astype(float)
    p_hidden = p.HIDDEN; p.HIDDEN = (7, 5)
    body = [q.astype(float) for q in p.new_body(1)]; p.HIDDEN = p_hidden
    usual, log_pull, own = rng.normal(size=6), np.array([.2]), rng.normal(size=(6, 6))
    for plan in p.PLANS:
        K = 20 if plan == "same twenty" else 4 if plan == "practise, mixed" else 10
        call = lambda: p.loss_and_slopes(plan, body, usual, log_pull, own, x, y, K)
        _, gb, gu, gp, go = call()
        pairs = list(zip(body + [usual, log_pull], gb + [gu, gp])) + ([(own, go)] if go is not None else [])
        for q, g in pairs:
            for _ in range(3):
                i = tuple(int(rng.integers(s)) for s in q.shape); old = q[i]
                q[i] = old + 1e-6; up = call()[0]; q[i] = old - 1e-6; down = call()[0]; q[i] = old
                assert abs((up - down) / 2e-6 - g[i]) < 1e-7, (plan, i)


def world():
    w = p.World(3, 0, 20000); t = w.qualities(w.x.reshape(-1, 8).astype(float))
    assert np.abs(t.mean(0)).max() < .01 and np.abs(np.cov(t.T) - np.eye(3)).max() < .02
    for common in (0, .5, .9, 1):
        likes = p.World(3, common, 2).likes(np.random.default_rng(0), 200000)
        assert abs(((likes - likes.mean(0)) ** 2).sum(1).mean() - (1 - common)) < .01
        assert abs((likes ** 2).sum(1).mean() - 1) < .01
    x, y, ask, truth = p.World(3, 0, 2).new_clients("score", 3000, 20, 20, .5)
    assert abs(truth.var() - 1) < .05


def habit():
    """With the true qualities as description the learned average and spread come near the true ones."""
    w = p.World(5, .5, 3000); mean, spread, noise = p.learn_habit(w.qualities(w.x.astype(float)), w.y)
    assert np.abs(mean - np.sqrt(.5) * w.usual).max() < .03 and np.abs(spread - np.eye(3) / 6).max() < .02 and abs(noise - .09) < .01
    # by_habit against the textbook answer: precision form
    Z, y = w.qualities(w.x[:1].astype(float)), w.y[:1].astype(float); P = np.linalg.inv(spread)
    layer = np.linalg.solve(P + Z[0].T @ Z[0] / noise, P @ mean + Z[0].T @ y[0] / noise)
    assert np.allclose(p.by_habit((mean, spread, noise), Z, y, Z)[0], Z[0] @ layer)


def rules():
    w = p.World(4, 0, 5); Z = p.products(w.x.astype(float)); usual = np.random.default_rng(1).normal(size=45)
    for pull, many in zip((.01, 3, 1000), p.own_rules(Z, w.y, Z, usual, (.01, 3, 1000))):
        assert np.allclose(many, p.own_rule(Z, w.y, Z, usual, pull), atol=1e-6)


def repeat():
    w = p.World(2, 0, 30); a, b = (p.train(w, "practise", .01, 1, 60, (60,))[60] for _ in range(2))
    assert all((q == r).all() for q, r in zip(a[0], b[0]))


for check in (slopes, world, habit, rules, repeat):
    check(); print(check.__name__, "ok")
