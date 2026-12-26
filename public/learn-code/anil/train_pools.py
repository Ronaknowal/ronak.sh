"""Trains stacks of 1-40-40-1 ReLU networks on the pools. All arms, first steps and both regions sit in one tensor.
  python train_pools.py settings [first steps] [first pulls]   seeds 100-102   (then: python score_pools.py settings same|own)
  python train_pools.py settings2 [first steps] [first pulls]  the same, for a longer list
  python train_pools.py final                                  seeds 0-9, first steps from settings.json
  python train_pools.py longer                                 8,000 outer steps, seeds 100-102 (python score_pools.py longer same|own)
  python train_pools.py time                                   100 outer steps, prints milliseconds
Slopes and second-derivative products are written by hand; test_train_pools.py compares them with autograd."""
import sys, os, json, time
import numpy as np, torch
from pools import WIDTH, NOON, AFTERNOON
F = torch.float32; HERE = os.path.dirname(os.path.abspath(__file__)); RUNS = os.environ.get("ANIL_RUNS", os.path.join(HERE, "runs"))
STEPS, OUTER, POOLS, COUNTS, QUERY, WIDTH2 = 4000, .003, 25, 5, 10, 40
#        blocks that move   tied: one number per block   learned   kept at or above 0
ARMS = {"maml": ("111111", 1, 0, 0), "anil": ("000011", 1, 0, 0), "head": ("000011", 1, 1, 0),
        "block": ("111111", 1, 1, 0), "blockpos": ("111111", 1, 1, 1), "sgd": ("111111", 0, 1, 0)}
T = lambda a: a.mT
total = lambda d: d.sum(-2, keepdim=True)


def pools_t(g, region, shape, dev):
    a = torch.rand(shape, generator=g, device=dev); b = torch.rand(shape, generator=g, device=dev)
    return (.5 + 5.5 * a, .5 + 5.5 * b) if region == "same" else (2 + 2 * a, 6 * b - 3)


def day_t(region, pool, x):
    p, s = (z[..., None] for z in pool); bell = lambda u, c: torch.exp(-.5 * ((u - c) / WIDTH) ** 2)
    return p * bell(x, NOON) + s * bell(x, AFTERNOON) if region == "same" else p * (bell(x - s, NOON) + .6 * bell(x - s, AFTERNOON))


def start(seeds, cells, dev, H=WIDTH2):
    """six blocks, each (networks, 1, in, out): W1 b1 W2 b2 | W3 b3"""
    out = []
    for s in seeds:
        g = np.random.default_rng([77, s])
        out.append([p for i, o in [(1, H), (H, H), (H, 1)] for p in (g.uniform(-1, 1, (1, i, o)) / i ** .5, g.uniform(-1, 1, (1, 1, o)) / i ** .5)])
    return [torch.tensor(np.stack(p), dtype=F, device=dev).repeat(cells, 1, 1, 1) for p in zip(*out)]


def features(P, x):
    a1 = torch.relu(x @ P[0] + P[1]); return a1, torch.relu(a1 @ P[2] + P[3])


def forward(P, x): return features(P, x)[1] @ P[4] + P[5]


def slope(P, x, y):
    """mean squared error, its slope for the six blocks, and what bend() needs"""
    W1, b1, W2, b2, W3, b3 = P
    h1 = x @ W1 + b1; m1 = (h1 > 0).to(h1.dtype); a1 = h1 * m1
    h2 = a1 @ W2 + b2; m2 = (h2 > 0).to(h1.dtype); a2 = h2 * m2
    r = a2 @ W3 + b3 - y; e = r * (2 / x.shape[-2]); d2 = (e @ T(W3)) * m2; d1 = (d2 @ T(W2)) * m1
    return (r * r).mean((-1, -2)), [T(x) @ d1, total(d1), T(a1) @ d2, total(d2), T(a2) @ e, total(e)], (x, W2, W3, a1, a2, m1, m2, e, d2)


def bend(c, V):
    """second-derivative matrix of the loss times V"""
    x, W2, W3, a1, a2, m1, m2, e, d2 = c; V1, q1, V2, q2, V3, q3 = V
    t1 = (x @ V1 + q1) * m1; t2 = (t1 @ W2 + a1 @ V2 + q2) * m2; te = (t2 @ W3 + a2 @ V3 + q3) * (2 / x.shape[-2])
    u2 = (te @ T(W3) + e @ T(V3)) * m2; u1 = (u2 @ T(W2) + d2 @ T(V2)) * m1
    return [T(x) @ u1, total(u1), T(t1) @ d2 + T(a1) @ u2, total(u2), T(t2) @ e + T(a2) @ te, total(te)]


def walk(P, step, x, y, J, record=None):
    """the inner loop: every number moves by its own step times its own slope"""
    for _ in range(J):
        _, g, c = slope(P, x, y)
        if record is not None: record.append((g, c))
        P = [p - a * d for p, a, d in zip(P, step, g)]
    return P


