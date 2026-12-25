"""One temperature, one amount, everything exact.

s: degrees above (+) or below (-) the wanted temperature.   Next s = 0.9 s + a.
Reward -(s^2 + 0.5 a^2), gamma = 0.9, starts +4 or -2 with equal chance, no end.
Policy: mu(s) = -k s, with one adjustable number k.
"""
import numpy as np

KEEP, EFFORT, GAMMA = 0.9, 0.5, 0.9
STARTS = (4.0, -2.0)


def cost_factor(k):
    """v(s) = -cost_factor * s^2"""
    return (1 + EFFORT * k * k) / (1 - GAMMA * (KEEP - k) ** 2)


def q(k, s, a):
    return -(s * s + EFFORT * a * a) - GAMMA * cost_factor(k) * (KEEP * s + a) ** 2


def slope_in_a(k, s, a):
    return -2 * EFFORT * a - 2 * GAMMA * cost_factor(k) * (KEEP * s + a)


def J(k):
    return -cost_factor(k) * np.mean(np.square(STARTS))


def walk(k, s, steps=300):
    """Rows of t, s, a, slope of q in a, slope of mu in k, fading weight."""
    rows = []
    for t in range(steps):
        a = -k * s
        rows.append((t, s, a, slope_in_a(k, s, a), -s, GAMMA**t))
        s = KEEP * s + a
    return np.array(rows)


def policy_gradient(k, starts=STARTS):
    """Sum over the journey: fading weight * slope of mu * slope of q."""
    return np.mean([(w[:, 5] * w[:, 4] * w[:, 3]).sum() for w in (walk(k, s) for s in starts)])


def one_setting(theta, weight):
    """The policy a = theta in every state. Slope of J with some weight for step t."""
    def slope_q(s, h=1e-4):
        def value(a):
            total, fade, x = -(s * s + EFFORT * a * a), GAMMA, KEEP * s + a
            for _ in range(300):
                total += fade * -(x * x + EFFORT * theta * theta)
                x, fade = KEEP * x + theta, fade * GAMMA
            return total
        return (value(theta + h) - value(theta - h)) / (2 * h)
    if weight == "even states":
        return np.mean([slope_q(s) for s in np.linspace(-4, 4, 81)])
    total = 0.0
    for s, chance in ((4.0, 0.8), (-2.0, 0.2)):
        for t in range(150 if weight == "fading" else 20):
            total += chance * (GAMMA**t if weight == "fading" else 1.0) * slope_q(s)
            s = KEEP * s + theta
    return total


def one_setting_J(theta):
    total = 0.0
    for s, chance in ((4.0, 0.8), (-2.0, 0.2)):
        for t in range(300):
            total -= chance * GAMMA**t * (s * s + EFFORT * theta * theta)
            s = KEEP * s + theta
    return total


def root(f, lo=-2.0, hi=0.5):
    for _ in range(50):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) > 0 else (lo, mid)
    return (lo + hi) / 2


def delay_runs(actor_step, actor_every=1, updates=3000, critic_step=0.3, seed=0):
    """A critic with three numbers learns from all data at once, while the actor climbs it."""
    rng = np.random.default_rng(seed)
    s = rng.normal(0, 2, 4000)
    a = -0.2 * s + rng.normal(size=4000)
    features = np.c_[s * s, s * a, a * a]
    reward, after = -(s * s + EFFORT * a * a), (KEEP * s + a) ** 2
    M, b = features.T @ features / 4000, features.T @ reward / 4000
    carry, scale = (features * after[:, None]).mean(0), 1 / np.diag(M)
    w, k, ks = np.zeros(3), 0.0, [0.0]
    for n in range(1, updates + 1):
        next_value = w @ [1, -k, k * k]                       # value of the next state, per s^2
        w = w + critic_step * scale * (b + GAMMA * next_value * carry - M @ w)
        if n % actor_every == 0:
            k += actor_step * 4 * (-w[1] + 2 * w[2] * k)      # 4 = average s^2
        ks.append(k)
        if abs(k) > 1e3:
            break
    return np.array(ks)


if __name__ == "__main__":
    print("k       J        slope (theorem)  slope (finite difference)")
    best = root(lambda k: policy_gradient(k), 0.0, 1.2)
    for k in (0.0, 0.2, 0.4, best, 0.8):
        print(f"{k:.3f} {J(k):8.3f} {policy_gradient(k):12.3f} {(J(k + 1e-5) - J(k - 1e-5)) / 2e-5:17.3f}")

    print("\nk = 0.2 from s = 4")
    for t, s, a, dq, dmu, fade in walk(0.2, 4.0)[:3]:
        print(f"  step {t:.0f}: s {s:5.2f}  a {a:6.3f}  slope of q {dq:7.3f}  slope of mu {dmu:5.2f}  "
              f"weight {fade:.2f}  product {fade * dq * dmu:6.2f}")
    print(f"  whole journey {policy_gradient(0.2, [4.0]):.2f}, average over both starts {policy_gradient(0.2):.2f}")

    print("\nthree features s^2, s a, a^2 of 200 steps: smallest singular value")
    rng = np.random.default_rng(0)
    s = rng.normal(0, 2, 200)
    for spread in (0.0, 0.01, 0.1, 0.5):
        a = -0.2 * s + spread * rng.normal(size=200)
        F = np.c_[s * s, s * a, a * a]
        print(f"  noise {spread:4.2f}: rank {np.linalg.matrix_rank(F)}, "
              f"{np.linalg.svd(F / np.sqrt(200))[1][-1]:.4f}")

    print("\nslope at s = 4, k = 0.2 from one random draw: spread of the estimate")
    mu, exact, xi = -0.8, slope_in_a(0.2, 4.0, -0.8), rng.normal(size=1_000_000)
    print(f"  exact {exact:.3f}")
    for sigma in (1.0, 0.1, 0.01):
        value = q(0.2, 4.0, mu + sigma * xi)
        plain, less = value * xi / sigma, (value - q(0.2, 4.0, mu)) * xi / sigma
        print(f"  sigma {sigma:4.2f}: score times q {plain.std():7.1f}   minus q(mu) {less.std():5.1f}   critic's slope 0.0")
    for m in (1, 4, 10, 50):
        xi = rng.normal(size=(200_000, m))
        gain = (q(0.2, 4.0, mu + 0.1 * xi) - q(0.2, 4.0, mu)).mean(1)
        e = gain * xi[:, 0] / 0.1
        print(f"  {m:2d} equal rooms, sigma 0.1, minus q(mu): spread / slope {e.std() / abs(exact / m):.1f}")

    print("\none setting for every temperature, starts +4 (chance 0.8) and -2 (0.2)")
    print(f"  do nothing: J {one_setting_J(0.0):.2f}")
    for weight in ("fading", "no fading, 20 steps", "even states"):
        theta = root(lambda x: one_setting(x, weight))
        print(f"  states weighted by {weight:20s} rest at {theta:6.3f}, J {one_setting_J(theta):.2f}")

    print("\nactor starts at k = 0 with an unfinished critic: lowest k, last k")
    for step in (0.05, 0.2):
        for name, args in (("every update", (step,)), ("every 2nd", (step, 2)), ("every 5th", (step, 5)),
                           ("half the step", (step / 2,)), ("a fifth", (step / 5,))):
            ks = delay_runs(*args)
            end = "blew up" if abs(ks[-1]) > 1e3 else f"{ks[-1]:.3f}"
            low = "" if end == "blew up" else f"{ks.min():.2f}"
            print(f"  actor step {step:.2f}, {name:13s} {low:>6s}  {end}")
