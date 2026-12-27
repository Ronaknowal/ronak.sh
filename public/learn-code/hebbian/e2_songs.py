"""Four songs, twenty choirs (seeds 2901-2920): the sliding threshold (BCM) against Oja's rule,
subtractive normalisation, the imprint, a threshold held fixed and a threshold that slides slowly.
Writes e2_songs.json; run: python -B e2_songs.py"""
import json
import numpy as np
from choir import song_bars, selectivity, SONGS
from rules import run_rule

SEEDS = list(range(2901, 2921))
N_BARS = 40000
X = []
for s in SEEDS:
    Xs, _ = song_bars(np.random.default_rng(s), N_BARS)
    X.append(Xs)
X = np.stack(X)
w_init = np.stack([np.random.default_rng(s + 50000).uniform(0.02, 0.08, 12) for s in SEEDS])


def score(W):
    out = [selectivity(w) if np.isfinite(w).all() else (None, None) for w in W]
    return [o[0] for o in out], [None if o[1] is None else o[1].tolist() for o in out]


res = {}
w, _, _ = run_rule(X, 'bcm', 2e-4, w_init=w_init, tau_M=50.0)
sel, resp = score(w)
win = [int(np.argmax(r)) for r in resp]
res['bcm'] = dict(sel=sel, resp=resp, winner=win, w=w.tolist())
print(f"Sliding threshold (tau_M 50 bars): selectivity median {np.median(sel):.3f}, min {min(sel):.3f}, max {max(sel):.3f}; at least .7 in {sum(v >= 0.7 for v in sel)}/20")
print("  winning song per choir:", win, " counts:", [win.count(k) for k in range(4)])
print("  summed notes of each song (all voices):", [float(v) for v in SONGS.sum(1)])

wo, _, _ = run_rule(X, 'oja', 1e-3)
so, ro = score(wo)
res['oja'] = dict(sel=so, resp=ro)
print(f"Oja's rule on raw notes: selectivity median {np.median(so):.3f}, max {max(so):.3f}")

ws, _, _ = run_rule(X, 'subtr', 1e-3, w0=0.25, w_max=0.75)
ss, rs = score(ws)
res['subtr'] = dict(sel=ss, resp=rs, winner=[int(np.argmax(r)) for r in rs])
print(f"Subtractive normalisation (sum 3, bounds 0..0.75): selectivity median {np.median(ss):.3f}, min {min(ss):.3f}, max {max(ss):.3f}")

imp = X[:, 0, :]
si, ri = score(imp)
res['imprint'] = dict(sel=si, resp=ri)
print(f"The imprint (weights = the first bar heard): selectivity median {np.median(si):.3f}, min {min(si):.3f}, max {max(si):.3f}")

res['fixed'] = []
for th in (0.25, 0.5, 1.0, 2.0, 4.0):
    wf, _, alive = run_rule(X, 'bcm', 2e-4, w_init=w_init, theta_fixed=th)
    mx = np.nanmax(np.where(np.isfinite(wf), wf, np.inf), axis=1)
    died = int(np.sum(np.isfinite(mx) & (mx < 1e-3))); ran = int(np.sum(~np.isfinite(mx) | (mx > 1e3)))
    sf, _ = score(wf)
    good = int(sum(1 for v in sf if v is not None and v >= 0.7))
    res['fixed'].append(dict(theta=th, died=died, ran_away=ran, selective=good, max_w=[None if not np.isfinite(v) else float(v) for v in mx]))
    print(f"Threshold fixed at {th}: weights died in {died}/20, ran away in {ran}/20, selectivity at least .7 in {good}/20")

res['slow'] = []
for tm in (5.0, 50.0, 500.0, 5000.0):
    wt, _, alive = run_rule(X, 'bcm', 2e-4, w_init=w_init, tau_M=tm)
    st, _ = score(wt)
    ok = [v for v in st if v is not None]
    mx = np.nanmax(np.where(np.isfinite(wt), wt, np.inf), axis=1)
    died = int(np.sum(np.isfinite(mx) & (mx < 1e-3)))
    res['slow'].append(dict(tau_M=tm, sel=st, ran_away=int(sum(v is None for v in st)), died=died))
    med = f"{np.median(ok):.3f}" if ok else "none (every run ran away)"
    print(f"Threshold time constant {tm:g} bars: ran away in {sum(v is None for v in st)}/20, weights died in {died}/20; selectivity median {med}; at least .7 in {sum(v >= 0.7 for v in ok)}/20")
json.dump(res, open('e2_songs.json', 'w'), indent=1)
