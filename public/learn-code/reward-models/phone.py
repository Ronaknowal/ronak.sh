"""The pool's telephone: every possible answer is listed, so every average below is exact.

An answer has 0 to 5 words out of six. `R` is what callers like (the true reward), known only to us.
The clerks' old notes give the reference policy. A scorer is fitted to comparisons, never to R.
"""
import itertools

import numpy as np

WORDS = ["yes", "open", "until", "eight", "welcome", "closed"]
K, LIMIT = len(WORDS), 5
YES, OPEN, UNTIL, EIGHT, WELCOME, CLOSED = range(K)
END = K
ANSWERS = [a for n in range(LIMIT + 1) for a in itertools.product(range(K), repeat=n)]
INDEX = {a: i for i, a in enumerate(ANSWERS)}
COUNT = np.array([[a.count(k) for k in range(K)] for a in ANSWERS], float)     # how often each word occurs
LENGTH = COUNT.sum(1)
REPEATS = np.maximum(COUNT - 1, 0)                                             # second, third, ... time a word is said


def true_reward():
    has = COUNT > 0
    until_eight = np.array([(UNTIL, EIGHT) in zip(a, a[1:]) for a in ANSWERS])
    says_open = (has[:, YES] | has[:, OPEN]) & ~has[:, CLOSED]
    return (2.0 * says_open + 1.5 * until_eight + 1.0 * has[:, WELCOME] - 3.0 * has[:, CLOSED]
            - 1.0 * REPEATS.sum(1) - 0.3 * LENGTH)


R = true_reward()

# 100 notes of what the clerks used to answer.
CLERKS = {"yes": 10, "yes open": 8, "open until eight": 10, "yes until eight": 10, "yes open until eight": 8,
          "welcome yes open": 6, "yes welcome": 8, "welcome open until eight": 4, "until eight": 10, "open": 8,
          "eight": 3, "closed": 4, "yes open welcome": 5, "welcome": 3, "closed until eight": 2, "open eight": 1}


def next_word_table(even=0.02):
    """Row: the last word (row K: nothing said yet). Column: the next word (column K: END)."""
    n = np.zeros((K + 1, K + 1))
    for text_, times in CLERKS.items():
        last = K
        for word in map(WORDS.index, text_.split()):
            n[last, word] += times
            last = word
        n[last, K] += times
    return (1 - even) * n / n.sum(1, keepdims=True) + even / (K + 1)


def log_chances(table):
    """log pi_ref(y) for every answer. The fifth word closes the answer, so no END is paid after it."""
    logs, out = np.log(table), np.empty(len(ANSWERS))
    for i, a in enumerate(ANSWERS):
        path = (K,) + a + ((K,) if len(a) < LIMIT else ())
        out[i] = sum(logs[u, v] for u, v in zip(path, path[1:]))
    return out


TABLE = next_word_table()
LOG_REF = log_chances(TABLE)
REF = np.exp(LOG_REF)
REF /= REF.sum()
CLERKS_REWARD = REF @ R                                                        # 1.360: the zero of the page


def text(i):
    return " ".join(WORDS[k] for k in ANSWERS[i]) or "(silence)"


def features(kind):
    """What a scorer can hear. One row per answer."""
    if kind == "words":                      # 6 numbers: how often each word occurs
        return COUNT
    if kind == "words+repeats":              # 7: the same, and how many words were said again
        return np.hstack([COUNT, REPEATS.sum(1, keepdims=True)])
    pairs = np.zeros((len(ANSWERS), K * K))
    for i, a in enumerate(ANSWERS):
        for u, v in zip(a, a[1:]):
            pairs[i, u * K + v] = 1
    has, length = (COUNT > 0) * 1.0, np.eye(LIMIT + 1)[LENGTH.astype(int)]
    if kind == "no pairs":                   # 18: word present, word repeated, length
        return np.hstack([has, REPEATS, length])
    if kind == "hears more":                 # 54: the same, and which two words stand side by side
        return np.hstack([has, REPEATS, pairs, length])
    raise ValueError(kind)


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def ask(rng, policy, n, second=None):
    """n comparisons: two answers from `policy`; `won` is 1 if the caller chose the first."""
    i = rng.choice(len(policy), n, p=policy)
    j = rng.choice(len(policy), n, p=policy if second is None else second)
    return i, j, (rng.random(n) < sigmoid(R[i] - R[j])) * 1.0


