"""Population-based training in a noisy bowl, against searches that spend the same number of steps."""
import json, sys
import numpy as np

LEARNERS, STEPS, EVERY, REPEATS = 8, 200, 10, 400
BOWLS = {"A": ([1, .1], 1.), "B": ([1, 1], 1.), "C": ([1, .02], .3), "D": ([1, 1], .1)}
GRID = [.003, .01, .02, .03, .05, .1, .2, .3]


def loss(x, curve):
    return .5 * (curve * x * x).sum(-1)


def descend(x, step, curve, noise, rng):
    """One step down a slope that is read with noise."""
    return x - np.asarray(step)[..., None] * (curve * x + noise * rng.normal(size=x.shape))


def population(step, curve, noise, rng, copy_weights=True, copy_settings=True, change=True):
    """Every EVERY steps the two worst learners copy one of the two best. Returns the learners and their step sizes over time.
    The history of a copy is the history of the learner it was copied from."""
    n = step.shape[1]; x = np.ones((len(step), n, len(curve))); step = step.copy(); history = np.zeros((len(step), n, STEPS)); rows = np.arange(len(step))
    for t in range(STEPS):
        x = descend(x, step, curve, noise, rng); history[..., t] = step
        if copy_weights and (t + 1) % EVERY == 0 and t + 1 < STEPS:
            order = np.argsort(loss(x, curve), 1)
            for worst in (order[:, -1], order[:, -2]):
                best = order[rows, rng.integers(0, 2, len(step))]
                x[rows, worst], history[rows, worst] = x[rows, best], history[rows, best]
                if copy_settings: step[rows, worst] = step[rows, best]
                if change: step[rows, worst] = (step[rows, worst] * np.where(rng.random(len(step)) < .5, .8, 1.25)).clip(1e-5, 1)
    return x, history


def run(schedule, runs, curve, noise, rng):
    """Follow given step sizes (repeats, STEPS) from the start, `runs` times for each repeat."""
    x = np.ones((len(schedule), runs, len(curve)))
    for t in range(STEPS): x = descend(x, np.repeat(schedule[:, t:t + 1], runs, 1), curve, noise, rng)
    return loss(x, curve)


def compare(curve, noise, seed=1000):
    curve = np.array(curve, float); shape = (REPEATS, LEARNERS); rows = np.arange(REPEATS)
    spread = lambda rng: np.exp(rng.uniform(np.log(1e-3), np.log(1), shape))       # step sizes from 0.001 to 1
    best_step = {}
    for copying in (True, False):                                                   # chosen on another seed
        score = [np.median(loss(population(np.full(shape, s), curve, noise, np.random.default_rng([1, k, copying]), copying, False, False)[0], curve).min(1)) for k, s in enumerate(GRID)]
        best_step[copying] = GRID[int(np.argmin(score))]
        print(f"  one fixed step, copying {copying}: medians on the tuning seed", dict(zip(GRID, np.round(score, 5).tolist())))
    out, rng = {}, np.random.default_rng(seed)
    def arm(label, step, *how):
        x, history = population(step, curve, noise, rng, *how); z = loss(x, curve); out[label] = z.min(1)
        return history[rows, z.argmin(1)]
    searched = arm("random search, one step size each", spread(rng), False)
    a, c = spread(rng), np.exp(rng.uniform(0, np.log(1000), shape)); x = np.ones(shape + (len(curve),))
    for t in range(STEPS): x = descend(x, a * c ** (-t / (STEPS - 1)), curve, noise, rng)
    out["random search, falling schedules"] = loss(x, curve).min(1)
    found = arm("population-based training", spread(rng))
    arm(f"copy weights, one step for all ({best_step[True]:g})", np.full(shape, best_step[True]), True, False, False)
    arm("copy weights, own fixed steps", spread(rng), True, False, False)
    arm("copy weights and steps, no change", spread(rng), True, True, False)
    arm(f"no copying, one step for all ({best_step[False]:g})", np.full(shape, best_step[False]), False)
    out["found schedule, one fresh run"] = run(found, 1, curve, noise, rng)[:, 0]
    out["found schedule, best of 8 fresh runs"] = run(found, LEARNERS, curve, noise, rng).min(1)
    out["winner of random search, run again"] = run(searched, 1, curve, noise, rng)[:, 0]
    return out, found


def toy(copy_weights, copy_settings, change, seed, steps=200, every=4, rate=.02):
    """The paper's example: climb 1.2 - x0^2 - x1^2 while each of two workers sees only one of the two terms."""
    rng = np.random.default_rng(seed); x = np.full((2, 2), .9); h = np.eye(2)
    for t in range(1, steps + 1):
        x = x - rate * 2 * h * x
        if t % every == 0:
            worse = (1.2 - (x ** 2).sum(1)).argmin(); better = 1 - worse
            if copy_weights: x[worse] = x[better]
            if copy_settings: h[worse] = h[better]
            if change: h[worse] = np.clip(h[worse] + rng.normal(0, .1, 2), 0, 1)
    return (1.2 - (x ** 2).sum(1)).max()


if __name__ == "__main__":
    saved, rng = {}, np.random.default_rng(0)
    for key, (curve, noise) in BOWLS.items():
        print(f"Bowl {key}: curvatures {curve}, noise {noise:g}. Loss at the end, {REPEATS} repeats: median (quartiles)")
        out, found = compare(curve, noise)
        for label, v in out.items():
            q = np.percentile(v, [25, 50, 75]); print(f"  {label:42s} {q[1]:.5f} ({q[0]:.5f}, {q[2]:.5f})")
        names = list(out); pbt, one = out[names[2]], out[names[3]]
        pick = lambda v: np.median(v[rng.integers(0, REPEATS, (10000, REPEATS))], 1)
        lo, hi = np.percentile(pick(pbt) - pick(one), [2.5, 97.5])
        print(f"  median of population-based training minus median of copying with one step: {np.median(pbt) - np.median(one):+.5f}, 95% interval {lo:+.5f} to {hi:+.5f}")
        again = np.random.default_rng(1)
        for label, i, j in (("copying with own fixed steps minus population-based training", 4, 2), ("random search minus population-based training", 0, 2),
                            ("random search minus best of 8 runs of the found schedule", 0, 8),
                            ("copying weights and steps without change minus population-based training", 5, 2),
                            ("no copying, one chosen step minus population-based training", 6, 2), ("falling schedules minus population-based training", 1, 2)):
            a, b = out[names[i]], out[names[j]]; draws = [np.median(v[again.integers(0, REPEATS, (10000, REPEATS))], 1) for v in (a, b)]
            lo, hi = np.percentile(draws[0] - draws[1], [2.5, 97.5]); print(f"  medians, {label}: {np.median(a) - np.median(b):+.5f}, 95% interval {lo:+.5f} to {hi:+.5f}")
        steps = np.median(found, 0); print("  median step size of the winner at steps 1, 50, 100, 150, 200:", np.round(steps[[0, 49, 99, 149, 199]], 3).tolist())
        saved[key] = {label: [round(float(x), 6) for x in v] for label, v in out.items()}
    json.dump(saved, open("pbt.json", "w"))
    print("The paper's toy, best of two workers after 200 steps, 200 repeats: median (lowest, highest)")
    for how, label in (((0, 0, 0), "no copying"), ((1, 0, 0), "copy weights"), ((1, 1, 0), "copy weights and settings"), ((0, 0, 1), "change only"), ((1, 1, 1), "copy both and change")):
        v = [toy(*how, s) for s in range(200)]; print(f"  {label:28s}{np.median(v):.3f} ({min(v):.3f}, {max(v):.3f})")
