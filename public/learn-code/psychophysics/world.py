"""The pinch of salt: a simulated taster, the ways of asking her, and the measures read from her answers.

Everything here is invented for teaching: no number describes a real tongue.

The taster
    A blank spoon gives a sensation drawn from N(0, 1). A spoon with a pinch of x grams of salt per
    litre (g/L) gives N(mu(x), sig**2), with mu(x) = (x / ALPHA) ** BETA. She says "salty" when the
    sensation lies above her line. The line's height above the blank mean is written c + mu/2, where
    c is the criterion measured from the halfway point. On a lapse (share p_lapse) she answers at random.

The four ways of asking
    yes/no, yes/no with sureness (six steps), two spoons (pick the saltier), and a staircase.

Only NumPy and SciPy. One processor thread is enough.
"""
import numpy as np
from scipy.stats import norm
from scipy.optimize import minimize

ALPHA = 1.0   # g/L: the pinch that moves her sensation by one width of the blank spread (d' = 1)
BETA = 1.5    # how fast sensation grows with the pinch
CUTS = np.array([-1.0, -0.5, 0.0, 0.5, 1.0])  # her six sureness steps, cut around her line
Z95 = norm.ppf(0.95)  # one-sided test at 5 %


def mu(x):
    """Mean sensation of a pinch of x g/L, in widths of the blank spread."""
    return (np.maximum(x, 0.0) / ALPHA) ** BETA


# ----------------------------------------------------------------------------------------------
# Experiment A: two weeks, one pinch size. Did her sense change, or her willingness?
# ----------------------------------------------------------------------------------------------

def session(rng, sessions, mean, line, sig, n_salted, n_blank, p_lapse):
    """Answers of `sessions` independent sessions, each with n_salted salted and n_blank blank spoons.

    Each spoon gets a sureness step 0..5 (5 = sure it is salty); "salty" is a step of 3 or more,
    which is exactly a sensation above her line. Two-spoon trials use fresh spoons: one session of
    them with the same number of spoons (n_pairs = spoons / 2) and one with the same number of answers.
    """
    salted = rng.normal(mean, sig, (sessions, n_salted))
    blank = rng.normal(0.0, 1.0, (sessions, n_blank))
    step_s = np.searchsorted(line + CUTS, salted)
    step_b = np.searchsorted(line + CUTS, blank)
    lapse_s = rng.random(step_s.shape) < p_lapse
    lapse_b = rng.random(step_b.shape) < p_lapse
    step_s = np.where(lapse_s, rng.integers(0, 6, step_s.shape), step_s)
    step_b = np.where(lapse_b, rng.integers(0, 6, step_b.shape), step_b)
    counts_s = np.stack([(step_s == j).sum(1) for j in range(6)], 1)
    counts_b = np.stack([(step_b == j).sum(1) for j in range(6)], 1)

    def two_spoons(trials):
        s = rng.normal(mean, sig, (sessions, trials))
        b = rng.normal(0.0, 1.0, (sessions, trials))
        right = s > b
        lapse = rng.random(right.shape) < p_lapse
        right = np.where(lapse, rng.random(right.shape) < 0.5, right)
        return right.sum(1)

    n_pairs = (n_salted + n_blank) // 2
    return dict(counts_s=counts_s, counts_b=counts_b,
                two_same_spoons=two_spoons(n_pairs), two_same_answers=two_spoons(n_salted + n_blank),
                n_salted=n_salted, n_blank=n_blank, n_pairs=n_pairs, n_answers=n_salted + n_blank)


def hanley_mcneil_var(area, n1, n0):
    q1 = area / (2 - area)
    q2 = 2 * area * area / (1 + area)
    v = (area * (1 - area) + (n1 - 1) * (q1 - area ** 2) + (n0 - 1) * (q2 - area ** 2)) / (n1 * n0)
    return np.maximum(v, 1e-12)


