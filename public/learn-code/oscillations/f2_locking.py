"""F2: phase locking between two recorded sites, A and B, under five wirings, and the pulse test.

Sites are E/I rate-model sites (engine.py) with drives 0.90 (A), 0.95 (B), 0.92 (hidden source S)
and noise SD 0.1. Wirings: A drives B (5 ms); S drives A and B (2 and 7 ms); S drives A and B (4 and
4 ms); no link; A drives B and S drives both (the link and the source at half weight, then scaled).
Weights are calibrated on tuning run 1 (seed 27300) so that the A-B phase-locking value is 0.80:
a grid of 16 weights in one 20 s simulation, then linear interpolation, then a check run.
Finals: 20 runs (seeds 27301-27320) x 30 s, pulses off and on. Pulses: 2 ms, +3.0 on A's input,
every 250 to 450 ms (the same times in every wiring and run). Measures: PLV, lag of B behind A (ms),
B's phase concentration 10, 20 and 40 ms after the pulses and at random sham times, A's at 20 ms.
Writes runs/f2_locking_T30s_runs20.json. Run from this folder:  python -B f2_locking.py
"""
import json
import pathlib
import sys
import time

import numpy as np

import engine as eng

sys.stdout.reconfigure(encoding="utf-8")
HERE = pathlib.Path(__file__).resolve().parent
t0 = time.process_time()
DRIVE = dict(A=0.90, B=0.95, S=0.92)
SIGMA = 0.1
WIRINGS = ['A drives B', 'hidden source, 2 and 7 ms', 'hidden source, 4 and 4 ms', 'no link', 'A drives B and hidden source']


def layout(wiring, w, start):
    """Sites (drives) and links of one copy of a wiring whose first site has index `start`."""
    A, B, S = start, start + 1, start + 2
    if wiring == 'A drives B':
        return [DRIVE['A'], DRIVE['B']], [(B, A, w, 5.0)]
    if wiring == 'hidden source, 2 and 7 ms':
        return [DRIVE['A'], DRIVE['B'], DRIVE['S']], [(A, S, w, 2.0), (B, S, w, 7.0)]
    if wiring == 'hidden source, 4 and 4 ms':
        return [DRIVE['A'], DRIVE['B'], DRIVE['S']], [(A, S, w, 4.0), (B, S, w, 4.0)]
    if wiring == 'no link':
        return [DRIVE['A'], DRIVE['B']], []
    wl, ws = w  # combined: (link weight, source weight)
    return [DRIVE['A'], DRIVE['B'], DRIVE['S']], [(B, A, wl, 5.0), (A, S, ws, 2.0), (B, S, ws, 7.0)]


def build(copies):
    """copies: list of (wiring, weight, seed, pulsed). Returns drives, seeds, links, pulses, A/B index."""
    drives, seeds, links, hit, ab = [], [], [], [], []
    for wiring, w, seed, pulsed in copies:
        d, l = layout(wiring, w, len(drives))
        ab.append((len(drives), len(drives) + 1))
        if pulsed:
            hit.append(len(drives))
        drives += d
        seeds += [seed * 10 + k for k in range(len(d))]
        links += l
    return drives, seeds, links, (dict(sites=hit, times=PULSES) if hit else None), ab


def plv_lag(xa, xb):
    f0, _, _ = eng.peak(xb)
    pa, pb = eng.phases(xa, f0), eng.phases(xb, f0)
    d = np.exp(1j * (pa[500:-500] - pb[500:-500]))
    return float(abs(d.mean())), float(np.angle(d.mean()) / (2 * np.pi * f0) * 1000.0), f0, pa, pb


def conc(ph, times_ms):
    idx = np.asarray(np.round(times_ms), int)
    return float(abs(np.exp(1j * ph[idx]).mean()))


rng = np.random.default_rng(27399)
times, t = [], 300.0
while t < 30000.0 - 300.0:
    times.append(t)
    t += rng.uniform(250.0, 450.0)
PULSES = np.array(times)
SHAM = np.sort(np.random.default_rng(27398).uniform(300.0, 29600.0, len(PULSES)))
NULL95 = float(np.sqrt(-np.log(0.05) / len(PULSES)))

# ---------------------------------------------------------------- calibration on tuning run 1
grid = np.geomspace(0.05, 1.2, 16)


def calibrate(wiring, weights):
    copies = [(wiring, w, 27300, False) for w in weights]
    drives, seeds, links, pulses, ab = build(copies)
    x = eng.run_sites(drives, SIGMA, seeds, 20000.0, links=links)
    return np.array([plv_lag(x[:, a].astype(float), x[:, b].astype(float))[0] for a, b in ab])


