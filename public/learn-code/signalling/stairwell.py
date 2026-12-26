"""The stairwell microphone: one simulated electrode in simulated tissue.

EVERYTHING HERE IS A SIMULATION. No recording is used anywhere.

Markers:  [source] a number from a paper, with its conditions
          [source, assumed there] a number the paper itself assumed
          [choice] a number this lesson picks, and says it picks
          [ours]   arithmetic or simulation of ours

What is simulated.  An electrode stands at the centre of a sphere of tissue.  Every
cell in the sphere fires events (spikes); each event adds that cell's waveform to the
electrode's trace, scaled by distance.  Cells further out are not simulated one by one:
they enter as "the hash", noise with the shape of a spike.  A dial with eight settings
is turned from trial to trial, and each cell's firing rate follows it.  The trace is
then read in several ways, and each reading is asked the same question: where did the
dial stand?

usage
  python stairwell.py world <number> <spread|aligned|opposed> <electrodes> [settings]
  python stairwell.py planted          # the owner window, tested on a cell planted alone
"""
import json
import os
import sys
import time

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))

# ----------------------------------------------------------------- the world
FS = 20000                    # samples per second [choice]
N = 20000                     # one trial is one second [choice]
TRIALS = 200                  # [choice]; the first half fits the ruler, the second scores it
DENSITY = 300000.0 / 1e9      # cells per cubic micrometre [source: Pedreira et al. 2012,
#                               "as in the rat hippocampus", citing Henze et al. 2000]
A_REF, R_REF = 60.0, 50.0     # 60 uV at 50 um [source, assumed there: Pedreira et al. 2012]
ALPHA = 2.0                   # amplitude falls as distance^-ALPHA [choice]
R_STOP = 15.0                 # the law is stopped here: nearer cells are no louder [choice]
SPHERE = 60.0                 # cells nearer than this are simulated one by one [choice]
R_OUT = 400.0                 # the hash is added up from SPHERE to here [choice]
RATE_MEDIAN, RATE_SIGMA = 1.0, 1.0   # lognormal firing rates, median 1 Hz [choice]
MEAN_RATE = RATE_MEDIAN * float(np.exp(RATE_SIGMA ** 2 / 2))   # 1.65 Hz [ours]
DEPTH = (0.3, 1.0)            # how strongly a cell follows the dial [choice]
WIDTH = (0.35, 0.9)           # waveform width parameter in ms [choice]
HASH_WIDTH = 0.6              # the hash has the shape of this waveform [choice]
THERMAL = 3.0                 # amplifier noise, uV r.m.s. [choice]
BAND = (300.0, 6000.0)        # spike band in Hz [source: Buccino et al. 2020, default]
LAMBDA = 6.0                  # threshold in multiples of the MAD scaled by 1/0.6745 [source: Yger et al. 2018]
DEAD = 20                     # the detector ignores 1 ms after a detection [choice]
REFRACTORY = 40               # a cell cannot fire twice within 2 ms [choice]
PRE, POST = 8, 18             # samples kept before and after the trough
QUALITY_K = (8, 16)           # the units' record is read at these numbers of groups
OWNER = 10                    # a detection belongs to a true event whose trough lies
#                               within 0.5 ms of the detected trough [choice, tested by "planted"]

# Settings frozen before any final world was opened: for the spread world on worlds 3001
# and 3002, for the aligned and the opposed world on world 3001 of that kind.  Each setting
# is chosen separately for each number of electrodes.  choose_settings.py writes them to
# frozen.json; the values below are only what the program uses when that file is absent.
COUNTS = (1, 2, 4, 8, 16)
_DEFAULT = dict(align="trough", pcs=5, depth="equal", k={n: 16 for n in COUNTS}, kd={n: 8 for n in COUNTS},
                bands={n: (3.5, 5.0, 7.0, 10.0, 14.0, 20.0) for n in COUNTS}, cross={n: 6.0 for n in COUNTS},
                level={n: "rms" for n in COUNTS}, pair={n: "bands+level" for n in COUNTS})
