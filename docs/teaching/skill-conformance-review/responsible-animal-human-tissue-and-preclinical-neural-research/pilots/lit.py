"""A simulated preclinical literature, and ten ways to read it.

Every number that is not a sweep value is a [choice] unless commented [source].
Effect sizes are standardised mean differences (SMD, Hedges-like, no small-n correction).
"""
import numpy as np

Z = 1.959963984540054


def make_literature(rng, delta, *, K=60, n_lo=5, n_hi=10, q=0.25, b=0.16,
                    p_pub=0.3, r=0.2, f=0.0):
    """K attempted studies of one treatment.

    delta : true effect (SMD)
    n per group uniform on [n_lo, n_hi]  (Sena 2010: 19,956 animals / 1,359 experiments
            = 14.7 animals per experiment, about 7 per group [ours from source counts])
    q     : share of studies that randomise AND blind and say so (Hirst 2014: 29% reported
            randomisation [source]; Macleod 2015: 14-25% [source]) -> 0.25 [choice]
    b     : extra SMD in studies that do not (Hirst 2014: -0.07 primary, -0.16 secondary,
            randomisation only [source]); swept
    p_pub : chance that a result which is not significantly positive is published [choice]
    r     : share of studies registered beforehand; a registered study is always reported [choice]
    f     : share of the studies that REPORT randomisation and blinding which carry the bias anyway
            (reporting is not doing) [choice], swept
    """
    n = rng.integers(n_lo, n_hi + 1, size=K)
    se = np.sqrt(2.0 / n + delta ** 2 / (4.0 * n))
    good = rng.random(K) < q
    reg = rng.random(K) < r
    leaky = good & (rng.random(K) < f)
    mu = delta + np.where(good & ~leaky, 0.0, b)
    g = mu + se * rng.standard_normal(K)
    sig = g / se > Z
    pub = sig | (rng.random(K) < p_pub) | reg
    return dict(n=n, se=se, g=g, good=good, reg=reg, pub=pub, sig=sig)


def pool(g, se):
    """DerSimonian-Laird random effects. Returns (estimate, lower, upper) or None."""
    if len(g) == 0:
        return None
    w = 1.0 / se ** 2
    fe = np.sum(w * g) / np.sum(w)
    if len(g) > 1:
        Q = np.sum(w * (g - fe) ** 2)
        c = np.sum(w) - np.sum(w ** 2) / np.sum(w)
        tau2 = max(0.0, (Q - (len(g) - 1)) / c)
    else:
        tau2 = 0.0
    ws = 1.0 / (se ** 2 + tau2)
    est = np.sum(ws * g) / np.sum(ws)
    s = np.sqrt(1.0 / np.sum(ws))
    return est, est - Z * s, est + Z * s


def pet(g, se):
    """Precision-effect test: weighted regression g = a + c*se, weights 1/se^2; estimate a."""
    if len(g) < 3:
        return None
    w = 1.0 / se ** 2
    X = np.column_stack([np.ones_like(se), se])
    W = np.sqrt(w)
    beta, res, *_ = np.linalg.lstsq(X * W[:, None], g * W, rcond=None)
    resid = (g - X @ beta) * W
    dof = len(g) - 2
    s2 = max(np.sum(resid ** 2) / dof, 1.0) if dof > 0 else 1.0
    cov = s2 * np.linalg.inv((X * w[:, None]).T @ X)
    sa = np.sqrt(cov[0, 0])
    from scipy.stats import t as tdist
    tq = tdist.ppf(0.975, dof) if dof > 0 else np.inf
    return beta[0], beta[0] - tq * sa, beta[0] + tq * sa


def trim_fill(g, se, iters=50):
    """Duval & Tweedie trim and fill, L0 estimator, missing studies assumed on the left."""
    if len(g) < 3:
        return None
    w = 1.0 / se ** 2
    k = len(g)
    k0 = 0
    for _ in range(iters):
        order = np.argsort(g)
        keep = order[: k - k0] if k0 > 0 else order
        c = np.sum(w[keep] * g[keep]) / np.sum(w[keep])
        d = g - c
        ranks = np.argsort(np.argsort(np.abs(d))) + 1
        Tn = np.sum(ranks[d > 0])
        new = int(max(0, round((4 * Tn - k * (k + 1)) / (2 * k - 1))))
        new = min(new, k - 2)
        if new == k0:
            break
        k0 = new
    if k0 == 0:
        return pool(g, se)
    order = np.argsort(g)[::-1][:k0]
    order_keep = np.argsort(g)[: k - k0]
    c = np.sum(w[order_keep] * g[order_keep]) / np.sum(w[order_keep])
    gf = np.concatenate([g, 2 * c - g[order]])
    sf = np.concatenate([se, se[order]])
    return pool(gf, sf)


def read_all(rng, L):
    """Return dict arm -> (est, lo, hi) or None."""
    p = L["pub"]
    g, se = L["g"][p], L["se"][p]
    good = L["good"][p]
    reg = L["reg"][p]
    out = {}
    out["pool_published"] = pool(g, se)
    if p.sum():
        i = np.argmax(L["n"][p])
        out["largest_study"] = (g[i], g[i] - Z * se[i], g[i] + Z * se[i])
    else:
        out["largest_study"] = None
    out["checklist_only"] = pool(g[good], se[good])
    m = int(good.sum())
    idx = rng.choice(len(g), size=m, replace=False) if m <= len(g) else np.arange(len(g))
    out["random_same_size_as_checklist"] = pool(g[idx], se[idx])
    out["registered_only"] = pool(g[reg], se[reg])
    m2 = int(reg.sum())
    idx2 = rng.choice(len(g), size=m2, replace=False)
    out["random_same_size_as_registered"] = pool(g[idx2], se[idx2])
    out["pet_published"] = pet(g, se)
    out["trim_fill_published"] = trim_fill(g, se)
    out["checklist_and_registered"] = pool(g[good & reg], se[good & reg])
    out["zero"] = (0.0, 0.0, 0.0)
    # drawer opened: every attempted study, design bias still in (what full reporting buys)
    out["drawer_opened"] = pool(L["g"], L["se"])
    return out


def limit_unbiased(rng, delta, L):
    """Every attempted study, no design bias, no drawer: reads the generator."""
    g = delta + L["se"] * rng.standard_normal(len(L["se"]))
    return pool(g, L["se"])
