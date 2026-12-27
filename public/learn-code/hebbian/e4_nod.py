"""The director's late nod: a third factor. Twenty choirs (seeds 2901-2920).

Every 0.5 s a bar: each of 20 voices sings with probability 0.3, the singer sings with probability
0.5 (it explores). If voice 3 and the singer sang together, the director nods `delay` seconds later.
Time steps of 0.1 s. Rules:
  plain Hebb         dw_i = eta * coincidence_i                        (no nod)
  nod x now          dw_i = eta * (nod - running mean of nod) * coincidence_i at this step
  nod x trace        dw_i = eta * (nod - running mean of nod) * trace_i,
                     trace_i decays with tau_elig and jumps by each coincidence
Score: the rank of voice 3's weight (1 = largest) and how far it stands above the others in their SDs.
Writes e4_nod.json; run: python -B e4_nod.py"""
import json
import numpy as np

SEEDS = list(range(2901, 2921))


def run(rule, tau_elig=1.0, delay=1.0, n_bars=2000, eta=0.01):
    S = len(SEEDS); dt = 0.1; per_bar = 5; d = int(round(delay / dt))
    rngs = [np.random.default_rng(s) for s in SEEDS]
    w = np.zeros((S, 20)); tr = np.zeros((S, 20))
    steps = n_bars * per_bar
    nods = np.zeros((S, steps + d + 1)); rbar = np.zeros(S)
    for k in range(steps):
        coin = np.zeros((S, 20))
        if k % per_bar == 0:
            x = np.stack([r.random(20) < 0.3 for r in rngs]).astype(float)
            y = np.array([float(r.random() < 0.5) for r in rngs])
            coin = x * y[:, None]
            nods[:, k + d] += coin[:, 3]
        tr = tr * np.exp(-dt / tau_elig) + coin
        R = nods[:, k]
        if rule == 'hebb':
            w += eta * coin
        elif rule == 'now':
            w += eta * (R - rbar)[:, None] * coin
        elif rule == 'trace':
            w += eta * (R - rbar)[:, None] * tr
        rbar += 0.01 * (R - rbar)
    others = np.delete(w, 3, axis=1)
    z = (w[:, 3] - others.mean(1)) / (others.std(1) + 1e-12)
    rank = (w > w[:, [3]]).sum(1) + 1
    return z, rank


res = []
for delay in (0.5, 1.0, 2.0):
    for rule, taus in (('hebb', [None]), ('now', [None]), ('trace', [0.1, 0.3, 1.0, 3.0, 10.0])):
        for tau in taus:
            z, rank = run(rule, tau_elig=tau or 1.0, delay=delay)
            res.append(dict(delay_s=delay, rule=rule, tau_elig_s=tau, z=z.tolist(), rank=rank.tolist(), first=int(np.sum(rank == 1))))
            print(f"nod after {delay} s, {rule:5s}{'' if tau is None else f' tau_elig {tau:g} s':16s}: voice 3 ranked first in {int(np.sum(rank == 1)):2d}/20, median z {np.median(z):6.2f}")
json.dump(res, open('e4_nod.json', 'w'), indent=1)