def measures(d):
    """Every arm's statistic and its variance, one value per session."""
    ns, nb = d['n_salted'], d['n_blank']
    hits = d['counts_s'][:, 3:].sum(1)
    fas = d['counts_b'][:, 3:].sum(1)
    p_hit, p_fa = hits / ns, fas / nb
    out = {}
    out['yes share'] = (p_hit, p_hit * (1 - p_hit) / ns)
    pc = (hits + nb - fas) / (ns + nb)
    out['percent correct'] = (pc, pc * (1 - pc) / (ns + nb))
    out['hits minus false alarms'] = (p_hit - p_fa, p_hit * (1 - p_hit) / ns + p_fa * (1 - p_fa) / nb)
    # guess-corrected yes share (p_hit - p_fa) / (1 - p_fa); delta-method variance; p_fa capped below 1
    f = np.minimum(p_fa, 1 - 1 / (2 * nb))
    g = (p_hit - f) / (1 - f)
    vg = p_hit * (1 - p_hit) / ns / (1 - f) ** 2 + f * (1 - f) / nb * (1 - p_hit) ** 2 / (1 - f) ** 4
    out['guess-corrected yes share'] = (g, vg)
    # d' with the log-linear rule and its delta-method variance
    h_l, f_l = (hits + 0.5) / (ns + 1), (fas + 0.5) / (nb + 1)
    zh, zf = norm.ppf(h_l), norm.ppf(f_l)
    vd = h_l * (1 - h_l) / (ns * norm.pdf(zh) ** 2) + f_l * (1 - f_l) / (nb * norm.pdf(zf) ** 2)
    out["d'"] = (zh - zf, vd)
    # counted rating area: share of salted-blank pairs in the right order, ties 1/2
    cs, cb = d['counts_s'].astype(float), d['counts_b'].astype(float)
    below = np.cumsum(cb, 1) - cb
    area = (cs * (below + 0.5 * cb)).sum(1) / (ns * nb)
    out['counted rating area'] = (area, hanley_mcneil_var(area, ns, nb))
    # fitted rating area: least-squares line through the five z-ROC points, area = Phi(a / sqrt(1 + b^2))
    above_s = (ns - np.cumsum(cs, 1))[:, :5]   # salted spoons above each of the five cuts
    above_b = (nb - np.cumsum(cb, 1))[:, :5]
    zx = norm.ppf((above_b + 0.5) / (nb + 1))
    zy = norm.ppf((above_s + 0.5) / (ns + 1))
    mx, my = zx.mean(1, keepdims=True), zy.mean(1, keepdims=True)
    sxx = ((zx - mx) ** 2).sum(1)
    b = np.where(sxx > 1e-9, ((zx - mx) * (zy - my)).sum(1) / np.maximum(sxx, 1e-9), 1.0)
    a = my[:, 0] - b * mx[:, 0]
    fitted = norm.cdf(a / np.sqrt(1 + b ** 2))
    out['fitted rating area'] = (fitted, hanley_mcneil_var(fitted, ns, nb))
    out['fitted slope'] = (b, np.zeros_like(b))  # printed, never tested
    p2 = d['two_same_spoons'] / d['n_pairs']
    out['two spoons, same spoons'] = (p2, p2 * (1 - p2) / d['n_pairs'])
    p3 = d['two_same_answers'] / d['n_answers']
    out['two spoons, same answers'] = (p3, p3 * (1 - p3) / d['n_answers'])
    return out


TESTED = ['yes share', 'percent correct', 'hits minus false alarms', 'guess-corrected yes share', "d'",
          'counted rating area', 'fitted rating area', 'two spoons, same spoons', 'two spoons, same answers']


def claims(week1, week2):
    """For each arm, the sessions in which its one-sided z test at 5 % says 'sense improved'."""
    res = {}
    for arm in TESTED:
        m1, v1 = week1[arm]
        m2, v2 = week2[arm]
        res[arm] = (m2 - m1) / np.sqrt(np.maximum(v1 + v2, 1e-12)) > Z95
    return res


def exact(mean, line, sig):
    """Exact (population) values of the measures, from the formulas of the page."""
    p_hit, p_fa = norm.sf((line - mean) / sig), norm.sf(line)
    return {'p_hit': p_hit, 'p_fa': p_fa, 'percent correct': 0.5 * (p_hit + 1 - p_fa),
            'hits minus false alarms': p_hit - p_fa, 'guess-corrected yes share': (p_hit - p_fa) / (1 - p_fa),
            "d'": norm.ppf(p_hit) - norm.ppf(p_fa), 'area': norm.cdf(mean / np.sqrt(1 + sig ** 2)),
            'c': -(norm.ppf(p_hit) + norm.ppf(p_fa)) / 2}


