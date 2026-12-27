"""Pilot 1 (seeds 11-12): honest-effect checks for experiments A-D. Not for the page."""
import sys, time
import numpy as np
from ring import *

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
T = 0.25
M = 4000


def run(phi, noise, rng, kappa=1.0, train=True, shuffle=False, **nk):
    th_tr = rng.uniform(-np.pi, np.pi, M)
    th = rng.uniform(-np.pi, np.pi, M)
    n_tr = simulate(th_tr, phi, T, rng, noise, kappa=kappa, **nk)
    n = simulate(th, phi, T, rng, noise, kappa=kappa, **nk)
    out = {}
    out["brightest"] = errors(dec_brightest(n, phi, rng), th)
    out["vector sum"] = errors(dec_vector(n, phi, T), th)
    out["likelihood"] = errors(dec_likelihood(n, phi, T, kappa=kappa), th)
    out["posterior mean"] = errors(dec_posterior_mean(n, phi, T, kappa=kappa), th)
    if train:
        fl = FittedLine().fit(n_tr, th_tr, rng)
        out["fitted line"] = errors(fl.predict(n), th)
    sb = {k: float(np.degrees(np.mean(wrap(0)))) for k in out}
    return out, th, n


def line(label, out, extra=""):
    print(f"{label:34s} " + "  ".join(f"{k[:10]:>10s} {summary(v)['rms']:6.2f}/{summary(v)['big']:.3f}" for k, v in out.items()) + extra)


for seed in (11, 12):
    rng = np.random.default_rng(seed)
    print(f"\n=== seed {seed}: A, own noise, even ring, kappa 1, T {T} s (rms deg / share >45)")
    for N in (8, 16, 32, 64, 128):
        phi = faces(N)
        out, th, n = run(phi, "own", rng)
        crb = np.degrees(1 / np.sqrt(np.mean(fisher(th, phi, T))))
        line(f"N={N}", out, f"   CR sd {crb:.2f}")

    print(f"\n=== seed {seed}: B, uneven ring (density 1+0.8cos), own noise, N 32: signed bias by lantern direction")
    phi = faces(32, 0.8)
    rngb = np.random.default_rng(seed + 100)
    th = np.repeat(np.array([-135, -90, -45, 0, 45, 90, 135, 180]) * DEG, 2000)
    n = simulate(th, phi, T, rngb, "own")
    th_tr = rngb.uniform(-np.pi, np.pi, M); n_tr = simulate(th_tr, phi, T, rngb, "own")
    fl = FittedLine().fit(n_tr, th_tr, rngb)
    ests = {"vector sum": dec_vector(n, phi, T), "likelihood": dec_likelihood(n, phi, T), "fitted line": fl.predict(n),
            "brightest": dec_brightest(n, phi, rngb)}
    for k, e in ests.items():
        b = [np.degrees(np.angle(np.mean(np.exp(1j * wrap(e[i*2000:(i+1)*2000] - th[i*2000]))))) for i in range(8)]
        r = np.sqrt(np.mean(errors(e, th) ** 2))
        print(f"  {k:12s} bias at -135..180: " + " ".join(f"{x:+6.1f}" for x in b) + f"   rms {r:.2f}")
    # even ring, same N, for comparison
    phi_e = faces(32)
    n = simulate(th, phi_e, T, rngb, "own")
    e = dec_vector(n, phi_e, T)
    b = [np.degrees(np.angle(np.mean(np.exp(1j * wrap(e[i*2000:(i+1)*2000] - th[i*2000]))))) for i in range(8)]
    print(f"  even ring, vector sum bias: " + " ".join(f"{x:+6.1f}" for x in b))

    print(f"\n=== seed {seed}: C, width (kappa) at N 16 and N 64, own noise: likelihood rms, share>45, CR sd")
    for N in (16, 64):
        phi = faces(N)
        for Tw in (0.05, 0.25):
            row = []
            for kappa in (0.5, 1, 2, 4, 8, 16, 32, 64):
                th = rng.uniform(-np.pi, np.pi, M)
                n = simulate(th, phi, Tw, rng, "own", kappa=kappa)
                e = errors(dec_likelihood(n, phi, Tw, kappa=kappa), th)
                crb = np.degrees(1 / np.sqrt(np.mean(fisher(th, phi, Tw, kappa=kappa))))
                row.append(f"k{kappa}:{summary(e)['rms']:.1f}/{summary(e)['big']:.3f}/{crb:.1f}")
            print(f"  N {N} T {Tw}: " + "  ".join(row))

    print(f"\n=== seed {seed}: D, noise kinds, even ring: rms/share>45 and mean pairwise correlation at a fixed direction")
    for noise in ("own", "mist", "sway"):
        for N in (16, 64, 256):
            phi = faces(N)
            out, th, n = run(phi, noise, rng)
            # pairwise noise correlation at theta = 0, 3000 repeats
            nn = simulate(np.zeros(3000), phi, T, rng, noise)
            C = np.corrcoef(nn.T); iu = np.triu_indices(N, 1)
            cc = np.nanmean(C[iu])
            # shuffled: each meter's count taken from another trial at the same direction (only at theta = 0)
            line(f"{noise} N={N}", out, f"   mean corr {cc:+.3f}")
    print("  sway sd 3 deg: floor for any readout = 3 deg rms")

print(f"\nprocessor s {time.process_time() - t0:.1f}")
