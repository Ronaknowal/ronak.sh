"""A house painter's clients: the made-up world, the network and the ways of training it. NumPy only, one thread."""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np

TUBS, MARKS, NOISE = 8, 20, 0.3
HIDDEN = (64, 32)
PLANS = ("one answer", "shared plus correction", "practise", "practise, mixed", "same twenty", "same ten")


class World:
    """One eye (three hidden qualities of a colour) and many clients. common = share of taste that all clients share."""
    def __init__(self, seed, common, clients):
        rng = np.random.default_rng([seed, 1])
        self.seed, self.common = seed, common
        self.turn = np.linalg.qr(rng.normal(size=(TUBS, TUBS)))[0]
        usual = rng.normal(size=3)
        self.usual = usual / np.linalg.norm(usual)
        rng = np.random.default_rng([seed, 2])
        self.x, self.y, _ = self.mark(rng, self.likes(rng, clients), MARKS)

    def likes(self, rng, clients):
        return np.sqrt(self.common) * self.usual + np.sqrt((1 - self.common) / 3) * rng.normal(size=(clients, 3))

    def qualities(self, x):
        u = x @ self.turn
        warmth = np.tanh(2 * u[..., 0]) / 0.7986                 # rises, then levels off
        distance = (np.abs(u[..., 1]) - 0.79788) / 0.60281       # how far from middle brightness
        together = u[..., 2] * u[..., 3]                         # two things that must go the same way
        return np.stack([warmth, distance, together], -1)        # mean 0, variance 1, no correlation

    def mark(self, rng, likes, patches):
        x = rng.normal(size=(len(likes), patches, TUBS))
        truth = np.einsum("cpq,cq->cp", self.qualities(x), likes)
        return x.astype("f"), (truth + NOISE * rng.normal(size=truth.shape)).astype("f"), truth

    def new_clients(self, group, clients=300, marks=100, asked=100, new_share=0.0):
        """group 'choose' (settings) or 'score' (results). new_share: taste for a quality no past client was marked on."""
        rng = np.random.default_rng([self.seed, {"choose": 3, "score": 4}[group]] + ([int(100 * new_share)] if new_share else []))
        likes = self.likes(rng, clients)
        x, y, _ = self.mark(rng, likes, marks)
        ask, _, truth = self.mark(rng, likes, asked)
        if new_share:
            sign = rng.choice([-1, 1], size=(clients, 1))
            extra = lambda x: sign * np.tanh(2 * (x @ self.turn)[..., 5]) / 0.7986
            keep = np.sqrt(1 - new_share)
            noise = y - np.einsum("cpq,cq->cp", self.qualities(x), likes)
            y = keep * (y - noise) + np.sqrt(new_share) * extra(x) + noise
            truth = keep * truth + np.sqrt(new_share) * extra(ask)
        return x, y.astype("f"), ask, truth


# ---- the network: eight amounts -> 64 -> 32 units (the body), then one last layer with a constant ----
def new_body(seed):
    rng, sizes, body = np.random.default_rng([seed, 5]), (TUBS,) + HIDDEN, []
    for a, b in zip(sizes[:-1], sizes[1:]):
        body += [(rng.normal(size=(a, b)) * np.sqrt(2 / a)).astype("f"), np.zeros(b, "f")]
    return body


def forward(body, x):
    first = np.maximum(x @ body[0] + body[1], 0)
    return first, np.maximum(first @ body[2] + body[3], 0)


def with_one(z):
    return np.concatenate([z, np.ones(z.shape[:-1] + (1,), z.dtype)], -1)


def describe(body, x):
    return with_one(forward(body, x)[1])


def body_slopes(body, x, first, second, at_second):
    back = at_second * (second > 0)
    down = (back @ body[2].T) * (first > 0)
    return [x.T @ down, down.sum(0), first.T @ back, back.sum(0)]


def pulled_layer(Z, y, usual, pull):
    """Last layer for each client: least squares on the marks, pulled towards the usual layer."""
    A = Z @ Z.swapaxes(1, 2) + pull * np.eye(Z.shape[1], dtype=Z.dtype)
    a = np.linalg.solve(A, (y - Z @ usual)[..., None])
    return usual + (Z.swapaxes(1, 2) @ a)[..., 0], a, A


