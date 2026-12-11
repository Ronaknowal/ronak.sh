"""Has today's distribution of answer lengths moved away from the baseline week?

Both samples are binned on the same edges (50-token bins up to 1,000 and one bin for
longer answers). Kullback-Leibler divergence D(q||p) = sum q ln(q/p) is infinite as soon as
today has answers in a bin where the baseline has none, and adding a tiny epsilon to empty
bins without renormalising only turns "infinite" into "huge". The fix used here adds a
pseudo-count alpha to every bin of both histograms and renormalises. The population
stability index, PSI = sum (q - p) ln(q/p), is D(q||p) + D(p||q). Its alarm threshold is
set from this service's own data: the 99th percentile of PSI between the baseline and 300
samples drawn from the same distribution, so about one day in a hundred alarms by chance.
"""
import math
import random

EDGES = list(range(0, 1001, 50))  # bins [0,50), [50,100), ..., [950,1000), [1000, inf)
BINS = len(EDGES)                  # 21 bins
ALPHAS = (0.1, 0.5, 2.0)


def lengths(n, seed, scale=1.0):
    rng = random.Random(seed)
    return [max(1, round(min(4000, rng.lognormvariate(math.log(180), 0.55)) * scale)) for _ in range(n)]


def counts(xs):
    c = [0] * BINS
    for x in xs:
        c[min(BINS - 1, x // 50)] += 1
    return c


def probs(c, alpha):
    total = sum(c) + alpha * len(c)
    return [(k + alpha) / total for k in c]


def kl(q, p):
    return sum(qi * math.log(qi / pi) for qi, pi in zip(q, p) if qi > 0)


def psi(c_today, c_base, alpha):
    q, p = probs(c_today, alpha), probs(c_base, alpha)
    return sum((qi - pi) * math.log(qi / pi) for qi, pi in zip(q, p))


def naive_kl(c_today, c_base, eps=1e-10):
    """The broken estimator: epsilon added to empty baseline bins, no renormalisation."""
    q = [k / sum(c_today) for k in c_today]
    p = [k / sum(c_base) or eps for k in c_base]
    return kl(q, p)


BASE = counts(lengths(1000, seed=31))
TODAY = lengths(500, seed=32)


def threshold(alpha, days=300):
    null = sorted(psi(counts(lengths(500, seed=1000 + d)), BASE, alpha) for d in range(days))
    return null[math.ceil(0.99 * days) - 1]


if __name__ == "__main__":
    print("baseline week, 1,000 answers: counts per 50-token bin (last bin: 1000+)")
    print("  " + " ".join(str(k) for k in BASE))
    print("empty baseline bins:", ", ".join(f"[{e}, {e + 50})" if e < 1000 else "1000+" for e, k in zip(EDGES, BASE) if k == 0))
    print()
    limits = {a: threshold(a) for a in ALPHAS}
    for a in ALPHAS:
        print(f"alpha {a}: 99th percentile of PSI on 300 same-distribution days = {limits[a]:.4f}")
    print()
    print(f"{'today scaled by':16s} {'KL e=1e-6':>10s} {'KL e=1e-12':>11s} {'KL a=0.5':>9s} {'PSI a=0.1':>10s} {'PSI a=0.5':>10s} {'PSI a=2':>9s}")
    for s in (1.0, 1.1, 1.2, 1.3, 1.5):
        c = counts([max(1, round(x * s)) for x in TODAY])
        print(f"{s:16.2f} {naive_kl(c, BASE, 1e-6):10.4f} {naive_kl(c, BASE, 1e-12):11.4f} {kl(probs(c, 0.5), probs(BASE, 0.5)):9.4f} "
              f"{psi(c, BASE, 0.1):10.4f} {psi(c, BASE, 0.5):10.4f} {psi(c, BASE, 2.0):9.4f}")
    print()
    print("fourteen days; from day 11 a prompt change makes answers 30% longer (alpha 0.5)")
    for day in range(1, 15):
        c = counts(lengths(500, seed=500 + day, scale=1.3 if day >= 11 else 1.0))
        v = psi(c, BASE, 0.5)
        print(f"  day {day:2d}: PSI {v:.4f} {'ALARM' if v > limits[0.5] else ''}".rstrip())
