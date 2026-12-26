"""What the learned rows have to beat. python rivals.py PART [--towns 11 12 ...]

search : with --towns 906 907: the settings of linear CCA -> tried_rivals.json, chosen_rivals.json
final  : the given towns, hand rule and linear CCA -> measured.json
draw   : keeps the photographs for the next part in --folder
labels : training on the labels alone, search and given towns. Needs a graphics card

hand rule       nine numbers written down by somebody who knows how the houses are drawn (houses.py). No setting
linear CCA      weighted sums of pixels that two photographs of a house share most. Worked out directly, no steps
labels alone    the same encoder trained only on the 8 + 8 labelled houses, once with one photograph of each house
                and once with eight
"""
import argparse
import json
import pathlib
from functools import lru_cache

import numpy as np

from houses import Houses, measurements, town
from ssl_eval import few_label_probe
from score import draws_of, labels_of, scores, store

HERE = pathlib.Path(__file__).parent
RIDGES, DIRECTIONS = [.001, .01, .1, 1, 10], [4, 6, 8, 12, 16, 32, 64]
RATES, STEPS = [.0003, .001, .003, .01], [75, 150, 300, 600]
TUNING = [906, 907]


def fit_cca(pool, ridge):
    """ridge: share of the mean variance added to every direction. Returns mean and directions, best first."""
    houses, views, size = pool.shape
    x = pool.astype(float) - pool.mean((0, 1), dtype=float)
    flat, sums = x.reshape(-1, size), x.sum(1)
    within = flat.T @ flat
    one = within / (houses * views)                                             # covariance of one photograph
    between = (sums.T @ sums - within) / (houses * views * (views - 1))         # of two photographs of a house
    values, U = np.linalg.eigh(one + ridge * np.trace(one) / size * np.eye(size))
    whiten = U / np.sqrt(values)
    return pool.mean((0, 1), dtype=float), (whiten @ np.linalg.eigh(whiten.T @ between @ whiten)[1])[:, ::-1]


@lru_cache(maxsize=12)
def eight_photographs(number, folder=None):
    """Eight photographs of every labelled house; the first is the one that all other methods see."""
    file = folder and pathlib.Path(folder) / f"eight{number}.npy"
    if file and file.exists():
        return np.load(file)
    rng = np.random.default_rng([number, 6])
    some = Houses(1500, [number, 3])
    out = np.stack([town(number)["train"]["x"]] + [some.photograph(np.arange(1500), rng) for _ in range(7)], 1)
    if file:
        np.save(file, out)
    return out


def with_labels(x, y, asked, rates, seeds, steps, device):
    """One network for each row of y (networks x houses). x: networks x houses x photographs x 768. {steps: answers}"""
    import torch
    from networks import encode, start
    n, houses, views = x.shape[:3]
    x, y = torch.as_tensor(x, device=device), torch.as_tensor(y.astype(np.float32), device=device)
    rate = torch.tensor(rates, dtype=torch.float32, device=device)[:, None, None]
    w = [torch.cat(p).to(device) for p in zip(*[start(s)[:4] for s in seeds])] + [torch.zeros(n, 64, 1, device=device), torch.zeros(n, 1, 1, device=device)]
    w = [p.requires_grad_() for p in w]
    first, second = [torch.zeros_like(p) for p in w], [torch.zeros_like(p) for p in w]
    g, me, every, said = torch.Generator().manual_seed(0), torch.arange(n, device=device)[:, None], torch.arange(houses, device=device).expand(n, -1), {}
    for s in range(1, max(steps) + 1):                                           # all labelled houses in every step
        v = torch.randint(0, views, (n, houses), generator=g).to(device)
        score = (encode(x[me, every, v], w) @ w[4] + w[5])[..., 0]
        loss = torch.nn.functional.binary_cross_entropy_with_logits(score, y, reduction="none").mean(1).sum()
        with torch.no_grad():                                                     # Adam with decoupled decay
            for p, d, a, b in zip(w, torch.autograd.grad(loss, w), first, second):
                a.mul_(.9).add_(d, alpha=.1); b.mul_(.999).addcmul_(d, d, value=.001)
                p.sub_(rate * (a / (1 - .9 ** s) / ((b / (1 - .999 ** s)).sqrt() + 1e-8) + .01 * p))
            if s in steps:
                said[s] = [((encode(torch.as_tensor(asked[j], device=device)[None], [p[j:j + 1] for p in w[:4]]) @ w[4][j:j + 1] + w[5][j:j + 1])[0, :, 0] > 0).cpu().numpy() for j in range(n)]
    return said


@lru_cache(maxsize=12)
def seen(number, folder):
    """Photographs of the test houses from the folder that trainings.py draw filled, and the properties of both parts."""
    H, A = labels_of(number)
    return H, A, np.load(pathlib.Path(folder) / f"houses{number}.npz")["test"]