def loss_and_slopes(plan, body, usual, log_pull, own, x, y, K):
    """Mean squared error on one batch [clients, marks] and its slopes for body, usual layer, log pull and own corrections."""
    C, T = y.shape
    flat = x.reshape(-1, TUBS)
    first, second = forward(body, flat)
    Z = with_one(second).reshape(C, T, -1)
    no_pull, no_own = np.zeros_like(log_pull), None
    if plan == "one answer":
        e = Z @ usual - y; g = 2 * e / y.size
        at_Z, for_usual = g[..., None] * usual, (Z * g[..., None]).sum((0, 1))
    elif plan == "shared plus correction":
        layer = usual + own
        e = (Z @ layer[..., None])[..., 0] - y; g = 2 * e / y.size
        at_Z = g[..., None] * layer[:, None]
        no_own = (Z.swapaxes(1, 2) @ g[..., None])[..., 0]; for_usual = no_own.sum(0)
    else:                                                    # adapt inside the training, then be scored
        same = plan.startswith("same")
        seen = slice(0, K); judged = slice(0, K) if same else slice(K, None)
        Zs, Zq, pull = Z[:, seen], Z[:, judged], np.exp(log_pull[0])
        layer, a, A = pulled_layer(Zs, y[:, seen], usual, pull)
        target = y[:, judged]
        e = (Zq @ layer[..., None])[..., 0] - target; g = 2 * e / target.size
        G = (Zq.swapaxes(1, 2) @ g[..., None])[..., 0]       # slope at the adapted layer, carried back through the solve
        b = np.linalg.solve(A, Zs @ G[..., None])
        at_Z = np.zeros_like(Z)
        at_Z[:, seen] += a * G[:, None] - b * usual - b * (a.swapaxes(1, 2) @ Zs) - a * (b.swapaxes(1, 2) @ Zs)
        at_Z[:, judged] += g[..., None] * layer[:, None]
        for_usual = G.sum(0) - (Zs.swapaxes(1, 2) @ b)[..., 0].sum(0)
        no_pull = np.array([-(a * b).sum() * pull], log_pull.dtype)
    slopes = body_slopes(body, flat, first, second, at_Z[..., :-1].reshape(len(flat), -1))
    return float((e ** 2).mean()), slopes, for_usual, no_pull, no_own


class Adam:
    """Adam on one long list of numbers; the arrays of the network are windows into it. Decay for the two weight tables."""
    def __init__(self, arrays):
        self.flat = np.concatenate([q.ravel() for q in arrays])
        cuts = np.cumsum([0] + [q.size for q in arrays])
        self.arrays = [self.flat[i:j].reshape(q.shape) for i, j, q in zip(cuts[:-1], cuts[1:], arrays)]
        self.table = np.concatenate([np.full(q.size, q.ndim == 2) for q in arrays]).astype("f")
        self.m, self.v, self.t = np.zeros_like(self.flat), np.zeros_like(self.flat), 0

    def step(self, slopes, rate, decay):
        d = np.concatenate([g.ravel() for g in slopes])
        self.t += 1
        self.m += .1 * (d - self.m); self.v += .001 * (d * d - self.v)
        self.flat *= 1 - rate * decay * self.table
        scale = rate * np.sqrt(1 - .999 ** self.t) / (1 - .9 ** self.t)
        self.flat -= (scale * self.m / (np.sqrt(self.v) + 1e-8)).astype("f")


def train(world, plan, rate, decay, steps=1500, stops=(1500,), batch=25, K=10, own_decay=None):
    """Returns {stop: (body, usual layer)}. All plans of one world: same start, same batches of clients.
    decay holds the eye's two weight tables small, own_decay the corrections of the past clients (the same value if not given)."""
    own_decay = decay if own_decay is None else own_decay
    assert plan in PLANS and steps in stops
    H = HIDDEN[1] + 1
    adam, saved = Adam(new_body(world.seed * 100) + [np.zeros(H, "f"), np.array([1.0], "f")]), {}
    *body, usual, log_pull = adam.arrays
    n, size = len(world.x), min(batch, len(world.x))
    own, om, ov, ot = np.zeros((n, H), "f"), np.zeros((n, H), "f"), np.zeros((n, H), "f"), np.zeros(n)
    rng = np.random.default_rng([world.seed, 6, 0]); inner = np.random.default_rng([world.seed, 7, 0])
    for t in range(steps):
        now = rate * min(1, (t + 1) / 100) * (1 if t < .7 * steps else (steps - t) / (.3 * steps))
        who = rng.choice(n, size, replace=False)
        x, y, k = world.x[who], world.y[who], K
        if plan not in ("one answer", "shared plus correction"):
            order = inner.permutation(MARKS); x, y = x[:, order], y[:, order]
            k = MARKS if plan == "same twenty" else int(inner.integers(1, 11)) if plan == "practise, mixed" else K
        _, slopes, for_usual, for_pull, for_own = loss_and_slopes(plan, body, usual, log_pull, own[who], x, y, k)
        adam.step(slopes + [for_usual, for_pull], now, decay)
        if for_own is not None:
            d = for_own * size; ot[who] += 1
            om[who] += .1 * (d - om[who]); ov[who] += .001 * (d * d - ov[who])
            scale = (now * np.sqrt(1 - .999 ** ot[who]) / (1 - .9 ** ot[who]))[:, None]
            own[who] = own[who] * (1 - now * own_decay) - scale * om[who] / (np.sqrt(ov[who]) + 1e-8)
        if t + 1 in stops:
            saved[t + 1] = ([q.copy() for q in body], usual + own.mean(0))
    return saved


