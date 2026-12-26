"""The fly box: a made-up world of fishing flies built from parts.

Nothing here is chemistry and nothing was measured. A fly is a BODY (three core
pieces in a row) with up to four beads: one on each core piece and one on the tail.

    c0 - c1 - c2 - tail bead
    |    |    |
    b0   b1   b2

A WATER (a pond with its fish) is a task. One OUTING casts 96 flies on it,
12 on each of 8 bodies. The world knows the true strength of every fly:

    strength = level + parts + body + cliff + noise
    minutes to the first bite = 10 ** (1 - strength)      (fewer minutes = stronger)

Four kinds of world (argument `mode`):
    main       waters come in three kinds of fish; a kind fixes taste and cliff rules
    unrelated  every water has its own taste and its own cliff rules
    meanonly   every part and body has its own value on every water, around a common value
    farcliff   as main, but a cliff joins the tail bead and the FIRST core piece (three steps apart)
"""
import zlib
import numpy as np

N_CORE = 5            # kinds of core piece
N_BEAD = 6            # kinds of bead; an empty slot is -1
N_BITS = 256          # places of the folded fingerprint
N_TRAIT, N_MODE, N_KIND = 3, 2, 3
SD_PART, SD_BODY, DROP, SD_NOISE, SD_LEVEL, JITTER, BAND = 0.35, 0.7, 2.0, 0.3, 0.6, 0.35, 0.4
NEIGHBOURS = {0: [1, 3], 1: [0, 2, 4], 2: [1, 5, 6], 3: [0], 4: [1], 5: [2], 6: [2]}
BARE = {0: [1], 1: [0, 2], 2: [1]}
SLOT_CORE = ((0, 0), (1, 1), (2, 2), (3, 2))     # (bead slot, core piece it sits on)


def _hash(*ints):
    return zlib.crc32(np.asarray(ints, dtype=np.int64).tobytes())


def neighbourhoods(core, beads):
    """Hashed neighbourhoods of one fly: radius 0, 1, 2 of every piece, and radius 1, 2 of the bare body."""
    kind = [10 + int(c) for c in core] + [100 + int(b) if b >= 0 else None for b in beads]
    live = [i for i in range(7) if kind[i] is not None]
    r0 = {i: _hash(0, kind[i]) for i in live}
    r1 = {i: _hash(1, r0[i], *sorted(r0[j] for j in NEIGHBOURS[i] if j in r0)) for i in live}
    r2 = {i: _hash(2, r1[i], *sorted(r1[j] for j in NEIGHBOURS[i] if j in r1)) for i in live}
    b1 = {i: _hash(3, r0[i], *sorted(r0[j] for j in BARE[i])) for i in range(3)}
    b2 = {i: _hash(4, b1[i], *sorted(b1[j] for j in BARE[i])) for i in range(3)}
    return r0, r1, r2, b1, b2


def fingerprint(core, beads, n_bits=N_BITS):
    """A row of n_bits places; a place is 1 if any neighbourhood of the fly was folded onto it."""
    bits = np.zeros(n_bits)
    for group in neighbourhoods(core, beads):
        for value in group.values():
            bits[value % n_bits] = 1.0
    return bits


def similarity(A, B):
    """Places set in both rows divided by places set in either (papers: Tanimoto; sets: Jaccard)."""
    both = A @ B.T
    return both / np.maximum(A.sum(1)[:, None] + B.sum(1)[None, :] - both, 1e-12)


def average_precision(score, works):
    """Mean of the precision at each working fly. An all-equal score gives the share of working flies."""
    works = np.asarray(works, dtype=bool)
    if np.ptp(score) == 0:
        return float(works.mean())
    order = np.lexsort((np.arange(len(score)), -np.asarray(score)))
    a = works[order]
    return float((np.cumsum(a) / (np.arange(len(a)) + 1))[a].mean())


