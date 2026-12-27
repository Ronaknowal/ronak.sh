"""Row 28 pilot library: information from a stimulus-response table, its finite-trial bias, corrections,
and interface throughput. numpy/scipy only. Bits throughout."""
import numpy as np
from scipy.stats import poisson

LOG2 = np.log(2.0)


def H(p):
    p = np.asarray(p, float)
    p = p[p > 0]
    return float(-(p * np.log2(p)).sum())


def mi_table(P):
    """Mutual information (bits) of a joint table P[s, r] (sums to 1)."""
    P = np.asarray(P, float)
    P = P / P.sum()
    return H(P.sum(1)) + H(P.sum(0)) - H(P.ravel())


def exact_mi(mu, kmax, prior=None):
    """Exact I(S;K) for Poisson counts with means mu[s], counts above kmax pooled into kmax."""
    mu = np.asarray(mu, float)
    M = len(mu)
    prior = np.full(M, 1.0 / M) if prior is None else np.asarray(prior, float)
    k = np.arange(kmax + 1)
    pk = poisson.pmf(k[None, :], mu[:, None])
    pk[:, -1] = 1.0 - poisson.cdf(kmax - 1, mu)  # pooled top bin
    return mi_table(prior[:, None] * pk), pk


def counts_table(s, r, M, B):
    T = np.zeros((M, B))
    np.add.at(T, (s, r), 1)
    return T


def plugin(T):
    return mi_table(T)


def pt_correction(T):
    """First-order (Miller-Madow / Panzeri-Treves) bias of plug-in MI, with occupied bins counted naively:
    bias ~ [sum_s (R_s - 1) - (R - 1)] / (2 N ln 2), N = total trials."""
    N = T.sum()
    Rs = (T > 0).sum(1)
    R = (T.sum(0) > 0).sum()
    return float(((Rs - 1).sum() - (R - 1)) / (2 * N * LOG2))


def shuffle_mean(s, r, M, B, rng, n=20):
    vals = []
    for _ in range(n):
        vals.append(plugin(counts_table(rng.permutation(s), r, M, B)))
    return float(np.mean(vals))


def qe(s, r, M, B, rng):
    """Strong et al. / Magri et al. quadratic extrapolation: I(N) = I_inf + a/N + b/N^2 through N, N/2, N/4,
    halves and quarters split within each stimulus."""
    N = len(s)
    full = plugin(counts_table(s, r, M, B))
    ests = {1: full}
    for parts in (2, 4):
        idx = np.empty(N, int)
        for m in range(M):
            w = np.where(s == m)[0]
            w = rng.permutation(w)
            idx[w] = np.arange(len(w)) % parts
        ests[parts] = np.mean([plugin(counts_table(s[idx == j], r[idx == j], M, B)) for j in range(parts)])
    x = np.array([1.0, 2.0, 4.0]) / N  # 1/size
    y = np.array([ests[1], ests[2], ests[4]])
    A = np.vstack([np.ones(3), x, x ** 2]).T
    return float(np.linalg.solve(A, y)[0])


def decode_confusion(s, r, M, B=None):
    """Leave-one-trial-out Poisson decoder: each trial's count k is assigned to the stimulus whose mean count,
    estimated from the other trials, gives k the highest Poisson probability (ties: lowest stimulus).
    Returns confusion counts C[true, decoded]."""
    s = np.asarray(s); r = np.asarray(r, float)
    sums = np.bincount(s, weights=r, minlength=M); ns = np.bincount(s, minlength=M).astype(float)
    C = np.zeros((M, M))
    for i in range(len(s)):
        mu = sums / ns
        m = s[i]
        mu = mu.copy(); mu[m] = (sums[m] - r[i]) / (ns[m] - 1)
        mu = np.maximum(mu, 1e-3)
        ll = r[i] * np.log(mu) - mu
        C[m, int(np.argmax(ll))] += 1
    return C


def wolpaw_bits(P, N):
    """Bits per selection by Wolpaw's formula (as printed by Thompson et al. 2014, eq. 1)."""
    if P <= 1.0 / N:
        return 0.0
    if P >= 1.0:
        return float(np.log2(N))
    return float(np.log2(N) + P * np.log2(P) + (1 - P) * np.log2((1 - P) / (N - 1)))
