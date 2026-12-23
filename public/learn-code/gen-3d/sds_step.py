"""One score distillation step on a scene with one number, checked three ways.

The scene is a lamp and its only parameter is its brightness x; the renderer just shows x.
The critic's photos of lamps are a normal distribution with mean 1.5 and width 0.3."""
import numpy as np

M, S = 1.5, 0.3
rng = np.random.default_rng(0)


def guess(z, ab):
    """The best noise guess for noisy lamp photos at the level alpha_bar = ab."""
    return np.sqrt(1 - ab) * (z - np.sqrt(ab) * M) / (ab * S**2 + 1 - ab)


def kl(x, ab):
    """KL from the noised picture N(sqrt(ab) x, 1 - ab) to the noised photos."""
    a, b = 1 - ab, ab * S**2 + 1 - ab
    return 0.5 * (a / b + ab * (x - M) ** 2 / b - 1 - np.log(a / b))


x, ab, eps = 0.5, 0.64, 0.5
z = np.sqrt(ab) * x + np.sqrt(1 - ab) * eps
print(f"one draw: z = {z:.3f}, guess = {guess(z, ab):.3f}, guess - noise = {guess(z, ab) - eps:.3f}")

print("\nalpha_bar   mean of guess - noise   KL slope x sqrt((1-ab)/ab)   sd with '- noise'   sd without")
for ab in (0.99, 0.9, 0.64, 0.2, 0.01):
    e = rng.standard_normal(200_000)
    g = guess(np.sqrt(ab) * x + np.sqrt(1 - ab) * e, ab)
    h = 1e-5
    slope = (kl(x + h, ab) - kl(x - h, ab)) / (2 * h) * np.sqrt((1 - ab) / ab)
    print(f"{ab:9.2f}{(g - e).mean():24.3f}{slope:28.3f}{(g - e).std():20.3f}{g.std():13.3f}")