def shuffled_expectation(n, n_work):
    """Exact expected (average precision minus share) of a random order of n flies, n_work of them working."""
    if n_work == 0 or n_work == n:
        return float("nan")
    k = np.arange(1, n + 1)
    return float(np.mean((1 + (k - 1) * (n_work - 1) / (n - 1)) / k) - n_work / n)


class World:
    def __init__(self, seed, mode="main", n_known=30, n_fresh_choose=5, n_fresh_exam=5,
                 flies_per_body=16, n_past=100, n_choose=30, n_exam=30):
        assert mode in ("main", "unrelated", "meanonly", "farcliff")
        self.seed, self.mode = seed, mode
        rng = np.random.default_rng([46, seed])
        n_body = n_known + n_fresh_choose + n_fresh_exam
        triples = [(a, b, c) for a in range(N_CORE) for b in range(N_CORE) for c in range(N_CORE)]
        self.bodies = [triples[i] for i in rng.choice(len(triples), n_body, replace=False)]
        self.known = np.arange(n_known)
        self.fresh_choose = np.arange(n_known, n_known + n_fresh_choose)
        self.fresh_exam = np.arange(n_known + n_fresh_choose, n_body)
        core, beads, body_of = [], [], []
        for b in range(n_body):                      # a series: single-slot changes from a root
            root = tuple(int(v) for v in rng.integers(-1, N_BEAD, 4))
            series, seen = [root], {root}
            while len(series) < flies_per_body:
                base = list(series[rng.integers(len(series))])
                base[rng.integers(4)] = int(rng.integers(-1, N_BEAD))
                if tuple(base) not in seen:
                    seen.add(tuple(base)); series.append(tuple(base))
            for t in series:
                core.append(self.bodies[b]); beads.append(t); body_of.append(b)
        self.core, self.beads, self.body_of = np.array(core), np.array(beads), np.array(body_of)
        self.n_fly = len(self.body_of)
        self.fp = np.array([fingerprint(c, b) for c, b in zip(self.core, self.beads)])
        # hidden properties, known to the world only
        self.trait_core = rng.normal(0, 1, (N_CORE, N_TRAIT))
        self.trait_bead = rng.normal(0, 1, (N_BEAD, N_TRAIT))
        self.own_body = rng.normal(0, 1, (n_body, N_MODE))
        self.kind_taste = rng.normal(0, 1, (N_KIND, N_TRAIT))
        self.kind_bodyw = rng.normal(0, 1, (N_KIND, N_MODE))
        n_rules = 6 if mode == "farcliff" else 2      # six far rules hit about as many flies as two near ones
        self.n_rules = n_rules
        self.kind_cliffs = [[(int(rng.integers(N_BEAD)), int(rng.integers(N_CORE))) for _ in range(n_rules)]
                            for _ in range(N_KIND)]
        self.common_core = rng.normal(0, 1, N_CORE)   # used by mode "meanonly" only
        self.common_bead = rng.normal(0, 1, N_BEAD)
        self.common_body = rng.normal(0, 1, n_body)
        self.past = [self._water(rng, "past") for _ in range(100)][:n_past]
        self.choose = [self._water(rng, "choose") for _ in range(n_choose)]
        self.exam = [self._water(rng, "exam") for _ in range(n_exam)]

    def hit_by_cliff(self, rules, idx):
        out = np.zeros(len(idx), dtype=bool)
        for (b, c) in rules:
            if self.mode == "farcliff":
                out |= (self.beads[idx, 3] == b) & (self.core[idx, 0] == c)
            else:
                for slot, pos in SLOT_CORE:
                    out |= (self.beads[idx, slot] == b) & (self.core[idx, pos] == c)
        return out

    def _water(self, rng, role, n_bodies=8, per_body=12, shape_only=None):
        kind = int(rng.integers(N_KIND))
        n_body = len(self.bodies)
        if self.mode == "meanonly":
            v_core = (self.common_core + rng.normal(0, 1, N_CORE)) / np.sqrt(2)
            v_bead = (self.common_bead + rng.normal(0, 1, N_BEAD)) / np.sqrt(2)
            v_body = (self.common_body + rng.normal(0, 1, n_body)) / np.sqrt(2)
            rules = self.kind_cliffs[0]
        else:
            if self.mode == "unrelated":
                taste = np.sqrt(1 + JITTER ** 2) * rng.normal(0, 1, N_TRAIT)
                bodyw = np.sqrt(1 + JITTER ** 2) * rng.normal(0, 1, N_MODE)
                rules = [(int(rng.integers(N_BEAD)), int(rng.integers(N_CORE))) for _ in range(self.n_rules)]
            else:
                taste = self.kind_taste[kind] + JITTER * rng.normal(0, 1, N_TRAIT)
                bodyw = self.kind_bodyw[kind] + JITTER * rng.normal(0, 1, N_MODE)
                rules = self.kind_cliffs[kind]
            v_core = self.trait_core @ taste / np.sqrt(N_TRAIT)
            v_bead = self.trait_bead @ taste / np.sqrt(N_TRAIT)
            v_body = self.own_body @ bodyw / np.sqrt(N_MODE)
        if role == "past":
            bodies = rng.choice(self.known, n_bodies, replace=False)
            fresh = np.zeros(n_bodies, dtype=bool)
        else:
            pool = self.fresh_choose if role == "choose" else self.fresh_exam
            bodies = np.concatenate([rng.choice(self.known, n_bodies - 2, replace=False), rng.choice(pool, 2, replace=False)])
            fresh = np.array([False] * (n_bodies - 2) + [True, True])
        idx = np.concatenate([rng.choice(np.flatnonzero(self.body_of == b), per_body, replace=False) for b in bodies])
        parts = v_core[self.core[idx]].sum(1) + np.where(self.beads[idx] >= 0, v_bead[np.maximum(self.beads[idx], 0)], 0.0).sum(1)
        cliff = self.hit_by_cliff(rules, idx)
        shape = SD_PART * parts + SD_BODY * v_body[self.body_of[idx]] - DROP * cliff
        noise = SD_NOISE * rng.normal(0, 1, len(idx))
        while True:        # an outing is kept only if 25% to 75% of its flies work
            level = SD_LEVEL * rng.normal()
            truth = level + shape
            p = truth + noise
            cut = float(np.clip(np.median(p), -BAND, BAND))
            if 0.25 <= np.mean(p > cut) <= 0.75:
                break
        return dict(kind=kind, role=role, idx=idx, p=p, truth=truth, cliff=cliff, cut=cut, works=p > cut,
                    bodies=bodies, fresh=fresh, body=self.body_of[idx], rules=rules)


