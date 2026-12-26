"""When half the people are runners, the best rule is no longer a straight line.

python beyond_a_line.py walkers 1000     (world, number of past people)
python beyond_a_line.py runners 20|100|1000
Each call makes 20 runs side by side and writes runs/<world>-<people>.json.
python beyond_a_line.py report           reads those files.
"""
import json
import os
import sys

os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
import torch
from scipy.stats import norm

from two_loops import interval
from walkers import MU, RUNNER_MU, SIGMA, SIGMA_TASK, draw_people

torch.set_num_threads(1)
SEEDS = range(9300, 9320)
UNITS, RATES, STEPS, CHECK = 8, (0.003, 0.01, 0.03), 2000, 25
S2 = SIGMA**2 / 2                       # variance of the mean of two walks around the person's pace
W = SIGMA_TASK**2 / (SIGMA_TASK**2 + S2)


def best_curve(m, runners, gap_centre=RUNNER_MU):
    """Expected typical pace of a person whose two walks average m, and the chance that they walk."""
    walker = MU + W * (m - MU)
    if not runners:
        return walker, np.ones_like(m)
    spread = np.sqrt(SIGMA_TASK**2 + S2)
    a, b = norm.pdf(m, MU, spread), norm.pdf(m, gap_centre, spread)
    p = a / (a + b)
    return p * walker + (1 - p) * (gap_centre + W * (m - gap_centre)), p


class Exact:
    """Avoidable error of any rule of two walks, by summing over a fine grid of both walks."""

    def __init__(self, runners):
        self.runners = runners
        g = np.linspace(-14, 32, 185)
        self.y1, self.y2 = np.meshgrid(g, g, indexing="ij")
        self.m, spread = (self.y1 + self.y2) / 2, np.sqrt(SIGMA_TASK**2 + S2)
        other = RUNNER_MU if runners else MU
        self.weight = 0.5 * (norm.pdf(self.m, MU, spread) + norm.pdf(self.m, other, spread))
        self.weight *= norm.pdf(self.y1 - self.y2, 0, SIGMA * np.sqrt(2)) * (g[1] - g[0]) ** 2
        self.curve, p = best_curve(self.m, runners)
        self.best = ((W * S2 + p * (1 - p) * ((1 - W) * (MU - other)) ** 2) * self.weight).sum()

    def error(self, answers):
        return float(self.best + ((answers - self.curve) ** 2 * self.weight).sum())

    def best_line(self):
        between = SIGMA_TASK**2 + (0.25 * (MU - RUNNER_MU) ** 2 if self.runners else 0)
        return between / (between + S2) * S2, between / (between + S2)


def start_well(m, later):
    """theta and alpha with the smallest outer loss; outer steps end in the same place (test_meta_problem.py)."""
    alpha, height = np.polyfit(m, later, 1)
    return height / (1 - alpha), alpha


def look_up(m, later, x, width):
    """Average the later walks of past people whose two walks had a similar mean."""
    w = -0.5 * ((x[:, None] - m) / width) ** 2
    w = np.exp(w - w.max(axis=1, keepdims=True))
    return (w @ later) / w.sum(axis=1)


def choose_width(m, later, widths=(0.15, 0.25, 0.4, 0.6, 0.9, 1.3, 2.0, 3.0)):
    """Leave one person out."""
    losses = []
    for width in widths:
        w = np.exp(-0.5 * ((m[:, None] - m) / width) ** 2)
        np.fill_diagonal(w, 0)
        total = w.sum(axis=1)
        guess = np.where(total > 1e-12, (w @ later) / np.maximum(total, 1e-12), later.mean())
        losses.append(((guess - later) ** 2).mean())
    return widths[int(np.argmin(losses))]


def read_walks(net, walks):
    """A small recurrent network: the state h is what it remembers of the person. walks: (runs, people, 2)."""
    h = torch.zeros(*walks.shape[:2], UNITS, dtype=torch.float64)
    for k in range(walks.shape[2]):
        h = torch.tanh(walks[:, :, k:k + 1] * net["read"] + h @ net["keep"] + net["shift"])
    return (h @ net["out"]).squeeze(-1) + net["base"]


