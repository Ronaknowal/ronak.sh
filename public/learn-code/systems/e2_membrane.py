"""E2: how far one measured response carries, in a membrane driven by an excitatory conductance.
Every arm predicts from what it could know: the rest response and the rule from the input train alone;
the fitted kernel, the averaged response and the twin runs around the mean voltage and mean input of
their OWN measurement runs. (Scoring them around the test run's own mean, as first done, is kept as
'own_mean' beside them.)
Seeds: test 1-10 at each rate (4 s each after 0.2 s); the averaged response's pool of test inputs from
seeds 1000 x rate + k; the fitted kernel from seed 201; the twin-run limit from seeds 7000 + k.
Writes e2.json. [ours]"""
import json, time
import numpy as np
from scipy import stats
import systems as S

DT = S.DT
RATES = (200, 500, 1000, 1500, 2000, 3000)     # Hz, many inputs lumped into one train [choice]
CLAIM_LIMIT = 15.0                             # mV above rest: claims only below it [choice, under the
#                                                textbook's 20 to 30 mV from rest to spike initiation]
TEST_SEEDS = range(1, 11)
T_TEST, BURN = 4.0, 0.2
LAGS = int(round(0.1 / DT))                    # 100 ms of answer
PERIOD = int(round(0.25 / DT))                 # one test input every 250 ms
PRE = int(round(5e-3 / DT))                    # baseline: the 5 ms before each test input
POOL = 4800                                    # test inputs per rate; draws of 75, 300, 1200, 4800 are disjoint
BUDGETS = (75, 300, 1200, 4800)
RUN = 20.0                                     # s per measurement run (76 test inputs each)
t0 = time.process_time()
B = int(round(BURN / DT))


def windows(rate, seed0, n, system):
    """Voltage on n added test inputs, each minus the mean of the 5 ms before it (what an experimenter
    can measure: no second run with the same background)."""
    ws, base, inp, s = [], [], [], seed0
    while len(ws) < n:
        spk = S.poisson(rate, RUN, s); s += 1
        inp.append(spk[B:].mean())                  # background inputs per step, before the test inputs
        idx = np.arange(B, spk.size - LAGS, PERIOD); spk[idx] += 1
        V = system(spk)
        ws += [V[i:i + LAGS] - V[i - PRE:i].mean() for i in idx]
        base += [V[i - PRE:i].mean() for i in idx]  # the voltage just before each test input
    return np.array(ws[:n]), float(np.mean(base)), float(np.mean(inp))


def shape_fit(k):
    """Two numbers fitted to an averaged answer: amplitude and the membrane's decay, with tau_e fixed.
    Decay searched from 1 to 20 ms in 0.05 ms steps."""
    t = np.arange(k.size) * DT
    best = None
    for tau in np.arange(1.0e-3, 20.0001e-3, 0.05e-3):
        if abs(tau - S.TAU_E) < 1e-6:
            continue
        b = np.exp(-t / tau) - np.exp(-t / S.TAU_E)
        a = (b @ k) / (b @ b); r = ((k - a * b) ** 2).sum()
        if best is None or r < best[0]:
            best = (r, a, tau)
    return best[1] * (np.exp(-t / best[2]) - np.exp(-t / S.TAU_E)), best[2]