def split(t, K, share, seed, role_id, water_id):
    """Fixed exam (6 flies on each of 2 known and 2 fresh bodies) and one support of K readings.

    share = part of the K readings that come from the four exam bodies (their pool of 6 other flies):
    0 is a split by body ("without siblings"), 0.5 is what a random split gives on average ("with siblings").
    The exam depends on (seed, role, water) only, so it is the same for every K and share.
    """
    r_exam = np.random.default_rng([46, seed, 1, role_id, water_id])
    bodies, fresh = t["bodies"], t["fresh"]
    exam_b = list(bodies[~fresh][:2]) + list(bodies[fresh])
    other_b = [b for b in bodies if b not in exam_b]
    loc = {b: np.flatnonzero(t["body"] == b) for b in bodies}
    exam, pool = {}, {}
    for b in exam_b:
        o = r_exam.permutation(loc[b]); exam[b] = o[:6]; pool[b] = o[6:]
    r_sup = np.random.default_rng([46, seed, 2, role_id, water_id, K, int(round(share * 100))])
    n_ex = int(round(K * share / 4)); n_ot = int(round(K * (1 - share) / 4))
    sup = [r_sup.choice(pool[b], n_ex, replace=False) for b in exam_b] + [r_sup.choice(loc[b], n_ot, replace=False) for b in other_b]
    return np.concatenate(sup).astype(int), np.concatenate([exam[b] for b in exam_b])
