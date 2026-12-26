"""Pilot 1: false positives and power of four analyses on nested data (design pilot).

Model, per cell c of animal j:  y = mu + delta*coated_j + a_j + e_jc,
a_j ~ N(0, tau2), e ~ N(0, sig2), rho = tau2/(tau2+sig2), total variance 1.
Coating is given per animal (between-animal design), N animals per arm, m cells each.

Arms (named after what they compute):
  cells_t      Welch-free pooled two-sample t over all cells (the pseudoreplicated test)
  means_t      pooled two-sample t over animal means (the summary rival)
  lmm_z        statsmodels MixedLM REML random intercept, Wald z on the coating term
  lmm_t        same estimate and SE, but referred to t with 2N-2 degrees of freedom
  hboot        hierarchical bootstrap (animals with replacement within arm, then cells
               within each chosen animal), two-sided rule of Saravanan et al. 2020:
               significant if share of bootstrap differences >= 0 is < .025 or > .975
"""
import sys, time, warnings
import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
warnings.filterwarnings("ignore")
import statsmodels.formula.api as smf  # noqa: E402
import pandas as pd  # noqa: E402


def make(rng, N, m, rho, delta):
    tau, sig = np.sqrt(rho), np.sqrt(1 - rho)
    a = rng.normal(0, tau, (2, N))
    e = rng.normal(0, sig, (2, N, m))
    y = a[:, :, None] + e
    y[1] += delta
    return y


def cells_t(y):
    return stats.ttest_ind(y[1].ravel(), y[0].ravel()).pvalue


def means_t(y):
    return stats.ttest_ind(y[1].mean(1), y[0].mean(1)).pvalue


def lmm(y):
    N, m = y.shape[1], y.shape[2]
    df = pd.DataFrame({
        "y": y.ravel(),
        "g": np.repeat([0, 1], N * m),
        "a": np.repeat(np.arange(2 * N), m),
    })
    try:
        r = smf.mixedlm("y ~ g", df, groups=df["a"]).fit(reml=True)
        z = r.params["g"] / r.bse["g"]
    except Exception:
        return np.nan, np.nan
    pz = 2 * stats.norm.sf(abs(z))
    pt = 2 * stats.t.sf(abs(z), 2 * N - 2)
    return pz, pt


def hboot(y, rng, B=400):
    N, m = y.shape[1], y.shape[2]
    diffs = np.zeros(B)
    for g, sgn in ((1, 1), (0, -1)):
        ai = rng.integers(0, N, (B, N))
        ci = rng.integers(0, m, (B, N, m))
        vals = y[g][ai[:, :, None], ci]          # B x N x m
        diffs += sgn * vals.mean(axis=(1, 2))
    share = np.mean(diffs >= 0)
    return share < 0.025 or share > 0.975


def run(N, m, rho, delta, reps, seed, do_lmm=True, do_boot=True):
    rng = np.random.default_rng(seed)
    out = {k: [] for k in ("cells_t", "means_t", "lmm_z", "lmm_t", "hboot")}
    for _ in range(reps):
        y = make(rng, N, m, rho, delta)
        out["cells_t"].append(cells_t(y) < 0.05)
        out["means_t"].append(means_t(y) < 0.05)
        if do_lmm:
            pz, pt = lmm(y)
            out["lmm_z"].append(pz < 0.05)
            out["lmm_t"].append(pt < 0.05)
        if do_boot:
            out["hboot"].append(hboot(y, rng))
    return {k: (np.mean(v) if v else np.nan) for k, v in out.items()}


if __name__ == "__main__":
    t0 = time.process_time()
    reps = int(sys.argv[1]) if len(sys.argv) > 1 else 400
    print("reps", reps)
    print("N m rho delta | cells_t means_t lmm_z lmm_t hboot")
    for (N, m, rho, delta) in [
        (3, 50, 0.2, 0.0), (3, 50, 0.05, 0.0), (6, 50, 0.2, 0.0), (6, 10, 0.2, 0.0),
        (3, 50, 0.2, 0.8), (6, 50, 0.2, 0.8), (3, 50, 0.64, 0.0),
    ]:
        r = run(N, m, rho, delta, reps, seed=1000 + N * 7 + m + int(rho * 100) + int(delta * 10))
        print(N, m, rho, delta, "|", " ".join(f"{r[k]:.3f}" for k in r))
        sys.stdout.flush()
    print("cpu s", round(time.process_time() - t0, 1))
