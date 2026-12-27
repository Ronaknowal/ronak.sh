"""How finely to cut the cell, and how small a time step (experiment E2).  Writes grid.json.

For each cell and place: the somatic peak, the local peak and the somatic time to peak of a 1 pC
alpha input, under five ways of choosing the number of compartments N_c, and against a reference
(the place made a compartment centre, about 2.5 um compartments, and Richardson's extrapolation
from N_c and 3 N_c: tripling keeps every centre a centre).  Then the time step, at the reference
grid, for Crank-Nicolson and backward Euler."""
import json, time
import numpy as np
from cablesim import run_current, comp_at
from cells import cell, sections, lambda_m, lambda_f, G_L

t0 = time.process_time()
DT, TMAX, ONSET = 0.025, 60.0, 1.0
TAUS = [0.6, 2.4]
PLACES = {'S27': [(0, 300.0), (0, 700.0), (0, 1000.0)], 'S10': [(0, 300.0), (0, 700.0), (0, 1000.0)],
          'T27': [(0, 300.0), (1, 200.0), (1, 375.0)]}
NAMES = {0: 'dendrite', 1: 'tip a'}


def dlambda_n(sec):
    return int((sec['L'] / (0.1 * lambda_f(sec['diam'])) + 0.9) / 2) * 2 + 1


def centres(L, n, x):
    """True if distance x is a compartment centre when a section of length L has n compartments."""
    v = x * n / L - 0.5
    return abs(v - round(v)) < 1e-9


def measure(name, nsegs, sec, x, tau, dt=DT, theta=0.5):
    c = cell(name, nsegs=nsegs)
    j = comp_at(c, sec, x)
    t, V = run_current(c, j, 1.0 / (tau * np.e), tau, ONSET, TMAX, dt, record=[0, j], theta=theta)
    return dict(soma_peak=V[:, 0].max(), local_peak=V[:, 1].max(), t_peak=t[int(V[:, 0].argmax())] - ONSET,
                landed_um=c['where'][j][1] - (0 if c['sections'][sec]['parent'] < 0 else c['sections'][0]['L']))


def nearest_centring(L, x, target):
    best = None
    for n in range(1, 40 * target + 1):
        if centres(L, n, x) and (best is None or abs(n - target) < abs(best - target)):
            best = n
    return best


out = {'dt_ms': DT, 'taus_ms': TAUS, 'cases': []}
for name, places in PLACES.items():
    secs = sections(name)
    base_dl = [dlambda_n(s) for s in secs]
    base_10 = [max(1, int(np.ceil(10 * s['L'] / lambda_m(s['diam'], G_L[name])))) for s in secs]
    for sec, x in places:
        L = secs[sec]['L']
        # reference: every section about 2.5 um, the place's section adjusted so x is a centre
        ref_n = [int(np.ceil(s['L'] / 2.5)) for s in secs]
        ref_n[sec] = nearest_centring(L, x, ref_n[sec])
        cen_n = list(base_dl); cen_n[sec] = nearest_centring(L, x, base_dl[sec])
        for tau in TAUS:
            r1 = measure(name, ref_n, sec, x, tau)
            r3 = measure(name, [3 * n for n in ref_n], sec, x, tau)
            ref = {k: (9 * r3[k] - r1[k]) / 8 for k in ('soma_peak', 'local_peak', 't_peak')}
            arms = {}
            arms['one per section'] = ([1] * len(secs), measure(name, [1] * len(secs), sec, x, tau))
            arms['ten per length constant'] = (base_10, measure(name, base_10, sec, x, tau))
            arms['d_lambda'] = (base_dl, measure(name, base_dl, sec, x, tau))
            arms['d_lambda, place made a centre'] = (cen_n, measure(name, cen_n, sec, x, tau))
            # the tripling check from d_lambda: triple until the somatic and local peaks move < 1 %
            n_now, r_now, runs = list(base_dl), arms['d_lambda'][1], 1
            while True:
                n_next = [3 * n for n in n_now]
                r_next = measure(name, n_next, sec, x, tau); runs += 1
                ch = max(abs(r_next[k] / r_now[k] - 1) for k in ('soma_peak', 'local_peak'))
                n_now, r_now = n_next, r_next
                if ch < 0.01 or runs >= 4:
                    break
            arms['tripling check'] = (n_now, r_now)
            case = dict(cell=name, section=NAMES[sec], x_um=x, tau_ms=tau, reference=ref,
                        reference_nseg=ref_n, tripling_runs=runs, arms={})
            for k, (n, r) in arms.items():
                case['arms'][k] = dict(nseg=n, landed_um=r['landed_um'],
                                       soma_err=r['soma_peak'] / ref['soma_peak'] - 1,
                                       local_err=r['local_peak'] / ref['local_peak'] - 1,
                                       t_peak_err_ms=r['t_peak'] - ref['t_peak'])
            out['cases'].append(case)
            print(f"{name} {NAMES[sec]} {x:.0f} um tau {tau}: d_lambda soma {case['arms']['d_lambda']['soma_err']:+.4%} "
                  f"local {case['arms']['d_lambda']['local_err']:+.4%}; cpu {time.process_time() - t0:.1f} s", flush=True)

# time step at the reference grid of S27, 1000 um, tau 0.6 ms
secs = sections('S27'); ref_n = [nearest_centring(1200.0, 1000.0, 480)]
fine = measure('S27', ref_n, 0, 1000.0, 0.6, dt=0.00625)
steps = []
for dt in (0.2, 0.1, 0.05, 0.025, 0.0125):
    for theta, nm in ((0.5, 'Crank-Nicolson'), (1.0, 'backward Euler')):
        r = measure('S27', ref_n, 0, 1000.0, 0.6, dt=dt, theta=theta)
        steps.append(dict(dt_ms=dt, method=nm, soma_err=r['soma_peak'] / fine['soma_peak'] - 1,
                          local_err=r['local_peak'] / fine['local_peak'] - 1))
out['time_step'] = dict(nseg=ref_n, reference_dt_ms=0.00625, runs=steps)
# explicit Euler's stability limit on the 10 um grid: dt < 2 / (largest eigenvalue of C^-1 G)
c = cell('S27')
Ch = 1 / np.sqrt(c['C'])
lam_max = np.linalg.eigvalsh((Ch[:, None] * c['G'].toarray()) * Ch[None, :]).max()
out['explicit_limit_ms'] = float(2 / lam_max)
out['cpu_s'] = time.process_time() - t0
json.dump(out, open('grid.json', 'w'), indent=1)
print(f"explicit Euler limit {out['explicit_limit_ms']:.4f} ms; done, cpu {out['cpu_s']:.1f} s")
