"""A temperature that sets itself, in a world where every number is exact.

Two states, met equally often. Amount a costs (sharpness / 2) a^2. The policy is a plain bell
curve without limits, so the best soft policy has variance temperature / sharpness.
"""
import numpy as np

SHARPNESS = np.array([50.0, 0.5])
sigma = lambda tau, size=1: np.sqrt(tau / (size * SHARPNESS))
entropy = lambda s: 0.5 * np.log(2 * np.pi * np.e) + np.log(s)


def rest(target, size=1):
    """The temperature at which the average entropy equals the target."""
    return np.exp(2 * (target - entropy(sigma(1.0, size)).mean()))


def path(tau, form, steps, target=-1, step=0.01):
    """Plain gradient steps on log tau, with the policy always at its best."""
    out = [tau]
    for _ in range(steps):
        gap = entropy(sigma(tau)).mean() - target              # above 0: more random than asked
        tau = np.exp(np.log(tau) - step * gap * (tau if form == "tau" else 1))
        out.append(tau)
    return out


if __name__ == "__main__":
    for size in (1, 10):
        for name, tau in (("fixed", 0.1), ("learned, target -1", rest(-1, size))):
            s = sigma(tau, size)
            print(f"rewards times {size:2d}, {name:18s}: temperature {tau:.4f}, sigma {s[0]:.3f} and {s[1]:.3f}, "
                  f"entropy {entropy(s)[0]:.2f} and {entropy(s)[1]:.2f}, average {entropy(s).mean():.2f}")
    print("\ntemperature after 0, 100, 500, 1,000 and 2,000 updates of size 0.01")
    for form, name in (("log", "log tau times the gap"), ("tau", "tau times the gap    ")):
        for start in (1.0, 0.01):
            p = path(start, form, 2000)
            print(f"  {name} from {start:<4g}: " + ", ".join(f"{p[i]:.4f}" for i in (0, 100, 500, 1000, 2000)))
