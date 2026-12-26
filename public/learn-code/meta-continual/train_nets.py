"""Train the ways of seeing on the 100 past honeys of each world.

    python train_nets.py <steps> <kinds> <world> [<world> ...]      e.g.  python train_nets.py 1200 pre,mean,oml 4190 4191

kinds:  pre    ordinary training: name the 100 past honeys
        mean   trained so that the nearest average names the exam jars of a past season
        oml    trained through whole past seasons of plain steps (inner step .03), equal deliveries
        omlu   the same on seasons with unequal deliveries
Every kind starts from the same untrained network of its world ("none") and gets the same number of steps,
the same optimiser and the same decaying step size. The worlds are trained side by side and never mix.
Writes runs/nets_<world>_<steps>.npz.
"""
import json
from honey import *

HERE = os.path.dirname(os.path.abspath(__file__))
INNER = .03                                           # step size of the inner loop while OML is trained


def train(kind, worlds, seeds, its):
    S = len(worlds); net = Nets(seeds); rs = [np.random.default_rng(seed + 50) for seed in seeds]; trail = []
    lr = lambda i: .002 * (1 - .9 * i / its)
    if kind == "pre":
        X = np.stack([w.past.reshape(-1, D) for w in worlds]); Y = np.repeat(np.arange(100), 40); s = np.arange(S)[:, None]
        V = np.zeros((S, 100, 64), np.float32); vm = 0 * V; vv = 0 * V
        for i in range(its):
            j = np.stack([r.integers(0, 4000, 256) for r in rs]); gv, g = name_slope(net, V, X[s, j], Y[j]); adam(net, g, lr(i))
            vm = .9 * vm + .1 * gv; vv = .999 * vv + .001 * gv * gv
            V = V - lr(i) * (vm / (1 - .9 ** (i + 1))) / (np.sqrt(vv / (1 - .999 ** (i + 1))) + 1e-8)
        return net, []
    for i in range(its):
        x, mask, xq, yq = (np.stack(a) for a in zip(*[seasons(w.past, 8, "unequal" if kind == "omlu" else "equal", r, Q=3) for w, r in zip(worlds, rs)]))
        loss, g = mean_slope(net, x, xq, yq) if kind == "mean" else oml_slope(net, x, INNER * mask, xq, yq)
        adam(net, g, lr(i)); trail.append(loss)
    fifth = its // 5
    return net, [np.round(np.mean(trail[a:a + fifth], 0).astype(float), 3).tolist() for a in range(0, its, fifth)]


if __name__ == "__main__":
    its, kinds, seeds = int(sys.argv[1]), sys.argv[2].split(","), [int(a) for a in sys.argv[3:]]
    worlds = [World(seed) for seed in seeds]; out = {seed: {} for seed in seeds}
    for kind in ["none"] + kinds:
        t0 = time.process_time()
        net, trail = (Nets(seeds), []) if kind == "none" else train(kind, worlds, seeds, its)
        for i, seed in enumerate(seeds):
            for k in range(4): out[seed][f"{kind}_{k}"] = net.p[k][i]
        print(f"{kind:5s} {time.process_time() - t0:5.1f} s  exam loss in fifths of the training, one column for each world: {trail}", flush=True)
    os.makedirs(os.path.join(HERE, "runs"), exist_ok=True)
    for seed in seeds:
        path = os.path.join(HERE, "runs", f"nets_{seed}_{its}.npz")
        old = dict(np.load(path)) if os.path.exists(path) else {}
        np.savez(path, **{**old, **out[seed]})
