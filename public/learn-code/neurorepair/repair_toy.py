"""A toy muscle of 100 motor units after a nerve injury, and the readings an engineer could take.

NumPy only. Every number here is a choice of ours unless the comment names a source; the
simulation is ours and measures nothing. Units: distances in mm, times in days (latencies in ms),
force in "fibres", where one normal motor unit drives 1 fibre-unit and the whole muscle 100.

Three routes bring force or score back:
  regrowth     cut axons grow back, arrive, and reconnect to their own muscle
  take-over    surviving motor units sprout and adopt the fibres the cut ones left
  compensation the task is done another way; it adds score, not force
"""
import numpy as np

DEFAULTS = dict(
    n_units=100,        # motor units in the muscle [choice; the rat source counts 99 +- 15 after immediate repair]
    cap=5.0,            # largest size of a motor unit, in normal sizes [source range 5 to 8 fold; 5 chosen]
    a_inf=13 / 99,      # acceptance after a long wait [source: rat, stump and muscle denervated together]
    tau_w=47.0,         # days, the closing window [source: 45 and 49 days, rat; 47 chosen]
    stagger=(2.0, 28.0),  # days before an axon grows past the repair [source range]
    tau_sprout=30.0, sprout_start=7,   # days [choice]
    tau_fill=15.0,      # days for a reconnected motor unit to fill towards cap [choice]
    displace=False,     # may arriving axons take fibres that sprouts adopted? [choice; no source either way]
    tau_comp=20.0,      # days, compensation [choice]
    psi0=0.3,           # speed share of a regrown fibre on arrival [choice; no source we could read]
    psi_range=(0.7, 1.0),  # speed share it matures towards [choice between a normal-speed report and a model's ~10 % slowing]
    tau_mat=60.0,       # days, maturation of speed [choice]
    v_normal=40.0, v_spread=0.12,   # m/s and relative spread of normal conduction [choice]
    d_prox=20.0,        # mm from the stimulating point to the injury [choice]
    jitter=0.03,        # ms, error of one motor unit's latency [choice]
    sprout_delay=0.3,   # ms, largest extra delay of a sprouted terminal [choice]
    sd_score=0.03, sd_amp=0.05, sd_count=0.20,   # reading errors [choice]
    n_sample=20,        # motor units sampled for the latency reading [choice]
)


def draw_world(rng, n, stopped=False, p=DEFAULTS):
    """Injuries: cut share, distance injury-to-muscle d, growth rate, misdirected share, compensation, matured speed share."""
    w = dict(cut=rng.uniform(0.3, 1.0, n), d=rng.uniform(10.0, 60.0, n), v_grow=rng.uniform(1.0, 3.0, n),
             misdirected=rng.uniform(0.2, 0.6, n), comp=rng.uniform(0.0, 0.4, n),
             psi_inf=rng.uniform(p['psi_range'][0], p['psi_range'][1], n))
    if stopped:
        w['v_grow'] = np.zeros(n)          # regrowth stops at the repair site
    return w


def acceptance(t, p=DEFAULTS):
    """Chance that a correctly arriving axon reconnects after the far end waited t days.
    The source measured motor neurons that regenerated after a DELAYED repair; we read the delay as the wait until arrival."""
    return p['a_inf'] + (1 - p['a_inf']) * np.exp(-t / p['tau_w'])


