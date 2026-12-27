"""Pilot 5: the director's late nod (a third factor). Every 0.5 s a bar: each of 20 voices sings with
probability 0.3, the singer sings with probability 0.5 (exploring). If voice 3 and the singer sang
together in a bar, the director nods 1.0 s later. Steps of 0.1 s.
Rules: plain Hebb (no nod); nod x coincidence now (no trace); nod x eligibility trace (time constant tau_e).
Score: how far the voice-3 weight stands above the others, in SDs of the others (z), and its rank."""
import time
import numpy as np

t0 = time.process_time()


def trial(seed, rule, tau_e=1.0, delay=1.0, n_bars=2000, eta=0.01):
    rng = np.random.default_rng(seed)
    dt = 0.1; steps_bar = 5; d = int(round(delay / dt))
    w = np.zeros(20); e = np.zeros(20); coin_now = np.zeros(20)
    nods = np.zeros(n_bars * steps_bar + d + 1); rbar = 0.0
    for k in range(n_bars * steps_bar):
        coin_now[:] = 0
        if k % steps_bar == 0:
            x = (rng.random(20) < 0.3).astype(float); y = float(rng.random() < 0.5)
            coin_now = x * y
            if x[3] * y > 0:
                nods[k + d] = 1.0
        e = e * np.exp(-dt / tau_e) + coin_now
        R = nods[k]
        if rule == "hebb":
            w += eta * coin_now
        elif rule == "now":
            w += eta * (R - rbar) * coin_now
        elif rule == "trace":
            w += eta * (R - rbar) * e
        rbar += 0.01 * (R - rbar)
    others = np.delete(w, 3)
    z = (w[3] - others.mean()) / (others.std() + 1e-12)
    rank = int((w > w[3]).sum()) + 1
    return z, rank


for rule, taus in [("hebb", [1.0]), ("now", [1.0]), ("trace", [0.1, 0.3, 1.0, 3.0, 10.0])]:
    for tau in taus:
        res = [trial(s, rule, tau) for s in range(1, 11)]
        zs = [r[0] for r in res]; ranks = [r[1] for r in res]
        print(f"{rule:5s} tau_e={tau:5.1f}s  median z {np.median(zs):7.2f}  rank 1 in {sum(r == 1 for r in ranks)}/10")
print("cpu s", round(time.process_time() - t0, 1))
