"""Pilot: working memory held in activity (persistent) or in facilitated synapses (activity-silent).
Four item populations, shared inhibition, rate units; trials run in parallel.
"""
import numpy as np, time, sys

def rate(h, rmax=80.0, th=10.0, k=2.0):
    return rmax / (1 + np.exp(-(h - th) / k))

def trial(arm, n_tr=200, seed=1, T=3.0, cue=(0.2, 0.45), cue_amp=25.0, ping_t=None, ping_amp=10.0, ping_dur=0.05,
          wipe=None, wipe_amp=-40.0, distract=None, d_amp=25.0, sigma=1.0, dt=1e-3, P=4,
          tau=0.01, tauF=1.5, tauD=0.2, U=0.2, JE=None, JI=0.15, Ib=0.0):
    rng = np.random.default_rng(seed)
    item = rng.integers(0, P, n_tr)
    other = (item + 1 + rng.integers(0, P - 1, n_tr)) % P
    if JE is None:
        JE = {'persistent': 2.0, 'silent': 1.0}[arm]
    h = np.zeros((n_tr, P)); u = np.full((n_tr, P), U); x = np.ones((n_tr, P))
    n = int(T / dt); rec = np.zeros((n, n_tr, P), dtype=np.float32)
    for s in range(n):
        t = s * dt
        r = rate(h)
        I = np.full((n_tr, P), Ib)
        if cue[0] <= t < cue[1]:
            I[np.arange(n_tr), item] += cue_amp
        if distract is not None and distract <= t < distract + 0.25:
            I[np.arange(n_tr), other] += d_amp
        if ping_t is not None and ping_t <= t < ping_t + ping_dur:
            I += ping_amp
        if wipe is not None and wipe <= t < wipe + 0.2:
            I += wipe_amp
        if arm == 'persistent':
            syn = JE * U * r            # fixed synapse at its resting strength
        else:
            syn = JE * u * x * r
        inh = JI * r.sum(1, keepdims=True)
        h += dt / tau * (-h + syn - inh + I) + sigma * np.sqrt(dt / tau) * rng.standard_normal(h.shape)
        if arm == 'silent':
            u += dt * ((U - u) / tauF + U * (1 - u) * r)
            x += dt * ((1 - x) / tauD - u * x * r)
        rec[s] = r
    return item, other, rec

def acc_window(item, rec, t0, t1, dt=1e-3):
    m = rec[int(t0 / dt):int(t1 / dt)].mean(0)
    return np.mean(np.argmax(m, 1) == item), m.max(1).mean()

if __name__ == '__main__':
    t0 = time.process_time()
    for arm in ['persistent', 'silent']:
        for delay in [1.0, 2.0, 3.0, 4.0]:
            T = 0.45 + delay + 0.1
            it, ot, rec = trial(arm, T=T, ping_t=0.45 + delay)
            a_delay, r_delay = acc_window(it, rec, 0.45 + delay - 0.3, 0.45 + delay)
            a_ping, r_ping = acc_window(it, rec, 0.45 + delay, 0.45 + delay + 0.1)
            print(f'{arm:10s} delay {delay:.1f}s  delay-activity acc {a_delay:.2f} (max rate {r_delay:5.1f} Hz)  ping acc {a_ping:.2f} (rate {r_ping:5.1f})', flush=True)
        # wipe at 1.0 s, readout at 2.0 s
        it, ot, rec = trial(arm, T=2.1, ping_t=2.0, wipe=1.0)
        print(f'{arm:10s} WIPE   delay acc {acc_window(it, rec, 1.7, 2.0)[0]:.2f}  ping acc {acc_window(it, rec, 2.0, 2.1)[0]:.2f}')
        # distractor at 1.0 s, readout 2.0 s
        it, ot, rec = trial(arm, T=2.1, ping_t=2.0, distract=1.0)
        m = rec[2000:2100].mean(0)
        print(f'{arm:10s} DISTRACTOR  ping picks first {np.mean(np.argmax(m,1)==it):.2f}  picks distractor {np.mean(np.argmax(m,1)==ot):.2f}')
        # no-cue baseline sanity: activity at rest
        it, ot, rec = trial(arm, T=1.0, cue=(5, 5))
        print(f'{arm:10s} rest rate {rec[500:].mean():.2f} Hz', flush=True)
    print('cpu s', time.process_time() - t0)
