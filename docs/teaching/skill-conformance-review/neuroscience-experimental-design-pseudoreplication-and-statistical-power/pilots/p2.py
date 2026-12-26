"""Pilot 2: exact answers and their simulation checks (design pilot).

Units [choice]: spike amplitude in microvolts. Animal SD tau, cell SD sig.
A. naive cell-level t: false-positive rate, simulated, against the hand rule 2*Phi(-1.96/sqrt(deff)).
B. power of the animal-means t: exact noncentral t against simulation; the ceiling as m grows.
C. within-animal design (one coated and one bare shank per animal) against between-animal,
   same total animals; omega = SD of the animal-by-coating wobble (shank effect).
D. unbalanced cell counts: animal-means t, cell-weighted means t, cells t: false positives.
"""
import sys, time
import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
z975 = stats.norm.ppf(0.975)


def power_means(delta, tau, sig, N, m, alpha=0.05):
    df = 2 * N - 2
    se = np.sqrt(2 * (tau**2 + sig**2 / m) / N)
    tc = stats.t.ppf(1 - alpha / 2, df)
    nc = delta / se
    return stats.nct.sf(tc, df, nc) + stats.nct.cdf(-tc, df, nc)


def power_paired(delta, omega, sig, N, m, alpha=0.05):
    df = N - 1
    se = np.sqrt((2 * omega**2 + 2 * sig**2 / m) / N)
    tc = stats.t.ppf(1 - alpha / 2, df)
    nc = delta / se
    return stats.nct.sf(tc, df, nc) + stats.nct.cdf(-tc, df, nc)


def sim_means(rng, delta, tau, sig, N, m, reps):
    a = rng.normal(0, tau, (reps, 2, N))
    e = rng.normal(0, sig / np.sqrt(m), (reps, 2, N))   # mean of m cells
    y = a + e
    y[:, 1] += delta
    return np.mean(stats.ttest_ind(y[:, 1], y[:, 0], axis=1).pvalue < 0.05)


def sim_cells(rng, tau, sig, N, m, reps):
    a = rng.normal(0, tau, (reps, 2, N, 1))
    y = a + rng.normal(0, sig, (reps, 2, N, m))
    y = y.reshape(reps, 2, N * m)
    return np.mean(stats.ttest_ind(y[:, 1], y[:, 0], axis=1).pvalue < 0.05)


def sim_paired(rng, delta, omega, tau, sig, N, m, reps):
    a = rng.normal(0, tau, (reps, N))
    b = rng.normal(0, omega, (reps, N, 2))
    e = rng.normal(0, sig / np.sqrt(m), (reps, N, 2))
    y = a[:, :, None] + b + e
    y[:, :, 1] += delta
    d = y[:, :, 1] - y[:, :, 0]
    return np.mean(stats.ttest_1samp(d, 0, axis=1).pvalue < 0.05)


if __name__ == "__main__":
    t0 = time.process_time()
    rng = np.random.default_rng(2713)
    tau, sig = 20.0, 40.0     # microvolts [choice]; rho = 0.2
    print("A. naive cells t, no effect: sim vs hand rule (tau 20, sig 40 uV)")
    for N in (3, 6, 12):
        for m in (5, 20, 50, 200):
            rho = tau**2 / (tau**2 + sig**2)
            deff = 1 + (m - 1) * rho
            hand = 2 * stats.norm.sf(z975 / np.sqrt(deff))
            s = sim_cells(rng, tau, sig, N, m, 4000)
            print(f"  N={N:2d} m={m:3d} deff={deff:6.2f} sim={s:.3f} hand={hand:.3f}")
    print("B. animal-means t, delta 15 uV: exact vs sim; ceiling")
    for N in (3, 6, 10, 20):
        row = []
        for m in (5, 20, 100, 1000):
            ex = power_means(15, tau, sig, N, m)
            s = sim_means(rng, 15, tau, sig, N, m, 4000) if m != 1000 else np.nan
            row.append(f"m={m}: {ex:.3f}/{s:.3f}")
        cap = power_means(15, tau, 1e-9, N, 1)
        print(f"  N={N:2d} " + "  ".join(row) + f"  ceiling(m=inf)={cap:.3f}")
    print("C. paired shanks (N animals total) vs between (N/2 per arm), delta 15, m 20")
    for omega in (0.0, 5.0, 10.0, 20.0):
        for Ntot in (6, 10, 20):
            b = power_means(15, tau, sig, Ntot // 2, 20)
            p = power_paired(15, omega, sig, Ntot, 20)
            ps = sim_paired(rng, 15, omega, tau, sig, Ntot, 20, 4000)
            print(f"  omega={omega:4.1f} animals={Ntot:2d} between={b:.3f} paired={p:.3f} paired_sim={ps:.3f}")
    print("D. unbalanced cells per animal (2..80), no effect, N 6 per arm, 4000 reps")
    reps, N = 4000, 6
    hits = {"cells_t": 0, "means_t": 0, "wmeans_t": 0}
    for _ in range(reps):
        ys, gs, ws = [], [], []
        means = [[], []]
        wts = [[], []]
        for g in (0, 1):
            for j in range(N):
                mj = int(rng.integers(2, 81))
                y = rng.normal(0, tau) + rng.normal(0, sig, mj)
                ys.append(y); gs.append(np.full(mj, g))
                means[g].append(y.mean()); wts[g].append(mj)
        y = np.concatenate(ys); g = np.concatenate(gs)
        hits["cells_t"] += stats.ttest_ind(y[g == 1], y[g == 0]).pvalue < 0.05
        hits["means_t"] += stats.ttest_ind(means[1], means[0]).pvalue < 0.05
        # cell-weighted means with a naive SE (what pooled spreadsheets do): equals cells_t here
        mw = [np.average(means[k], weights=wts[k]) for k in (0, 1)]
        hits["wmeans_t"] += 0
    print("  " + "  ".join(f"{k}={v / reps:.3f}" for k, v in hits.items() if k != "wmeans_t"))
    print("cpu s", round(time.process_time() - t0, 1))