def simulate(rng, w, days, p=DEFAULTS):
    """Day-by-day growth of every motor unit. Returns the state at each day in `days`."""
    n, N, cap = len(w['cut']), p['n_units'], p['cap']
    ncut = np.round(w['cut'] * N).astype(int)
    cut = np.arange(N)[None, :] < ncut[:, None]
    spared = ~cut
    with np.errstate(divide='ignore', invalid='ignore'):
        travel = np.where(w['v_grow'] > 0, w['d'] / np.where(w['v_grow'] > 0, w['v_grow'], 1.0), np.inf)
    t_arr = rng.uniform(*p['stagger'], (n, N)) + travel[:, None]
    correct = rng.random((n, N)) >= w['misdirected'][:, None]
    accepted = rng.random((n, N)) < acceptance(t_arr, p)
    regrows = cut & correct & accepted
    v0 = p['v_normal'] * np.exp(p['v_spread'] * rng.standard_normal((n, N)))
    sdelay = rng.uniform(0.0, p['sprout_delay'], (n, N))
    size = spared.astype(float)
    a_s, a_f = 1 - np.exp(-1 / p['tau_sprout']), 1 - np.exp(-1 / p['tau_fill'])
    snaps = {}
    for day in range(1, max(days) + 1):
        free = N - size.sum(1)
        active = regrows & (day >= t_arr)
        want_r = np.where(active, (cap - size) * a_f, 0.0)
        room = np.where(spared & (day >= p['sprout_start']), cap - size, 0.0)
        room_tot = room.sum(1)
        want_s = room * (np.minimum(free * a_s, room_tot) / np.maximum(room_tot, 1e-12))[:, None]
        if not p['displace']:
            # sprouts and arriving axons share the free fibres; neither takes from the other
            tot = want_s.sum(1) + want_r.sum(1)
            size += (want_s + want_r) * np.minimum(1.0, free / np.maximum(tot, 1e-12))[:, None]
        else:
            # arriving axons may also take fibres that sprouts adopted (above each survivor's own 1)
            tot_r = want_r.sum(1)
            extra = np.where(spared, size - 1.0, 0.0)
            got_r = np.minimum(tot_r, free + extra.sum(1))
            from_extra = np.maximum(got_r - free, 0.0)
            size -= extra * (from_extra / np.maximum(extra.sum(1), 1e-12))[:, None]
            size += want_r * (got_r / np.maximum(tot_r, 1e-12))[:, None]
            free_left = np.maximum(free - got_r, 0.0)
            size += want_s * np.minimum(1.0, free_left / np.maximum(want_s.sum(1), 1e-12))[:, None]
        if day in days:
            snaps[day] = dict(size=size.copy(), active=active.copy())
    return dict(cut=cut, spared=spared, t_arr=t_arr, v0=v0, sdelay=sdelay, snaps=snaps)


def truth(w, s, day, p=DEFAULTS):
    """What only the simulation knows: force, the regrown part, and whether any regrown motor unit is connected."""
    sz, act = s['snaps'][day]['size'], s['snaps'][day]['active']
    F0 = s['spared'].sum(1).astype(float)
    F = sz.sum(1)
    F_reg = np.where(act, sz, 0.0).sum(1)
    return dict(F0=F0, F=F, F_reg=F_reg, gain=F - F0, any_regrown=(act & (sz > 0.05)).sum(1) >= 1,
                repaired_share=np.where(F - F0 > 1e-9, F_reg / np.maximum(F - F0, 1e-9), np.nan),
                comp=w['comp'] * (1 - np.exp(-day / p['tau_comp'])))


def latencies(w, s, day, rng, p=DEFAULTS):
    """Latency (ms) of every motor unit from the stimulating point; regrown fibres are slower over the regrown stretch."""
    sz = s['snaps'][day]['size']
    d = w['d'][:, None]
    since = np.maximum(day - s['t_arr'], 0.0)
    psi = w['psi_inf'][:, None] - (w['psi_inf'][:, None] - p['psi0']) * np.exp(-since / p['tau_mat'])
    sprouted = np.clip((sz - 1.0) / (p['cap'] - 1.0), 0.0, 1.0)
    lat_spared = (p['d_prox'] + d) / s['v0'] + s['sdelay'] * sprouted
    lat_regrown = p['d_prox'] / s['v0'] + d / (s['v0'] * psi)
    lat = np.where(s['spared'], lat_spared, lat_regrown)
    return lat + p['jitter'] * rng.standard_normal(lat.shape)


