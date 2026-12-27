"""Reading an input's size from the somatic trace alone (experiment E3).  Writes inverse.json.

Exam 1 (cells S27 and T27, current inputs): ten worlds, seeds 1201-1210, each with 400 past and
400 test inputs.  Past inputs sit on a 50 um grid with input time constants 0.3, 0.6, 1.2, 2.4 ms;
test inputs sit 25 um off that grid with 0.42, 0.85, 1.7 ms.  10 % of inputs are at the soma.
Charges are log-uniform from 0.005 to 0.05 pC (a choice).  Slow noise: Ornstein-Uhlenbeck with a
20 ms correlation time, 0, 0.02 or 0.05 mV r.m.s. (a choice).
Exam 2 (T27, conductance inputs, no noise): a grid of places, speeds and sizes.

Every arm gets one log scale fitted on past inputs of known size from the questioned cell, and
every arm that uses the area gets its own integration window from the same list.  The one arm given
no input of known size (the wrong-cell lookup with no scale) has its window fixed at 115 ms.  After
the finished page was checked, the wrong-cell lookup's neighbour count and the fitted readout's window
were given their own tuning (they had borrowed the right-cell lookup's count and the area's window)."""
import json, sys, time
import numpy as np
from scipy.signal import lfilter
from cablesim import run_current, run_conductance, transfer, comp_at
from cells import cell, sections, SECTION_NAMES

t0 = time.process_time()
DT_SIM, DT_OUT, TMAX, ONSET = 0.025, 0.1, 125.0, 5.0
PAST_TAUS, TEST_TAUS = [0.3, 0.6, 1.2, 2.4], [0.42, 0.85, 1.7]
WINDOWS = [10, 20, 40, 60, 80, 100, 115]
KS = [5, 15, 45]
NOISES = [0.0, 0.02, 0.05]
BINS = [('below 4', 0, 4), ('4 to 20', 4, 20), ('above 20', 20, np.inf)]
t = np.arange(0, TMAX + 1e-9, DT_OUT)
step = int(round(DT_OUT / DT_SIM))


def places(name, c, offset):
    """(compartment, path distance um) on a 50 um grid shifted by offset; the soma is (0, 0)."""
    res = []
    secs = sections(name)
    for k, s in enumerate(secs):
        base = 0.0 if s['parent'] < 0 else secs[s['parent']]['L']
        for x in np.arange(50.0 - offset, s['L'] + 1e-9, 50.0):
            res.append((comp_at(c, k, min(x, s['L'] - 1e-6)), base + x))
    return res


def unit_responses(name):
    """Somatic response to 1 pC at every compartment (reciprocity), for every speed, plus R_tr."""
    c = cell(name)
    U = {}
    for tau in PAST_TAUS + TEST_TAUS:
        _, V = run_current(c, 0, 1.0 / (tau * np.e), tau, ONSET, TMAX, DT_SIM)
        U[tau] = V[::step]                    # time x compartment
    Rtr = np.array([transfer(c, j, 0) for j in range(c['n'])])
    return c, U, Rtr


CELLS = {nm: unit_responses(nm) for nm in ('S27', 'S10', 'T27')}
print(f"unit responses, cpu {time.process_time() - t0:.1f} s", flush=True)


def ou(n, sigma, rng, tc=20.0):
    if sigma == 0:
        return np.zeros((n, len(t)))
    a = np.exp(-DT_OUT / tc)
    e = rng.standard_normal((n, len(t))) * sigma * np.sqrt(1 - a * a)
    e[:, 0] = sigma * rng.standard_normal(n)
    return lfilter([1.0], [1.0, -a], e, axis=1)


def draw(name, n, rng, sigma, past):
    c, U, Rtr = CELLS[name]
    P = places(name, c, 0.0 if past else 25.0)
    taus = PAST_TAUS if past else TEST_TAUS
    at_soma = rng.random(n) < 0.10
    pi = rng.integers(0, len(P), n)
    comp = np.where(at_soma, 0, [P[i][0] for i in pi])
    dist = np.where(at_soma, 0.0, [P[i][1] for i in pi])
    tau = np.array(taus)[rng.integers(0, len(taus), n)]
    Q = np.exp(rng.uniform(np.log(0.005), np.log(0.05), n))
    clean = np.stack([Q[i] * U[tau[i]][:, comp[i]] for i in range(n)])
    v = clean + ou(n, sigma, rng)
    return dict(comp=comp, dist=dist, tau=tau, Q=Q, clean_peak=clean.max(1), v=v)


