"""Pilot 1: (a) isolated cells (no wiring) against the noisy-LIF rate formula;
(b) one recurrent run with default settings against the rate model's fixed point, timed."""
import time, numpy as np, netlib as nl

p = nl.default_params()
iso = dict(p, JEE=0, JIE=0, JEI=0, JII=0, T=2300.0)
print('isolated cells: mu, sim E, formula E, sim I, formula I')
for mu in [12, 16, 18, 20, 24]:
    q = dict(iso, muE=mu, muI=mu)
    out = nl.simulate(q, seed=1)
    rE, rI = nl.mean_rates(out, q)
    print(mu, round(rE, 2), round(nl.siegert(mu, q['sigE'], q['tauE']), 2), round(rI, 2), round(nl.siegert(mu, q['sigI'], q['tauI']), 2))

t0 = time.process_time()
out = nl.simulate(p, seed=1, record_currents=True)
print('recurrent run cpu s', round(time.process_time() - t0, 1))
rE, rI = nl.mean_rates(out, p)
print('sim rates', round(rE, 2), round(rI, 2))
print('rate model, external noise only', [round(x, 2) for x in nl.rate_fixed_point(p)])
print('rate model, with recurrent variance', [round(x, 2) for x in nl.rate_fixed_point(p, track_var=True)])
print('mean E current onto E cells', round(out['curE'][300:].mean(), 2), 'mean I current', round(out['curI'][300:].mean(), 2))
r = nl.pop_rate(out, p, 'E', 1.0)[300:]
print('E pop rate per 1ms bin: mean', round(r.mean(), 2), 'sd', round(r.std(), 2))
