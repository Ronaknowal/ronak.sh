"""Holding an item over a delay: two mechanisms, read as a recording would read them.

Four item populations i = 0..3 share one inhibitory pool. Rate units; time in s.
  tau dmu_i/dt = -mu_i + (recurrent drive) - w_iI * R_pool + I_i(t) + noise
  R_i = R_max / (1 + exp(-(mu_i - theta) / k_R)),   R_pool = w_Ii * sum_j R_j   (pool follows at once)
persistent : recurrent drive = w_ii * p_0 * R_i                (synapse fixed at its resting strength)
silent     : recurrent drive = w_ii * p_rel_i * x_av_i * R_i   (facilitating and depressing synapse)
  dp_rel/dt = (p_0 - p_rel)/tau_F + p_0 (1 - p_rel) R      dx_av/dt = (1 - x_av)/tau_D - p_rel x_av R
The synapse form is ours (the variables as described by Barak & Tsodyks 2007); all values are choices.

Readout: each population is 20 cells firing Poisson spikes at its rate. A reader counts the 80 cells' spikes in a
window and gives the class (item) whose training-trial mean count vector is nearest (Euclidean).
  the delay decoder : the 300 ms before the probe time
  the ping decoder  : the 100 ms from the onset of a 50 ms uniform input to all four populations
Usage: python wm.py SEED [OUT.json]
"""
import sys, json, time
import numpy as np

P_ITEMS = 4
BASE = dict(tau=0.010, R_max=80.0, theta=10.0, k_R=2.0, w_iI=0.15, w_Ii=1.0, p_0=0.2, tau_F=1.5, tau_D=0.2,
            sigma=1.0, cue_on=0.2, cue_off=0.45, cue_amp=25.0, ping_amp=10.0, ping_dur=0.05, wipe_amp=-40.0,
            wipe_dur=0.2, d_dur=0.25, dt=1e-3)
W_II = {'persistent': 2.0, 'silent': 1.0}
CELLS, DELAY_WIN, PING_WIN = 20, 0.300, 0.100


def rate(mu, c):
    return c['R_max'] / (1.0 + np.exp(-(mu - c['theta']) / c['k_R']))


def simulate(arm, items, rng, T, probe=None, wipe=None, distract=None, d_amp=0.0, others=None, keep=None, **kw):
    """Run len(items) trials in parallel. Returns rates (steps x trials x 4) and, if keep, p_rel traces."""
    c = dict(BASE, **kw)
    n_tr = len(items); dt = c['dt']; n = int(round(T / dt))
    w_ii = kw.get('w_ii', W_II[arm])
    mu = np.zeros((n_tr, P_ITEMS)); p = np.full((n_tr, P_ITEMS), c['p_0']); x = np.ones((n_tr, P_ITEMS))
    R_rec = np.zeros((n, n_tr, P_ITEMS), dtype=np.float32)
    P_rec = np.zeros((n, n_tr, P_ITEMS), dtype=np.float32) if keep else None
    rows = np.arange(n_tr)
    for s in range(n):
        t = s * dt
        R = rate(mu, c)
        I = np.zeros((n_tr, P_ITEMS))
        if c['cue_on'] <= t < c['cue_off']:
            I[rows, items] += c['cue_amp']
        if distract is not None and distract <= t < distract + c['d_dur']:
            I[rows, others] += d_amp
        if probe is not None and probe <= t < probe + c['ping_dur']:
            I += c['ping_amp']
        if wipe is not None and wipe <= t < wipe + c['wipe_dur']:
            I += c['wipe_amp']
        drive = w_ii * c['p_0'] * R if arm == 'persistent' else w_ii * p * x * R
        pool = c['w_Ii'] * R.sum(1, keepdims=True)
        mu = mu + dt / c['tau'] * (-mu + drive - c['w_iI'] * pool + I) \
            + c['sigma'] * np.sqrt(dt / c['tau']) * rng.standard_normal(mu.shape)
        if arm == 'silent':
            p = p + dt * ((c['p_0'] - p) / c['tau_F'] + c['p_0'] * (1 - p) * R)
            x = x + dt * ((1 - x) / c['tau_D'] - p * x * R)
        R_rec[s] = R
        if keep:
            P_rec[s] = p
    return R_rec, P_rec


def counts(R_rec, t0, t1, rng, dt):
    """Poisson spike counts of CELLS cells per population in [t0, t1): trials x (4*CELLS)."""
    m = R_rec[int(round(t0 / dt)):int(round(t1 / dt))].mean(0).astype(float) * (t1 - t0)   # expected count per cell
    lam = np.repeat(m, CELLS, axis=1)
    return rng.poisson(lam)


def nearest_mean(train_X, train_y, test_X):
    means = np.array([train_X[train_y == k].mean(0) for k in range(P_ITEMS)])
    d = ((test_X[:, None, :] - means[None]) ** 2).sum(-1)
    return d.argmin(1)