# ---- the day of the new client ----
def own_rule(Z, y, Zq, usual, pull):
    """Stored layer, pulled by the client's marks with one strength."""
    layer = pulled_layer(Z.astype(float), y.astype(float), usual.astype(float), pull)[0]
    return (Zq @ layer[..., None])[..., 0]


def own_rules(Z, y, Zq, usual, pulls):
    """own_rule for many pulls with one decomposition for each client."""
    Z, usual = Z.astype(float), usual.astype(float)
    size, turn = np.linalg.eigh(Z.swapaxes(1, 2) @ Z)
    along = (turn.swapaxes(1, 2) @ (Z.swapaxes(1, 2) @ (y.astype(float) - Z @ usual)[..., None]))[..., 0]
    turned, base = Zq @ turn, Zq @ usual
    return [base + (turned @ (along / (size + q))[..., None])[..., 0] for q in pulls]


def learn_habit(Z, y, even=0.0, rounds=60):
    """Average and spread of the past clients' last layers for any description, by expectation-maximisation.
    even: how far the spread is moved towards an equal spread in all directions (repairs a badly known spread)."""
    Z, y = Z.astype(float), y.astype(float)
    C, T, H = Z.shape
    size = np.sqrt((Z ** 2).mean((0, 1))) + 1e-6; Z = Z / size
    mean, spread, noise = np.zeros(H), np.eye(H) / H, .3
    for _ in range(rounds):
        ZS = Z @ spread
        A = np.linalg.inv(ZS @ Z.swapaxes(1, 2) + noise * np.eye(T))
        gain = ZS.swapaxes(1, 2) @ A
        layers = mean + (gain @ (y - Z @ mean)[..., None])[..., 0]
        unsure = spread - np.tensordot(gain, ZS, ((0, 2), (0, 1))) / C
        left = y - (Z @ layers[..., None])[..., 0]
        noise = np.mean(left ** 2) + noise * (1 - noise * np.trace(A, axis1=1, axis2=2).mean() / T)
        mean = layers.mean(0); d = layers - mean
        spread = d.T @ d / C + unsure; spread = (spread + spread.T) / 2
        spread = (1 - even) * spread + (even * np.trace(spread) / H + 1e-6) * np.eye(H)
    return mean / size, spread / size[:, None] / size, noise


def by_habit(habit, Z, y, Zq):
    """The normal answer for a new client: usual layer and spread of the past, corrected by the marks."""
    mean, spread, noise = habit
    Z = Z.astype(float); ZS = Z @ spread
    a = np.linalg.solve(ZS @ Z.swapaxes(1, 2) + noise * np.eye(Z.shape[1]), (y - Z @ mean)[..., None])
    return (Zq @ (mean + (ZS.swapaxes(1, 2) @ a)[..., 0])[..., None])[..., 0]


ROWS, COLS = np.triu_indices(TUBS)


def products(x):
    """The ready description: 8 amounts, their 36 products and a constant. No training."""
    return with_one(np.concatenate([x, x[..., ROWS] * x[..., COLS]], -1))


def pooled_layer(Z, y):
    """One layer for all past marks together, least squares with a small pull to 0."""
    Z = Z.reshape(-1, Z.shape[-1]).astype(float)
    return np.linalg.solve(Z.T @ Z + np.eye(Z.shape[1]), Z.T @ y.reshape(-1).astype(float))


def held(describer, world):
    """How much of each direction of taste a straight reading finds in a description: the common one, then two others."""
    x = np.random.default_rng(9).normal(size=(6000, TUBS)).astype("f")
    ways = np.linalg.qr(np.c_[world.usual, np.eye(3)])[0][:, :3]
    target, Z = world.qualities(x) @ ways, describer(x).astype(float)
    A, B = Z[:4000], Z[4000:]
    W = np.linalg.solve(A.T @ A + 4 * (A ** 2).mean() * np.eye(Z.shape[1]), A.T @ target[:4000])
    return 1 - ((B @ W - target[4000:]) ** 2).mean(0) / target[4000:].var(0)


def gloss_held(describer, world):
    """The same reading for the fourth quality, which no past client was marked on."""
    x = np.random.default_rng(9).normal(size=(6000, TUBS)).astype("f")
    target, Z = np.tanh(2 * (x @ world.turn)[:, 5]) / 0.7986, describer(x).astype(float)
    A, B = Z[:4000], Z[4000:]
    W = np.linalg.solve(A.T @ A + 4 * (A ** 2).mean() * np.eye(Z.shape[1]), A.T @ target[:4000])
    return 1 - ((B @ W - target[4000:]) ** 2).mean() / target[4000:].var()