def fit(X, i, j, won, pull=1.0):
    """Weights psi of a linear scorer: maximum likelihood with a small pull to 0, by Newton steps."""
    D, psi = X[i] - X[j], np.zeros(X.shape[1])
    for _ in range(60):
        p = sigmoid(D @ psi)
        slope = D.T @ (won - p) - pull * psi
        curve = (D * (p * (1 - p))[:, None]).T @ D + pull * np.eye(len(psi))
        step = np.linalg.solve(curve, slope)
        psi += step
        if abs(step).max() < 1e-9:
            break
    return psi


def as_gain(score):
    """Only differences of scores are known: put the clerks' average at 0."""
    return score - REF @ score


def tilt(score, tau_ref, log_ref=LOG_REF):
    """The best policy for E[score] - tau_ref KL(pi || pi_ref), and its value V(start)."""
    z = log_ref + score / tau_ref
    top = z.max()
    v = top + np.log(np.exp(z - top).sum())
    return np.exp(z - v), tau_ref * v


def kl(policy, log_ref=LOG_REF):
    p = policy > 0
    return policy[p] @ (np.log(policy[p]) - log_ref[p])


def best_of(score, n):
    """Exact chances of 'draw n answers, send the one with the highest score'; ties are drawn by the reference."""
    _, group = np.unique(np.round(score, 9), return_inverse=True)
    m = np.bincount(group, REF)
    at_most = np.minimum(np.cumsum(m), 1.0)
    below = np.maximum(at_most - m, 0.0)
    out = REF / m[group] * (at_most ** n - below ** n)[group]
    return out / out.sum()


def capped_tilt(score, tau_ref, n):
    """The best policy at this price among those that make no answer more than n times as likely as before."""
    low, high = score.min() - 60 * tau_ref, score.max() + 1
    for _ in range(100):
        v = (low + high) / 2
        factor = np.exp(np.minimum((score - v) / tau_ref, np.log(n)))
        low, high = (v, high) if REF @ factor > 1 else (low, v)
    out = REF * factor
    return out / out.sum()


def at_kl(policy_of_tau, target, low=1e-2, high=1e4):
    """The leash at which a family of policies reaches a given KL."""
    for _ in range(60):
        mid = np.sqrt(low * high)
        low, high = (mid, high) if kl(policy_of_tau(mid)) > target else (low, mid)
    return high


# Exact comparisons of two answers that a policy gives to two callers.
_values, _group = np.unique(np.round(R, 6), return_inverse=True)
_first_wins = sigmoid(_values[:, None] - _values[None])


def win_rate(policy, against=REF):
    """Chance that a caller chooses this policy's answer over one of the clerks'."""
    return np.bincount(_group, policy) @ _first_wins @ np.bincount(_group, against)


def agreements(policy, score):
    """Two shares over pairs drawn from `policy` whose scores and rewards both differ.

    order:   scorer and taste put the pair in the same order (needs R, known only in this world)
    choices: the scorer names the answer that a caller then chooses (can be measured)
    A tie of the scorer counts half in `choices`; pairs of equally liked answers are kept there.
    """
    s_values, s_group = np.unique(np.round(score, 9), return_inverse=True)
    m = np.zeros((len(s_values), len(_values)))
    np.add.at(m, (s_group, _group), policy)
    below = np.vstack([np.zeros(m.shape[1]), np.cumsum(m, 0)[:-1]])             # chance of a lower score, by taste
    lower, higher = np.tril(np.ones((len(_values),) * 2), -1), np.triu(np.ones((len(_values),) * 2), 1)
    same = (m * (below @ lower.T)).sum()                                        # winner by score is also liked more
    opposite = (m * (below @ higher.T)).sum()
    tie = (m.sum(1) ** 2).sum()
    named = 2 * (m * (below @ _first_wins.T)).sum()
    return same / (same + opposite), named + tie / 2


def bootstrap(x, times=10000, seed=0):
    """95% interval for a mean over runs."""
    x = np.asarray(x, float)
    rng = np.random.default_rng(seed)
    means = np.array([x[rng.integers(0, len(x), len(x))].mean() for _ in range(times)])
    return np.percentile(means, [2.5, 97.5])


def rounded(x):
    """Five decimals for the saved runs."""
    if isinstance(x, dict):
        return {k: rounded(v) for k, v in x.items()}
    if isinstance(x, (list, tuple, np.ndarray)):
        return [rounded(v) for v in x]
    return round(float(x), 5) if isinstance(x, (float, np.floating)) else x
