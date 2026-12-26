"""Pilot: simulated extracellular electrodes in simulated cortex.

EVERYTHING HERE IS A SIMULATION. No recording is used anywhere. Numbers taken
from the literature are only the calibration points listed below; all else is
our invention and is named as such in research.md.

Calibration points (claim ledger in research.md):
  density 300,000 neurons / mm^3                      Pedreira et al. 2012
  a spike of about 60 uV comes from about 50 um away  Pedreira et al. 2012
  spike band 300-6000 Hz                              Buccino et al. 2020
  detection at 6 x MAD                                Yger et al. 2018
Our assumptions: amplitude exponent p, background level sigma_bg, firing rates
lognormal with median 1 Hz, cosine tuning, trial structure, waveform shapes.

Arms per trial (features for a decoder of stimulus direction):
  truth_all   true counts of every simulated cell within the sphere
  truth_vis   true counts of the cells whose peak amplitude clears the threshold
  sorted      counts per cluster, detect -> PCA -> k-means (K fixed beforehand)
  crossings   ONE number per electrode: threshold crossings in the trial
  rms         ONE number per electrode: r.m.s. of the band-passed trace
"""
import json
import sys
import time
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")

FS = 20000.0
DT = 1.0 / FS
DENSITY = 300000.0 / 1e9      # neurons per um^3
A_REF_UV, R_REF_UM = 60.0, 50.0
THERMAL_UV = 3.0
REFRACTORY_MS = 2.0
LAMBDA_MAD = 6.0
RATE_MEDIAN_HZ = 1.0
RATE_SIGMA_LOG = 1.0


def amplitude_uv(r_um, p):
    return A_REF_UV * (R_REF_UM / np.maximum(r_um, 2.0)) ** p


def template(width_ms):
    t = np.arange(-0.8e-3, 1.4e-3, DT)
    w = width_ms * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(
        -(((t - 0.75 * w) / (0.9 * w)) ** 2))
    return (y / np.abs(y).max()).astype(np.float32)


def band_pass(x, f_lo=300.0, f_hi=6000.0):
    """300-6000 Hz by a smooth mask on the discrete Fourier transform.

    Cutoffs from SpikeInterface's default spike band (Buccino et al. 2020).
    The lesson does not own filter design (row N7/N8 does); this filter only
    has to pass a 0.3-1 ms spike with a gain near one, which is checked in
    check_gain().
    """
    n = x.size
    f = np.fft.rfftfreq(n, DT)
    m = (1.0 / (1.0 + (f_lo / np.maximum(f, 1e-9)) ** 4)) * \
        (1.0 / (1.0 + (f / f_hi) ** 4))
    return np.fft.irfft(np.fft.rfft(x) * m, n=n).astype(np.float32)


