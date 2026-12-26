"""A simulated record of animal studies of one fictional treatment, and the ways of reading it.

Lesson: Responsible Animal, Human-Tissue and Preclinical Neural Research.
Effect sizes are standardised mean differences (SMD): difference of the two group means
divided by their pooled standard deviation. Every setting is marked [source], [choice] or [ours].
NumPy and SciPy only; one processor thread.
"""
import numpy as np
from scipy.stats import t as t_dist

Z = 1.959963984540054          # two-sided 95 %
HIRST_BIAS = 0.16              # [source] Hirst et al. 2014: SMD difference for not randomising, secondary analysis


def make_record(rng, effect, *, studies=60, n_lo=5, n_hi=10, share_designed=0.25, bias=0.16,
                dull_published=0.1, registered=0.2, empty_ticks=0.0):
    """Every study attempted on one treatment.

    effect          true SMD of the treatment [choice: 0 or 0.3]
    studies         studies attempted [choice]
    n_lo..n_hi      animals per group, uniform [choice; Sena et al. 2010: 19,956 animals over
                    1,359 experiments, about 7 per group, ours from their counts]
    share_designed  share that randomise AND blind AND say so [choice: 0.25 or 0.10]
    bias            extra SMD in every other study: design bias [swept; 0.07 and 0.16 from Hirst 2014]
    dull_published  chance that a study which is not significantly positive is published [swept]
    registered      share registered beforehand; a registered study is always published [choice]
    empty_ticks     share of the studies that SAY they randomised and blinded which carry the bias anyway
    """
    n = rng.integers(n_lo, n_hi + 1, size=studies)
    se = np.sqrt(2.0 / n + effect ** 2 / (4.0 * n))
    says = rng.random(studies) < share_designed
    reg = rng.random(studies) < registered
    empty = says & (rng.random(studies) < empty_ticks)
    biased = ~says | empty
    est = effect + np.where(biased, bias, 0.0) + se * rng.standard_normal(studies)
    sig = est / se > Z
    pub = sig | (rng.random(studies) < dull_published) | reg
    return dict(n=n, se=se, est=est, says=says, reg=reg, biased=biased, pub=pub, sig=sig)


def pool(est, se):
    """DerSimonian-Laird pool. Returns (estimate, lower, upper), or None for an empty pile."""
    if len(est) == 0:
        return None
    w = 1.0 / se ** 2
    fixed = np.sum(w * est) / np.sum(w)
    spread = 0.0
    if len(est) > 1:
        q = np.sum(w * (est - fixed) ** 2)
        c = np.sum(w) - np.sum(w ** 2) / np.sum(w)
        spread = max(0.0, (q - (len(est) - 1)) / c)
    ws = 1.0 / (se ** 2 + spread)
    centre = np.sum(ws * est) / np.sum(ws)
    half = Z * np.sqrt(1.0 / np.sum(ws))
    return centre, centre - half, centre + half


def precision_effect(est, se):
    """Weighted regression of the estimate on its standard error; the intercept is the answer.
    It needs studies of clearly different sizes, which this record does not have."""
    if len(est) < 3:
        return None
    w = 1.0 / se ** 2
    X = np.column_stack([np.ones_like(se), se])
    root = np.sqrt(w)
    beta, *_ = np.linalg.lstsq(X * root[:, None], est * root, rcond=None)
    resid = (est - X @ beta) * root
    dof = len(est) - 2
    s2 = max(np.sum(resid ** 2) / dof, 1.0)
    cov = s2 * np.linalg.inv((X * w[:, None]).T @ X)
    half = t_dist.ppf(0.975, dof) * np.sqrt(cov[0, 0])
    return beta[0], beta[0] - half, beta[0] + half


def trim_and_fill(est, se, rounds=50):
    """Duval and Tweedie, L0 estimator, missing studies assumed on the low side, then pool."""
    if len(est) < 3:
        return None
    w = 1.0 / se ** 2
    k = len(est)
    k0 = 0
    for _ in range(rounds):
        keep = np.argsort(est)[: k - k0]
        centre = np.sum(w[keep] * est[keep]) / np.sum(w[keep])
        d = est - centre
        ranks = np.argsort(np.argsort(np.abs(d))) + 1
        new = int(max(0, round((4 * np.sum(ranks[d > 0]) - k * (k + 1)) / (2 * k - 1))))
        new = min(new, k - 2)
        if new == k0:
            break
        k0 = new
    if k0 == 0:
        return pool(est, se)
    top = np.argsort(est)[::-1][:k0]
    keep = np.argsort(est)[: k - k0]
    centre = np.sum(w[keep] * est[keep]) / np.sum(w[keep])
    return pool(np.concatenate([est, 2 * centre - est[top]]), np.concatenate([se, se[top]]))


READERS = ["pool_published", "adjust_by_published_bias", "checklist_only",
           "random_same_size_as_checklist", "registered_only", "random_same_size_as_registered",
           "checklist_and_registered", "trim_fill_published", "precision_effect_published",
           "largest_study", "say_no", "drawer_opened", "limit"]


def read_record(rng, R, effect):
    """Every reader's (estimate, lower, upper) or None. Only drawer_opened and limit see
    unpublished studies; only limit is free of design bias (it reads the generator)."""
    p = R["pub"]
    est, se, says, reg = R["est"][p], R["se"][p], R["says"][p], R["reg"][p]
    out = {}
    out["pool_published"] = pool(est, se)
    out["adjust_by_published_bias"] = pool(np.where(says, est, est - HIRST_BIAS), se)
    out["checklist_only"] = pool(est[says], se[says])
    pick = rng.choice(len(est), size=int(says.sum()), replace=False)
    out["random_same_size_as_checklist"] = pool(est[pick], se[pick])
    out["registered_only"] = pool(est[reg], se[reg])
    pick = rng.choice(len(est), size=int(reg.sum()), replace=False)
    out["random_same_size_as_registered"] = pool(est[pick], se[pick])
    out["checklist_and_registered"] = pool(est[says & reg], se[says & reg])
    out["trim_fill_published"] = trim_and_fill(est, se)
    out["precision_effect_published"] = precision_effect(est, se)
    if p.sum():
        i = int(np.argmax(R["n"][p]))
        out["largest_study"] = (est[i], est[i] - Z * se[i], est[i] + Z * se[i])
    else:
        out["largest_study"] = None
    out["say_no"] = None
    out["drawer_opened"] = pool(R["est"], R["se"])
    unbiased = effect + R["se"] * rng.standard_normal(len(R["se"]))
    out["limit"] = pool(unbiased, R["se"])
    return out
