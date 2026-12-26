"""The coated-electrode study as a simulation, and the analyses the lesson compares.

Model, for cell c recorded in animal j:

    y = 100 + effect * coated_j + a_j + e_jc       (spike amplitude, microvolts)
    a_j ~ Normal(0, sigma_A^2)    the animal's own level, shared by all its cells
    e_jc ~ Normal(0, sigma_C^2)   the cell's own departure
    ICC = sigma_A^2 / (sigma_A^2 + sigma_C^2)

The coating is given per animal: n_A animals per arm, n_C cells per animal.
Every number here is a choice of ours; nothing is a measurement.

Analyses, named after what they compute:
    cells_t   two-sample t test over all cells, as if every cell were independent
    means_t   two-sample t test over the animal averages (one number per animal)
    lmm_z     random-intercept model fitted by REML, coating term read against a normal curve
    lmm_t     the same estimate and standard error, read against t with 2 n_A - 2 degrees
              of freedom (the between-animal count)
    hboot     hierarchical bootstrap: animals resampled with replacement within each arm,
              then cells within each chosen animal; "significant" when the share of
              resampled differences at or above zero is below .025 or above .975
"""
import numpy as np
from scipy import stats

Z975 = stats.norm.ppf(0.975)


def sds(icc, total=2000.0):
    """Split a total variance (microvolts squared) into the animal and cell parts."""
    return np.sqrt(total * icc), np.sqrt(total * (1 - icc))


def balanced(rng, n_a, n_c, sigma_a, sigma_c, effect, reps):
    """reps studies at once: array (reps, 2 arms, n_a animals, n_c cells). Arm 1 is coated."""
    a = rng.normal(0.0, sigma_a, (reps, 2, n_a, 1))
    y = 100.0 + a + rng.normal(0.0, sigma_c, (reps, 2, n_a, n_c))
    y[:, 1] += effect
    return y


def cells_t(y):
    """p value of the cell-level test, one per study."""
    reps = y.shape[0]
    return stats.ttest_ind(y[:, 1].reshape(reps, -1), y[:, 0].reshape(reps, -1), axis=1).pvalue


def means_t(y):
    """t statistic and p value of the animal-means test."""
    r = stats.ttest_ind(y[:, 1].mean(axis=2), y[:, 0].mean(axis=2), axis=1)
    return r.statistic, r.pvalue


def lmm_closed(y):
    """REML random-intercept fit for balanced data, in closed form.

    Returns z (estimate over standard error) and the share of studies in which the
    animal variance was estimated as zero. With the animal variance above zero the
    standard error equals that of the animal-means test; at zero, all squares are
    pooled over (cells - 2) degrees of freedom.
    """
    reps, _, n_a, n_c = y.shape
    means = y.mean(axis=3)                                   # reps, 2, n_a
    ssa = n_c * ((means - means.mean(axis=2, keepdims=True)) ** 2).sum(axis=(1, 2))
    sse = ((y - means[..., None]) ** 2).sum(axis=(1, 2, 3))
    msa, mse = ssa / (2 * n_a - 2), sse / (2 * n_a * (n_c - 1))
    var_pos = 2 * msa / (n_c * n_a)
    var_zero = 2 * ((ssa + sse) / (2 * n_a * n_c - 2)) / (n_a * n_c)
    cut = msa < mse
    var = np.where(cut, var_zero, var_pos)
    est = means[:, 1].mean(axis=1) - means[:, 0].mean(axis=1)
    return est / np.sqrt(var), cut


def lmm_p(z, n_a):
    """p values of lmm_z and lmm_t from the same z."""
    return 2 * stats.norm.sf(np.abs(z)), 2 * stats.t.sf(np.abs(z), 2 * n_a - 2)


def lmm_statsmodels_full(values, arm, animal):
    """statsmodels fit returning z, the variance ratio and whether the fit is usable (finite
    log-likelihood and z). statsmodels can report convergence with an infinite likelihood."""
    import warnings
    import pandas as pd
    import statsmodels.formula.api as smf
    frame = pd.DataFrame({"y": values, "arm": arm, "animal": animal})
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        try:
            fit = smf.mixedlm("y ~ arm", frame, groups=frame["animal"]).fit(reml=True)
        except Exception:
            return np.nan, np.nan, False
    z = fit.params["arm"] / fit.bse["arm"]
    ok = bool(np.isfinite(fit.llf) and np.isfinite(z))
    return z, float(fit.cov_re.values[0, 0] / fit.scale), ok


def lmm_statsmodels(values, arm, animal):
    """The same model fitted by statsmodels (works for unequal cell counts too); returns z,
    or nan when the fit did not converge or its log-likelihood or z is not finite."""
    import warnings
    import pandas as pd
    import statsmodels.formula.api as smf
    frame = pd.DataFrame({"y": values, "arm": arm, "animal": animal})
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        try:
            fit = smf.mixedlm("y ~ arm", frame, groups=frame["animal"]).fit(reml=True)
            z = fit.params["arm"] / fit.bse["arm"]
            usable = fit.converged and np.isfinite(z) and np.isfinite(fit.llf)
            return z if usable else np.nan   # a failed fit is not a check
        except Exception:
            return np.nan


