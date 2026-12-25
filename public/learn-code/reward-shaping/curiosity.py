"""Bonuses made from a network's error, in the house with a television.

    python curiosity.py <bonus> <television> [runs] [steps] [seed]
    bonus:      none, count, forward, icm, icm1000, icm12000, rnd
    television: off, fresh, few, remote

All runs of an arm are computed side by side: B tables and B small networks that share nothing.
The behaviour is the same for every bonus: a table learned by one-step Q-learning, 30% random actions, zero start.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import json, sys, time
import numpy as np
import torch
from house import A, EVENING, GAMMA, NEXT, RING, S, START, TV_ROOM

torch.set_num_threads(1)
DOTS, FEATURES, HIDDEN, PIECE = 16, 16, 64, 20      # dots of a picture; networks learn from the last 20 steps
OBS = S + DOTS
C_BONUS, EPSILON, ALPHA, LATE = 0.1, 0.3, 0.5, 5000
RATE = {"forward": 3e-3, "icm": 3e-4, "rnd": 3e-3}  # chosen without a television, see README
PRE_RATE, PRE_VIEWS = 1e-3, 64


class Net:
    """B separate networks with one hidden layer of ReLU units."""
    def __init__(self, B, inputs, outputs, gen, train=True):
        self.p = [torch.randn(B, inputs, HIDDEN, generator=gen) * 0.5 ** 0.5, torch.zeros(B, 1, HIDDEN),
                  torch.randn(B, HIDDEN, outputs, generator=gen) * HIDDEN ** -0.5, torch.zeros(B, 1, outputs)]
        if train:
            for p in self.p:
                p.requires_grad_()

    def __call__(self, x):
        w1, b1, w2, b2 = self.p
        return torch.relu(x @ w1 + b1) @ w2 + b2


class Forward:
    """How wrong is the guess of the next observation?"""
    def __init__(self, B, gen):
        self.f = Net(B, OBS + A, OBS, gen)
        self.params = self.f.p

    def error(self, obs, act, nxt):
        return ((self.f(torch.cat([obs, act], -1)) - nxt) ** 2).sum(-1)

    def loss(self, obs, act, nxt):
        return self.error(obs, act, nxt).mean(1).sum()


class ICM:
    """The same question in learned features. The features are learned by guessing the action."""
    def __init__(self, B, gen):
        self.feat, self.inverse, self.f = Net(B, OBS, FEATURES, gen), Net(B, 2 * FEATURES, A, gen), Net(B, FEATURES + A, FEATURES, gen)
        self.params, self.frozen = self.feat.p + self.inverse.p + self.f.p, False

    def error(self, obs, act, nxt):
        with torch.no_grad():
            a, b = self.feat(obs), self.feat(nxt)
        return ((self.f(torch.cat([a, act], -1)) - b) ** 2).mean(-1)

    def inverse_loss(self, obs, act, nxt):
        guess = self.inverse(torch.cat([self.feat(obs), self.feat(nxt)], -1))
        return torch.nn.functional.cross_entropy(guess.reshape(-1, A), act.argmax(-1).reshape(-1), reduction="sum") / act.shape[1]

    def loss(self, obs, act, nxt):
        forward = self.error(obs, act, nxt).mean(1).sum()
        return forward if self.frozen else forward + self.inverse_loss(obs, act, nxt)


class RND:
    """How badly does a trained network copy a random frozen one on this observation?"""
    def __init__(self, B, gen):
        self.f_fix, self.f_w = Net(B, OBS, FEATURES, gen, train=False), Net(B, OBS, FEATURES, gen)
        self.params = self.f_w.p

    def error(self, obs, act, nxt):
        return ((self.f_w(nxt) - self.f_fix(nxt)) ** 2).mean(-1)

    def loss(self, obs, act, nxt):
        return self.error(obs, act, nxt).mean(1).sum()


def one_step(loss, optimiser):
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()


class Television:
    def __init__(self, kind, B, rng):
        self.kind, self.rng, self.B = kind, rng, B
        self.eight = self.draw((B, 8))

    def draw(self, shape):
        return self.rng.integers(0, 2, (*shape, DOTS)) * 2.0 - 1

    def fresh(self, shape):
        """Pictures as this television shows them; shape is (B, ...)."""
        if self.kind == "few":
            run = np.arange(self.B).reshape(-1, *[1] * (len(shape) - 1))
            return self.eight[run, self.rng.integers(8, size=shape)]
        return self.draw(shape)

    def after(self, picture, s, action):
        if self.kind in ("fresh", "few"):
            return self.fresh(s.shape)
        pressed = (action == 4) & TV_ROOM[s]
        return np.where(pressed[..., None], self.draw(s.shape), picture)       # a remote; harmless when off

    def view(self, s, picture):
        obs = np.zeros((*s.shape, OBS), np.float32)
        np.put_along_axis(obs, s[..., None], 1, -1)
        if self.kind != "off":
            obs[..., S:] = 0.5 * picture * TV_ROOM[s][..., None]
        return obs


def train_features(icm, tv, updates, rng):
    """Random steps from every cell but the ring, then the features are frozen."""
    cells, eye = np.array([s for s in range(S) if s != RING]), np.eye(A, dtype=np.float32)
    optimiser = torch.optim.Adam(icm.feat.p + icm.inverse.p, lr=PRE_RATE)
    for _ in range(updates):
        s = rng.choice(cells, (tv.B, PRE_VIEWS))
        a = rng.integers(A, size=s.shape)
        s2, picture = NEXT[s, a], tv.fresh(s.shape)
        obs, nxt = tv.view(s, picture), tv.view(s2, tv.after(picture, s, a))
        one_step(icm.inverse_loss(*map(torch.from_numpy, (obs, eye[a], nxt))), optimiser)
    icm.frozen, icm.params = True, icm.f.p


def feature_test(icm, tv):
    """Movement of the features when only the picture changes, over their movement when only the place changes."""
    room = np.flatnonzero(TV_ROOM)
    place = np.repeat(room[None], tv.B, 0)
    still = np.repeat(tv.fresh((tv.B, 1)), len(room), 1)
    with torch.no_grad():
        by_place = icm.feat(torch.from_numpy(tv.view(place, still))).var(1).mean(-1)
        by_picture = icm.feat(torch.from_numpy(tv.view(np.full((tv.B, 256), room[0]), tv.fresh((tv.B, 256))))).var(1).mean(-1)
    return (by_picture / by_place).numpy()


def run(bonus, television, B=20, steps=20000, seed=9101, rate=None, check=250):
    rng, gen, runs = np.random.default_rng(seed), torch.Generator().manual_seed(seed), np.arange(B)
    tv = Television(television, B, rng)
    kind = "icm" if bonus.startswith("icm") else bonus
    model = {"forward": Forward, "icm": ICM, "rnd": RND}[kind](B, gen) if kind in RATE else None
    out = {}
    if kind == "icm":
        if television != "off":
            out["test_before"] = feature_test(model, tv)
        if bonus != "icm":
            train_features(model, tv, int(bonus[3:]), rng)
    if model:
        optimiser = torch.optim.Adam(model.params, lr=rate or RATE[kind])
    Q, Q_real = np.zeros((B, S, A)), np.zeros((B, S, A))     # Q drives the robot; Q_real learns from the ring only
    N, eye = np.zeros((B, S)), np.eye(A, dtype=np.float32)
    s, clock, picture = np.full(B, START), np.zeros(B, int), tv.fresh((B,))
    obs, piece = tv.view(s, picture), []
    first, solved = np.full(B, -1), np.full(B, -1)
    share, watched = [], np.zeros(B)
    paid, visits = np.zeros((B, 2)), np.zeros((B, 2))        # late bonus: in the television room, elsewhere
    total, mean, square = np.zeros(B), np.zeros(B), np.zeros(B)
    for t in range(1, steps + 1):
        a = (Q[runs, s] + rng.random((B, A)) * 1e-9).argmax(1)
        a = np.where(rng.random(B) < EPSILON, rng.integers(A, size=B), a)
        s2, picture = NEXT[s, a], tv.after(picture, s, a)
        nxt, terminated = tv.view(s2, picture), s2 == RING
        N[runs, s2] += 1
        if model:
            now = obs, eye[a], nxt
            with torch.no_grad():
                r_int = model.error(*[torch.from_numpy(x[:, None]) for x in now])[:, 0].numpy().astype(float)
            piece.append(now)
            if len(piece) == PIECE:
                one_step(model.loss(*[torch.from_numpy(np.stack(x, 1)) for x in zip(*piece)]), optimiser)
                piece = []
        else:
            r_int = 1 / np.sqrt(N[runs, s2]) if bonus == "count" else np.zeros(B)
        # divide by the running spread of the discounted sum of bonuses
        total = GAMMA * total + r_int
        mean, square = mean + (total - mean) / t, square + (total ** 2 - square) / t
        spread = np.sqrt(np.maximum(square - mean ** 2, 1e-8)) if t > 1 else 1.0
        for table, reward in ((Q, terminated + C_BONUS * r_int / spread), (Q_real, terminated * 1.0)):
            ahead = np.where(terminated, 0, table[runs, s2].max(1))
            table[runs, s, a] += ALPHA * (reward + GAMMA * ahead - table[runs, s, a])
        room = TV_ROOM[s2]
        watched += room
        if t > steps - LATE:
            paid[runs, 1 - room] += r_int
            visits[runs, 1 - room] += 1
        clock += 1
        first = np.where((first < 0) & terminated, t, first)
        over = terminated | (clock >= EVENING)               # at a cut the target above has kept the value of s2
        s, clock = np.where(over, START, s2), np.where(over, 0, clock)
        obs = tv.view(s, picture)
        if t % check == 0:
            x, reached = np.full(B, START), np.zeros(B, bool)
            for _ in range(20):
                x = NEXT[x, Q_real[runs, x].argmax(1)]
                reached |= x == RING
            solved = np.where((solved < 0) & reached, t, solved)
        if t % 1000 == 0:
            share.append(watched / 1000)
            watched = np.zeros(B)
    out.update(first=first, solved=solved, share=np.array(share), cells=(N > 0).sum(1),
               late=np.mean(share[-LATE // 1000:], 0), late_bonus=paid / np.maximum(visits, 1))
    if kind == "icm" and television != "off":
        out["test_after"] = feature_test(model, tv)
    return out


def median_interval(x, seed=0):
    picks = np.random.default_rng(seed).choice(np.asarray(x, float), (10000, len(x)))
    return [float(np.median(x)), *map(float, np.percentile(np.median(picks, 1), [2.5, 97.5]))]


if __name__ == "__main__":
    bonus, television = sys.argv[1:3]
    B, steps, seed = (int(x) for x in (sys.argv[3:] + ["20", "20000", "9101"][len(sys.argv) - 3:]))
    began = time.time()
    o = run(bonus, television, B, steps, seed)
    m, lo, hi = median_interval(o["late"])
    inside, outside = np.median(o["late_bonus"], 0)
    line = (f"{bonus:9s} {television:7s} late share in the television room {m:.3f} ({lo:.3f} to {hi:.3f}), runs {o['late'].min():.2f} to {o['late'].max():.2f}"
            f" | found the ring {(o['first'] > 0).sum()} of {B}, solved {(o['solved'] > 0).sum()} | late bonus there {inside:.4g}, elsewhere {outside:.4g}")
    if "test_after" in o:
        line += f" | feature test {np.median(o['test_before']):.2f} before, {np.median(o['test_after']):.3f} after"
    print(line, flush=True)
    if (B, steps, seed) == (20, 20000, 9101):
        with open(f"results/curiosity-{bonus}-{television}.json", "w") as f:
            json.dump({k: np.round(v, 5).tolist() for k, v in o.items()}, f)
    print(f"{time.time() - began:.0f} seconds", file=sys.stderr)
