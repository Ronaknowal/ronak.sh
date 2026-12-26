"""Pilot 3 (design pilot).
A. Power at a MATCHED false-positive rate: each arm's cut-off is set so that it rejects 5% of
   null data sets of the same shape (N, m, rho), then power is read on effect data sets.
   Arms: means_t (|t| of animal means), lmm_z (|z| from MixedLM REML), hboot (|share - .5|).
B. Unbalanced cells per animal (2..80): size and power of means_t, lmm_z, lmm_t(2N-2).
C. The counting trap: a coating that lowers the floor and leaves every cell unchanged.
Units [choice]: microvolts; tau 20, sig 40, delta 15 or 30.
"""
import sys, time, warnings
import numpy as np
from scipy import stats
warnings.filterwarnings("ignore")
import pandas as pd  # noqa: E402
import statsmodels.formula.api as smf  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
TAU, SIG = 20.0, 40.0


def data(rng, N, ms, delta):
    ys, g, a = [], [], []
    k = 0
    for grp in (0, 1):
        for j in range(N):
            m = ms[grp][j]
            ys.append(rng.normal(0, TAU) + rng.normal(0, SIG, m) + delta * grp)
            g += [grp] * m; a += [k] * m; k += 1
    return ys, np.array(g), np.array(a)


def stats_all(ys, g, a, N, rng, B=400):
    means = np.array([y.mean() for y in ys])
    t_means = stats.ttest_ind(means[N:], means[:N]).statistic
    df = pd.DataFrame({"y": np.concatenate(ys), "g": g, "a": a})
    try:
        r = smf.mixedlm("y ~ g", df, groups=df["a"]).fit(reml=True)
        z = r.params["g"] / r.bse["g"]
    except Exception:
        z = np.nan
    diffs = np.zeros(B)
    for grp, sgn in ((1, 1), (0, -1)):
        idx = np.arange(grp * N, grp * N + N)
        ai = rng.choice(idx, (B, N))
        tot = np.zeros(B); cnt = np.zeros(B)
        for b in range(B):
            for j in ai[b]:
                y = ys[j]
                s = y[rng.integers(0, len(y), len(y))]
                tot[b] += s.sum(); cnt[b] += len(s)
        diffs += sgn * tot / cnt
    share = np.mean(diffs >= 0)
    return abs(t_means), abs(z), abs(share - 0.5)


def block_A(rng, N, m, delta, reps):
    ms = [[m] * N, [m] * N]
    null = np.array([stats_all(*data(rng, N, ms, 0.0), N, rng) for _ in range(reps)])
    alt = np.array([stats_all(*data(rng, N, ms, delta), N, rng) for _ in range(reps)])
    tcrit = stats.t.ppf(0.975, 2 * N - 2)
    nominal = [np.mean(null[:, 0] > tcrit), np.nanmean(null[:, 1] > 1.959964), np.mean(null[:, 2] > 0.475)]
    pw_nom = [np.mean(alt[:, 0] > tcrit), np.nanmean(alt[:, 1] > 1.959964), np.mean(alt[:, 2] > 0.475)]
    cuts = [np.nanquantile(null[:, i], 0.95) for i in range(3)]
    pw_cal = [np.nanmean(alt[:, i] > cuts[i]) for i in range(3)]
    return nominal, pw_nom, pw_cal


if __name__ == "__main__":
    t0 = time.process_time()
    rng = np.random.default_rng(31337)
    reps = int(sys.argv[1]) if len(sys.argv) > 1 else 200
    print("A. arms: means_t lmm_z hboot; reps", reps)
    for N, m, d in ((3, 50, 30.0), (6, 50, 15.0)):
        nom, pn, pc = block_A(rng, N, m, d, reps)
        f = lambda v: " ".join(f"{x:.3f}" for x in v)
        print(f"  N={N} m={m} delta={d}: size@nominal {f(nom)} | power@nominal {f(pn)} | power@matched-size {f(pc)}")
        sys.stdout.flush()
    print("B. unbalanced m in 2..80, N 6/arm: size and power (delta 15)")
    N = 6
    res = {0.0: [], 15.0: []}
    for d in (0.0, 15.0):
        for _ in range(reps):
            ms = [list(rng.integers(2, 81, N)), list(rng.integers(2, 81, N))]
            ys, g, a = data(rng, N, ms, d)
            means = np.array([y.mean() for y in ys])
            pm = stats.ttest_ind(means[N:], means[:N]).pvalue
            df = pd.DataFrame({"y": np.concatenate(ys), "g": g, "a": a})
            try:
                r = smf.mixedlm("y ~ g", df, groups=df["a"]).fit(reml=True)
                z = r.params["g"] / r.bse["g"]
            except Exception:
                z = np.nan
            res[d].append((pm < .05, 2 * stats.norm.sf(abs(z)) < .05, 2 * stats.t.sf(abs(z), 2 * N - 2) < .05))
    for d in res:
        v = np.nanmean(np.array(res[d], float), axis=0)
        print(f"  delta={d}: means_t={v[0]:.3f} lmm_z={v[1]:.3f} lmm_t={v[2]:.3f}")
    print("C. counting trap: amplitudes lognormal (median 60 uV, sd log 0.6) [choice];")
    print("   detected if amplitude > 5 x floor; coating lowers floor 12 -> 9 uV, cells unchanged")
    amp = np.exp(np.log(60) + 0.6 * rng.standard_normal(1_000_000))
    for fl in (12.0, 9.0):
        det = amp[amp > 5 * fl]
        print(f"  floor {fl}: share detected {det.size / amp.size:.3f}, mean detected amplitude {det.mean():.1f} uV")
    print("cpu s", round(time.process_time() - t0, 1))
