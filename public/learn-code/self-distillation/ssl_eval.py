"""Measure a representation. NumPy only. Features come in as arrays, so any encoder can be measured.

A table F has one row per example and one column per feature. Pool sequences, patches or frames
into one row first. groups says which object (button, writer, speaker, source video) a row belongs
to; one object must never be in two splits. The order of rows is the only tie rule: earlier wins.
"""
import numpy as np

PENALTIES = 10.0 ** np.arange(-4, 4)          # multiplied by the number of labelled rows
ROUNDING = 1e-5                               # a column that varies less than this (see blank_columns) is rounding
BLOCK = 1000                                  # rows compared at a time, to save memory
# t(0.975) for 1 to 30 degrees of freedom
T975 = [12.7062, 4.3027, 3.1824, 2.7764, 2.5706, 2.4469, 2.3646, 2.3060, 2.2622, 2.2281,
        2.2010, 2.1788, 2.1604, 2.1448, 2.1314, 2.1199, 2.1098, 2.1009, 2.0930, 2.0860,
        2.0796, 2.0739, 2.0687, 2.0639, 2.0595, 2.0555, 2.0518, 2.0484, 2.0452, 2.0423]


def _table(F, name="features", columns=None):
    F = np.asarray(F, float)
    if F.ndim != 2 or 0 in F.shape:
        raise ValueError(f"{name}: need a table of rows x features, got shape {F.shape}")
    if not np.isfinite(F).all():
        raise ValueError(f"{name}: some values are not finite")
    if columns is not None and F.shape[1] != columns:
        raise ValueError(f"{name}: {F.shape[1]} columns, but the labelled rows have {columns}")
    return F


def _column(v, rows, name):
    v = np.asarray(v)
    if v.shape != (rows,):
        raise ValueError(f"{name}: need one entry for each of {rows} rows, got shape {v.shape}")
    if v.dtype.kind == "O" or (v.dtype.kind in "fc" and not np.isfinite(v).all()):
        raise ValueError(f"{name}: some entries are missing")
    return v


def check_groups(**groups):
    names = list(groups)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            shared = np.intersect1d(groups[a], groups[b])
            if len(shared):
                raise ValueError(f"{len(shared)} objects are in both {a} and {b}")


def blank_columns(train):
    """True for columns whose spread is below ROUNDING times the root mean square of the whole table.
    Print blank_columns(F).sum() beside a score. Columns in very different units need care."""
    train = _table(train)
    return train.std(0) <= ROUNDING * np.sqrt((train**2).mean())


def standardise(train, *others):
    """Shift and scale every feature by the labelled rows only. Blank columns become 0 everywhere."""
    train = _table(train)
    others = [_table(F, columns=train.shape[1]) for F in others]
    blank = blank_columns(train)
    mean, spread = train.mean(0), np.where(blank, 1, train.std(0))
    return [np.where(blank, 0, (F - mean) / spread) for F in (train, *others)]


def linear_probe(train, y, test, val=None, y_val=None, scale=True):
    """Ridge regression to one column per class; the largest column wins (ties: the lower class).
    The penalty is chosen on val, or, without val, by leaving out one labelled row at a time.
    Leaving out is honest only if every labelled object has one row: with several rows, give val."""
    train = _table(train, "labelled rows"); y = _column(y, len(train), "labels")
    test = _table(test, "test rows", train.shape[1])
    if (val is None) != (y_val is None):
        raise ValueError("give val and y_val together")
    if val is not None:
        val = _table(val, "validation rows", train.shape[1]); y_val = _column(y_val, len(val), "validation labels")
    if scale:
        train, test, *rest = standardise(train, test, *([] if val is None else [val]))
        val = rest[0] if rest else None
    classes, code = np.unique(y, return_inverse=True)
    if len(classes) < 2:
        raise ValueError("labels: need at least two classes")
    T = np.eye(len(classes))[code]
    n, mean, base = len(train), train.mean(0), T.mean(0)
    U, s, Vt = np.linalg.svd(train - mean, full_matrices=False)
    P, best = U.T @ (T - base), None
    for share in PENALTIES[::-1]:                              # on a tie keep the stronger penalty
        W = Vt.T @ ((s / (s**2 + share * n))[:, None] * P)
        if val is None:
            shrink = s**2 / (s**2 + share * n)
            fit = base + U @ (shrink[:, None] * P)
            use = 1 / n + (U**2) @ shrink                      # how much a row pulls on its own answer
            score = -np.mean(((T - fit) / (1 - np.minimum(use, 1 - 1e-9))[:, None]) ** 2)
        else:
            score = np.mean(classes[(base + (val - mean) @ W).argmax(1)] == y_val)
        if best is None or score > best[0] + 1e-12:
            best = score, W
    return classes[(base + (test - mean) @ best[1]).argmax(1)]