def reml_profile(g, n, ybar, ss, arm):
    """Profile REML log-likelihood (up to a constant), coating estimate and its standard error
    at variance ratio g = sigma_A^2 / sigma_C^2. Arrays (studies, animals); g (studies,)."""
    total = n.sum(axis=1)
    w = n / (1 + n * g[:, None])                       # weight of each animal's average
    s0, s1 = w.sum(1), (w * arm).sum(1)                # X'H^-1 X = [[s0, s1], [s1, s1]]
    t0, t1 = (w * ybar).sum(1), (w * arm * ybar).sum(1)
    det = s0 * s1 - s1 * s1
    b0 = (s1 * t0 - s1 * t1) / det
    b1 = (-s1 * t0 + s0 * t1) / det
    quad = ss.sum(1) + (w * ybar ** 2).sum(1) - (b0 * t0 + b1 * t1)
    sigma2 = quad / (total - 2)
    loglik = -0.5 * (np.log1p(n * g[:, None]).sum(1) + np.log(det) + (total - 2) * np.log(quad))
    return loglik, b1, np.sqrt(sigma2 * s0 / det)


def lmm_reml_groups(n, ybar, ss, arm, grid=241, refine=40, full=False):
    """REML random-intercept fit for unequal cell counts, many studies at once (numpy only).

    Every argument has shape (studies, animals): cells per animal, animal average, sum of
    squares of the animal's cells about its own average, and the arm (0 bare, 1 coated).
    The ratio g = sigma_A^2 / sigma_C^2 is found by maximising the profile REML likelihood
    over g >= 0 (a grid, then golden-section search around the best grid point); sigma_C^2
    and the two fixed effects follow in closed form. Returns z for the coating term.
    """
    def fit(g):
        return reml_profile(g, n, ybar, ss, arm)

    studies = n.shape[0]
    points = np.concatenate([[0.0], np.logspace(-5, 3, grid - 1)])
    lik = np.stack([fit(np.full(studies, g))[0] for g in points], axis=1)
    best = lik.argmax(axis=1)
    lo = points[np.maximum(best - 1, 0)]
    hi = points[np.minimum(best + 1, grid - 1)]
    phi = (np.sqrt(5) - 1) / 2
    for _ in range(refine):
        a = hi - phi * (hi - lo)
        b = lo + phi * (hi - lo)
        left = fit(a)[0] > fit(b)[0]
        hi = np.where(left, b, hi)
        lo = np.where(left, lo, a)
    g = (lo + hi) / 2
    g = np.where(fit(np.zeros(studies))[0] >= fit(g)[0], 0.0, g)
    loglik, b1, se1 = fit(g)
    return (b1 / se1, g, loglik) if full else b1 / se1


def hboot_share(rng, study, resamples=1000):
    """Share of hierarchical-bootstrap differences (coated minus bare) at or above zero."""
    _, n_a, n_c = study.shape
    diff = np.zeros(resamples)
    for arm, sign in ((1, 1.0), (0, -1.0)):
        animals = rng.integers(0, n_a, (resamples, n_a))
        cells = rng.integers(0, n_c, (resamples, n_a, n_c))
        diff += sign * study[arm][animals[:, :, None], cells].mean(axis=(1, 2))
    return float(np.mean(diff >= 0))


def hand_rule(icc, n_c):
    """False-positive rate of the cell-level test predicted from the design effect alone."""
    deff = 1 + (n_c - 1) * icc
    return 2 * stats.norm.sf(Z975 / np.sqrt(deff))


def _two_tails(crit, df, nc):
    """Chance that a noncentral t passes the line in either tail. For a large noncentrality
    SciPy can return nan for a tail that is vanishingly small (or for the near tail, which is
    then 1 to many decimals); each such tail is replaced by its limit."""
    upper, lower = stats.nct.sf(crit, df, nc), stats.nct.cdf(-crit, df, nc)
    if not np.isfinite(upper):
        upper = 1.0 if nc > crit else 0.0
    if not np.isfinite(lower):
        lower = 1.0 if nc < -crit else 0.0
    return float(min(1.0, upper + lower))


def power_between(effect, sigma_a, sigma_c, n_a, n_c, sigma_s=0.0, shanks=1):
    """Exact power of the animal-means test (noncentral t), n_a animals per arm.

    With two shanks per animal of the same kind (shanks=2), each with n_c cells, the
    animal's average carries sigma_s^2/2 of shank wobble and sigma_c^2/(2 n_c) of cells.
    """
    var_animal = sigma_a ** 2 + sigma_s ** 2 / shanks + sigma_c ** 2 / (shanks * n_c)
    df = 2 * n_a - 2
    nc = effect / np.sqrt(2 * var_animal / n_a)
    crit = stats.t.ppf(0.975, df)
    return _two_tails(crit, df, nc)


def power_within(effect, sigma_s, sigma_c, n_animals, n_c):
    """Exact power of the paired test: one coated and one bare shank in every animal."""
    df = n_animals - 1
    nc = effect / np.sqrt((2 * sigma_s ** 2 + 2 * sigma_c ** 2 / n_c) / n_animals)
    crit = stats.t.ppf(0.975, df)
    return _two_tails(crit, df, nc)


def detected(floor, lam=6.0, median=60.0, log_sd=0.6):
    """Share of cells above lam x floor, and their mean amplitude (lognormal amplitudes)."""
    mu, c = np.log(median), lam * floor
    a = (np.log(c) - mu) / log_sd
    share = stats.norm.sf(a)
    mean = np.exp(mu + log_sd ** 2 / 2) * stats.norm.sf(a - log_sd) / share
    return float(share), float(mean)
