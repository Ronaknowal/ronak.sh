"""How much made data? One number to learn: the share of 7s that people write with a bar.

python share.py            best share, break-even share, and the same by simulation"""
import numpy as np


def error(w, g, v):
    """Mean squared error of w x made + (1 - w) x real, when the made value is off by g and the real one has variance v."""
    return w**2 * g**2 + (1 - w)**2 * v


def best(g, v):
    return v / (g**2 + v)


if __name__ == "__main__":
    truth = .6
    print("gap  real 7s   real alone   best share   error there   harmful beyond   error at half and half")
    for g, n in ((.30, 10), (.30, 50), (.05, 10)):
        v = truth * (1 - truth) / n
        w = best(g, v)
        beyond = f"{2 * w:.2f}" if 2 * w < 1 else "never"
        print(f"{g:.2f} {n:6}    {v:.4f}       {w:.3f}        {error(w, g, v):.4f}        {beyond:12}     {error(.5, g, v):.4f}")

    rng = np.random.default_rng(0)
    real = rng.binomial(10, truth, 200000) / 10                         # 200,000 clubs, ten real 7s each
    print("\ngap 0.30, ten real 7s, by drawing 200,000 clubs:")
    for w in (0, .21, .42, .5, 1):
        print(f"  share {w:.2f}   formula {error(w, .3, .024):.4f}   simulation {((w * .3 + (1 - w) * real - truth)**2).mean():.4f}")

    real, made, batch, steps = 50, 4000, 64, 1000
    print(f"\npoured together: {batch * real / (real + made):.2f} real digits in a batch of {batch}")
    print(f"half and half, {steps} steps: each real digit is seen {steps * batch / 2 / real:.0f} times, each drawn one {steps * batch / 2 / made:.0f} times")
