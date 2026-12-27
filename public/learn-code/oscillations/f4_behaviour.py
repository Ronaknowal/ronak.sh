"""F4: testing for a rhythm in detection after a reset, when there is none and when there is one.

One simulated experiment: 12 people; detection measured at 50 delays after a reset (100 to 1,080 ms in
20 ms steps), 30 trials per delay. A person's chance to detect at delay t is logistic(0.4 + c(t) +
A cos(2 pi 6 t + phi)), where c(t) is that person's own course over delays: an AR(1) series over the
50 delays with SD 0.6 and carry-over rho_AR, the same on all of that person's trials (rows with SD 0
have no course at all). A is the rhythm (0 = none), phi a small random phase per person.
Test statistic: largest amplitude at 4-8 Hz of the group curve (Hann window) after removing a
second-order polynomial. Nulls (300 draws each):
  shuffle-in-time: each person's trials shuffled across delays (drawn as a multivariate
                   hypergeometric split of that person's hits, which is the same thing);
  AR(1) surrogate: series with the lag-1 correlation and SD of the detrended group curve;
  detrend-only:    the shuffle null after removing a fourth-order polynomial instead.
A test calls a rhythm when p < .05. 400 experiments per row (seeds 27500 + row * 1000 + experiment).
Writes runs/f4_behaviour_exp400.json.  python -B f4_behaviour.py [--check]
"""
import json
import pathlib
import sys
import time

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = pathlib.Path(__file__).resolve().parent
N_SUB, N_DEL, N_TR, DT, N_NULL = 12, 50, 30, 0.02, 300
T = np.arange(N_DEL) * DT + 0.1
FREQ = np.fft.rfftfreq(N_DEL, DT)
BAND = (FREQ >= 4) & (FREQ <= 8)
HANN = np.hanning(N_DEL)
CHECK = '--check' in sys.argv
ROWS = [('no course', 0.0, 0.0, 0.0), ('rho 0', 0.6, 0.0, 0.0), ('rho 0.5', 0.6, 0.5, 0.0), ('rho 0.8', 0.6, 0.8, 0.0),
        ('rho 0.9', 0.6, 0.9, 0.0), ('rho 0.8, rhythm 0.15', 0.6, 0.8, 0.15), ('rho 0.8, rhythm 0.25', 0.6, 0.8, 0.25),
        ('rho 0.8, rhythm 0.5', 0.6, 0.8, 0.5)]
V2 = np.vander(T, 3)
V4 = np.vander(T, 5)
P2 = V2 @ np.linalg.pinv(V2)
P4 = V4 @ np.linalg.pinv(V4)


def stat(y, P):
    """Largest 4-8 Hz amplitude of curve(s) y (..., N_DEL) after polynomial removal by projector P."""
    r = y - y @ P.T
    return np.abs(np.fft.rfft(r * HANN, axis=-1))[..., BAND].max(axis=-1)


def ar1(rng, rho, sd, size):
    x = np.empty(size + (N_DEL,))
    x[..., 0] = rng.standard_normal(size) * sd
    e = rng.standard_normal(size + (N_DEL,)) * sd * np.sqrt(1 - rho ** 2)
    for i in range(1, N_DEL):
        x[..., i] = rho * x[..., i - 1] + e[..., i]
    return x


def experiment(rng, sd, rho, amp):
    course = ar1(rng, rho, sd, (N_SUB,)) if sd > 0 else np.zeros((N_SUB, N_DEL))
    logit = 0.4 + course + amp * np.cos(2 * np.pi * 6.0 * T + rng.uniform(0, 0.5, (N_SUB, 1)))
    p = 1 / (1 + np.exp(-logit))
    return rng.binomial(N_TR, p)  # hits per person and delay


def tests(rng, hits):
    y = hits.sum(0) / (N_SUB * N_TR)
    obs2, obs4 = stat(y, P2), stat(y, P4)
    null = np.zeros((N_NULL, N_DEL))
    for s in range(N_SUB):
        null += rng.multivariate_hypergeometric([N_TR] * N_DEL, int(hits[s].sum()), size=N_NULL)
    null /= N_SUB * N_TR
    p_shuffle = float(np.mean(stat(null, P2) >= obs2))
    p_detrend = float(np.mean(stat(null, P4) >= obs4))
    yd = y - P2 @ y
    r1 = float(np.clip(np.corrcoef(yd[:-1], yd[1:])[0, 1], -0.95, 0.95))
    sur = ar1(rng, r1, yd.std(), (N_NULL,))
    p_ar = float(np.mean(stat(sur, P2) >= obs2))
    return dict(shuffle=p_shuffle, ar1=p_ar, detrend4=p_detrend, r1=r1), y


t0 = time.process_time()
n_exp = 3 if CHECK else 400
rows = []
for k, (name, sd, rho, amp) in enumerate(ROWS):
    ps, example = [], None
    for e in range(n_exp):
        rng = np.random.default_rng(27500 + k * 1000 + e)
        res, y = tests(rng, experiment(rng, sd, rho, amp))
        ps.append(res)
        if e == 0:
            example = y.round(5).tolist()
    called = {t: float(np.mean([q[t] < 0.05 for q in ps])) for t in ('shuffle', 'ar1', 'detrend4')}
    rows.append(dict(row=name, sd=sd, rho_AR=rho, rhythm=amp, called=called,
                     p=[{t: q[t] for t in ('shuffle', 'ar1', 'detrend4')} for q in ps], example_curve=example))
    print(f"{name:22s}: called rhythmic  shuffle {called['shuffle']:.3f}  AR(1) surrogate {called['ar1']:.3f}  "
          f"detrend-only {called['detrend4']:.3f}   ({n_exp} experiments; processor s {time.process_time() - t0:.0f})")
    sys.stdout.flush()
if not CHECK:
    out = dict(part='F4', experiments=n_exp, nulls=N_NULL, delays_ms=(T * 1000).round(1).tolist(), rows=rows,
               cpu_seconds=time.process_time() - t0)
    (HERE / "runs").mkdir(exist_ok=True)
    (HERE / "runs" / "f4_behaviour_exp400.json").write_text(json.dumps(out), encoding="utf-8")
    print(f"wrote runs/f4_behaviour_exp400.json; processor s {out['cpu_seconds']:.0f}")