def check_gain(widths=(0.35, 0.6, 0.9)):
    """Peak gain of the band pass for our templates, so that amplitudes in
    the filtered trace can be compared with amplitudes in micro-volts."""
    out = {}
    for wd in widths:
        t = template(wd)
        pad = np.zeros(4096, dtype=np.float32)
        pad[2048 - t.size // 2: 2048 - t.size // 2 + t.size] = t
        out[wd] = float(np.abs(band_pass(pad)).max() / np.abs(t).max())
    return out


def hash_shell(p, r_in, r_out=400.0):
    r = np.linspace(r_in, r_out, 3000)
    shell = DENSITY * 4.0 * np.pi * r ** 2
    a = amplitude_uv(r, p)
    trap = getattr(np, "trapezoid", None) or np.trapz
    n = trap(shell, r)
    mean_a2 = trap(shell * a ** 2, r) / n
    rate = RATE_MEDIAN_HZ * np.exp(RATE_SIGMA_LOG ** 2 / 2.0)
    naive_rms = np.sqrt(rate * n * mean_a2 * 2.4e-4)
    return dict(n_cells=float(n), mean_a2=float(mean_a2),
                naive_rms_uv=float(naive_rms))


def make_world(sphere_um, p, seed, tuning="spread"):
    rng = np.random.default_rng(seed)
    n = int(round(4.0 / 3.0 * np.pi * sphere_um ** 3 * DENSITY))
    r = sphere_um * rng.random(n) ** (1.0 / 3.0)
    if tuning == "opposed":
        pref = np.where(rng.random(n) < 0.5, 0.0, np.pi)
    else:
        pref = rng.uniform(0, 2 * np.pi, n)
    return dict(
        n=n, r=r, amp=amplitude_uv(r, p),
        pref=pref,
        rate=RATE_MEDIAN_HZ * np.exp(rng.normal(0.0, RATE_SIGMA_LOG, n)),
        depth=rng.uniform(0.3, 1.0, n),
        width=rng.uniform(0.35, 0.9, n), rng=rng)


def one_electrode(stim, sphere_um=60.0, p=2.0, sigma_bg=15.0, trial_s=1.0,
                  seed=11, k_clusters=8, tuning="spread"):
    t0 = time.process_time()
    w = make_world(sphere_um, p, seed, tuning)
    rng = w["rng"]
    n_samp = int(trial_s * FS)
    temps = [template(x) for x in w["width"]]
    gains = check_gain(tuple(w["width"]))
    gain_arr = np.array([gains[x] for x in w["width"]])
    amp_eff = w["amp"] * gain_arr          # peak height in the filtered trace
    half = temps[0].size // 2
    n_trials = stim.size

    truth = np.zeros((n_trials, w["n"]))
    crossings = np.zeros(n_trials)
    rms = np.zeros(n_trials)
    snips, snip_trial, snip_owner, snip_time = [], [], [], []
    thr_list = []
    hash_amp = np.sqrt(hash_shell(p, sphere_um)["mean_a2"])
    hash_rate = 20000.0           # impulses per second, spectrum only
    bg_scale = None

    for tr in range(n_trials):
        s = stim[tr]
        rate = np.maximum(w["rate"] * (1.0 + w["depth"] * np.cos(s - w["pref"])), 0.0)
        trace = rng.normal(0.0, THERMAL_UV, n_samp).astype(np.float32)
        n_imp = rng.poisson(hash_rate * trial_s)
        imp = np.zeros(n_samp, dtype=np.float32)
        pos = rng.integers(0, n_samp, n_imp)
        np.add.at(imp, pos, -np.abs(rng.normal(0, 1, n_imp)).astype(np.float32))
        bg = np.convolve(imp, template(0.6), mode="same").astype(np.float32)
        if bg_scale is None:
            bg_scale = sigma_bg / float(np.std(bg))
        trace += bg * np.float32(bg_scale)

        n_sp = rng.poisson(rate * trial_s)
        times_all, owner_all = [], []
        for i in np.flatnonzero(n_sp):
            t_i = np.sort(rng.integers(half, n_samp - half, n_sp[i]))
            if t_i.size > 1:                       # dead time
                keep = [t_i[0]]
                for x in t_i[1:]:
                    if x - keep[-1] >= REFRACTORY_MS * 1e-3 * FS:
                        keep.append(x)
                t_i = np.asarray(keep)
            truth[tr, i] = t_i.size
            tp = temps[i] * np.float32(w["amp"][i])
            for x in t_i:
                trace[x - half:x - half + tp.size] += tp
            times_all.append(t_i)
            owner_all.append(np.full(t_i.size, i))

        bp = band_pass(trace)
        mad = np.median(np.abs(bp)) / 0.6745
        thr = -LAMBDA_MAD * mad
        thr_list.append(-thr)
        below = bp < thr
        st = np.flatnonzero(below & ~np.r_[False, below[:-1]])
        if st.size:
            keep = [st[0]]
            for x in st[1:]:
                if x - keep[-1] >= int(1e-3 * FS):
                    keep.append(x)
            st = np.asarray(keep)
        crossings[tr] = st.size
        rms[tr] = np.sqrt(np.mean(bp ** 2))

        if times_all:
            at = np.concatenate(times_all)
            ac = np.concatenate(owner_all)
            o = np.argsort(at)
            at, ac = at[o], ac[o]
        else:
            at = np.empty(0, dtype=np.int64)
            ac = np.empty(0, dtype=np.int64)
        pre, post = int(0.4e-3 * FS), int(0.9e-3 * FS)
        tol = int(0.5e-3 * FS)
        for x in st:
            if x - pre < 0 or x + post > n_samp:
                continue
            snips.append(bp[x - pre:x + post])
            snip_trial.append(tr)
            snip_time.append(int(x))
            own = -1
            if at.size:
                lo = np.searchsorted(at, x - tol)
                hi = np.searchsorted(at, x + tol)
                if hi > lo:
                    # the owner is the cell that puts the most voltage here,
                    # not merely the nearest spike in time
                    cand = ac[lo:hi]
                    own = int(cand[np.argmax(amp_eff[cand])])
            snip_owner.append(own)

    snips = np.asarray(snips, dtype=np.float32)
    snip_trial = np.asarray(snip_trial)
    snip_owner = np.asarray(snip_owner)
    snip_time = np.asarray(snip_time)
    thr_uv = float(np.mean(thr_list))
    visible = amp_eff >= thr_uv

    # --- sorting: PCA(3) + k-means, K fixed beforehand -----------------------
    labels = np.zeros(snips.shape[0], dtype=np.int64)
    if snips.shape[0] > k_clusters * 5:
        X = snips - snips.mean(0, keepdims=True)
        u, sv, vt = np.linalg.svd(X, full_matrices=False)
        F = X @ vt[:3].T
        rs = np.random.default_rng(seed + 7)
        C = F[rs.choice(F.shape[0], k_clusters, replace=False)]
        for _ in range(40):
            d = ((F[:, None, :] - C[None]) ** 2).sum(-1)
            labels = d.argmin(1)
            for c in range(k_clusters):
                m = labels == c
                if m.any():
                    C[c] = F[m].mean(0)
        sorted_counts = np.zeros((n_trials, k_clusters))
        for c in range(k_clusters):
            m = labels == c
            np.add.at(sorted_counts[:, c], snip_trial[m], 1.0)
        # control: same number of groups, split at random, no waveform used
        rlab = np.random.default_rng(seed + 13).integers(0, k_clusters, labels.size)
        random_counts = np.zeros((n_trials, k_clusters))
        for c in range(k_clusters):
            m = rlab == c
            np.add.at(random_counts[:, c], snip_trial[m], 1.0)
    else:
        sorted_counts = np.zeros((n_trials, 1))
        random_counts = np.zeros((n_trials, 1))

    # cluster quality against the simulation's own truth
    qual = []
    for c in range(k_clusters):
        m = labels == c
        if not m.any():
            continue
        own = snip_owner[m]
        vals, cnts = np.unique(own[own >= 0], return_counts=True)
        if cnts.size == 0:
            qual.append(dict(cluster=c, n=int(m.sum()), purity=0.0, main=-1,
                             isi_viol=0.0, noise_share=1.0))
            continue
        main = int(vals[cnts.argmax()])
        purity = float(cnts.max() / m.sum())
        tt = np.sort(snip_time[m] + snip_trial[m] * int(trial_s * FS) * 10)
        isi = np.diff(tt) / FS * 1000.0
        qual.append(dict(cluster=c, n=int(m.sum()), purity=purity, main=main,
                         isi_viol=float(np.mean(isi < REFRACTORY_MS)) if isi.size else 0.0,
                         noise_share=float(np.mean(own < 0)),
                         n_cells_over_10pct=int(np.sum(cnts / m.sum() > 0.10))))
    return dict(
        truth_all=truth, truth_vis=truth[:, visible], sorted=sorted_counts,
        random_groups=random_counts,
        crossings=crossings[:, None], rms=rms[:, None],
        info=dict(n_cells=w["n"], sphere_um=sphere_um, p=p, sigma_bg=sigma_bg,
                  threshold_uv=thr_uv, visible_cells=int(visible.sum()),
                  visible_radius_um=float(R_REF_UM * (A_REF_UV / thr_uv) ** (1.0 / p)),
                  crossings_per_s=float(crossings.mean() / trial_s),
                  true_spikes_per_s=float(truth.sum() / (n_trials * trial_s)),
                  snippets=int(snips.shape[0]),
                  hash=hash_shell(p, sphere_um),
                  mean_amp_visible_uv=float(amp_eff[visible].mean()) if visible.any() else 0.0,
                  gain_narrow=float(gains[min(gains)]), gain_broad=float(gains[max(gains)]),
                  visible_narrow=int(np.sum(visible & (w["width"] < 0.5))),
                  n_narrow=int(np.sum(w["width"] < 0.5)),
                  visible_broad=int(np.sum(visible & (w["width"] > 0.75))),
                  n_broad=int(np.sum(w["width"] > 0.75)),
                  proc_s=time.process_time() - t0),
        quality=qual)


def decode(feats, stim, seed=3):
    """Ridge regression of (cos s, sin s) on features; R^2 on held-out trials."""
    n = stim.size
    rng = np.random.default_rng(seed)
    idx = rng.permutation(n)
    tr, te = idx[: n // 2], idx[n // 2:]
    Y = np.c_[np.cos(stim), np.sin(stim)]
    X = np.asarray(feats, dtype=float)
    if X.ndim == 1:
        X = X[:, None]
    mu, sd = X[tr].mean(0), X[tr].std(0) + 1e-9
    Xs = (X - mu) / sd
    best = None
    for lam in [0.1, 1.0, 10.0, 100.0, 1000.0]:
        A = Xs[tr].T @ Xs[tr] + lam * np.eye(Xs.shape[1])
        W = np.linalg.solve(A, Xs[tr].T @ (Y[tr] - Y[tr].mean(0)))
        P = Xs[te] @ W + Y[tr].mean(0)
        ss = 1.0 - ((Y[te] - P) ** 2).sum() / ((Y[te] - Y[te].mean(0)) ** 2).sum()
        ang = np.degrees(np.abs(np.angle(np.exp(1j * (np.arctan2(P[:, 1], P[:, 0]) - stim[te])))))
        cand = (ss, float(np.median(ang)), lam)
        if best is None or cand[0] > best[0]:
            best = cand
    return dict(r2=float(best[0]), median_angle_deg=best[1], ridge=best[2],
                n_features=int(X.shape[1]))


def main():
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 11
    n_trials = int(sys.argv[2]) if len(sys.argv) > 2 else 200
    n_elec = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    trial_s = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
    p = float(sys.argv[5]) if len(sys.argv) > 5 else 2.0
    sigma_bg = (float(sys.argv[6]) if len(sys.argv) > 6
                else hash_shell(p, 60.0)["naive_rms_uv"])
    tuning = sys.argv[7] if len(sys.argv) > 7 else "spread"
    rng = np.random.default_rng(seed * 100 + 1)
    stim = rng.integers(0, 8, n_trials) * (2 * np.pi / 8)

    per, infos, quals = [], [], []
    for e in range(n_elec):
        r = one_electrode(stim, p=p, sigma_bg=sigma_bg, trial_s=trial_s,
                          seed=seed * 1000 + e, tuning=tuning)
        per.append(r)
        infos.append(r["info"])
        quals.append(r["quality"])
        print(f"electrode {e}: " + json.dumps(r["info"]))

    res = {"info": infos, "quality": quals, "n_trials": n_trials,
           "n_electrodes": n_elec, "trial_s": trial_s, "seed": seed}
    for q in quals:
        if q:
            print("quality: purity mean %.3f, unowned share mean %.3f, "
                  "isi<2ms mean %.4f" % (
                      sum(c["purity"] for c in q) / len(q),
                      sum(c["noise_share"] for c in q) / len(q),
                      sum(c["isi_viol"] for c in q) / len(q)))
            break
    counts = sorted(set([e for e in (1, 2, 4, 8, 16, 32) if e <= n_elec] + [n_elec]))
    res["sweep"] = {}
    for ne in counts:
        row = {}
        for name in ["truth_all", "truth_vis", "sorted", "random_groups",
                     "crossings", "rms"]:
            F = np.concatenate([x[name] for x in per[:ne]], axis=1)
            row[name] = decode(F, stim)
        res["sweep"][ne] = row
        print(f"-- {ne} electrode(s): " + "  ".join(
            f"{k}={v['r2']:.3f}" for k, v in row.items()))
    for name in ["truth_all", "truth_vis", "sorted", "random_groups",
                 "crossings", "rms"]:
        res[name] = res["sweep"][n_elec][name]
    with open(f"res_s{seed}_e{n_elec}_t{n_trials}_p{int(p)}_b{int(sigma_bg)}_{tuning}.json",
              "w", encoding="utf-8") as f:
        json.dump(res, f, indent=1)
    print("proc_s", round(sum(i["proc_s"] for i in infos), 1))


if __name__ == "__main__":
    main()