def pick(weights, plv, target=0.80):
    order = np.argsort(weights)
    w, p = np.asarray(weights)[order], plv[order]
    for i in range(len(w) - 1):
        if (p[i] - target) * (p[i + 1] - target) <= 0:
            return float(w[i] + (target - p[i]) * (w[i + 1] - w[i]) / (p[i + 1] - p[i]))
    return float(w[np.argmin(abs(p - target))])


weights, tuning = {}, {}
for wiring in WIRINGS[:3]:
    plv = calibrate(wiring, grid)
    weights[wiring] = pick(grid, plv)
    tuning[wiring] = dict(grid=grid.tolist(), plv=plv.tolist())
    print(f"{wiring}: weight {weights[wiring]:.4f}")
    sys.stdout.flush()
half = (0.5 * weights['A drives B'], 0.5 * weights['hidden source, 2 and 7 ms'])
scales = np.geomspace(0.5, 2.5, 16)
plv = calibrate(WIRINGS[4], [(s * half[0], s * half[1]) for s in scales])
sc = pick(scales, plv)
weights[WIRINGS[4]] = (sc * half[0], sc * half[1])
tuning[WIRINGS[4]] = dict(scales=scales.tolist(), plv=plv.tolist())
weights['no link'] = 0.0
print(f"combined: link {weights[WIRINGS[4]][0]:.4f}, source {weights[WIRINGS[4]][1]:.4f}")
check_copies = [(w, weights[w], 27300, False) for w in WIRINGS]
drives, seeds, links, pulses, ab = build(check_copies)
x = eng.run_sites(drives, SIGMA, seeds, 20000.0, links=links)
check = {w: plv_lag(x[:, a].astype(float), x[:, b].astype(float))[0] for w, (a, b) in zip(WIRINGS, ab)}
print("check run (tuning seed):", {k: round(v, 3) for k, v in check.items()})
print(f"  processor s so far {time.process_time() - t0:.0f}")

# ---------------------------------------------------------------- finals
copies = [(w, weights[w], 27300 + r, pulsed) for r in range(1, 21) for pulsed in (False, True) for w in WIRINGS]
drives, seeds, links, pulses, ab = build(copies)
x = eng.run_sites(drives, SIGMA, seeds, 30000.0, links=links, pulses=pulses)
rows = {(w, p): [] for w in WIRINGS for p in (False, True)}
lab = {}
for (w, wt, seed, pulsed), (a, b) in zip(copies, ab):
    xa, xb = x[:, a].astype(float), x[:, b].astype(float)
    plv, lag, f0, pa, pb = plv_lag(xa, xb)
    rec = dict(run=seed - 27300, plv=plv, lag_ms=lag, f_B=f0, f_A=eng.peak(xa)[0],
               B_after={str(d): conc(pb, PULSES + d) for d in (10, 20, 40)},
               B_sham=conc(pb, SHAM + 20), A_after=conc(pa, PULSES + 20))
    rows[(w, pulsed)].append(rec)
    if seed == 27301:
        lab[f"{w}|{'pulses' if pulsed else 'none'}"] = dict(
            A=xa[5000:5400].round(5).tolist(), B=xb[5000:5400].round(5).tolist(),
            pulses_in_window=[float(q - 5000) for q in PULSES if 5000 <= q < 5400],
            B_phase_20ms=[float(v) for v in pb[np.asarray(np.round(PULSES + 20), int)]])
for w in WIRINGS:
    for p in (False, True):
        r = rows[(w, p)]
        print(f"{w:30s} pulses {'on ' if p else 'off'}: PLV {np.median([q['plv'] for q in r]):.3f} lag "
              f"{np.median([q['lag_ms'] for q in r]):+.2f} ms, B after pulse (20 ms) median "
              f"{np.median([q['B_after']['20'] for q in r]):.3f}, above {NULL95:.3f} in "
              f"{sum(q['B_after']['20'] > NULL95 for q in r)} of 20")
out = dict(part='F2', weights={k: v for k, v in weights.items()}, tuning=tuning, check=check, n_pulses=len(PULSES),
           null95=NULL95, rows=[dict(wiring=w, pulses=p, runs=rows[(w, p)]) for w in WIRINGS for p in (False, True)],
           lab=lab, cpu_seconds=time.process_time() - t0)
(HERE / "runs").mkdir(exist_ok=True)
(HERE / "runs" / "f2_locking_T30s_runs20.json").write_text(json.dumps(out), encoding="utf-8")
print(f"wrote runs/f2_locking_T30s_runs20.json; processor s {out['cpu_seconds']:.0f}")
