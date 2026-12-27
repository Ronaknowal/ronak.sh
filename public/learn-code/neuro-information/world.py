"""The knocks through the sleeper-train partition, and the speller with a backspace.

Everything here is a model with invented settings (see data-provenance.md). Bits throughout.
Part 1: a table of signals against counts, its exact mutual information, the plug-in and its repairs,
        a decoder and its confusion table.
Part 2: timing words (a window cut into bins) and the decoder comparison.
Part 3: the speller: repetitions per selection, accuracy, the formula's rate, the backspace walk.
"""
import itertools
import numpy as np
from scipy.stats import poisson

LN2 = np.log(2.0)

# ---------------------------------------------------------------- part 1: tables and information
N_S = 8                                     # signals, equally likely
MEANS = {"informative": np.linspace(1.0, 12.0, N_S),   # mean knocks heard in the window
         "null": np.full(N_S, 6.0)}


def entropy(p):
    """Entropy in bits of a probability vector (zeros skipped)."""
    p = np.asarray(p, float).ravel()
    p = p[p > 0]
    return float(-(p * np.log2(p)).sum())


def mi_of_table(T):
    """MI(S; K) in bits of a table of counts or probabilities, rows = signals, columns = responses."""
    P = np.asarray(T, float)
    P = P / P.sum()
    return entropy(P.sum(1)) + entropy(P.sum(0)) - entropy(P)


def exact_table(mu, top):
    """P(K = k | S = s) for Poisson counts with means mu, counts of `top` and above pooled in the last column."""
    k = np.arange(top + 1)
    P = poisson.pmf(k[None, :], np.asarray(mu)[:, None])
    P[:, -1] = poisson.sf(top - 1, mu)
    return P


def exact_mi(mu, top):
    """The exact value (a limit: it reads the world's own table)."""
    P = exact_table(mu, top)
    return mi_of_table(P / len(mu))


def draw(mu, n_tr, top, rng):
    """n_tr tries of every signal: arrays of signals and pooled counts."""
    s = np.repeat(np.arange(len(mu)), n_tr)
    return s, np.minimum(rng.poisson(np.asarray(mu)[s]), top)


def table(s, r, n_s, n_r):
    T = np.zeros((n_s, n_r))
    np.add.at(T, (s, r), 1)
    return T


def plug_in(T):
    """The plug-in: MI of the counted table."""
    return mi_of_table(T)


def first_order_excess(T):
    """[sum_s (N_occ(s) - 1) - (N_occ - 1)] / (2 N ln 2): occupied values counted as seen."""
    N = T.sum()
    n_occ_s = (T > 0).sum(1)
    n_occ = (T.sum(0) > 0).sum()
    return float(((n_occ_s - 1).sum() - (n_occ - 1)) / (2 * N * LN2))


def first_order(T):
    return plug_in(T) - first_order_excess(T)


def relabelled_mean(s, r, n_s, n_r, rng, times=20):
    """Mean plug-in after giving the signal labels out again at random (counts stay, pairing goes)."""
    return float(np.mean([plug_in(table(rng.permutation(s), r, n_s, n_r)) for _ in range(times)]))


def relabelled(s, r, n_s, n_r, rng, times=20):
    """The relabelled subtraction."""
    return plug_in(table(s, r, n_s, n_r)) - relabelled_mean(s, r, n_s, n_r, rng, times)


def extrapolated(s, r, n_s, n_r, rng):
    """The extrapolation: plug-in at N, N/2 (mean of two halves), N/4 (mean of four quarters), split within each
    signal; the parabola a + b/N + c/N^2 through the three points, read at 1/N = 0."""
    N = len(s)
    part = np.empty(N, int)
    est = [plug_in(table(s, r, n_s, n_r))]
    for parts in (2, 4):
        for m in range(n_s):
            w = rng.permutation(np.flatnonzero(s == m))
            part[w] = np.arange(len(w)) % parts
        est.append(np.mean([plug_in(table(s[part == j], r[part == j], n_s, n_r)) for j in range(parts)]))
    x = np.array([1.0, 2.0, 4.0]) / N
    A = np.vstack([np.ones(3), x, x ** 2]).T
    return float(np.linalg.solve(A, np.array(est))[0])