def extreme_counts(rng, sessions, dprime, c, n=50):
    """d' from n salted and n blank spoons under three ways of handling a share of 0 or 1."""
    line = c + dprime / 2
    hits = rng.binomial(n, norm.sf(line - dprime), sessions)
    fas = rng.binomial(n, norm.sf(line), sessions)
    loglin = norm.ppf((hits + 0.5) / (n + 1)) - norm.ppf((fas + 0.5) / (n + 1))
    clip = lambda k: np.clip(k / n, 1 / (2 * n), 1 - 1 / (2 * n))
    half_n = norm.ppf(clip(hits)) - norm.ppf(clip(fas))
    extreme = (hits == 0) | (hits == n) | (fas == 0) | (fas == n)
    return dict(loglinear=loglin, half_n=half_n, extreme_share=extreme.mean(),
                dropped=np.where(extreme, np.nan, half_n))


# ----------------------------------------------------------------------------------------------
# Experiment B: what moves a threshold. Every method is run on `repeats` tasters at once.
# ----------------------------------------------------------------------------------------------

LOGSTEP = 0.05    # staircase step, log10 units (about 12 %)
START = 2.0       # g/L, staircases start above threshold
SKIP = 4          # reversals discarded before averaging


def p_yes(x, line, p_lapse):
    return p_lapse * 0.5 + (1 - p_lapse) * norm.sf(line - mu(x))


def p_correct(x, p_lapse):
    return p_lapse * 0.5 + (1 - p_lapse) * norm.cdf(mu(x) / np.sqrt(2))


def staircase(rng, repeats, trials, down, respond):
    """n-down-1-up staircase in log steps; mean of all reversals after the first SKIP, an even number."""
    lx = np.full(repeats, np.log10(START))
    run = np.zeros(repeats, int)
    last = np.zeros(repeats, int)
    revs = np.full((repeats, trials), np.nan)
    nrev = np.zeros(repeats, int)
    rows = np.arange(repeats)
    for _ in range(trials):
        ok = rng.random(repeats) < respond(10 ** lx)
        run = np.where(ok, run + 1, 0)
        go_down = ok & (run >= down)
        go_up = ~ok
        rev = (go_down & (last == 1)) | (go_up & (last == -1))
        revs[rows[rev], nrev[rev]] = lx[rev]
        nrev = nrev + rev
        run = np.where(go_down, 0, run)
        last = np.where(go_down, -1, np.where(go_up, 1, last))
        lx = lx - LOGSTEP * go_down + LOGSTEP * go_up
    est = np.full(repeats, np.nan)
    for i in range(repeats):
        use = revs[i, SKIP:nrev[i]]
        if len(use) % 2:
            use = use[1:]
        if len(use) >= 2:
            est[i] = 10 ** use.mean()
    return est


def limits_rising(rng, repeats, trials, line, p_lapse):
    """Method of limits, rising: 0.2 g/L, +0.1 g/L until the first 'salty'; mean of the stopping levels."""
    x = np.full(repeats, 0.2)
    total = np.zeros(repeats)
    ends = np.zeros(repeats, int)
    for _ in range(trials):
        yes = rng.random(repeats) < p_yes(x, line, p_lapse)
        total += np.where(yes, x, 0.0)
        ends += yes
        x = np.where(yes, 0.2, x + 0.1)
    return np.where(ends > 0, total / np.maximum(ends, 1), np.nan)


LEVELS = np.array([0.5, 0.71, 1.0, 1.41, 2.0])  # g/L, constant levels


def _fit(nll, starts, bounds):
    best = None
    for s in starts:
        r = minimize(nll, s, bounds=bounds, method='L-BFGS-B')
        if best is None or r.fun < best.fun:
            best = r
    return best.x


def fit_two_spoons(correct, total, free_lapse):
    """Fit 0.5 p_lapse + (1 - p_lapse) Phi((x/a)^b / sqrt 2): the taster's own shape, a best case.
    Returns a, the level at d' = 1 (76.0 % correct without lapses)."""
    def nll(p):
        a, b = np.exp(p[0]), np.exp(p[1])
        lam = p[2] if free_lapse else 0.0
        q = np.clip(0.5 * lam + (1 - lam) * norm.cdf((LEVELS / a) ** b / np.sqrt(2)), 1e-6, 1 - 1e-6)
        return -(correct * np.log(q) + (total - correct) * np.log(1 - q)).sum()
    x = _fit(nll, [[np.log(0.7), np.log(1.5), 0.02], [0.0, np.log(1.5), 0.02], [np.log(1.4), np.log(1.5), 0.02]],
             [(-3, 3), (-2, 2), (0, 0.1 if free_lapse else 0.0)])
    return np.exp(x[0])


