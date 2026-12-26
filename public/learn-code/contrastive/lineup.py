"""What can the score of a line-up prove? Exact answers for a drawer small enough to add up. NumPy only.

24 designs, equally common. The partner of a sock shows the same design with probability 1 - E,
otherwise one of the 23 others. Strangers are drawn from the crowd, each on its own.
"""
import math
import numpy as np

DESIGNS, E = 24, 0.1


def shares(similarity, tau):
    """Softmax over one line-up; the partner stands first."""
    z = np.asarray(similarity, float) / tau
    p = np.exp(z - z.max())
    return p / p.sum()


def effective_strangers(p):
    """1 / sum of squared shares of the push. All alike: their number. One alone: 1."""
    push = p[1:] / p[1:].sum()
    return 1 / (push**2).sum()


def shared_bits(designs=DESIGNS, e=E):
    """True information (in bits) that one photograph gives about the partner's design."""
    bits = math.log2(designs) + (1 - e) * math.log2(1 - e)
    return bits + (e * math.log2(e / (designs - 1)) if e else 0)


def best_ratio(designs=DESIGNS, e=E):
    """How much likelier a matching sock is as the partner than a sock that does not match."""
    return (1 - e) * (designs - 1) / e


def line_up_loss(candidates, ratio, lookalikes=True, designs=DESIGNS, e=E):
    """Expected loss in bits when a matching sock is scored `ratio` times a sock that does not match."""
    strangers = candidates - 1
    n = np.arange(strangers + 1)                                   # strangers of the asked design
    if lookalikes:
        log_p = np.array([math.lgamma(strangers + 1) - math.lgamma(i + 1) - math.lgamma(strangers - i + 1)
                          + i * math.log(1 / designs) + (strangers - i) * math.log(1 - 1 / designs) for i in n])
        p = np.exp(log_p)
    else:
        p = (n == 0).astype(float)                                 # look-alikes taken out of the line-up
    others = n * ratio + (strangers - n)
    return float((p * ((1 - e) * np.log2((ratio + others) / ratio) + e * np.log2(1 + others))).sum())


def proves(candidates, ratio, **law):
    return math.log2(candidates) - line_up_loss(candidates, ratio, **law)


def batches(size, repeats, rng, designs=DESIGNS, e=E):
    """log2(size) - loss of one batch at a time: every partner is a stranger for all other rows."""
    out = []
    for _ in range(repeats):
        x = rng.integers(0, designs, size)
        y = np.where(rng.random(size) < e, (x + rng.integers(1, designs, size)) % designs, x)
        w = np.where(x[:, None] == y[None], best_ratio(designs, e), 1.0)
        out.append(math.log2(size) + np.log2(np.diag(w) / w.sum(1)).mean())
    return np.array(out)


if __name__ == "__main__":
    row = [0.8, 0.7, 0.5, 0.1, -0.4]
    print("one line-up: partner 0.8, strangers 0.7 0.5 0.1 -0.4")
    print("  tau   shares                              loss (nats)  effective strangers")
    for tau in (1, 0.2, 0.05):
        p = shares(row, tau)
        print(f"  {tau:<4}  " + " ".join(f"{q:.4f}" for q in p) + f"  {-math.log(p[0]):.3f}        {effective_strangers(p):.2f}")

    truth, r = shared_bits(), best_ratio()
    print(f"\nshared information {truth:.3f} bits; the best scorer uses the ratio {r:.0f}")
    print("candidates    cap   best  timid (5)  too sure (2000)  look-alikes out")
    for k in (2, 4, 8, 16, 32, 64, 256, 1024, 4096):
        print(f"{k:10d} {math.log2(k):6.2f} {proves(k, r):6.3f} {proves(k, 5):10.3f} {proves(k, 2000):16.3f} {proves(k, r, lookalikes=False):16.3f}")
    print(f"look-alikes out, 4096 candidates, scorer trained anew: {proves(4096, 1e9, lookalikes=False):.1f}")
    print(f"partner always of the same design: truth {shared_bits(e=0):.3f}, loss with 256 candidates {line_up_loss(256, 1e12, e=0):.3f} bits")

    rng = np.random.default_rng(0)
    print("\none batch, all others as strangers (2000 batches)")
    for size in (8, 64, 256):
        v = batches(size, 2000, rng)
        print(f"{size:4d} socks: mean {v.mean():.3f}, middle 90% {np.quantile(v, .05):.2f} to {np.quantile(v, .95):.2f}, above the truth {np.mean(v > truth):.0%}")