def labels_alone(jobs, draws, steps, folder, device="cuda", at_once=300):
    """jobs: (town, rate, photographs). Returns {job: {steps: share right}}, mean over the six questions and the draws."""
    rows = [(j, d, k) for j in jobs for k in range(6) for d in draws_of(seen(j[0], folder)[0], j[0], k)[:draws]]
    shots, right = {n: eight_photographs(n, folder) for n in {j[0] for j in jobs}}, {j: {s: [] for s in steps} for j in jobs}
    for views in (1, 8):
        some = [r for r in rows if r[0][2] == views]
        for i in range(0, len(some), at_once):
            part = some[i:i + at_once]
            said = with_labels(np.stack([shots[j[0]][d, :views] for j, d, _ in part]), np.stack([seen(j[0], folder)[0][d, k] for j, d, k in part]),
                               [seen(j[0], folder)[2] for j, _, _ in part], [j[1] for j, _, _ in part], [j[0] for j, _, _ in part], steps, device)
            for s in steps:
                for q, (j, _, k) in zip(said[s], part):
                    right[j][s].append(float((q == seen(j[0], folder)[1][:, k]).mean()))
    return {j: {s: float(np.mean(v)) for s, v in r.items()} for j, r in right.items()}


def few_only(a, b, number, labels):
    H, A = labels
    return float(np.mean([np.mean(few_label_probe(a, H[:, k], b, draws_of(H, number, k)) == A[:, k]) for k in range(6)]))


def keep(name, new):
    file = HERE / name
    old = json.loads(file.read_text()) if file.exists() else {}
    old.update(new); file.write_text(json.dumps(old, indent=0) + "\n", newline="\n")


def search(towns):
    tried = {}
    for number in towns:
        t = town(number); a, b, labels = t["train"]["x"], t["test"]["x"], (t["train"]["has"], t["test"]["has"])
        for ridge in RIDGES:
            mean, W = fit_cca(t["pool"], ridge)
            for n in DIRECTIONS:
                tried.setdefault(f"cca ridge {ridge:g} directions {n}", []).append(few_only((a - mean) @ W[:, :n], (b - mean) @ W[:, :n], number, labels))
        print(number, "done", flush=True)
    report(tried, ["cca"])


def report(tried, kinds):
    for k, v in tried.items():
        print(f"{k:50s} {np.mean(v):.3f}   {', '.join('%.3f' % u for u in v)}")
    keep("tried_rivals.json", {k: [round(u, 4) for u in v] for k, v in tried.items()})
    for kind in kinds:
        best = max((k for k in tried if k.startswith(kind)), key=lambda k: np.mean(tried[k]))
        print("chosen", best)
        keep("chosen_rivals.json", {kind: [float(v) for v in best.split() if v.replace(".", "").isdigit()]})


def final(towns):
    ridge, n = json.loads((HERE / "chosen_rivals.json").read_text())["cca"]; n = int(n)
    for number in towns:
        t = town(number); a, b, labels = t["train"]["x"], t["test"]["x"], (t["train"]["has"], t["test"]["has"])
        mean, W = fit_cca(t["pool"], ridge)
        new = {"hand rule": scores(measurements(a), measurements(b), number, labels),
               "linear CCA": scores((a - mean) @ W[:, :n], (b - mean) @ W[:, :n], number, labels)}
        store({f"town{number}_{k}": v for k, v in new.items()})
        print(number, {k: round(v["few"], 3) for k, v in new.items()}, flush=True)


def labels(towns, folder):
    """Search in towns 906 and 907 (3 draws), then the given towns with the best setting (10 draws)."""
    said = labels_alone([(n, r, v) for v in (1, 8) for r in RATES for n in TUNING], 3, STEPS, folder)
    report({f"labels photographs {v} rate {r:g} steps {s}": [said[n, r, v][s] for n in TUNING] for v in (1, 8) for r in RATES for s in STEPS}, ["labels photographs 1", "labels photographs 8"])
    c = json.loads((HERE / "chosen_rivals.json").read_text())
    for v in (1, 8):
        _, rate, steps = c[f"labels photographs {v}"]
        for j, r in labels_alone([(n, rate, v) for n in towns], 10, [int(steps)], folder).items():
            store({f"town{j[0]}_labels alone, {v} photograph{'s' * (v > 1)}": dict(few=r[int(steps)])})


def draw(towns, folder):
    for n in TUNING + list(towns):
        eight_photographs(n, folder); eight_photographs.cache_clear(); town.cache_clear()


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("part", choices=["search", "final", "draw", "labels"]); a.add_argument("--towns", type=int, nargs="+", default=list(range(11, 21)))
    a.add_argument("--folder", default="runs")
    a = a.parse_args()
    {"search": search, "final": final}[a.part](a.towns) if a.part in ("search", "final") else {"draw": draw, "labels": labels}[a.part](a.towns, a.folder)