FROZEN = {kind: dict(_DEFAULT) for kind in ("spread", "aligned", "opposed")}
if os.path.exists(os.path.join(HERE, "frozen.json")):
    for kind, _f in json.load(open(os.path.join(HERE, "frozen.json"), encoding="utf-8")).items():
        FROZEN[kind] = {name: ({int(n): (tuple(v) if isinstance(v, list) else v) for n, v in value.items()}
                               if isinstance(value, dict) else value) for name, value in _f.items()}

# What the settings search tries.  Every arm with a setting gets a list.
SEARCH = dict(
    align=("crossing", "trough"), pcs=(2, 3, 5), k=(4, 8, 16, 26, 40),
    bands=((6.0, 9.0, 14.0), (4.0, 6.0, 9.0, 14.0), (3.5, 5.0, 7.0, 10.0, 14.0, 20.0),
           (4.0, 5.0, 6.0, 7.5, 9.0, 11.0, 14.0, 20.0)),
    cross=(4.0, 5.0, 6.0, 8.0), level=("rms", "power"), depth=("equal", "kmeans"))
STRENGTHS = (0.01, 0.1, 1.0, 10.0, 100.0, 1000.0, 10000.0)   # ridge strengths tried


def amplitude(r):
    """Peak size in uV, before the band, of an event at distance r (um)."""
    return A_REF * (R_REF / np.maximum(r, R_STOP)) ** ALPHA


def template(width_ms):
    """A waveform with its trough at sample TROUGH, depth 1.  The shape is a [choice]:
    a fast downward stroke and a slower, smaller rebound."""
    t = np.arange(-0.8e-3, 1.4e-3 - 1e-9, 1.0 / FS)
    w = np.atleast_1d(width_ms)[:, None] * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2))
    y = y / np.abs(y).max(1, keepdims=True)
    return y if np.ndim(width_ms) else y[0]


LT = template(0.6).size
TROUGH = int(np.argmin(template(0.6)))


def mask(n, lo=BAND[0], hi=BAND[1], order=4):
    """The band as a smooth weight on each frequency (no phase shift)."""
    f = np.fft.rfftfreq(n, 1.0 / FS)
    return (1.0 / (1.0 + (lo / np.maximum(f, 1e-9)) ** order)) * (1.0 / (1.0 + (f / hi) ** order))