def features(v):
    base = v[:, t < ONSET].mean(1, keepdims=True)
    w = v - base
    after = t >= ONSET
    pk = w[:, after].max(1)
    rise = t[after][w[:, after].argmax(1)] - ONSET
    hw = DT_OUT * (w[:, after] >= pk[:, None] / 2).sum(1)
    areas = {W: DT_OUT * w[:, (t >= ONSET) & (t < ONSET + W)].sum(1) for W in WINDOWS}
    return dict(pk=pk, rise=rise, hw=hw, area=areas)


def lookup(Ftab, Xtab, F, k, exclude_self=False):
    s = Ftab.std(0)
    out = np.empty(len(F), dtype=int)
    for i, f in enumerate(F):
        d = np.sqrt((((Ftab - f) / s) ** 2).sum(1))
        if exclude_self:
            d[i] = np.inf
        nn = np.argsort(d)[:k]
        out[i] = Xtab[nn][np.argsort(Xtab[nn])[len(nn) // 2]]   # median place (a compartment index)
    return out


def fit_scale(raw, logQ):
    r = raw - logQ
    sc = np.median(r)
    return sc, np.median(np.abs(r - sc))


def score(err, mask=None):
    e = np.abs(err if mask is None else err[mask])
    if len(e) == 0:
        return None
    return dict(n=int(len(e)), median=float(np.median(e)), within20=float(np.mean(e < np.log(1.2))),
                p90=float(np.quantile(e, 0.9)))


def wrong_table(name):
    return {'S27': 'S10', 'T27': 'S27'}[name]


def exam1(name, sigma, world):
    rng = np.random.default_rng(world * 10 + NOISES.index(sigma))
    past = draw(name, 400, rng, sigma, True)
    test = draw(name, 400, rng, sigma, False)
    wname = wrong_table(name)
    wpast = draw(wname, 400, rng, sigma, True)      # the wrong cell's own simulated past
    _, _, Rtr = CELLS[name]
    _, _, Rtr_w = CELLS[wname]
    fp, ft, fw = features(past['v']), features(test['v']), features(wpast['v'])
    lQp, lQt = np.log(past['Q']), np.log(test['Q'])
    R_in = Rtr[0]
    Fp, Ft, Fw = (np.c_[f['rise'], f['hw']] for f in (fp, ft, fw))
    chosen, errs = {}, {}
    # 1 peak read at the soma (the size of 1 pC at the soma with the median past speed)
    pk1 = CELLS[name][1][0.6][:, 0].max()
    sc, _ = fit_scale(np.log(np.maximum(fp['pk'], 1e-9) / pk1), lQp)
    errs['peak read at the soma'] = np.log(np.maximum(ft['pk'], 1e-9) / pk1) - sc - lQt
    chosen['peak read at the soma'] = dict(scale=sc)

    def area_arm(key, denom_p, denom_t):
        best = None
        for W in WINDOWS:
            raw = np.log(np.maximum(fp['area'][W], 1e-9) / denom_p)
            sc, mad = fit_scale(raw, lQp)
            if best is None or mad < best[0]:
                best = (mad, W, sc)
        _, W, sc = best
        errs[key] = np.log(np.maximum(ft['area'][W], 1e-9) / denom_t) - sc - lQt
        chosen[key] = dict(window_ms=W, scale=sc)
        return W, sc
    Wa, sca = area_arm('area read at the soma', R_in, R_in)
    # 3 shape lookup on the right cell: k tuned on past (leave one out)
    best = None
    for k in KS:
        pl = lookup(Fp, past['comp'], Fp, k, exclude_self=True)
        r = np.log(np.maximum(fp['area'][Wa], 1e-9) / Rtr[pl]) - lQp
        mad = np.median(np.abs(r - np.median(r)))
        if best is None or mad < best[0]:
            best = (mad, k)
    k_r = best[1]
    pl_p = lookup(Fp, past['comp'], Fp, k_r, exclude_self=True)
    pl_t = lookup(Fp, past['comp'], Ft, k_r)
    area_arm('shape lookup, right cell', Rtr[pl_p], Rtr[pl_t]); chosen['shape lookup, right cell']['k'] = k_r
    # 3b shape lookup on the wrong cell: its table is the wrong cell's own simulated past and its
    # own R_tr.  Its neighbour count is tuned on the questioned cell's known-size past, through the
    # wrong table only (the right cell's table is never used by this arm).
    best = None
    for k in KS:
        plw = lookup(Fw, wpast['comp'], Fp, k)
        r = np.log(np.maximum(fp['area'][Wa], 1e-9) / Rtr_w[plw]) - lQp
        mad = np.median(np.abs(r - np.median(r)))
        if best is None or mad < best[0]:
            best = (mad, k)
    k_w = best[1]
    plw_p = lookup(Fw, wpast['comp'], Fp, k_w)
    plw_t = lookup(Fw, wpast['comp'], Ft, k_w)
    area_arm('shape lookup, wrong cell', Rtr_w[plw_p], Rtr_w[plw_t]); chosen['shape lookup, wrong cell']['k'] = k_w
    # 3c the same with no scale: no input of known size is used at all, so neither a scale nor a
    # window can be fitted.  Its neighbour count is chosen on the wrong cell's own past (leave one
    # out, by the error of the place found); its window is fixed at the longest, 115 ms.
    best = None
    for k in KS:
        plw = lookup(Fw, wpast['comp'], Fw, k, exclude_self=True)
        dist_of = {cc: d for cc, d in zip(wpast['comp'], wpast['dist'])}
        e = np.median(np.abs(np.array([dist_of[cc] for cc in plw]) - wpast['dist']))
        if best is None or e < best[0]:
            best = (e, k)
    k_n = best[1]
    pln_t = lookup(Fw, wpast['comp'], Ft, k_n)
    errs['shape lookup, wrong cell, no scale'] = np.log(np.maximum(ft['area'][115], 1e-9) / Rtr_w[pln_t]) - lQt
    chosen['shape lookup, wrong cell, no scale'] = dict(k=k_n, window_ms=115)
    # 4 fitted readout, with its own window: the one whose least-squares fit on past leaves the
    # smallest median absolute residual
    def X(f, W):
        return np.c_[np.ones(len(f['pk'])), np.log(np.maximum(f['pk'], 1e-9)), np.log(np.maximum(f['area'][W], 1e-9)),
                     f['rise'], f['hw']]
    best = None
    for W in WINDOWS:
        cf = np.linalg.lstsq(X(fp, W), lQp, rcond=None)[0]
        mad = np.median(np.abs(X(fp, W) @ cf - lQp))
        if best is None or mad < best[0]:
            best = (mad, W, cf)
    _, Wf, coef = best
    errs['fitted readout'] = X(ft, Wf) @ coef - lQt
    chosen['fitted readout'] = dict(window_ms=Wf)
    # 5 plain middle: the area arm shrunk towards the past average with one tuned weight
    est_p = np.log(np.maximum(fp['area'][Wa], 1e-9) / R_in) - sca
    est_t = np.log(np.maximum(ft['area'][Wa], 1e-9) / R_in) - sca
    m = lQp.mean()
    ws = np.linspace(0, 1, 21)
    w = ws[int(np.argmin([np.median(np.abs((1 - w) * est_p + w * m - lQp)) for w in ws]))]
    errs['area shrunk to the average'] = (1 - w) * est_t + w * m - lQt
    chosen['area shrunk to the average'] = dict(weight=float(w))
    # simplest guess: the past average
    errs['the past average'] = m - lQt
    # 6 told the place: a limit
    area_arm('told the place (a limit)', Rtr[past['comp']], Rtr[test['comp']])
    snr = test['clean_peak'] / sigma if sigma > 0 else np.full(len(lQt), np.inf)
    res = {}
    for key, e in errs.items():
        res[key] = {'all': score(e)}
        if sigma > 0:
            for bn, lo, hi in BINS:
                res[key][bn] = score(e, (snr >= lo) & (snr < hi))
    return res, chosen, dict(clean_peak_range=[float(test['clean_peak'].min()), float(test['clean_peak'].max())],
                             clean_peak_median=float(np.median(test['clean_peak'])))


out = {'worlds': list(range(1201, 1211)), 'noise_mV': NOISES, 'windows_ms': WINDOWS, 'ks': KS,
       'bins': [b[0] for b in BINS], 'exam1': {}}
part = sys.argv[1] if len(sys.argv) > 1 else 'all'
for name in ('S27', 'T27'):
    if part not in ('all', name):
        continue
    out['exam1'][name] = {}
    for sigma in NOISES:
        rows = []
        for wld in out['worlds']:
            res, chosen, info = exam1(name, sigma, wld)
            rows.append(dict(world=wld, scores=res, chosen=chosen, info=info))
        out['exam1'][name][str(sigma)] = rows
        print(f"{name} noise {sigma}: cpu {time.process_time() - t0:.1f} s", flush=True)

if part in ('all', 'exam2'):
    # exam 2: T27, conductance inputs, no noise; reversal 65 mV above rest
    c, U, Rtr = CELLS['T27']
    R_in = Rtr[0]
    def gdraw(offset, taus, sizes):
        rows = []
        for comp, dist in [(0, 0.0)] + places('T27', c, offset):
            for tau in taus:
                for g in sizes:
                    tt, V, q = run_conductance(c, comp, g * 1e-3, tau, ONSET, 65.0, TMAX, 0.05, [0])
                    v = V[::2, 0][:len(t)]
                    rows.append(dict(comp=comp, dist=dist, tau=tau, g_nS=g, q=q, q_rest=g * 1e-3 * 65.0 * tau * np.e, v=v))
        return rows
    gp = gdraw(0.0, [0.3, 1.2], [0.3, 3.0])
    gt = gdraw(25.0, TEST_TAUS, [0.2, 1.0, 5.0])
    print(f"exam 2 sims, cpu {time.process_time() - t0:.1f} s", flush=True)
    cur = draw('T27', 400, np.random.default_rng(12010), 0.0, True)   # current-input past, world 1201's size
    def stack(rows):
        return dict(v=np.stack([r['v'] for r in rows]), comp=np.array([r['comp'] for r in rows]),
                    q=np.array([r['q'] for r in rows]), q_rest=np.array([r['q_rest'] for r in rows]),
                    g=np.array([r['g_nS'] for r in rows]))
    GP, GT = stack(gp), stack(gt)
    ex2 = {'n_test': int(len(GT['q'])), 'delivered_share_by_size': {}, 'fit_on': {}}
    for g in (0.2, 1.0, 5.0):
        m = GT['g'] == g
        ex2['delivered_share_by_size'][str(g)] = dict(median=float(np.median(GT['q'][m] / GT['q_rest'][m])),
                                                    min=float(np.min(GT['q'][m] / GT['q_rest'][m])))
    ft = features(GT['v'])
    for fit_name, P, target in (('current past', cur, np.log(cur['Q'])), ('conductance past', GP, np.log(GP['q_rest']))):
        fp = features(P['v'])
        res = {}
        for key, dp, dt_ in (('area read at the soma', np.full(len(target), R_in), np.full(len(GT['q']), R_in)),
                             ('told the place (a limit)', Rtr[P['comp']], Rtr[GT['comp']])):
            best = None
            for W in WINDOWS:
                raw = np.log(np.maximum(fp['area'][W], 1e-9) / dp)
                sc, mad = fit_scale(raw, target)
                if best is None or mad < best[0]:
                    best = (mad, W, sc)
            _, W, sc = best
            est = np.log(np.maximum(ft['area'][W], 1e-9) / dt_) - sc
            res[key] = {str(g): score((est - np.log(GT['q_rest']))[GT['g'] == g]) for g in (0.2, 1.0, 5.0)}
            res[key + ', against delivered charge'] = {str(g): score((est - np.log(GT['q']))[GT['g'] == g]) for g in (0.2, 1.0, 5.0)}
        pk1 = CELLS['T27'][1][0.6][:, 0].max()
        sc, _ = fit_scale(np.log(np.maximum(fp['pk'], 1e-9) / pk1), target)
        est = np.log(np.maximum(ft['pk'], 1e-9) / pk1) - sc
        res['peak read at the soma'] = {str(g): score((est - np.log(GT['q_rest']))[GT['g'] == g]) for g in (0.2, 1.0, 5.0)}
        ex2['fit_on'][fit_name] = res
    out['exam2'] = ex2
out['cpu_s'] = time.process_time() - t0
json.dump(out, open(f'inverse-{part}.json', 'w'), indent=1)
print(f"done, cpu {out['cpu_s']:.1f} s")
