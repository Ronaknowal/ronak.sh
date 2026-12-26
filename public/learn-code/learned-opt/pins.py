"""Turning pins: exact expected errors, no sampling except in the last table.

String i: sharpness h, error e, A = expected squared error, n = variance of the noise in the slope that is heard.
One turn with step a: A becomes (1 - a h)^2 A + a^2 n. Score: sum of h A / 2.
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"): os.environ.setdefault(name, "1")
import json, sys, time
import numpy as np
from scipy.optimize import minimize

H, NOISE, START = np.array([1., .05]), np.array([.2, .01]), np.array([1., 20.])      # one sharp string, one sluggish string


def score(A, h=H): return (h * A).sum(-1) / 2


def turns(steps, h=H, n=NOISE, A=START):
    """A before the first turn and after every turn."""
    path = [np.array(A, float)]
    for a in steps: path.append((1 - a * h) ** 2 * path[-1] + a * a * n)
    return np.array(path)


def greedy(J, h=H, n=NOISE, A=START):
    """Every turn takes the step that is best for the very next score."""
    steps = []
    for _ in range(J):
        a = (h * h * A).sum() / (h ** 3 * A + h * n).sum(); steps.append(a); A = (1 - a * h) ** 2 * A + a * a * n
    return np.array(steps)


def fixed(J, h=H, n=NOISE, A=START):
    """Best single step for the score after J turns, from a fine list."""
    a = np.exp(np.linspace(np.log(1e-4), np.log(1.99 / h.max()), 6000))[:, None]; B = np.repeat(np.array(A, float)[None], len(a), 0)
    for _ in range(J): B = (1 - a * h) ** 2 * B + a * a * n
    s = score(B, h); return float(a[s.argmin(), 0]), float(s.min())


def schedule(J, h=H, n=NOISE, A=START, top=1.9):
    """Best sequence of J steps for the score after J turns; no step above `top`."""
    def value(u):
        a = np.exp(u); P = turns(a, h, n, A); lam, g = h / 2, np.zeros(J)
        for t in range(J - 1, -1, -1):
            g[t] = (lam * (-2 * h * (1 - a[t] * h) * P[t] + 2 * a[t] * n)).sum(); lam = lam * (1 - a[t] * h) ** 2
        s = score(P[-1], h); return np.log(s), g * a / s
    runs = [minimize(value, np.full(J, np.log(s)), jac=True, method="L-BFGS-B", bounds=[(-12, np.log(top))] * J, options=dict(maxiter=4000, maxfun=8000)) for s in (.05, .3, .9)]
    return np.exp(min(runs, key=lambda r: r.fun).x)


def rest(W, J=200):
    """Learn one step in windows of W turns, each window starting from a held state: where does the learning stop?"""
    def slope(u, d=1e-5):
        P = turns([np.exp(u)] * J)
        return sum((score(turns([np.exp(u + d)] * W, A=P[k])[1:]).sum() - score(turns([np.exp(u - d)] * W, A=P[k])[1:]).sum()) / (2 * d) for k in range(0, J, W))
    lo, hi = np.log(.05), np.log(1.5)
    for _ in range(34):
        mid = (lo + hi) / 2; lo, hi = (mid, hi) if slope(mid) < 0 else (lo, mid)
    a = float(np.exp(lo)); return a, float(score(turns([a] * J)[1:]).mean())


def estimates(W, seed, pairs=20000, J=200, s=.1, u=np.log(.05)):
    """Slope in the log of the step from mirrored pairs, cut in windows of W turns: truncated and persistent."""
    def roll(v, A):
        a, total = np.exp(v)[:, None], 0
        for _ in range(W): A = (1 - a * H) ** 2 * A + a * a * NOISE; total = total + score(A)
        return total, A
    rng = np.random.default_rng(seed); held = up = down = np.tile(START, (pairs, 1)); xi = trunc = pers = 0
    for _ in range(J // W):
        eps = rng.normal(0, s, pairs); xi = xi + eps
        a, b = roll(u + eps, held)[0], roll(u - eps, held)[0]; trunc = trunc + (a - b) * eps
        (a, up), (b, down) = roll(u + eps, up), roll(u - eps, down); pers = pers + (a - b) * xi
        held = roll(np.full(pairs, u), held)[1]
    k = 2 * s * s * J; return [float(v) for v in ((trunc / k).mean(), (trunc / k).std(), (pers / k).mean(), (pers / k).std())]


def smoothed(J=200, s=.1, u=np.log(.05)):
    z, w = np.polynomial.hermite_e.hermegauss(60)
    return float((w * z * [score(turns([np.exp(u + s * q)] * J)[1:]).mean() for q in z]).sum() / w.sum() / s)


def tune_end(a, J, w=-1.2):
    """Plain steps on the curve (w - 4)(w - 3) w^2; returns the height where they end."""
    for _ in range(J): w -= a * (4 * w ** 3 - 21 * w * w + 24 * w)
    return (w - 4) * (w - 3) * w * w


if __name__ == "__main__":
    out = {"fixed": {}, "schedule": {}, "greedy": {}, "equal": {}}
    print("start", score(START)); print("judged after J: best single step, its score, its score after 200")
    for J in (1, 5, 20, 50, 200):
        a, s = fixed(J); f = float(score(turns([a] * 200)[-1])); out["fixed"][J] = [a, s, f]; print(f"  {J:4d} {a:.3f} {s:.4f} {f:.4f}")
    print("one step per turn: best sequence, greedy, best single step")
    for J in (5, 20, 50, 200):
        b, g = schedule(J), greedy(J); out["schedule"][J] = [float(score(turns(b)[-1])), b.tolist()]; out["greedy"][J] = float(score(turns(g)[-1]))
        print(f"  {J:4d} {out['schedule'][J][0]:.4f} {out['greedy'][J]:.4f} {fixed(J)[1]:.4f}   turn 6: best {b[min(5, J - 1)]:.3f} greedy {g[min(5, J - 1)]:.3f}")
    print("control, equal sharpness: best sequence, greedy, best single step")
    one = np.ones(2)
    for name, n, A in (("same start and noise", np.array([.2, .2]), np.array([1., 1.])), ("other start and noise", np.array([.05, .35]), np.array([.2, 1.8]))):
        for J in (5, 20, 50):
            row = [float(score(turns(schedule(J, one, n, A), one, n, A)[-1], one)), float(score(turns(greedy(J, one, n, A), one, n, A)[-1], one)), fixed(J, one, n, A)[1]]
            out["equal"][f"{name}, {J}"] = row; print(f"  {name:22s} {J:4d}", *(f"{v:.6f}" for v in row))
    zero = np.zeros(2); out["no noise"] = {"steps 1 and 20": float(score(turns([1., 20.], n=zero)[-1])), **{J: float(score(turns(greedy(J, n=zero), n=zero)[-1])) for J in (2, 5, 20)}}
    print("no noise: steps 1 and 20 leave", out["no noise"]["steps 1 and 20"], "; greedy after 2, 5, 20 turns", *(f"{out['no noise'][J]:.2g}" for J in (2, 5, 20)))
    print("learning one step in windows, mean score over 200 turns: window, step, score"); out["rest"] = {W: rest(W) for W in (1, 5, 10, 20, 50, 100, 200)}
    for W, (a, s) in out["rest"].items(): print(f"  {W:4d} {a:.3f} {s:.4f}")
    print("slope at step .05, smoothed", f"{smoothed():.4f}", "; window: truncated mean and spread, persistent mean and spread; two seeds"); out["smoothed"] = smoothed(); out["estimates"] = {W: [estimates(W, q) for q in (31, 32)] for W in (200, 50, 10, 1)}
    for W, rows in out["estimates"].items(): print(f"  {W:4d}", " | ".join(" ".join(f"{v:7.4f}" for v in r) for r in rows))
    print("a product of factors: sharpness 2.2, step 1, slope of the end error in the step", *(f"after {J}: {2.2 * J * 1.2 ** (J - 1):.0f}" for J in (10, 50)))
    a = np.linspace(.03, .06, 6001)
    for J in (5, 20, 100):
        v = np.array([tune_end(q, J) for q in a]); d = abs(np.diff(v)); print(f"two valleys, {J} turns: largest change between neighbouring steps {d.max():.3f} near {a[d.argmax()]:.4f}, ends between {v.min():.2f} and {v.max():.2f}")
    if "save" in sys.argv: json.dump(out, open("runs/pins.json", "w"))
    print(f"cpu {time.process_time():.1f} s", file=sys.stderr)