def fit_guess_corrected(yes, total, blank_yes, blank_total):
    """Yes/no levels with the bottom of the curve pegged to the blank spoons' 'salty' share (log-linear),
    a Quick (Weibull) curve 1 - 2^(-(x/a)^b) between that bottom and 1 - p_lapse (p_lapse free, 0 to 0.1).
    Returns a: the level where the guess-corrected curve reaches one half."""
    g = (blank_yes + 0.5) / (blank_total + 1)
    def nll(p):
        a, b, lam = np.exp(p[0]), np.exp(p[1]), p[2]
        q = np.clip(g + (1 - g - lam) * (1 - 2.0 ** (-(LEVELS / a) ** b)), 1e-6, 1 - 1e-6)
        return -(yes * np.log(q) + (total - yes) * np.log(1 - q)).sum()
    x = _fit(nll, [[np.log(0.7), np.log(2.0), 0.02], [0.0, np.log(2.0), 0.02], [np.log(1.4), np.log(2.0), 0.02]],
             [(-3, 3), (-2, 3), (0, 0.1)])
    return np.exp(x[0])


def interpolate_76(correct, total):
    """First rise through 76.0 % correct (= Phi(1/sqrt 2)), linear in log level; ends clamp."""
    p = correct / total
    tgt = norm.cdf(1 / np.sqrt(2))
    for i in range(len(LEVELS) - 1):
        if p[i] < tgt <= p[i + 1]:
            f = (tgt - p[i]) / (p[i + 1] - p[i])
            return 10 ** (np.log10(LEVELS[i]) + f * (np.log10(LEVELS[i + 1]) - np.log10(LEVELS[i])))
    return LEVELS[0] if p[0] >= tgt else LEVELS[-1]


METHODS_B = ['limits, rising (yes/no)', '1-up-1-down (yes/no)', 'levels, guess-corrected fit (yes/no)',
             '1-up-2-down (two spoons)', '1-up-3-down (two spoons)', 'levels, interpolate (two spoons)',
             'levels, fit without lapse (two spoons)', 'levels, fit with free lapse (two spoons)']
FITTED = {'levels, guess-corrected fit (yes/no)', 'levels, fit without lapse (two spoons)',
          'levels, fit with free lapse (two spoons)'}


def run_method(rng, method, repeats, spoons, line, p_lapse):
    """`repeats` threshold estimates (g/L) from one method at a budget of `spoons` (two-spoon trial = 2)."""
    if method == 'limits, rising (yes/no)':
        return limits_rising(rng, repeats, spoons, line, p_lapse)
    if method == '1-up-1-down (yes/no)':
        return staircase(rng, repeats, spoons, 1, lambda x: p_yes(x, line, p_lapse))
    if method == '1-up-2-down (two spoons)':
        return staircase(rng, repeats, spoons // 2, 2, lambda x: p_correct(x, p_lapse))
    if method == '1-up-3-down (two spoons)':
        return staircase(rng, repeats, spoons // 2, 3, lambda x: p_correct(x, p_lapse))
    if method == 'levels, guess-corrected fit (yes/no)':
        n = spoons // (len(LEVELS) + 1)  # five levels and the blank spoons, equal shares
        yes = rng.binomial(n, p_yes(LEVELS, line, p_lapse), (repeats, len(LEVELS)))
        blank = rng.binomial(n, p_yes(0.0, line, p_lapse), repeats)
        return np.array([fit_guess_corrected(yes[i], n, blank[i], n) for i in range(repeats)])
    n = (spoons // 2) // len(LEVELS)
    correct = rng.binomial(n, p_correct(LEVELS, p_lapse), (repeats, len(LEVELS)))
    if method == 'levels, interpolate (two spoons)':
        return np.array([interpolate_76(correct[i], n) for i in range(repeats)])
    free = method == 'levels, fit with free lapse (two spoons)'
    return np.array([fit_two_spoons(correct[i], n, free) for i in range(repeats)])


def target(method, line=1.0):
    """The level each method aims at, on the taster's true curve without lapses (g/L); None if unstated."""
    if method.startswith('limits'):
        return None
    if method == '1-up-1-down (yes/no)':
        return ALPHA * line ** (1 / BETA)
    if method == 'levels, guess-corrected fit (yes/no)':
        f = norm.sf(line)
        return ALPHA * (line + norm.ppf((1 + f) / 2)) ** (1 / BETA)
    if method.startswith('1-up-2-down'):
        return ALPHA * (np.sqrt(2) * norm.ppf(0.5 ** 0.5)) ** (1 / BETA)
    if method.startswith('1-up-3-down'):
        return ALPHA * (np.sqrt(2) * norm.ppf(0.5 ** (1 / 3))) ** (1 / BETA)
    return ALPHA * 1.0