def count_decoder(s, r, n_s):
    """Leave-one-out decoder of the count: a try's count is given to the signal whose mean count, taken from the
    other tries, makes it most probable under a Poisson law (ties: the first). Returns the confusion counts."""
    s = np.asarray(s)
    r = np.asarray(r, float)
    sums = np.bincount(s, weights=r, minlength=n_s)
    ns = np.bincount(s, minlength=n_s).astype(float)
    mu = np.tile(sums / ns, (len(s), 1))
    mu[np.arange(len(s)), s] = (sums[s] - r) / (ns[s] - 1)
    mu = np.maximum(mu, 1e-3)
    choice = np.argmax(r[:, None] * np.log(mu) - mu, axis=1)
    return table(s, choice, n_s, n_s)


def formula_bits(p, n):
    """Wolpaw's bits per selection, as printed by Thompson et al. (2014): log2 n + p log2 p +
    (1 - p) log2((1 - p)/(n - 1)); set to 0 at or below chance, log2 n at p = 1."""
    if p <= 1.0 / n:
        return 0.0
    if p >= 1.0:
        return float(np.log2(n))
    return float(np.log2(n) + p * np.log2(p) + (1 - p) * np.log2((1 - p) / (n - 1)))


# ---------------------------------------------------------------- part 2: timing words
BINS = 8
WORDS = np.array(list(itertools.product([0, 1], repeat=BINS)))   # all 256 words
PLACE = 2 ** np.arange(BINS)[::-1]


