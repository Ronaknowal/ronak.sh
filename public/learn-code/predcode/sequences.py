"""Telling adaptation from prediction. Ten horn pitches 0-9 (evenly spaced). Three designs, 20,000 blasts each:
  oddball:        pitch 0 (standard) with share .9, pitch 5 (deviant) with share .1;
  many-standards: all ten pitches equally often; pitch 5 is the control;
  alternation:    pitches 0 and 5 take turns; with share .1 the last pitch repeats instead.
Three response models (each response is a number per blast; the first 500 blasts are not scored):
  adaptation alone: each pitch has a freshness (1 = fully fresh). A blast answers with its pitch's freshness, then uses
    up a share of it (the share a tone uses); every other pitch loses that share times the cross share (uniform), or
    times the cross share x 0.5**(distance - 1) (by pitch distance). Freshness recovers towards 1 with a time
    constant tau (in blasts).
  the frequency counter: leaky counts of pitches; response = Euclidean length of (one-hot pitch - predicted shares).
  the transition counter: leaky counts of (previous pitch -> next pitch); same response.
Contrasts per seed: DEV - STD (oddball, pitch 5 minus pitch 0), DEV - CTR (pitch 5 in the oddball minus pitch 5 in
many-standards), repetition - change (alternation). Seeds 3201-3220.
Run: python -B sequences.py   (writes sequences.json)"""
import itertools
import time
import numpy as np
from pclib import seeds, save

N, WARM, P = 20000, 500, 10
SHARES, TAUS, CROSS = [0.2, 0.4, 0.6], [1.0, 3.0, 10.0], [0.0, 0.3, 0.6, 0.9]
LEAKS = [0.8, 0.9, 0.95, 0.99]


def make(design, rng):
    if design == 'oddball':
        return np.where(rng.random(N) < 0.1, 5, 0)
    if design == 'many':
        return rng.integers(0, P, N)
    s = np.empty(N, int); s[0] = 0
    rep = rng.random(N) < 0.1
    for t in range(1, N):
        s[t] = s[t - 1] if rep[t] else (5 if s[t - 1] == 0 else 0)
    return s


def adaptation(seqs, by_distance):
    """seqs: (seeds, N). Returns responses, shape (settings, seeds, N)."""
    settings = list(itertools.product(SHARES, TAUS, CROSS))
    share = np.array([a for a, _, _ in settings])[:, None, None]
    rec = np.array([1 - np.exp(-1 / b) for _, b, _ in settings])[:, None, None]
    cross = np.array([c for _, _, c in settings])[:, None]
    dist = np.abs(np.arange(P)[:, None] - np.arange(P)[None, :])
    shape = np.where(dist == 0, 0.0, 0.5 ** np.maximum(dist - 1, 0) if by_distance else 1.0)   # (P, P)
    fresh = np.ones((len(settings), seqs.shape[0], P))
    out = np.empty((len(settings), seqs.shape[0], N), np.float32)
    rows = np.arange(seqs.shape[0])
    for t in range(N):
        s = seqs[:, t]
        out[:, :, t] = fresh[:, rows, s]
        use = share * cross[:, :, None] * shape[s][None, :, :]       # others
        use[:, rows, s] = share[:, :, 0]                              # own pitch
        fresh = fresh * (1 - use)
        fresh = fresh + (1 - fresh) * rec
    return settings, out


def counter(seqs, kind):
    leak = np.array(LEAKS)[:, None]
    n_seed = seqs.shape[0]
    rows = np.arange(n_seed)
    out = np.empty((len(LEAKS), n_seed, N))
    if kind == 'freq':
        c = np.ones((len(LEAKS), n_seed, P))
        for t in range(N):
            s = seqs[:, t]
            p = c / c.sum(axis=2, keepdims=True)
            o = np.zeros((n_seed, P)); o[rows, s] = 1
            out[:, :, t] = np.sqrt(((o[None] - p) ** 2).sum(axis=2))
            c = c * leak[:, :, None]; c[:, rows, s] += 1
    else:
        c = np.ones((len(LEAKS), n_seed, P, P))
        prev = None
        for t in range(N):
            s = seqs[:, t]
            o = np.zeros((n_seed, P)); o[rows, s] = 1
            if prev is None:
                p = np.full((len(LEAKS), n_seed, P), 1 / P)
            else:
                row = c[:, rows, prev, :]
                p = row / row.sum(axis=2, keepdims=True)
            out[:, :, t] = np.sqrt(((o[None] - p) ** 2).sum(axis=2))
            if prev is not None:
                c[:, rows, prev, :] *= leak[:, :, None]
                c[:, rows, prev, s] += 1
            prev = s
    return out


def contrasts(resp, seqs):
    """resp: dict design -> (settings, seeds, N). Returns per setting and seed the three contrasts."""
    o, m, a = seqs['oddball'][:, WARM:], seqs['many'][:, WARM:], seqs['alternation'][:, WARM:]
    ro, rm, ra = resp['oddball'][:, :, WARM:], resp['many'][:, :, WARM:], resp['alternation'][:, :, WARM:]
    def mean_where(r, mask):
        return (r * mask[None]).sum(axis=2) / mask.sum(axis=1)[None]
    dev = mean_where(ro, o == 5); std = mean_where(ro, o == 0); ctr = mean_where(rm, m == 5)
    full_a = seqs['alternation']
    rep = (full_a[:, 1:] == full_a[:, :-1])[:, WARM - 1:]
    repetition = mean_where(ra, rep); change = mean_where(ra, ~rep)
    return {'dev_std': (dev - std).tolist(), 'dev_ctr': (dev - ctr).tolist(), 'rep_change': (repetition - change).tolist()}


def tci(values):
    v = np.array(values); n = len(v)
    half = 2.093024 * v.std(ddof=1) / np.sqrt(n)   # t(0.975, 19)
    return float(v.mean()), float(v.mean() - half), float(v.mean() + half)


def main():
    t0 = time.process_time()
    S = seeds()
    seqs = {d: np.stack([make(d, np.random.default_rng(s + k * 10 ** 5)) for s in S]) for k, d in enumerate(['oddball', 'many', 'alternation'])}
    out = {'shares': SHARES, 'taus': TAUS, 'cross': CROSS, 'leaks': LEAKS, 'models': {}}
    for name, fn in [('adaptation', lambda q: adaptation(q, False)), ('adaptation_by_distance', lambda q: adaptation(q, True))]:
        resp, settings = {}, None
        for d in seqs:
            settings, resp[d] = fn(seqs[d])
        out['models'][name] = {'settings': settings, 'contrasts': contrasts(resp, seqs)}
    for name, kind in [('frequency_counter', 'freq'), ('transition_counter', 'trans')]:
        resp = {d: counter(seqs[d], kind) for d in seqs}
        out['models'][name] = {'settings': LEAKS, 'contrasts': contrasts(resp, seqs)}
    for name, m in out['models'].items():
        c = m['contrasts']
        for key in ['dev_std', 'dev_ctr', 'rep_change']:
            means = [tci(row)[0] for row in c[key]]
            lows = [tci(row)[1] for row in c[key]]; highs = [tci(row)[2] for row in c[key]]
            print(f"{name:24s} {key:10s}: setting means from {min(means):+.3f} to {max(means):+.3f}; "
                  f"interval ends from {min(lows):+.3f} to {max(highs):+.3f}")
    out['cpu_s'] = time.process_time() - t0
    save('sequences', out)
    print(f"processor time {out['cpu_s']:.1f} s")


if __name__ == '__main__':
    main()