def fitted_kernel(rate, g, seed=201, step=5, lags=200):
    """Least squares from 20 s of the input train and the voltage, on a 0.5 ms grid, 100 ms of lags.
    It is told the input times; the averaged response is not."""
    spk = S.poisson(rate, RUN, seed)
    V = S.simulate(spk, g)[B:]; s = spk[B:]
    m = (V.size // step) * step
    Vc = V[:m].reshape(-1, step).mean(1); sc = s[:m].reshape(-1, step).sum(1)
    X = np.stack([np.roll(sc, k) for k in range(lags)], 1)[lags:]
    X = X - X.mean(0); y = Vc[lags:] - Vc[lags:].mean()
    w, *_ = np.linalg.lstsq(X, y, rcond=None)
    return w, float(np.linalg.cond(X)), float(Vc.mean()), float(sc.mean())


def predict_fitted(spk, w, mean_v, step=5, s_mean=None):
    s = spk[B:]; m = (s.size // step) * step
    sc = s[:m].reshape(-1, step).sum(1)
    return mean_v + np.repeat(np.convolve(sc - (sc.mean() if s_mean is None else s_mean), w)[:sc.size], step)


def around(spk, k, v_mean, s_mean):
    """A measured answer k convolved with the input train, around a mean voltage and a mean input per step."""
    return v_mean + np.convolve(spk - s_mean, k)[:spk.size][B:]


def score(p, V):
    V = V[:p.size]
    return dict(mean_err=float((p.mean() - S.E_L) / (V.mean() - S.E_L) - 1), sd_ratio=float(p.std() / V.std()),
                rmse_sd=float(np.sqrt(((p - V) ** 2).mean()) / V.std()))


def summary(vals):
    v = np.asarray(vals, float); n = v.size
    h = stats.t.ppf(0.975, n - 1) * v.std(ddof=1) / np.sqrt(n)
    return dict(median=float(np.median(v)), mean=float(v.mean()), lo=float(v.mean() - h), hi=float(v.mean() + h),
                min=float(v.min()), max=float(v.max()), all=[float(x) for x in v])


if __name__ == '__main__':
    g = S.unit_conductance()
    h0 = S.rest_response(g)
    g2 = S.unit_conductance(DT / 2); h2 = S.rest_response(g2, DT / 2)
    out = {'g_unit': g, 'rest_peak_mV': float(h0.max()), 'rest_peak_ms': float(h0.argmax() * DT * 1e3),
           'rest_area_mV_ms': float(h0.sum() * DT * 1e3), 'rest_sq_area': float((h0 ** 2).sum() * DT),
           'step_check': {'g_unit_half_step': g2, 'area_half_step': float(h2.sum() * DT / 2 * 1e3)}}
    print('E2. One measured response, a membrane driven by an excitatory conductance [ours]')
    print(f"one input at rest: g_e jumps by {g:.5f} g_L, answer peaks at {h0.max():.3f} mV after {out['rest_peak_ms']:.1f} ms, "
          f"area {out['rest_area_mV_ms']:.3f} mV ms (half step: g {g2:.5f}, area {out['step_check']['area_half_step']:.3f})")

    # ---- the estimator where the truth is known: the same membrane driven by currents (linear)
    lin_system = lambda s: S.E_L + np.convolve(s, h0)[:s.size]
    val = {}
    for n in BUDGETS:
        e = [float(np.sqrt(((windows(500, 5000 + 97 * r, n, lin_system)[0].mean(0) - h0[:LAGS]) ** 2).mean())) for r in range(4)]
        val[str(n)] = e
    out['validation'] = val
    print('\naveraged response on the linear membrane, 500 Hz background, 4 repeats: RMS error against the true answer')
    for n in BUDGETS:
        m = np.mean(val[str(n)])
        print(f"   {n:5d} test inputs: {m:.4f} mV   x sqrt(N) = {m*np.sqrt(n):.3f}")

    out['rates'] = {}
    for rate in RATES:
        r = {}
        tests = []
        for seed in TEST_SEEDS:
            spk = S.poisson(rate, T_TEST, seed)
            V = S.simulate(spk, g)[B:]
            tests.append((spk, V))
        dv = [float(V.mean() - S.E_L) for _, V in tests]
        r['dV'] = summary(dv)
        r['formula_overshoot'] = summary([d / (S.DELTA_E - d) for d in dv])
        r['claimed'] = bool(np.median(dv) < CLAIM_LIMIT)
        arms = {}
        # rest response, Campbell, driving-force rule, mean only
        rest, hand, mean_only, camp_mean, camp_sd = [], [], [], [], []
        for spk, V in tests:
            lin = np.convolve(spk, h0)[:spk.size][B:]
            rest.append(score(S.E_L + lin, V)); hand.append(score(S.E_L + S.driving_force_rule(lin), V))
            mean_only.append(score(np.full(V.size, V.mean()), V))
            camp_mean.append(rate * out['rest_area_mV_ms'] * 1e-3 / (V.mean() - S.E_L) - 1)
            camp_sd.append(np.sqrt(rate * out['rest_sq_area']) / V.std())
        arms['rest response'] = rest; arms['driving-force rule'] = hand; arms['mean only'] = mean_only
        r['campbell'] = {'mean_err': summary(camp_mean), 'sd_ratio': summary(camp_sd)}
        # fitted kernel
        w, cond, fit_v, fit_s = fitted_kernel(rate, g)
        r['fitted_condition'] = cond
        own = {}
        arms['fitted kernel'] = [score(predict_fitted(spk, w, fit_v, s_mean=fit_s), V) for spk, V in tests]
        own['fitted kernel'] = [score(predict_fitted(spk, w, V.mean()), V) for spk, V in tests]
        # limit: the answer computed on top of the mean conductance (reads the simulation's own rate)
        gbar = g * rate * S.TAU_E
        s1 = np.zeros(LAGS); s1[0] = 1.0
        vbar = (S.E_L + gbar * S.E_E) / (1 + gbar)
        dec = np.exp(-DT / S.TAU_E); Vl = np.empty(LAGS); v = vbar; gx = g
        for i in range(LAGS):
            tot = 1 + gbar + gx; vinf = (S.E_L + (gbar + gx) * S.E_E) / tot
            v = vinf + (v - vinf) * np.exp(-DT * tot / S.TAU_M); Vl[i] = v - vbar; gx *= dec
        arms['limit: answer on the mean conductance'] = [score(around(spk, Vl, vbar, rate * DT), V) for spk, V in tests]
        if rate <= 2000:
            # limit: twin runs replay the identical background with and without the test inputs (300 of them)
            tw, s, tv, ts = [], 7000 + rate, [], []
            while len(tw) < 300:
                spk = S.poisson(rate, RUN, s); s += 1
                base = S.simulate(spk, g)
                tv.append(base[B:].mean()); ts.append(spk[B:].mean())
                idx = np.arange(B, spk.size - LAGS, PERIOD); spk2 = spk.copy(); spk2[idx] += 1
                diff = S.simulate(spk2, g) - base
                tw += [diff[i:i + LAGS] for i in idx]
            kt = np.mean(tw[:300], 0)
            arms['limit: twin runs'] = [score(around(spk, kt, np.mean(tv), np.mean(ts)), V) for spk, V in tests]
            own['limit: twin runs'] = [score(around(spk, kt, V.mean(), spk[B:].mean()), V) for spk, V in tests]
            # the averaged response: one pool, disjoint draws; its own mean voltage and input from the same runs
            pool, pv, ps = windows(rate, 1000 * rate, POOL, lambda s_: S.simulate(s_, g))
            r['averaged_mean_mV'] = pv
            r['averaged'] = {}
            for n in BUDGETS:
                draws = [pool[j * n:(j + 1) * n].mean(0) for j in range(POOL // n)]
                raw_med, fit_med, decays, peaks, raw_own, fit_own = [], [], [], [], [], []
                for k in draws:
                    kf, tau = shape_fit(k)
                    decays.append(tau * 1e3); peaks.append(float(k.max()))
                    raw_med.append(np.median([score(around(spk, k, pv, ps), V)['rmse_sd'] for spk, V in tests]))
                    fit_med.append(np.median([score(around(spk, kf, pv, ps), V)['rmse_sd'] for spk, V in tests]))
                    raw_own.append(np.median([score(around(spk, k, V.mean(), spk[B:].mean()), V)['rmse_sd'] for spk, V in tests]))
                    fit_own.append(np.median([score(around(spk, kf, V.mean(), spk[B:].mean()), V)['rmse_sd'] for spk, V in tests]))
                r['averaged'][str(n)] = {'draws': len(draws), 'raw_rmse_sd': summary(raw_med) if len(draws) > 1 else {'median': raw_med[0], 'all': raw_med},
                                         'shape_rmse_sd': summary(fit_med) if len(draws) > 1 else {'median': fit_med[0], 'all': fit_med},
                                         'shape_decay_ms': [float(x) for x in decays], 'raw_peak_mV': peaks,
                                         'own_mean': {'raw': float(np.median(raw_own)), 'shape': float(np.median(fit_own))}}
            # traces of test seed 1 for the lab: 300 ms from 1.0 s, every 0.5 ms
            spk, V = tests[0]
            a, z = int(round(0.8 / DT)), int(round(1.1 / DT))
            lin = np.convolve(spk, h0)[:spk.size][B:]
            k1200 = pool[:1200].mean(0)
            pick = lambda p: [round(float(x), 3) for x in p[a:z:5]]
            r['trace'] = {'t_ms': [round((i - a) * DT * 1e3, 1) for i in range(a, z, 5)], 'true': pick(V),
                          'rest response': pick(S.E_L + lin), 'driving-force rule': pick(S.E_L + S.driving_force_rule(lin)),
                          'fitted kernel': pick(predict_fitted(spk, w, fit_v, s_mean=fit_s)),
                          'averaged response, 1200 inputs': pick(around(spk, k1200, pv, ps)),
                          'limit: twin runs': pick(around(spk, kt, np.mean(tv), np.mean(ts)))}
        r['arms'] = {name: {m: summary([x[m] for x in v]) for m in ('mean_err', 'sd_ratio', 'rmse_sd')} for name, v in arms.items()}
        dif = [hh['rmse_sd'] - ff['rmse_sd'] for hh, ff in zip(arms['driving-force rule'], arms['fitted kernel'])]
        r['rule_minus_fitted'] = summary(dif)
        r['own_mean'] = {name: {m: summary([x[m] for x in v]) for m in ('mean_err', 'sd_ratio', 'rmse_sd')} for name, v in own.items()}
        r['rule_minus_fitted_own_mean'] = summary([hh['rmse_sd'] - ff['rmse_sd'] for hh, ff in zip(arms['driving-force rule'], own['fitted kernel'])])
        out['rates'][str(rate)] = r
        print(f"\n{rate} Hz: mean depolarization {r['dV']['median']:.2f} mV (median of 10), formula over-prediction "
              f"{100*r['formula_overshoot']['median']:.1f}%{'' if r['claimed'] else '   [above 15 mV: spikes blocked]'}")
        for name, v in r['arms'].items():
            print(f"   {name:40s} mean error {100*v['mean_err']['median']:+6.1f}%  SD ratio {v['sd_ratio']['median']:.3f}  RMSE/SD {v['rmse_sd']['median']:.3f}")
        print(f"   Campbell's rule: mean error {100*r['campbell']['mean_err']['median']:+6.1f}%  SD ratio {r['campbell']['sd_ratio']['median']:.3f}")
        print(f"   rule minus fitted kernel, RMSE/SD: {r['rule_minus_fitted']['mean']:+.4f} (95% t interval {r['rule_minus_fitted']['lo']:+.4f} to {r['rule_minus_fitted']['hi']:+.4f})")
        print(f"   scored around the test run's own mean instead (first scoring): fitted kernel {r['own_mean']['fitted kernel']['rmse_sd']['median']:.3f}, "
              f"rule minus kernel {r['rule_minus_fitted_own_mean']['mean']:+.4f} ({r['rule_minus_fitted_own_mean']['lo']:+.4f} to {r['rule_minus_fitted_own_mean']['hi']:+.4f})")
        if 'averaged' in r:
            for n in BUDGETS:
                A = r['averaged'][str(n)]
                print(f"   averaged response, {n:4d} test inputs ({A['draws']:2d} draws): raw {A['raw_rmse_sd']['median']:.3f}, "
                      f"two-number shape {A['shape_rmse_sd']['median']:.3f}, fitted decay median {np.median(A['shape_decay_ms']):.2f} ms")
        print(f"   [processor time so far {time.process_time()-t0:.0f} s]")

    # ---- lines fixed in research.md, section 6
    R = out['rates']; claimed = [k for k in R if R[k]['claimed']]
    L = {}
    L['S1'] = max(abs(R[k]['arms']['rest response']['mean_err']['median'] - R[k]['formula_overshoot']['median']) for k in R)
    L['S2'] = (R['500']['arms']['rest response']['mean_err']['median'] < 0.10 < R['1000']['arms']['rest response']['mean_err']['median'])
    L['S3_mean'] = max(abs(R[k]['arms']['driving-force rule']['mean_err']['median']) for k in claimed)
    L['S3_sd'] = max(R[k]['arms']['driving-force rule']['sd_ratio']['median'] for k in claimed if int(k) >= 1000)
    vs = out['validation']; L['S4'] = float(np.mean(vs['75']) * np.sqrt(75) / (np.mean(vs['4800']) * np.sqrt(4800)))
    L['S5a'] = R['200']['arms']['driving-force rule']['rmse_sd']['median'] < R['200']['arms']['fitted kernel']['rmse_sd']['median']
    L['S5b'] = R['1500']['arms']['fitted kernel']['rmse_sd']['median'] < R['1500']['arms']['driving-force rule']['rmse_sd']['median']
    L['S5c'] = {k: {str(n): bool(R[k]['arms']['driving-force rule']['rmse_sd']['median'] <
                                 min(R[k]['averaged'][str(n)]['raw_rmse_sd']['median'], R[k]['averaged'][str(n)]['shape_rmse_sd']['median']))
                    for n in BUDGETS} for k in claimed}
    L['S6'] = all(R[k]['arms']['limit: twin runs']['rmse_sd']['median'] < R[k]['arms']['driving-force rule']['rmse_sd']['median'] for k in claimed)
    L['claimed_rates'] = claimed
    out['lines'] = L
    print('\nLINES (claimed rates: ' + ', '.join(claimed) + ' Hz)')
    print(f"S1 rest response's mean error against dV/(dE - dV): largest gap {100*L['S1']:.2f} points (within 1): {'HOLDS' if L['S1'] < 0.01 else 'FAILS'}")
    print(f"S2 rest response crosses 10% between 500 and 1000 Hz: {'HOLDS' if L['S2'] else 'FAILS'}")
    print(f"S3 driving-force rule: largest |mean error| {100*L['S3_mean']:.2f}% (under 2), largest SD ratio at 1000 Hz and above {L['S3_sd']:.3f} (under 0.95): "
          f"{'HOLDS' if L['S3_mean'] < 0.02 and L['S3_sd'] < 0.95 else 'FAILS'}")
    print(f"S4 the averaged response's error x sqrt(N), 75 against 4800 on the linear membrane: ratio {L['S4']:.2f} (within 1/1.5 to 1.5): {'HOLDS' if 1/1.5 <= L['S4'] <= 1.5 else 'FAILS'}")
    print(f"S5a at 200 Hz the driving-force rule beats the fitted kernel: {'HOLDS' if L['S5a'] else 'FAILS'}")
    print(f"S5b at 1500 Hz the fitted kernel beats the driving-force rule: {'HOLDS' if L['S5b'] else 'FAILS'}")
    ok = all(v for k in L['S5c'] for n, v in L['S5c'][k].items() if n != '4800')
    print(f"S5c the driving-force rule beats the averaged response (raw and shape) at 75, 300 and 1200 inputs at every claimed rate: {'HOLDS' if ok else 'FAILS'}")
    for k in claimed:
        print(f"      {k} Hz: " + ', '.join(f"{n}: {'rule ahead' if v else 'averaged ahead'}" for n, v in L['S5c'][k].items()))
    print(f"S6 the twin-run limit beats the driving-force rule at every claimed rate: {'HOLDS' if L['S6'] else 'FAILS'}")
    out['cpu_s'] = time.process_time() - t0
    print(f"processor time {out['cpu_s']:.0f} s")
    json.dump(out, open('e2.json', 'w'), indent=1)
