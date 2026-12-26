"""Choose parts from a shelf (after Alet, Lozano-Perez and Kaelbling, 2018), in the smallest form we could build.

A touring house has 4 clearing crews and 4 building crews. An evening is five timings, one for each kind of
scenery: the curve of its clearing crew plus the curve of its building crew, plus timing noise. Nobody wrote
down which crews worked. The shelf is told that curves add and that there are 4 + 4 crews.

Past: 200 evenings from 12 of the 16 pairings (every crew has worked with three of the four others).
New:  evenings of the 4 pairings that never happened. After 1, 2 or 3 timings, forecast the others.

python -B shelf.py <first world seed> <number of worlds> <output json>
"""
import os, sys, json, time
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np

NOISE = 0.3


def world(seed):
    rng = np.random.default_rng([seed, 1])
    clear, build = 1 + 8 * rng.random((4, 5)), 1 + 8 * rng.random((4, 5))
    absent = rng.permutation(4)                      # clearing crew i never worked with building crew absent[i]
    pairs = [(i, j) for i in range(4) for j in range(4)]
    seen = np.array([p for p in pairs if absent[p[0]] != p[1]])
    new = np.array([p for p in pairs if absent[p[0]] == p[1]])
    return rng, clear, build, seen, new


def evenings(rng, clear, build, pairs, n):
    k = rng.integers(len(pairs), size=n)
    truth = clear[pairs[k, 0]] + build[pairs[k, 1]]
    return truth, truth + NOISE * rng.normal(size=truth.shape)


def past_loss(shelf, y):
    """Average over past evenings of the squared distance (summed over five timings) to the closest pair on the shelf."""
    return float(((y[:, None] - shelf[None]) ** 2).sum(-1).min(1).mean())


def learn(y, rng, starts, sweeps=40):
    """Alternate: give every row of y its closest pair; refit the 4 + 4 curves by least squares. All starts side by side.
    Returns, per start, the 16 pair curves [starts, 16, 5]."""
    n = len(y)
    clear = y[rng.integers(n, size=(starts, 4))] / 2 + rng.normal(size=(starts, 4, 5))
    build = y[rng.integers(n, size=(starts, 4))] / 2 + rng.normal(size=(starts, 4, 5))
    rows = np.arange(n)
    for _ in range(sweeps):
        shelf = (clear[:, :, None] + build[:, None]).reshape(starts, 16, 5)
        k = ((y[None, :, None] - shelf[:, None]) ** 2).sum(-1).argmin(2)             # starts, n
        x = np.zeros((starts, n, 8))
        x[np.arange(starts)[:, None], rows[None], k // 4] = 1
        x[np.arange(starts)[:, None], rows[None], 4 + k % 4] = 1
        xt = x.transpose(0, 2, 1)
        w = np.linalg.solve(xt @ x + 1e-3 * np.eye(8), xt @ (y - 10)[None])
        clear, build = w[:, :4] + 5, w[:, 4:] + 5
    return (clear[:, :, None] + build[:, None]).reshape(starts, 16, 5)


def groups(y, radius=2.0):
    """Evenings closer than `radius` minutes (root of the summed squares) to the first member join its group."""
    first, members = [], []
    for v in y:
        for c in range(len(first)):
            if ((first[c] - v) ** 2).sum() < radius ** 2:
                members[c].append(v)
                break
        else:
            first.append(v)
            members.append([v])
    return np.array([np.mean(g, 0) for g in members])


def choose(shelf, y, k):
    """Weigh the pairs on the shelf by how well they fit the first k timings; forecast all five."""
    e = ((y[:, None, :k] - shelf[None, :, :k]) ** 2).sum(-1)
    w = np.exp(-(e - e.min(1, keepdims=True)) / (2 * NOISE ** 2))
    return (w / w.sum(1, keepdims=True)) @ shelf


def run(seed):
    rng, clear, build, seen, new = world(seed)
    _, y = evenings(rng, clear, build, seen, 200)
    true = (clear[:, None] + build[None]).reshape(16, 5)
    plain = learn(y, rng, 40)
    plain_losses = [past_loss(s, y) for s in plain]
    plain_best = plain[int(np.argmin(plain_losses))]
    centres = groups(y)
    grouped = learn(centres, rng, 300)
    grouped_losses = [past_loss(s, y) for s in grouped]
    grouped_best = grouped[int(np.argmin(grouped_losses))]
    mean, cov = y.mean(0), np.cov(y.T)
    out = {"seed": seed, "groups": len(centres), "past loss": {"true shelf": past_loss(true, y), "shelf, 40 plain starts": min(plain_losses), "shelf, evenings grouped first": min(grouped_losses)},
           "plain starts at the true loss": int(sum(v < 0.6 for v in plain_losses)), "miss": {}}
    for where, pairs in (("new", new), ("seen", seen)):
        truth, timed = evenings(rng, clear, build, pairs, 400)
        for k in (1, 2, 3):
            near = y[((timed[:, None, :k] - y[None, :, :k]) ** 2).sum(-1).argmin(1)]
            bell = mean + (timed[:, :k] - mean[:k]) @ np.linalg.solve(cov[:k, :k], cov[:k])
            arms = {"average of past evenings": np.broadcast_to(mean, truth.shape), "nearest past evening": near, "one bell from past evenings": bell,
                    "groups of past evenings": choose(centres, timed, k), "shelf, 40 plain starts": choose(plain_best, timed, k),
                    "shelf, evenings grouped first": choose(grouped_best, timed, k), "true shelf": choose(true, timed, k)}
            out["miss"][f"{where} {k}"] = {name: float(np.sqrt(((p - truth)[:, k:] ** 2).mean())) for name, p in arms.items()}
    return out


if __name__ == "__main__":
    first, count, path = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    rows = [run(first + i) for i in range(count)]
    json.dump({"worlds": rows, "processor seconds": round(time.process_time(), 1)}, open(path, "w", encoding="utf8", newline="\n"), indent=1)
    for r in rows:
        print(r["seed"], "past loss: true %.2f, plain %.2f, grouped %.2f | new pairs, 3 timings: plain %.2f grouped %.2f true %.2f" % (
            *r["past loss"].values(), *(r["miss"]["new 3"][k] for k in ("shelf, 40 plain starts", "shelf, evenings grouped first", "true shelf"))))
    print("processor s", round(time.process_time(), 1))
