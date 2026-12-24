"""A world of 90 pictures, small enough that the chance of every possible answer can be computed exactly."""
import numpy as np

FONT = ["01110 10001 10001 10001 10001 10001 01110", "00100 01100 00100 00100 00100 00100 01110",
        "01110 10001 00001 00010 00100 01000 11111", "01110 10001 00001 00110 00001 10001 01110",
        "00010 00110 01010 10010 11111 00010 00010", "11111 10000 11110 00001 00001 10001 01110",
        "01110 10000 10000 11110 10001 10001 01110", "11111 00001 00010 00100 01000 01000 01000",
        "01110 10001 10001 01110 10001 10001 01110", "01110 10001 10001 01111 00001 00001 01110"]
Q = 4
LIMIT = np.sqrt(26.217 / (16 // Q * 12 // Q))       # noise alone stays below this many sigmas in 99% of cases


def pictures():
    """Ten digits in nine places, 16 x 12, black 0 and white 1; and which digit each one shows."""
    out = []
    for text in FONT:
        shape = np.kron([[int(c) for c in row] for row in text.split()], np.ones((2, 2)))
        for down in range(3):
            for right in range(3):
                p = np.zeros((16, 12))
                p[down:down + 14, right:right + 10] = shape
                out.append(p)
    return np.array(out), np.repeat(np.arange(10), 9)


def shrink(p, q):
    """The average of every q x q block."""
    return p.reshape(*p.shape[:-2], p.shape[-2] // q, q, p.shape[-1] // q, q).mean(axis=(-3, -1))


def spread(j, q):
    """Every small pixel repeated over its block: the simplest picture that shrinks back to j."""
    return np.repeat(np.repeat(j, q, axis=-2), q, axis=-1)


def chances(small, seen, sigma):
    """Bayes' rule with equal chances beforehand. `small` holds the 90 shrunk pictures as rows."""
    miss = ((seen[:, None] - small[None]) ** 2).sum(axis=-1)
    w = np.exp(-(miss - miss.min(axis=1, keepdims=True)) / (2 * sigma**2))
    return w / w.sum(axis=1, keepdims=True)


if __name__ == "__main__":
    P, digit = pictures()
    X, S = P.reshape(90, -1), shrink(P, Q).reshape(90, -1)
    between = ((X[:, None] - X[None]) ** 2).mean(axis=-1)          # error of showing k when i is true
    print("different small pictures without noise:", len(np.unique(S.round(9), axis=0)), "of", len(S))
    n = 20000
    print(f"\n{n} random pictures per row, shrunk by {Q}; sigma is the noise, black is 0 and white is 1")
    print("sigma   squared error                              right digit                    wrong digits that agree with the input")
    print("        average   fair draw   ratio   most likely  most likely   fair draw        fair draws       digits picked at random")
    for sigma in (0.10, 0.15, 0.20, 0.30):
        rng = np.random.default_rng(11)
        i = rng.integers(90, size=n)
        J = S[i] + sigma * rng.normal(size=(n, S.shape[1]))
        w = chances(S, J, sigma)
        average = w @ X
        error = ((average - X[i]) ** 2).mean()
        draw = (w.cumsum(axis=1) > rng.random(n)[:, None]).argmax(axis=1)
        top = w.argmax(axis=1)
        totals = np.stack([w[:, digit == d].sum(axis=1) for d in range(10)], axis=1)
        agrees = lambda k: np.sqrt(((S[k] - J) ** 2).mean(axis=1)) < LIMIT * sigma
        wrong, other = digit[draw] != digit[i], rng.integers(90, size=n)
        other_wrong = digit[other] != digit[i]
        print(f"{sigma:.2f}    {error:.4f}    {between[draw, i].mean():.4f}      {between[draw, i].mean() / error:.2f}    {between[top, i].mean():.4f}"
              f"       {(totals.argmax(axis=1) == digit[i]).mean():.3f}         {1 - wrong.mean():.3f}"
              f"            {agrees(draw)[wrong].mean():.1%} of {wrong.sum():5d}   {agrees(other)[other_wrong].mean():.1%} of {other_wrong.sum()}")
        if sigma == 0.15:
            blends = []
            for b in (0, 0.25, 0.5, 0.75, 1):
                seen = average + b * (X[draw] - average)
                nearest = np.sqrt((((seen[:4000, None] - X[None]) ** 2).mean(axis=-1)).min(axis=1)).mean()
                blends.append((b, ((seen - X[i]) ** 2).mean(), nearest))
            true_passes = agrees(i).mean()
    print(f"\nat sigma 0.15 the true picture itself agrees with the input in {true_passes:.1%} of cases")
    print("average + b (draw - average), at sigma 0.15")
    for b, cost, nearest in blends:
        print(f"  b = {b:<5} squared error {cost:.4f} = {cost / blends[0][1]:.2f} x the least   distance to the nearest picture of the world {nearest:.3f}")
