"""Several answers for one clock. Each climbs the slope of the log belief; `push` keeps them apart (SVGD)."""
import math
import numpy as np
import torch
from clocks import CENTRE, DAYS, INSIDE, READINGS, WOBBLE

torch.set_default_dtype(torch.float64)
torch.set_num_threads(1)


def bell_slope(centre, spread, wobble):
    return lambda p, m: -(p - m) * READINGS / wobble**2 - (p - centre) / spread**2


def bells_slope(share, centre, spread, wobble):
    share, centre, spread = (torch.as_tensor(v) for v in (share, centre, spread))
    def slope(p, m):
        away = p[..., None] - centre
        who = torch.softmax(torch.log(share / spread) - away**2 / (2 * spread**2), -1)
        return -(p - m) * READINGS / wobble**2 - (who * away / spread**2).sum(-1)
    return slope


def step(p, slope, size, push=True, near=None):
    """One SVGD step for every row of p (one row = the particles of one clock)."""
    gap = p[:, :, None] - p[:, None, :]                    # particle i minus particle j
    if near is None:                                       # usual choice: median gap squared / log(P + 1)
        near = (gap.detach().abs().flatten(1).quantile(0.5, 1)**2 / math.log(p.shape[1] + 1) + 1e-6)[:, None, None]
    close = torch.exp(-gap**2 / near)
    move = (close * slope[:, None, :]).mean(2)
    if push:
        move = move + (2 * gap / near * close).mean(2)
    return p + size * move


def climb(starts, m, slope, steps, size=0.1, push=True):
    m = torch.as_tensor(np.asarray(m, float))[:, None]
    p = torch.as_tensor(np.asarray(starts, float)).expand(len(m), -1)
    for _ in range(steps):
        p = step(p, slope(p, m), size, push)
    return p


def as_belief(p, wobble=WOBBLE, extra=0.0):
    p = p.detach().numpy()
    return np.full(p.shape, 1 / p.shape[1]), DAYS * p, np.full(p.shape, math.sqrt(DAYS * wobble**2 + (DAYS * extra)**2))


def learned_starts(m, off, centre, spread, wobble, push, seed, count=5, steps=3, rounds=400, rate=0.05):
    """Starts, step size, pull and one extra width are learned on the log score of the past results."""
    torch.manual_seed(seed)
    m, off = torch.tensor(m)[:, None], torch.tensor(off)[:, None]
    starts = (centre + spread * torch.randn(count)).requires_grad_()
    size, pull, extra = (torch.tensor(math.log(v)).requires_grad_() for v in (0.3, spread, 0.5))
    def move(m):
        p = starts.expand(len(m), count)
        for _ in range(steps):
            p = step(p, bell_slope(centre, pull.exp(), wobble)(p, m), size.exp(), push)
        return p
    optimiser = torch.optim.Adam([starts, size, pull, extra], rate)
    for r in range(rounds):
        optimiser.param_groups[0]["lr"] = rate / 2 * (1 + math.cos(math.pi * r / rounds))
        var = DAYS * wobble**2 + (DAYS * extra.exp())**2
        loss = -(torch.logsumexp(-(off - DAYS * move(m))**2 / (2 * var), 1) - torch.log(var) / 2).mean()
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
    return move, extra.exp().item()


def spaced(count, share=(0.5, 0.5), centre=(-CENTRE, CENTRE), spread=(INSIDE, INSIDE)):
    """Starts at evenly spaced places of a belief before."""
    from scipy.stats import norm
    grid = np.linspace(-9, 9, 20001)
    upto = (np.array(share) * norm.cdf((grid[:, None] - np.array(centre)) / np.array(spread))).sum(1)
    return np.interp((np.arange(count) + 0.5) / count, upto, grid)


if __name__ == "__main__":
    from clocks import MEANS, cell_shares, mark, summary, two_makers
    slope = lambda p: -(p - 2.25)                          # the belief after readings 2, 3, 4: middle 2.25, spread 1
    for push in (True, False):
        p, trace = torch.tensor([[1.0, 2.0, 4.0]]), []
        for _ in range(2):
            p = step(p, slope(p), 0.5, push, near=1.0)
            trace.append([round(v, 3) for v in p[0].tolist()])
        print("three particles from 1, 2, 4,", "with push:   " if push else "without push:", *trace)
    print("spread of the particles after 3,000 steps on that belief (its own spread is 1)")
    for count in (2, 3, 5, 10, 20):
        ends = []
        for push in (True, False):
            p = torch.tensor(spaced(count, (1,), (0,), (2,)))[None]
            for _ in range(3000):
                p = step(p, slope(p), 0.2, push)
            ends.append(p.std(unbiased=False).item())
        print(f"  {count:2d} particles: with push {ends[0]:.2f}, without {ends[1]:.2f}")
    print("\nTwo makers, known slope, exact marks: steps, cover, cover of unclear clocks, score")
    truth, shares = two_makers(MEANS), cell_shares()
    slope = bells_slope((.5, .5), (-CENTRE, CENTRE), (INSIDE, INSIDE), WOBBLE)
    for count in (5, 20):
        for push in (True, False):
            for steps in (3, 100, 300):
                c, u, _, s, _ = summary(mark(as_belief(climb(spaced(count), MEANS, slope, steps, push=push)), truth), shares)
                print(f"  {count:2d} particles, {'push   ' if push else 'no push'} {steps:4d}: {c:.1%} {u:.1%} {s:.3f}")