def outer(P, step, xs, ys, xq, yq, J=1):
    """query loss after the walk, and its slope for the start and for the steps"""
    record = []; phi = walk(P, step, xs, ys, J, record); L, v, _ = slope(phi, xq, yq); gs = [0.] * 6; mean = lambda z: z.mean(1, keepdim=True)
    for g, c in reversed(record):
        gs = [q - mean(d * w) for q, d, w in zip(gs, g, v)]
        v = [w - b for w, b in zip(v, bend(c, [a * w for a, w in zip(step, v)]))]
    return L, [mean(w) for w in v], gs


ones = lambda a: torch.cat([a, torch.ones_like(a[..., :1])], -1)


def ridge(A, y, pull):
    """last layer by least squares with a pull towards zero; as many equations as counts"""
    return T(A) @ torch.cholesky_solve(y, torch.linalg.cholesky(A @ T(A) + pull * torch.eye(A.shape[-2], device=A.device, dtype=A.dtype)))


def ridge_outer(P, pull, xs, ys, xq, yq):
    def f(x):
        h1 = x @ P[0] + P[1]; m1 = (h1 > 0).to(x.dtype); a1 = h1 * m1; h2 = a1 @ P[2] + P[3]; m2 = (h2 > 0).to(x.dtype); return a1, m1, m2, ones(h2 * m2)
    s, q = f(xs), f(xq); A = s[3]; C = torch.linalg.cholesky(A @ T(A) + pull * torch.eye(A.shape[-2], device=A.device, dtype=A.dtype))
    w = T(A) @ torch.cholesky_solve(ys, C); r = q[3] @ w - yq; e = r * (2 / xq.shape[-2]); gw = T(q[3]) @ e
    u = (gw - T(A) @ torch.cholesky_solve(A @ gw, C)) / pull; dA = (ys - A @ w) @ T(u) - (A @ u) @ T(w)
    def back(x, z, d):
        d2 = d[..., :-1] * z[2]; d1 = (d2 @ T(P[2])) * z[1]; return [T(x) @ d1, total(d1), T(z[0]) @ d2, total(d2)]
    g = [(a + b).mean(1, keepdim=True) for a, b in zip(back(xs, s, dA), back(xq, q, e @ T(w)))]
    return (r * r).mean((-1, -2)), g + [torch.zeros_like(P[4]), torch.zeros_like(P[5])], -((u * w).sum((-1, -2), keepdim=True) * pull).mean(1, keepdim=True)


class Adam:
    def __init__(s, P, lr): s.m = [torch.zeros_like(p) for p in P]; s.v = [torch.zeros_like(p) for p in P]; s.t = 0; s.lr = lr

    def __call__(s, P, g):
        s.t += 1; c1 = 1 - .9 ** s.t; c2 = 1 - .999 ** s.t; out = []
        for i, (p, d) in enumerate(zip(P, g)):
            s.m[i] = .9 * s.m[i] + .1 * d; s.v[i] = .999 * s.v[i] + .001 * d * d
            out.append(p - s.lr * (s.m[i] / c1) / ((s.v[i] / c2).sqrt() + 1e-8))
        return out


def batches(plan, seeds, dev):
    """plan: {region: number of cells}. Every cell of a region meets the same pools; every seed has its own."""
    n = len(seeds); gens = {r: torch.Generator(dev) for r in plan}
    for g in gens.values(): g.manual_seed(5000 + seeds[0])
    while True:
        X, Y = [], []
        for region, cells in plan.items():
            g = gens[region]; pool = pools_t(g, region, (n, POOLS), dev); x = 10 * torch.rand((n, POOLS, COUNTS + QUERY), generator=g, device=dev); y = day_t(region, pool, x)
            X.append((x - 5)[..., None].repeat(cells, 1, 1, 1)); Y.append(y[..., None].repeat(cells, 1, 1, 1))
        x, y = torch.cat(X), torch.cat(Y); yield x[:, :, :COUNTS], y[:, :, :COUNTS], x[:, :, COUNTS:], y[:, :, COUNTS:]


def split(blocks, plan, n):
    """the networks of each region"""
    out, i = {}, 0
    for region, cells in plan.items(): out[region] = [b[i:i + cells * n] for b in blocks]; i += cells * n
    return out


def train_steps(todo, seeds, dev, steps=STEPS, note=print):
    """todo: {region: list of (arm, first step)}. Returns start and steps of all networks, region after region."""
    cells = [c for v in todo.values() for c in v]; n, c = len(seeds), len(cells); P = start(seeds, c, dev); col = lambda v: torch.tensor(v, dtype=F, device=dev).repeat_interleave(n)[:, None, None, None]
    a0 = col([a for _, a in cells]); tied, learned, pos = (col([float(ARMS[k][j]) for k, _ in cells]) for j in (1, 2, 3)); on = [col([float(ARMS[k][0][b]) for k, _ in cells]) for b in range(6)]
    u = [torch.ones_like(p) * o for p, o in zip(P, on)]          # steps in units of the first step
    move, tune = Adam(P, OUTER), Adam(u, OUTER); t0 = time.time()
    for i, (xs, ys, xq, yq) in zip(range(steps), batches({r: len(v) for r, v in todo.items()}, seeds, dev)):
        _, g, gs = outer(P, [a0 * z for z in u], xs, ys, xq, yq); P = move(P, g)
        gs = [learned * o * a0 * torch.where(tied > 0, z.sum((-1, -2), keepdim=True).expand_as(z), z) for z, o in zip(gs, on)]
        u = [torch.where(pos > 0, z.clamp_min(0), z) for z in tune(u, gs)]
        if i % 500 == 499: note(f"  {i + 1} outer steps, {time.time() - t0:.0f} s")
    return P, [a0 * z for z in u]