def readings(w, s, day, rng, p=DEFAULTS):
    """Everything the engineer could read on `day`, with the day-3 readings as the baseline.
    Day 3 comes before any sprout (day 7) or arrival (at least day 5.3): the day-3 force is the surviving force."""
    n = len(w['cut'])
    T = truth(w, s, day, p)
    sz, act, sp = s['snaps'][day]['size'], s['snaps'][day]['active'], s['spared']
    N = p['n_units']
    B = T['comp']
    f, f0 = T['F'] / N, T['F0'] / N
    score = f + B * (1 - f) + p['sd_score'] * rng.standard_normal(n)
    score0 = f0 + p['sd_score'] * rng.standard_normal(n)
    constrained = f + p['sd_score'] * rng.standard_normal(n)      # the task with the new way blocked
    amp = T['F'] * np.exp(p['sd_amp'] * rng.standard_normal(n))
    amp0 = T['F0'] * np.exp(p['sd_amp'] * rng.standard_normal(n))
    units = (sp | act) & (sz > 0.05)
    count = units.sum(1) * np.exp(p['sd_count'] * rng.standard_normal(n))
    count0 = sp.sum(1) * np.exp(p['sd_count'] * rng.standard_normal(n))
    lat = latencies(w, s, day, rng, p)
    ref = p['v_normal'] * np.exp(p['v_spread'] * rng.standard_normal((n, 400)))    # the uninjured side
    cutoff = np.quantile((p['d_prox'] + w['d'][:, None]) / ref, 0.99, axis=1)
    n_late = np.zeros(n)
    late_share = np.full(n, np.nan)
    for i in range(n):
        u = np.flatnonzero(units[i])
        if len(u) == 0:
            continue
        pick = rng.choice(u, size=min(p['n_sample'], len(u)), replace=False)
        late = lat[i, pick] > cutoff[i]
        size_read = sz[i, pick] * np.exp(p['sd_amp'] * rng.standard_normal(len(pick)))
        n_late[i] = late.sum()
        late_share[i] = (size_read * late).sum() / size_read.sum()
    return T, dict(score=score, score0=score0, constrained=constrained, amp=amp, amp0=amp0,
                   count=count, count0=count0, n_late=n_late, late_share=late_share,
                   cut_read=1 - amp0 / N, day=day, d=w['d'])


def share_estimates(R):
    """Each reading's estimate of the repaired share of the returned force (clipped to 0..1)."""
    gain = np.maximum(R['amp'] - R['amp0'], 1e-9)
    e = {}
    e['all of it'] = np.ones_like(gain)
    e['calendar rule'] = np.where(R['day'] >= R['d'] / 1.0, R['cut_read'], 0.0)
    e['motor-unit count'] = np.clip((R['count'] - R['count0']) / np.maximum(R['count'], 1e-9) * R['amp'] / gain, 0, 1)
    e['late motor units'] = np.clip(np.nan_to_num(R['late_share']) * R['amp'] / gain, 0, 1)
    e['count and late, averaged'] = 0.5 * (e['motor-unit count'] + e['late motor units'])
    return e


def detection_features(R):
    """Readings for 'has regrowth arrived?' Larger means more likely yes."""
    return {'score gain': R['score'] - R['score0'],
            'constrained score gain': R['constrained'] - R['score0'],
            'amplitude ratio': R['amp'] / np.maximum(R['amp0'], 1e-9),
            'motor-unit count ratio': R['count'] / np.maximum(R['count0'], 1e-9),
            'late motor units': R['n_late'],
            'calendar rule': (R['day'] >= R['d'] / 1.0).astype(float)}


def balanced_accuracy(yes_true, yes_called):
    """Mean of the share of regrowing injuries called regrowing and the share of stopped injuries called stopped."""
    return 0.5 * (np.mean(yes_called[yes_true]) + np.mean(~yes_called[~yes_true]))


def share_reconnecting(d, v_grow, a_inf=DEFAULTS['a_inf'], tau_w=DEFAULTS['tau_w'], stagger=DEFAULTS['stagger']):
    """Expected acceptance with a start uniform on `stagger` (exact; misdirection not included)."""
    lo, hi = stagger
    return a_inf + (1 - a_inf) * np.exp(-d / (v_grow * tau_w)) * tau_w * (np.exp(-lo / tau_w) - np.exp(-hi / tau_w)) / (hi - lo)
