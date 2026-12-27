"""F1: damped and sustained rhythms of the E/I rate model, and what their frequency follows.

(a) drive mu_ext_E in {0.8, 0.95, 1.05, 1.2} x noise SD in {0.05, 0.1, 0.2, 0.3}, 20 runs of 60 s.
    For each run: peak frequency, peak over background, envelope CV, share of time with power above
    6 x its median, cycles kept; the same for the linear resonator (AR(2)) fitted to that run; and
    the envelope CV from the first 20 s only.
(b) frequency against drive (0.75 to 1.4 in steps of 0.05) at noise 0.1, and against tau_I
    (x 0.75, 1, 1.25, 1.5 of 4 ms) at drives 0.8 and 1.05; 20 runs of 60 s.
Every run of one part uses the same noise streams in every setting (seed 27000 + 100 * part + run).
Also: the step-halving check (dt 0.05 ms against 0.1 ms, 20 s) for drive 1.05, noise 0.1, run 1.
Writes runs/f1_regimes_T60s_dt0.1_runs20.json. Run from this folder:  python -B f1_regimes.py
"""
import json
import pathlib
import sys
import time

import numpy as np
from scipy import signal

import engine as eng

sys.stdout.reconfigure(encoding="utf-8")
HERE = pathlib.Path(__file__).resolve().parent
RUNS, T = 20, 60000.0
t0 = time.process_time()


def batch(settings, part):
    """settings: list of (mu_ext_E, sigma, tau_I). Returns traces (n, len(settings) * RUNS)."""
    mus, sig, tau, seeds = [], [], [], []
    for (m, s, ti) in settings:
        for r in range(1, RUNS + 1):
            mus.append(m); sig.append(s); tau.append(ti); seeds.append(27000 + 100 * part + r)
    return eng.run_sites(mus, sig, seeds, T, tau_I=tau)


def summarise(x, settings, with_rival):
    rows = []
    for c, (m, s, ti) in enumerate(settings):
        reg = eng.regime(m, ti)
        row = dict(mu_ext_E=m, sigma=s, tau_I=ti, regime=reg, runs=[])
        for r in range(RUNS):
            tr = x[:, c * RUNS + r].astype(float)
            mm = eng.measures(tr)
            if with_rival:
                rival, info = eng.ar2_rival(tr, 27900 + r)
                mm['rival'] = eng.measures(rival)
                mm['rival']['pole_radius'] = info['pole_radius']
                mm['env_cv_20s'] = eng.measures(tr[:20000])['env_cv']
            row['runs'].append(mm)
        if with_rival:
            f, P = signal.welch(x[:, c * RUNS].astype(float) - x[:, c * RUNS].mean(), fs=eng.FS, nperseg=1000)
            rv, _ = eng.ar2_rival(x[:, c * RUNS].astype(float), 27900)
            _, Pr = signal.welch(rv, fs=eng.FS, nperseg=1000)
            sel = f <= 120
            row['spectrum_run1'] = dict(f=f[sel].tolist(), P=P[sel].tolist(), P_rival=Pr[sel].tolist())
            row['trace_run1'] = x[5000:6000, c * RUNS].astype(float).round(5).tolist()
            _, env = eng.band_envelope(x[:, c * RUNS].astype(float), row['runs'][0]['f_peak'])
            row['envelope_run1'] = env[5000:6000].round(5).tolist()
        rows.append(row)
        print(f"  mu_ext_E {m} sigma {s} tau_I {ti}: {reg[0]['kind'] if reg else '?'}; median peak "
              f"{np.median([q['f_peak'] for q in row['runs']]):.0f} Hz, envelope CV "
              f"{np.median([q['env_cv'] for q in row['runs']]):.3f}")
        sys.stdout.flush()
    return rows


A = [(m, s, 4.0) for m in (0.8, 0.95, 1.05, 1.2) for s in (0.05, 0.1, 0.2, 0.3)]
print("(a) regimes")
xa = batch(A, 1)
rows_a = summarise(xa, A, True)
del xa
print(f"  processor s so far {time.process_time() - t0:.0f}")

B = [(round(m, 2), 0.1, 4.0) for m in np.arange(0.75, 1.4001, 0.05)]
B += [(m, 0.1, 4.0 * f) for m in (0.8, 1.05) for f in (0.75, 1.25, 1.5)]
print("(b) frequency against drive and tau_I")
xb = batch(B, 2)
rows_b = summarise(xb, B, False)
del xb
print(f"  processor s so far {time.process_time() - t0:.0f}")

print("step-halving check, mu_ext_E 1.05, sigma 0.1, run 1")
half = {}
for dt in (0.1, 0.05):
    x = eng.run_sites([1.05], [0.1], [27101], 20000.0, dt=dt)
    half[str(dt)] = eng.measures(x[:, 0].astype(float))
    print(f"  dt {dt} ms: " + ", ".join(f"{k} {v:.3f}" for k, v in half[str(dt)].items()))

out = dict(part='F1', runs=RUNS, T_ms=T, dt_ms=0.1, a=rows_a, b=rows_b, halving=half,
           cpu_seconds=time.process_time() - t0)
(HERE / "runs").mkdir(exist_ok=True)
(HERE / "runs" / "f1_regimes_T60s_dt0.1_runs20.json").write_text(json.dumps(out), encoding="utf-8")
print(f"wrote runs/f1_regimes_T60s_dt0.1_runs20.json; processor s {out['cpu_seconds']:.0f}")