def condition(arm, seed, delay=None, wipe=False, d_amp=None, n_train=100, n_test=200, **kw):
    """One condition: train the readers on n_train trials, score on n_test others (same condition, other draws).
    With d_amp, the readers are trained on trials without the distractor and tested on trials with it."""
    rng = np.random.default_rng(seed)
    dt = kw.get('dt', BASE['dt'])
    probe = BASE['cue_off'] + (delay if delay is not None else 1.55)
    T = probe + 0.11
    w = 1.0 if wipe else None
    dist = 1.0 if d_amp is not None else None
    if d_amp is not None:
        probe, T = 2.0, 2.11
    out = {}
    tr_items = rng.integers(0, P_ITEMS, n_train)
    te_items = rng.integers(0, P_ITEMS, n_test)
    te_other = (te_items + 1 + rng.integers(0, P_ITEMS - 1, n_test)) % P_ITEMS
    R_tr, _ = simulate(arm, tr_items, rng, T, probe=probe, wipe=w, **kw)
    if d_amp is not None:
        R_te, _ = simulate(arm, te_items, rng, T, probe=probe, distract=dist, d_amp=d_amp, others=te_other, **kw)
    else:
        R_te, _ = simulate(arm, te_items, rng, T, probe=probe, wipe=w, **kw)
    for name, (a, b) in {'delay_decoder': (probe - DELAY_WIN, probe), 'ping_decoder': (probe, probe + PING_WIN)}.items():
        Xtr = counts(R_tr, a, b, rng, dt); Xte = counts(R_te, a, b, rng, dt)
        pred = nearest_mean(Xtr, tr_items, Xte)
        out[name] = float(np.mean(pred == te_items))
        if d_amp is not None:
            out[name + '_distractor'] = float(np.mean(pred == te_other))
        out[name + '_mean_rate_Hz'] = float(R_te[int(round(a / dt)):int(round(b / dt))].mean())
    return out


def run_all(seed):
    res = {'seed': seed, 'delay': [], 'wipe': [], 'distractor': [], 'dt_check': []}
    for arm in ('persistent', 'silent'):
        for tau_F in ((1.5,) if arm == 'persistent' else (1.5, 3.0)):
            for delay in (0.5, 1.5, 2.5, 3.5, 5.0, 7.0):
                if arm == 'persistent' and delay > 3.5:
                    continue
                r = condition(arm, seed * 1000 + int(delay * 10) + int(tau_F * 100), delay=delay, tau_F=tau_F)
                res['delay'].append(dict(arm=arm, tau_F=tau_F, delay=delay, **r))
        r = condition(arm, seed * 1000 + 901, wipe=True)
        res['wipe'].append(dict(arm=arm, **r))
        for amp in (0, 5, 10, 15, 20, 25):
            r = condition(arm, seed * 1000 + 500 + amp, d_amp=float(amp))
            res['distractor'].append(dict(arm=arm, amp=amp, **r))
        if seed == 3301:
            for dt in (1e-3, 5e-4):
                r1 = condition(arm, 77, delay=1.5, dt=dt)
                r2 = condition(arm, 78, wipe=True, dt=dt)
                res['dt_check'].append(dict(arm=arm, dt=dt, delay_1p5=r1, wipe=r2))
    return res


def margin_check(seed=3301):
    """How much does the 0.6 Hz delay activity add to p_rel over a 1.5 s delay? (T3's condition)"""
    rng = np.random.default_rng(seed)
    items = rng.integers(0, P_ITEMS, 50)
    R, Pr = simulate('silent', items, rng, 0.45 + 1.5, keep=True)
    end = int(round(0.45 / BASE['dt']))
    cued = Pr[end, np.arange(50), items].astype(float)
    later = Pr[-1, np.arange(50), items].astype(float)
    pure = BASE['p_0'] + (cued - BASE['p_0']) * np.exp(-1.5 / BASE['tau_F'])   # T3 with R = 0
    return dict(p_rel_at_cue_end=float(cued.mean()), p_rel_after_1p5s=float(later.mean()),
                T3_prediction=float(pure.mean()), share_added=float(np.mean((later - pure) / (cued - BASE['p_0']))))


if __name__ == '__main__':
    seed = int(sys.argv[1]); out = sys.argv[2] if len(sys.argv) > 2 else f'finals-wm-{seed}.json'
    t0 = time.process_time()
    res = run_all(seed)
    if seed == 3301:
        res['margin'] = margin_check()
    res['cpu_s'] = time.process_time() - t0
    json.dump(res, open(out, 'w'), indent=1)
    for r in res['delay']:
        print(f"{r['arm']:10s} tau_F {r['tau_F']} s, delay {r['delay']:.1f} s: delay decoder {r['delay_decoder']:.3f}, "
              f"ping decoder {r['ping_decoder']:.3f} (delay-window rate {r['delay_decoder_mean_rate_Hz']:.2f} Hz)")
    for r in res['wipe']:
        print(f"{r['arm']:10s} wipe at 1.0 s, read at 2.0 s: delay decoder {r['delay_decoder']:.3f}, ping decoder {r['ping_decoder']:.3f}")
    for r in res['distractor']:
        print(f"{r['arm']:10s} distractor {r['amp']:2d}: ping reports first item {r['ping_decoder']:.3f}, distractor {r['ping_decoder_distractor']:.3f}")
    for r in res['dt_check']:
        print(f"{r['arm']:10s} dt {r['dt']*1000:.1f} ms: delay 1.5 s ping {r['delay_1p5']['ping_decoder']:.3f}, "
              f"delay decoder {r['delay_1p5']['delay_decoder']:.3f}; wipe ping {r['wipe']['ping_decoder']:.3f}")
    if 'margin' in res:
        print('T3 check:', {k: round(v, 4) for k, v in res['margin'].items()})
    print(f"processor seconds {res['cpu_s']:.1f}")