def remember(support, later, exact):
    """20 runs x 3 step sizes side by side. A fifth of the past people chooses step size and number of steps."""
    runs, people = later.shape
    centre, scale = later.mean(axis=1, keepdims=True), support.std(axis=(1, 2)).reshape(-1, 1)
    x = (support - centre[:, :, None]) / scale[:, :, None]
    y = (later - centre) / scale
    many = len(RATES)
    big = lambda a: torch.tensor(np.repeat(a, many, axis=0))
    x, y, cut = big(x), big(y), int(0.8 * people)
    start = []
    for seed in SEEDS:                      # every run has its own starting weights, equal for the three step sizes
        rng = np.random.default_rng([seed, 1])
        start.append([rng.normal(0, 0.2, s) for s in ((1, UNITS), (UNITS, UNITS), (1, UNITS), (UNITS, 1), (1,))])
    names = ("read", "keep", "shift", "out", "base")
    net = {n: torch.tensor(np.repeat(np.stack([s[i] for s in start]), many, axis=0), requires_grad=True) for i, n in enumerate(names)}
    rate = torch.tensor(np.tile(RATES, runs))
    first = {n: torch.zeros_like(p) for n, p in net.items()}
    second = {n: torch.zeros_like(p) for n, p in net.items()}
    best_loss, best_step = torch.full((runs * many,), np.inf, dtype=torch.float64), torch.zeros(runs * many)
    kept = {n: p.detach().clone() for n, p in net.items()}
    untrained = {n: p.detach().clone() for n, p in net.items()}
    for step in range(1, STEPS + 1):
        loss = ((read_walks(net, x[:, :cut]) - y[:, :cut]) ** 2).mean(1)
        slopes = torch.autograd.grad(loss.sum(), list(net.values()))
        with torch.no_grad():               # Adam, with its own step size for each copy
            for (n, p), g in zip(net.items(), slopes):
                shape = (-1,) + (1,) * (p.dim() - 1)
                first[n].mul_(0.9).add_(g, alpha=0.1)
                second[n].mul_(0.999).add_(g * g, alpha=0.001)
                p -= rate.view(shape) * (first[n] / (1 - 0.9**step)) / ((second[n] / (1 - 0.999**step)).sqrt() + 1e-8)
            if step % CHECK == 0:
                held = ((read_walks(net, x[:, cut:]) - y[:, cut:]) ** 2).mean(1)
                better = held < best_loss
                best_loss = torch.where(better, held, best_loss)
                best_step[better] = step
                for n, p in net.items():
                    kept[n][better] = p[better]
    winner = best_loss.view(runs, many).argmin(1).numpy() + many * np.arange(runs)

    def score(params):
        out = []
        grid = np.stack([exact.y1.ravel(), exact.y2.ravel()], 1)
        for r in range(runs):
            one = {n: p[winner[r]:winner[r] + 1] for n, p in params.items()}
            with torch.no_grad():
                answer = read_walks(one, torch.tensor((grid - centre[r]) / scale[r])[None]).numpy()
            out.append(exact.error((centre[r] + scale[r] * answer).reshape(exact.y1.shape)))
        return out
    return score(kept), score(untrained), [RATES[i % many] for i in winner], [int(best_step[i]) for i in winner]


def run(world, n_tasks):
    runners = world == "runners"
    exact = Exact(runners)
    people = [draw_people(np.random.default_rng(seed), n_tasks, runners=runners) for seed in SEEDS]
    support = np.stack([p[1] for p in people])
    later = np.stack([p[2].mean(axis=1) for p in people])
    rows = []
    fine = np.linspace(-14, 32, 1841)
    for r, seed in enumerate(SEEDS):
        m = support[r].mean(axis=1)
        theta, alpha = start_well(m, later[r])
        width = choose_width(m, later[r])
        looked = np.interp(exact.m, fine, look_up(m, later[r], fine, width))
        everyone = np.concatenate([support[r], people[r][2]], axis=1).mean()
        rows.append({"seed": seed, "start_well": exact.error((1 - alpha) * theta + alpha * exact.m), "theta": theta, "alpha": alpha,
                     "look_up": exact.error(looked), "width": width, "everyone": exact.error(0 * exact.m + everyone)})
    trained, untrained, rates, steps = remember(support, later, exact)
    for row, a, b, c, d in zip(rows, trained, untrained, rates, steps):
        row.update(remember=a, untrained=b, rate=c, steps=d)
    os.makedirs("runs", exist_ok=True)
    with open(f"runs/{world}-{n_tasks}.json", "w", encoding="utf8", newline="\n") as f:
        json.dump(rows, f, indent=1)
    print(world, n_tasks, "done")


def report():
    for world, n_tasks in (("walkers", 1000), ("runners", 20), ("runners", 100), ("runners", 1000)):
        exact = Exact(world == "runners")
        with open(f"runs/{world}-{n_tasks}.json", encoding="utf8") as f:
            rows = json.load(f)
        get = lambda name: np.array([r[name] for r in rows])
        line = exact.best_line()
        print(f"\n{world}, {n_tasks} past people: best rule {exact.best:.3f}, best line {line[0]:.3f} (slope {line[1]:.3f}), "
              f"person alone {exact.error(exact.m):.3f}")
        for name in ("start_well", "remember", "look_up", "untrained", "everyone"):
            v = get(name)
            print(f"  {name:10s} median {np.median(v):6.3f}, from {v.min():6.3f} to {v.max():6.3f}, worse than alone in {(v > 4.5).sum()} of 20")
        for other in ("remember", "look_up"):
            d = get("start_well") - get(other)
            picks = np.random.default_rng(2).integers(0, 20, (10_000, 20))
            low, high = np.quantile(np.median(d[picks], axis=1), [0.025, 0.975])
            print(f"  start_well minus {other}: median {np.median(d):.3f} [{low:.3f}, {high:.3f}], {other} ahead in {(d > 0).sum()} of 20")
        edge = [(r["rate"], r["steps"]) for r in rows]
        print("  network: step sizes chosen", {x: sum(e[0] == x for e in edge) for x in RATES}, "steps", min(e[1] for e in edge), "to", max(e[1] for e in edge),
              "; widths", {float(x): int((get("width") == x).sum()) for x in np.unique(get("width"))})


if __name__ == "__main__":
    report() if sys.argv[1] == "report" else run(sys.argv[1], int(sys.argv[2]))