def peak_gain(width_ms, lo=BAND[0], hi=BAND[1], order=4, n=2000):
    """Depth of the trough after the band, for a waveform of depth 1 before it."""
    t = template(np.atleast_1d(width_ms))
    x = np.zeros((t.shape[0], n))
    x[:, n // 2:n // 2 + LT] = t
    out = np.abs(np.fft.irfft(np.fft.rfft(x, axis=1) * mask(n, lo, hi, order), n=n, axis=1)).max(1)
    return out if np.ndim(width_ms) else float(out[0])


def waveform_integral(width_ms):
    """Integral of the squared waveform, in seconds."""
    return float((template(width_ms) ** 2).sum() / FS)


def hash_level(alpha=ALPHA, r_in=SPHERE, r_out=R_OUT, width_ms=HASH_WIDTH, active=1.0):
    """Level in uV r.m.s., BEFORE the band, of all cells between r_in and r_out, each
    firing independently at the mean rate: variance = sum of rate x amplitude^2 x
    integral of the squared waveform."""
    r = np.linspace(r_in, r_out, 20001)
    f = DENSITY * 4 * np.pi * r ** 2 * (A_REF * (R_REF / r) ** alpha) ** 2
    shell = float(((f[1:] + f[:-1]) / 2 * np.diff(r)).sum())
    return float(np.sqrt(shell * MEAN_RATE * active * waveform_integral(width_ms)))


SIGMA_BG = hash_level()       # uV r.m.s. before the band [ours, on the choices above]


def noise_spectrum():
    """Size of the noise at each frequency, such that a trace made of it has the level
    sqrt(THERMAL^2 + SIGMA_BG^2) uV r.m.s. before the band."""
    h = template(HASH_WIDTH)
    spike = np.abs(np.fft.rfft(np.r_[h, np.zeros(N - LT)])) * (SIGMA_BG / np.sqrt((h ** 2).sum()))
    return np.sqrt(THERMAL ** 2 + spike ** 2)


# ----------------------------------------------------------------- one electrode
def cells(world, electrode, tuning):
    """Who is in the sphere.  Positions, rates and waveforms are the same in the
    spread, aligned and opposed form of a world; only the preferences differ."""
    rng = np.random.default_rng([world, electrode, 0])
    n = int(round(4.0 / 3.0 * np.pi * SPHERE ** 3 * DENSITY))
    c = dict(n=n, r=SPHERE * rng.random(n) ** (1.0 / 3.0),
             rate=RATE_MEDIAN * np.exp(rng.normal(0.0, RATE_SIGMA, n)),
             depth=rng.uniform(*DEPTH, n), width=rng.uniform(*WIDTH, n))
    pr = np.random.default_rng([world, electrode, 1])
    spread, coin = pr.uniform(0, 2 * np.pi, n), pr.random(n) < 0.5
    c["pref"] = {"spread": spread, "aligned": np.zeros(n), "opposed": np.where(coin, 0.0, np.pi)}[tuning]
    c["amp"] = amplitude(c["r"])
    c["gain"] = peak_gain(c["width"])
    c["amp_band"] = c["amp"] * c["gain"]          # trough depth after the band
    return c


def dial(world):
    """Where the dial stood in each trial: one of eight settings, as an angle."""
    return np.random.default_rng([world, 99]).integers(0, 8, TRIALS) * (2 * np.pi / 8)


def detect(bp, level):
    """Downward crossings of -level (one level per trial), with the dead time.
    Returns trial and sample of each crossing."""
    below = bp < -level[:, None]
    tr, x = np.nonzero(below[:, 1:] & ~below[:, :-1])
    x = x + 1
    keep = np.ones(tr.size, bool)
    last_t, last_x = -1, -10 ** 9
    for i in range(tr.size):                       # greedy: a kept crossing starts the dead time
        if tr[i] == last_t and x[i] - last_x < DEAD:
            keep[i] = False
        else:
            last_t, last_x = tr[i], x[i]
    return tr[keep], x[keep]


def simulate(c, stim, seed, extra_noise=True):
    """The band-passed traces of one electrode, (trials x samples), and the true events."""
    rng = np.random.default_rng(seed)
    rate = np.maximum(c["rate"][None] * (1.0 + c["depth"][None] * np.cos(stim[:, None] - c["pref"][None])), 0.0)
    k = rng.poisson(rate)                                    # events per trial and cell
    truth = k.astype(float)
    tr, cell = np.nonzero(k)
    rep = k[tr, cell]
    tr, cell = np.repeat(tr, rep), np.repeat(cell, rep)
    t = rng.integers(LT, N - LT, tr.size)                    # sample of each event's trough
    o = np.lexsort((t, cell, tr))
    tr, cell, t = tr[o], cell[o], t[o]
    if t.size > 1:                                           # the dead time of a cell
        bad = np.r_[False, (tr[1:] == tr[:-1]) & (cell[1:] == cell[:-1]) & (np.diff(t) < REFRACTORY)]
        np.subtract.at(truth, (tr[bad], cell[bad]), 1.0)
        tr, cell, t = tr[~bad], cell[~bad], t[~bad]
    T = template(c["width"]).astype(np.float32)
    idx = (tr * N + t - TROUGH)[:, None] + np.arange(LT)[None]
    x = np.bincount(idx.ravel(), weights=(c["amp"][cell][:, None] * T[cell]).ravel(),
                    minlength=TRIALS * N).astype(np.float32).reshape(TRIALS, N)
    X = np.fft.rfft(x, axis=1)
    del x
    if extra_noise:
        # Two noises, drawn directly as a spectrum (the transform of white noise is again
        # white, with variance N/2 in each part): the amplifier's, flat, and the hash,
        # with the spectrum of a spike.  Their sum has the spectrum noise_spectrum().
        size = (np.sqrt(N / 2) * noise_spectrum()).astype(np.float32)
        X.real += rng.standard_normal(X.shape, dtype=np.float32) * size
        X.imag += rng.standard_normal(X.shape, dtype=np.float32) * size
    bp = np.fft.irfft(X * mask(N).astype(np.float32), n=N, axis=1)
    order = np.argsort(tr * N + t, kind="stable")
    return bp, truth, (tr * N + t)[order], cell[order]


def owners(det_key, ev_key, ev_cell, amp_band, half=OWNER, centre=0):
    """For each detection (trial x N + trough sample): the cell whose true event has its
    trough within `half` samples of det_key + centre and puts the most voltage there;
    -1 if there is none."""
    lo = np.searchsorted(ev_key, det_key + centre - half)
    hi = np.searchsorted(ev_key, det_key + centre + half + 1)
    own = np.full(det_key.size, -1)
    one = hi - lo == 1
    own[one] = ev_cell[lo[one]]
    for j in np.flatnonzero(hi - lo > 1):
        cand = ev_cell[lo[j]:hi[j]]
        own[j] = cand[np.argmax(amp_band[cand])]
    return own


def kmeans(X, k, rng, iters=20):
    """Plain k-means, started by k-means++."""
    n = X.shape[0]
    C = [X[rng.integers(n)]]
    d = ((X - C[0]) ** 2).sum(1)
    for _ in range(k - 1):
        C.append(X[rng.choice(n, p=d / d.sum())])
        d = np.minimum(d, ((X - C[-1]) ** 2).sum(1))
    C = np.array(C)
    for _ in range(iters):
        lab = ((C ** 2).sum(1)[None] - 2 * (X @ C.T)).argmin(1)      # the nearest centre
        cnt = np.bincount(lab, minlength=k)
        S = np.stack([np.bincount(lab, weights=X[:, j], minlength=k) for j in range(X.shape[1])], axis=1)
        C = np.where(cnt[:, None] > 0, S / np.maximum(cnt, 1)[:, None], C)
    return ((C ** 2).sum(1)[None] - 2 * (X @ C.T)).argmin(1)


def counts(lab, trial, k):
    out = np.zeros((TRIALS, k))
    np.add.at(out, (trial, lab), 1.0)
    return out


def electrode(world, e, tuning, stim, settings=False):
    """Every reading of one electrode, as one row of numbers per trial."""
    FZ = FROZEN[tuning]
    c = cells(world, e, tuning)
    code = {"spread": 0, "aligned": 1, "opposed": 2}[tuning]
    bp, truth, ev_key, ev_cell = simulate(c, stim, [world, e, 2, code])
    mad = np.median(np.abs(bp), axis=1) / 0.6745
    rms = np.sqrt((bp.astype(np.float64) ** 2).mean(1))
    thr = float(LAMBDA * mad.mean())
    audible = c["amp_band"] >= thr
    F = {"limit_all": truth, "limit_audible": truth[:, audible],
         "level:rms": rms[:, None], "level:power": (rms ** 2)[:, None]}

    def depth_of(tr, x):
        seg = bp[tr[:, None], x[:, None] + np.arange(13)[None]]
        return x + seg.argmin(1), -seg.min(1)

    cross_list = SEARCH["cross"] if settings else sorted(set(FZ["cross"].values()))
    band_list = SEARCH["bands"] if settings else sorted(set(FZ["bands"].values()))
    for m in sorted(set(cross_list) | {LAMBDA}):
        tr, x = detect(bp, m * mad)
        F[f"cross:{m:g}"] = np.bincount(tr, minlength=TRIALS)[:, None].astype(float)
        if m == LAMBDA:
            per_s = tr.size / TRIALS
            ok = (x > 20) & (x < N - 40)
            d_tr, d_x = tr[ok], x[ok]
    for edges in band_list:
        tr, x = detect(bp, edges[0] * mad)
        ok = (x > 20) & (x < N - 40)
        tr, x = tr[ok], x[ok]
        _, dep = depth_of(tr, x)
        F["bands:" + ",".join(f"{v:g}" for v in edges)] = counts(
            np.searchsorted(np.array(edges[1:]), dep / mad[tr], side="right"), tr, len(edges))

    tro, dep = depth_of(d_tr, d_x)
    w = np.arange(-PRE, POST)
    snip = {"crossing": bp[d_tr[:, None], d_x[:, None] + w[None]], "trough": bp[d_tr[:, None], tro[:, None] + w[None]]}
    own = owners(d_tr * N + tro, ev_key, ev_cell, c["amp_band"])
    rel = dep / mad[d_tr]
    rs = np.random.default_rng([world, e, 7])
    labels = {}
    forms = ([(a, p, k) for a in SEARCH["align"] for p in SEARCH["pcs"] for k in SEARCH["k"]] if settings
             else [(FZ["align"], FZ["pcs"], k) for k in sorted(set(FZ["k"].values()) | set(QUALITY_K))])
    feats = {}
    for a, p, k in forms:
        if (a, p) not in feats:
            S = snip[a] - snip[a].mean(0)
            feats[a, p] = S @ np.linalg.svd(S, full_matrices=False)[2][:p].T
        labels[a, p, k] = kmeans(feats[a, p].astype(np.float64), k, rs)
        F[f"units:{a},{p},{k}"] = counts(labels[a, p, k], d_tr, k)
    for k in (SEARCH["k"] if settings else sorted(set(FZ["kd"].values()))):
        # the same detections, split into groups by depth alone: no shape
        for how in (SEARCH["depth"] if settings else (FZ["depth"],)):
            if how == "equal":                     # groups of equal size
                split = np.searchsorted(np.quantile(rel, np.linspace(0, 1, k + 1)[1:-1]), rel)
            else:                                  # k-means on the one number, as the units get on theirs
                split = kmeans(np.log(rel)[:, None], k, rs)
            F[f"depth_split:{how},{k}"] = counts(split, d_tr, k)
    for k in sorted({f[2] for f in forms}):
        F[f"random_split:{k}"] = counts(rs.integers(0, k, d_tr.size), d_tr, k)   # neither depth nor shape

    # what the simulation's own record says about each unit (no recording supplies this)
    seconds = TRIALS * N / FS
    quality, split = {}, {}
    key = d_tr * N + tro
    for kq in QUALITY_K:
        lab = labels.get((FZ["align"], FZ["pcs"], kq))
        if lab is None:
            continue
        rows = []
        for u in range(kq):
            m = lab == u
            n = int(m.sum())
            if n < 20:
                continue
            _, cn = np.unique(own[m][own[m] >= 0], return_counts=True)
            t = np.sort(key[m])
            short = (np.diff(t) < REFRACTORY) & (np.diff(t // N) == 0)     # under 2 ms, within one trial
            rows.append(dict(n=n, purity=float(cn.max() / n) if cn.size else 0.0, short=int(short.sum()),
                             expected=n * (n / seconds) * (REFRACTORY - DEAD) / FS,
                             cells_over_tenth=int(np.sum(cn / n > 0.1))))
        quality[str(kq)] = rows
        # over how many units is each audible cell spread (units holding over a tenth of its detections)
        split[str(kq)] = [int(np.sum(np.bincount(lab[own == i], minlength=kq) > 0.1 * np.sum(own == i)))
                          for i in np.flatnonzero(audible) if np.sum(own == i) >= 20]
    caught = np.bincount(own[own >= 0], minlength=c["n"])
    info = dict(threshold_uv=thr, radius_um=float(R_REF * (A_REF / thr) ** (1 / ALPHA)), audible=int(audible.sum()),
                crossings_per_s=per_s, true_per_s=float(truth.sum() / TRIALS),
                audible_true_per_s=float(truth[:, audible].sum() / TRIALS),
                caught_audible_per_s=float(caught[audible].sum() / TRIALS),
                caught_outside_per_s=float(caught[~audible].sum() / TRIALS),
                unowned_per_s=float(np.sum(own < 0) / TRIALS), detections_per_s=float(own.size / TRIALS),
                level_uv=float(rms.mean()), largest_uv=float(c["amp_band"].max()),
                audible_narrow=int(np.sum(audible & (c["width"] < 0.5))), narrow=int(np.sum(c["width"] < 0.5)),
                audible_broad=int(np.sum(audible & (c["width"] > 0.75))), broad=int(np.sum(c["width"] > 0.75)),
                split=split)
    return F, info, quality


# ----------------------------------------------------------------- the ruler
def ruler(X, Y, fit, score, folds):
    """A ridge fit of (cos, sin) of the dial on the columns of X, on the fitting trials;
    R^2 on the scoring trials.  The strength is chosen by 5 folds INSIDE the fitting
    trials.  Returns R^2 over both axes, R^2 of the cosine axis alone, and the strength."""
    mu, sd = X[fit].mean(0), X[fit].std(0) + 1e-9
    Z = (X - mu) / sd

    def paths(A, B, Q):
        """Predictions on Q for every strength, from one decomposition of A."""
        U, s, Vt = np.linalg.svd(A, full_matrices=False)
        UB, QV = U.T @ B, Q @ Vt.T
        return [QV @ ((s / (s ** 2 + lam))[:, None] * UB) for lam in STRENGTHS]

    err = np.zeros(len(STRENGTHS))
    for rest, f in folds:
        ym = Y[rest].mean(0)
        for i, P in enumerate(paths(Z[rest], Y[rest] - ym, Z[f])):
            err[i] += ((Y[f] - P - ym) ** 2).sum()
    best = int(err.argmin())
    ym = Y[fit].mean(0)
    P = paths(Z[fit], Y[fit] - ym, Z[score])[best] + ym
    res = ((Y[score] - P) ** 2).sum(0)
    tot = ((Y[score] - Y[score].mean(0)) ** 2).sum(0)
    return float(1 - res.sum() / tot.sum()), float(1 - res[0] / tot[0]), STRENGTHS[best]


def run_world(world, tuning, n_elec, settings=False):
    t0 = time.process_time()
    FZ = FROZEN[tuning]
    stim = dial(world)
    Y = np.c_[np.cos(stim), np.sin(stim)]
    perm = np.random.default_rng([world, 98]).permutation(TRIALS)
    fit, score = np.sort(perm[:TRIALS // 2]), np.sort(perm[TRIALS // 2:])
    folds = [(np.setdiff1d(fit, f), f) for f in np.array_split(fit, 5)]
    per, infos, quals = [], [], []
    for e in range(n_elec):
        F, info, q = electrode(world, e, tuning, stim, settings)
        per.append(F)
        infos.append(info)
        quals.append(q)
    t_sim = time.process_time() - t0
    out = dict(world=world, tuning=tuning, electrodes=n_elec, trials=TRIALS, sigma_bg=SIGMA_BG, r_stop=R_STOP,
               frozen=None if settings else {a: ({str(n): v for n, v in b.items()} if isinstance(b, dict) else b)
                                             for a, b in FZ.items()},
               info=infos, quality=quals, sweep={})
    for ne in COUNTS:
        if ne > n_elec or ne not in FZ["k"]:
            continue
        groups = [range(g * ne, (g + 1) * ne) for g in range(n_elec // ne)]
        if settings:
            arms = {a: (a,) for a in per[0]}
            for b in [a for a in per[0] if a.startswith("bands:")]:
                for lv in SEARCH["level"]:
                    arms[f"{b}+level:{lv}"] = (b, "level:" + lv)
        else:
            bands, level = "bands:" + ",".join(f"{v:g}" for v in FZ["bands"][ne]), "level:" + FZ["level"][ne]
            arms = {"limit_all": ("limit_all",), "limit_audible": ("limit_audible",),
                    "units": (f"units:{FZ['align']},{FZ['pcs']},{FZ['k'][ne]}",),
                    "depth_split": (f"depth_split:{FZ['depth']},{FZ['kd'][ne]}",),
                    "random_split": (f"random_split:{FZ['k'][ne]}",),
                    "bands": (bands,), "crossings": (f"cross:{FZ['cross'][ne]:g}",),
                    "level": (level,), "bands+level": (bands, level)}
        row = {}
        for name, parts in arms.items():
            sc = [ruler(np.concatenate([per[j][a] for j in g for a in parts], axis=1), Y, fit, score, folds) for g in groups]
            row[name] = dict(r2=[s[0] for s in sc], cos=[s[1] for s in sc], strength=[s[2] for s in sc])
        out["sweep"][str(ne)] = row
    out["proc_s"] = time.process_time() - t0
    out["proc_s_simulation"] = t_sim
    return out


def planted():
    """The owner window, tested where the answer is known: ONE cell alone with the noise.
    Every detection of its events should be given to it."""
    stim = dial(1)
    rows = []
    for width in (0.35, 0.6, 0.9):
        for amp_band in (300.0, 600.0):
            c = dict(n=1, r=np.array([20.0]), rate=np.array([8.0]), depth=np.array([0.0]), width=np.array([width]),
                     pref=np.zeros(1))
            c["gain"] = peak_gain(c["width"])
            c["amp"] = amp_band / c["gain"]
            c["amp_band"] = np.array([amp_band])
            bp, truth, ev_key, ev_cell = simulate(c, stim, [1, int(width * 100), int(amp_band)])
            mad = np.median(np.abs(bp), axis=1) / 0.6745
            tr, x = detect(bp, LAMBDA * mad)
            ok = (x > 20) & (x < N - 40)
            tr, x = tr[ok], x[ok]
            tro = x + bp[tr[:, None], x[:, None] + np.arange(13)[None]].argmin(1)
            ours = np.mean(owners(tr * N + tro, ev_key, ev_cell, c["amp_band"]) == 0)
            # a window centred on the crossing, with the event's time
            # written 0.3 ms after its trough
            first = np.mean(owners(tr * N + x, ev_key + 6, ev_cell, c["amp_band"]) == 0)
            rows.append(dict(width_ms=width, depth_uv=amp_band, detections=int(tr.size), events=int(truth.sum()),
                             owned_trough_window=float(ours), owned_crossing_window=float(first)))
            print(f"width {width:4.2f} ms, depth {amp_band:4.0f} uV after the band: {tr.size:5d} detections of "
                  f"{int(truth.sum()):5d} events; owned with the window on the trough {ours:.3f}, "
                  f"with a window centred on the crossing {first:.3f}")
    return rows


def main():
    os.makedirs(os.path.join(HERE, "runs"), exist_ok=True)
    if sys.argv[1] == "planted":
        t0 = time.process_time()
        rows = planted()
        json.dump(dict(rows=rows, proc_s=time.process_time() - t0),
                  open(os.path.join(HERE, "runs", "planted.json"), "w", encoding="utf-8"), indent=1)
        print("proc_s", round(time.process_time() - t0, 1))
        return
    world, tuning, n_elec = int(sys.argv[2]), sys.argv[3], int(sys.argv[4])
    settings = len(sys.argv) > 5 and sys.argv[5] == "settings"
    out = run_world(world, tuning, n_elec, settings)
    name = f"{'settings' if settings else 'world'}_{world}_{tuning}_e{n_elec}.json"
    json.dump(out, open(os.path.join(HERE, "runs", name), "w", encoding="utf-8"))
    i = out["info"]
    print(f"world {world} {tuning}, {n_elec} electrodes: threshold {np.mean([a['threshold_uv'] for a in i]):.1f} uV, "
          f"audible cells median {np.median([a['audible'] for a in i]):.1f}, "
          f"crossings {np.mean([a['crossings_per_s'] for a in i]):.1f}/s")
    if not settings:
        for ne, row in out["sweep"].items():
            print(f"  {ne:>2} electrode(s): " + "  ".join(f"{a} {np.median(v['r2']):.2f}" for a, v in row.items()))
    print(f"proc_s {out['proc_s']:.1f} (simulation {out['proc_s_simulation']:.1f})")


if __name__ == "__main__":
    main()
