"""System identification: find the settings that explain one recording of 4 seconds.

python fit.py    prints the twins, delay against lag, and a recording from a machine that sticks
"""
import numpy as np

from slide import DELTA_T, STEPS, NOISE, play

DELAYS, LAGS = range(6), np.geomspace(0.02, 0.5, 25)


def test_pushes(rng, largest=0.5):
    """Eight random pushes, each held for 5 steps."""
    return np.repeat(rng.uniform(-largest, largest, 8), 5)


def record(machine, pushes, rng, noise=NOISE):
    """Distances of one tray that starts at 0, seen through the sensor."""
    one = {k: np.atleast_1d(v) for k, v in machine.items()}
    path, _ = play(lambda t, look: np.full(1, pushes[t]), one, np.zeros(1), rng, noise=0.0)
    return path[:, 0] + noise * rng.standard_normal(STEPS + 1)


def fit(seen, pushes):
    """Try every delay and lag time; the best start and strength follow by least squares."""
    best = None
    for delay in DELAYS:
        for lag in LAGS:
            unit = dict(strength=1.0, delay=delay, lag=lag, stick=0.0)
            curve = record(unit, pushes, np.random.default_rng(0), noise=0.0)
            A = np.stack([curve, np.ones_like(curve)], 1)
            answer = np.linalg.lstsq(A, seen, rcond=None)[0]
            miss = float(np.sqrt(np.mean((A @ answer - seen) ** 2)))
            if answer[0] > 0 and (best is None or miss < best["miss"]):
                best = dict(strength=float(answer[0]), delay=delay, lag=float(lag), miss=miss)
    return best


def slide_from_parts(force, grease, mass, load=0.0):
    """force in N at full push, grease in N s/m, masses in kg."""
    return dict(strength=force / grease * 100 / 40, delay=0, lag=(mass + load) / grease, stick=0.0)


if __name__ == "__main__":
    from slide import draw_starts, good_trays, step_rule
    A, B = (8, 20, 1), (24, 60, 3)
    pushes = test_pushes(np.random.default_rng(1))
    clean = lambda m: record(m, pushes, np.random.default_rng(0), noise=0.0)
    print("Twins: machine A 8 N, 20 N s/m, 1 kg; machine B 24 N, 60 N s/m, 3 kg")
    print("load kg   lag A, B (s)   recordings differ by at most   good trays A, B (fast rule)   largest overshoot A, B")
    starts = np.concatenate([np.linspace(8, 30, 100), -np.linspace(8, 30, 100)])
    for load in (0, 2, 4, 6, 8):
        a, b = slide_from_parts(*A, load), slide_from_parts(*B, load)
        out = []
        for m in (a, b):
            each = {k: np.full(200, v) for k, v in m.items()}
            path, _ = play(step_rule(0.8), each, starts, np.random.default_rng(0), noise=0.0)
            out.append((good_trays(path).mean(), np.maximum(-path * np.sign(starts), 0).max()))
        print(f"{load:4d}     {a['lag']:.2f}, {b['lag']:.2f}      {np.abs(clean(a) - clean(b)).max():8.2f} cm"
              f"                    {out[0][0]:.0%}, {out[1][0]:.0%}                   {out[0][1]:.1f}, {out[1][1]:.1f} cm")

    print("\nDelay against lag time: true strength 1, delay 1, lag 0.15 s, noise 0.2 cm")
    true = dict(strength=1.0, delay=1, lag=0.15, stick=0.0)
    seen = record(true, pushes, np.random.default_rng(2), noise=0.2)
    for delay in range(4):
        rows = []
        for lag in LAGS:
            curve = record(dict(strength=1.0, delay=delay, lag=lag, stick=0.0), pushes, np.random.default_rng(0), noise=0.0)
            X = np.stack([curve, np.ones(STEPS + 1)], 1); s = np.linalg.lstsq(X, seen, rcond=None)[0]
            rows.append((np.sqrt(np.mean((X @ s - seen) ** 2)), s[0], lag))
        miss, s, lag = min(rows)
        print(f"  delay {delay}: best strength {s:.2f}, lag {lag:.3f} s, misses by {miss:.2f} cm")
    right = sum(fit(record(true, pushes, np.random.default_rng(100 + i), noise=0.2), pushes)["delay"] == 1 for i in range(100))
    print(f"  the right delay wins in {right} of 100 noisy recordings")

    print("\nA machine that sticks (5% of full force), fitted with an equation that knows no sticking")
    for name, stick in (("no sticking", 0.0), ("sticks", 0.05)):
        m = dict(strength=1.0, delay=1, lag=0.08, stick=stick)
        f = fit(record(m, pushes, np.random.default_rng(3)), pushes)
        print(f"  {name:12s} true 1.00, 1, 0.080   fitted {f['strength']:.2f}, {f['delay']}, {f['lag']:.3f}   misses by {f['miss']:.2f} cm")