def _directions(F):
    return F / np.maximum(np.linalg.norm(F, axis=1, keepdims=True), 1e-12)


def _cosines(A, B):
    """Cosines of A with all rows of B, a block of A at a time; rounded, so that equal rows tie."""
    A, B = _directions(A), _directions(B)
    for i in range(0, len(A), BLOCK):
        yield i, np.round(A[i:i + BLOCK] @ B.T, 12)


def knn_probe(train, y, test, k=11, scale=True):
    """Vote of the k labelled rows with the largest cosine (ties: earlier row, lower class)."""
    train = _table(train, "labelled rows"); y = _column(y, len(train), "labels")
    test = _table(test, "test rows", train.shape[1])
    if not 1 <= k <= len(train):
        raise ValueError(f"k = {k}, but there are {len(train)} labelled rows")
    if scale:
        train, test = standardise(train, test)
    classes, code = np.unique(y, return_inverse=True)
    out = []
    for _, S in _cosines(test, train):
        near = np.argsort(-S, axis=1, kind="stable")[:, :k]
        votes = (code[near][:, :, None] == np.arange(len(classes))).sum(1)
        out.append(classes[votes.argmax(1)])
    return np.concatenate(out)


def few_label_draws(y, groups, per_class, repeats, seed):
    """Row numbers: for every class, per_class different objects that have it, one random row of each.
    An object with rows of several classes (a writer) can be drawn once for each class.
    Use the SAME draws for all encoders."""
    y = np.asarray(y); y = _column(y, len(y), "labels"); groups = _column(groups, len(y), "groups")
    rng, choices = np.random.default_rng(seed), []
    for c in np.unique(y):
        rows = np.flatnonzero(y == c)
        objects, code = np.unique(groups[rows], return_inverse=True)
        if len(objects) < per_class:
            raise ValueError(f"class {c}: {len(objects)} objects, {per_class} needed")
        choices.append([rows[code == j] for j in range(len(objects))])
    return [np.array([rng.choice(rows_of[j]) for rows_of in choices
                      for j in rng.choice(len(rows_of), per_class, replace=False)])
            for _ in range(repeats)]


def few_label_probe(train, y, test, draws, scale=True):
    """Predictions for each draw. Scaling and penalty see only the labelled rows of that draw."""
    train, y = _table(train, "labelled rows"), np.asarray(y)
    _column(y, len(train), "labels")
    return np.array([linear_probe(train[rows], y[rows], test, scale=scale) for rows in draws])


def coin_labels(groups, seed):
    """One coin toss per object. Nobody can know it for an object never seen."""
    objects, code = np.unique(groups, return_inverse=True)
    return np.random.default_rng(seed).integers(0, 2, len(objects))[code]


def twin_score(F, groups, scale=True):
    """Share of rows whose nearest other row shows the same object. Rows without a second
    photograph of their object stay in the crowd but are not asked. Quote the number of rows."""
    F = _table(F); groups = _column(groups, len(F), "groups")
    _, code, count = np.unique(groups, return_inverse=True, return_counts=True)
    asked = count[code] > 1
    if not asked.any():
        raise ValueError("groups: no object has two rows")
    A = standardise(F)[0] if scale else F
    nearest = np.empty(len(A), int)
    for i, S in _cosines(A, A):
        S[np.arange(len(S)), i + np.arange(len(S))] = -np.inf  # a row is not its own neighbour
        nearest[i:i + len(S)] = S.argmax(1)
    return float(np.mean(code[nearest] == code, where=asked))


def spread_and_rank(F):
    """spread: 0 = same features for all, 1 = the mean is 0.
    Effective rank (centred): how many directions share the spread; 0 if there is only rounding.
    Unscaled features. Name the layer and the rows; use at least 10 times as many rows as features."""
    F = _table(F)
    C = F - F.mean(0)
    spread = np.sqrt((C**2).sum() / max((F**2).sum(), 1e-300))
    if spread <= ROUNDING:
        return float(spread), 0.0
    s = np.linalg.svd(C, compute_uv=False)
    p = s / s.sum(); p = p[p > 0]
    return float(spread), float(np.exp(-(p * np.log(p)).sum()))


def interval(differences):
    """Mean and 95% t interval of paired differences, one per training seed.
    Assumes roughly bell-shaped differences: show every seed beside it."""
    d = np.asarray(differences, float)
    if d.ndim != 1 or len(d) < 2 or not np.isfinite(d).all():
        raise ValueError("differences: need a list of at least two finite numbers")
    f = len(d) - 1
    z = 1.959964
    t = T975[f - 1] if f <= 30 else z + (z**3 + z) / (4 * f) + (5 * z**5 + 16 * z**3 + 3 * z) / (96 * f**2)
    half = t * d.std(ddof=1) / np.sqrt(len(d))
    return float(d.mean()), float(d.mean() - half), float(d.mean() + half)