def train_ridge(todo, seeds, dev, steps=STEPS):
    pulls = [q for v in todo.values() for q in v]; n = len(seeds); P = start(seeds, len(pulls), dev); pull = torch.tensor(pulls, dtype=F, device=dev).repeat_interleave(n)[:, None, None, None]; move, tune = Adam(P, OUTER), Adam([pull], OUTER)
    for i, b in zip(range(steps), batches({r: len(v) for r, v in todo.items()}, seeds, dev)):
        _, g, gl = ridge_outer(P, pull, *b); P = move(P, g); pull = tune([pull.log()], [gl])[0].exp().clamp(1e-4, 1e3)
    return P, pull


def train_joint(regions, seeds, dev, steps=STEPS):
    P = start(seeds, len(regions), dev); move = Adam(P, OUTER)
    for _, (xs, ys, xq, yq) in zip(range(steps), batches({r: 1 for r in regions}, seeds, dev)):
        _, g, _ = slope(P, torch.cat([xs, xq], 2), torch.cat([ys, yq], 2)); P = move(P, [z.mean(1, keepdim=True) for z in g])
    return P


def save(name, cells, seeds, P, step=None, pull=None):
    os.makedirs(RUNS, exist_ok=True); f = os.path.join(RUNS, name)
    np.savez(f + ".tmp.npz", cells=json.dumps(cells), seeds=seeds, **{f"p{i}": p.cpu().numpy() for i, p in enumerate(P)},
             **({f"s{i}": p.cpu().numpy() for i, p in enumerate(step)} if step else {}), **({"pull": pull.cpu().numpy()} if pull is not None else {}))
    os.replace(f + ".tmp.npz", f + ".npz")


if __name__ == "__main__":
    if not torch.cuda.is_available(): sys.exit("no graphics card: stopped (all trained networks must come from one device)")
    torch.cuda.set_per_process_memory_fraction(.6); torch.set_grad_enabled(False); torch.set_num_threads(1); dev = "cuda"
    what = sys.argv[1]; t0 = time.time(); os.makedirs(RUNS, exist_ok=True); REGIONS = ("same", "own")
    def clock(text): print(text, flush=True); open(os.path.join(RUNS, "minutes.log"), "a").write(f"{what} {text.strip()} total {time.time() - t0:.1f}\n")
    def store(kind, seeds, todo, P, step=None, pull=None):
        plan = {r: len(v) for r, v in todo.items()}; p, s, q = (split(z, plan, len(seeds)) if z else None for z in (P, step, [pull] if pull is not None else None))
        for r, v in todo.items(): save(f"{what}_{r}_{kind}", v, seeds, p[r], s and s[r], q and q[r][0])
    if what == "time":
        todo = {r: [(a, .03) for a in ARMS for _ in range(4)] for r in REGIONS}; train_steps(todo, [100, 101, 102], dev, 100); torch.cuda.synchronize(); clock(f"144 networks, 100 steps, peak {torch.cuda.max_memory_allocated() / 1e6:.0f} MB"); sys.exit()
    if what.startswith("settings"):        # settings2: a second list of first steps, asked for when a best value lay at the end of the first list
        first = [float(v) for v in sys.argv[2].split(",")]; pulls = [float(v) for v in sys.argv[3].split(",")]; seeds = [100, 101, 102]
        todo = {r: [(a, s) for a in ARMS for s in first] for r in REGIONS}; ridge_todo = {r: pulls for r in REGIONS}
    elif what == "longer":                 # a check of direction: twice the outer steps, settings seeds, validation pools
        S = json.load(open(os.path.join(HERE, "settings.json"))); seeds = [100, 101, 102]; todo = {r: [(a, S[r][a]["first"]) for a in ARMS] for r in REGIONS}
        store("steps", seeds, todo, *train_steps(todo, seeds, dev, 2 * STEPS, clock)); sys.exit()
    else:
        S = json.load(open(os.path.join(HERE, "settings.json"))); seeds = list(range(10))        # beside each arm at its best: the same first step .03 for all
        todo = {r: [(a, S[r][a]["first"]) for a in ARMS] + [(a, .03) for a in ARMS if S[r][a]["first"] != .03] for r in REGIONS}; ridge_todo = {r: [S[r]["ridge"]["first"]] for r in REGIONS}
    store("steps", seeds, todo, *train_steps(todo, seeds, dev, note=clock))
    P, pull = train_ridge(ridge_todo, seeds, dev); store("ridge", seeds, ridge_todo, P, pull=pull); clock("ridge")
    if what == "settings2": sys.exit()
    store("joint", seeds, {r: ["joint"] for r in REGIONS}, train_joint(REGIONS, seeds, dev)); clock("joint")