def word_world(kind):
    """Spike probability per bin and signal (at most one spike counted per bin).
    rate: totals 0.5 ... 6 spread evenly over the bins (timing carries nothing beyond the count);
    timing: pairs of signals with equal totals 0.8 ... 5, one ramping up, one down;
    dead time: as rate, but no spike in the bin after a spike."""
    if kind == "timing":
        tot = np.repeat(np.linspace(0.8, 5.0, N_S // 2), 2)
        ramp = np.linspace(0.4, 1.6, BINS)
        ramp /= ramp.sum()
        prof = np.empty((N_S, BINS))
        prof[0::2], prof[1::2] = ramp, ramp[::-1]
    else:
        tot = np.linspace(0.5, 6.0, N_S)
        prof = np.full((N_S, BINS), 1.0 / BINS)
    return 1 - np.exp(-tot[:, None] * prof)


def word_probs(p, dead):
    """P(word | signal) for all 256 words."""
    out = np.zeros((N_S, len(WORDS)))
    for j, w in enumerate(WORDS):
        if dead and np.any(w[1:] & w[:-1]):
            continue
        pr = np.ones(N_S)
        for b in range(BINS):
            if dead and b > 0 and w[b - 1] == 1:
                continue
            pr *= p[:, b] if w[b] else 1 - p[:, b]
        out[:, j] = pr
    return out


def exact_word_mi(kind):
    """Exact MI of the word and of the count of spikes in it, and the timing extra."""
    pw = word_probs(word_world(kind), kind == "dead time")
    n1 = WORDS.sum(1)
    pc = np.stack([pw[:, n1 == k].sum(1) for k in range(BINS + 1)], 1)
    iw, ic = mi_of_table(pw / N_S), mi_of_table(pc / N_S)
    return iw, ic, iw - ic


def draw_words(kind, n_tr, rng):
    p = word_world(kind)
    s = np.repeat(np.arange(N_S), n_tr)
    spk = np.zeros((len(s), BINS), int)
    for b in range(BINS):
        free = np.ones(len(s), bool) if (kind != "dead time" or b == 0) else spk[:, b - 1] == 0
        spk[:, b] = free & (rng.random(len(s)) < p[s, b])
    return s, spk


def bin_decoder(s, spk, a=0.5):
    """Leave-one-out decoder with one spike probability per bin and signal (the bin model), smoothed by a."""
    ns = np.bincount(s, minlength=N_S).astype(float)
    S = np.stack([spk[s == m].sum(0) for m in range(N_S)])
    choice = np.empty(len(s), int)
    for i in range(len(s)):
        Sm, nm = S.copy(), ns.copy()
        Sm[s[i]] -= spk[i]
        nm[s[i]] -= 1
        q = (Sm + a) / (nm[:, None] + 2 * a)
        choice[i] = np.argmax((spk[i] * np.log(q) + (1 - spk[i]) * np.log(1 - q)).sum(1))
    return table(s, choice, N_S, N_S)


# ---------------------------------------------------------------- part 3: the speller
N_SYM = 28                 # 27 letters and space, and the backspace
BACK = N_SYM - 1
GRID_COLS = 7              # a 4 x 7 grid; the backspace is the last key
GAIN = 1.5                 # the intended key's score gains this many noise SDs per repetition
PAUSE, PER_REP = 2.0, 1.2  # seconds per selection: a pause and the repetitions
_r, _c = np.divmod(np.arange(N_SYM), GRID_COLS)
SAME_LINE = (_r[:, None] == _r[None, :]) | (_c[:, None] == _c[None, :])


def t_sel(n_rep):
    return PAUSE + PER_REP * n_rep


def choose(intended, n_rep, errors, rng):
    """Chosen keys for an array of intended keys. Each key's score is the mean of n_rep noisy repetitions;
    the intended key gains GAIN per repetition; with errors = 'neighbour' the other keys in its row and column
    gain half as much (they light up with it half the time)."""
    intended = np.atleast_1d(intended)
    sc = rng.standard_normal((len(intended), N_SYM)) / np.sqrt(n_rep)
    if errors == "neighbour":
        sc += 0.5 * GAIN * SAME_LINE[intended]
    sc[np.arange(len(intended)), intended] += GAIN * (0.5 if errors == "neighbour" else 1.0)
    return sc.argmax(1)


def copy_type(n_rep, errors, letters, rng, cost=1):
    """Copy-type `letters` correct letters chosen at random from the 27.
    cost = 1: the backspace walk. If wrong letters stand at the end, the intended key is the backspace,
    otherwise the next letter; a backspace removes the last letter, right or wrong.
    cost = k > 1: every wrong selection adds a wrong letter that takes k right selections to clear
    (for example backspace and confirm); a right selection clears one step or adds the next letter.
    Returns the number of selections used."""
    ok = wrong = sel = 0
    batch = 512
    while ok < letters:
        noise = rng.standard_normal((batch, N_SYM))
        nexts = rng.integers(0, N_SYM - 1, batch)
        for j in range(batch):
            if cost == 1:
                intended = BACK if wrong > 0 else nexts[j]
            else:
                intended = BACK if wrong > 0 else nexts[j]
            sc = noise[j] / np.sqrt(n_rep)
            if errors == "neighbour":
                sc = sc + 0.5 * GAIN * SAME_LINE[intended]
                sc[intended] += 0.5 * GAIN
            else:
                sc[intended] += GAIN
            ch = int(np.argmax(sc))
            sel += 1
            if cost == 1:
                if ch == BACK:
                    if wrong > 0:
                        wrong -= 1
                    elif ok > 0:
                        ok -= 1
                elif wrong == 0 and ch == intended:
                    ok += 1
                else:
                    wrong += 1
            else:
                if ch == intended:
                    if wrong > 0:
                        wrong -= 1
                    else:
                        ok += 1
                else:
                    wrong += cost
            if ok >= letters:
                break
    return sel


def walk_rate(p, n_rep, cost=1):
    """Bits per minute a person can type: (1 - (cost + 1)(1 - p)) x log2(27) per selection, 0 if negative."""
    return max(1 - (cost + 1) * (1 - p), 0.0) * np.log2(N_SYM - 1) * 60 / t_sel(n_rep)
