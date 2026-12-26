"""The sorting room: made-up shorthands of charity shops, whose likeness we set ourselves.

Every shop writes short code words on a donation bag; a bag's note is a handful of written words.
Four destinations: shop floor, repair bench, textile recycling, waste.
Each shop's shorthand is its own tiny language over ONE shared table of 584 written words.

Blocks of the shared table
  steady       12 words every shop uses with the SAME meaning (they say little)
  false friends 12 words every shop writes; what they mean depends on the shop's HOUSE STYLE
  tradition     3 blocks of 40; a shop of tradition g draws its tradition words from block g
  own          120 words in a pool; each shop takes 30 of them with meanings of its own
  never shared 320 words kept for shops that write words no other shop writes (the `unseen` setting)

A shop of tradition g, closeness rho and style s draws a word for destination c from
    .14 steady[c] + .18 false[s][c] + .68 rho trad[g][c] + .68 (1 - rho) own_shop[c]

A style is a way of matching the four columns of ONE false-friend table to the four destinations.
All styles write the same words equally often, so word frequencies do not name the style.
Which words stand together in one note does: a false friend that goes to "waste" stands beside
tradition words that go to "waste". Nothing here has word order or context.

NumPy only, one thread.
"""
import os
for _name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
    os.environ.setdefault(_name, "1")
import numpy as np

DESTS = ("shop floor", "repair bench", "textile recycling", "waste")
C = 4
STEADY, FALSE, TRAD_BLOCKS, TRAD_SIZE, OWN_POOL, OWN_EACH = 12, 12, 3, 40, 120, 30
SLOTS, SLOT_SIZE = 40, 8          # words of a shop's own that no other shop writes
V = STEADY + FALSE + TRAD_BLOCKS * TRAD_SIZE + OWN_POOL + SLOTS * SLOT_SIZE      # 584 written words
S0, F0, T0, O0 = 0, STEADY, STEADY + FALSE, STEADY + FALSE + TRAD_BLOCKS * TRAD_SIZE
U0 = O0 + OWN_POOL
WORDS_PER_NOTE = 10
W_STEADY, W_FALSE, W_REST = .14, .18, .68
FLOOR = 1e-9          # a word a shop never writes: the reader rules that destination out, without log(0)


def _spike(rng, size, hot, crumb=.02):
    """A distribution over `size` places with its mass on `hot` of them. `crumb` is what the rest get:
    the bigger the crumb, the less one written word says about the destination."""
    p = np.full(size, float(crumb))
    p[rng.choice(size, hot, replace=False)] += rng.gamma(2.0, 1.0, hot)
    return p / p.sum()


def _tilt(rng, size):
    """A nearly flat distribution: these words say a little about the destination, not much."""
    p = 1 + .45 * rng.random(size)
    return p / p.sum()


class Shop:
    """One made-up code language: its tradition, its closeness to it, and its word table."""

    def __init__(self, table, tradition, rho, name, index):
        self.table, self.tradition, self.rho, self.name, self.index = table, tradition, rho, name, index

    def notes(self, rng, count):
        """`count` bags: counts[i] is how often each written word appears, dest[i] its destination."""
        dest = rng.integers(0, C, count)
        counts = np.zeros((count, V))
        for c in range(C):
            rows = np.flatnonzero(dest == c)
            if len(rows) == 0:
                continue
            drawn = rng.choice(V, size=(len(rows), WORDS_PER_NOTE), p=self.table[c])
            np.add.at(counts, (np.repeat(rows, WORDS_PER_NOTE), drawn.ravel()), 1.0)
        return counts, dest

    def exact_scores(self, counts):
        """Log P(note | destination) under the true table: the best possible reader of this shop.
        A word the shop never writes for a destination gets FLOOR, so the reader rules it out."""
        return counts @ np.log(np.maximum(self.table, FLOOR)).T


class Chain:
    """A world: the shared word table, the shops of each tradition, and how big each shop's book is."""

    def __init__(self, seed, shops_per_tradition=4, rho_low=.45, rho_high=1.0, crumb=.02, styles=0, w_false=W_FALSE):
        """styles = 0: every shop gives the false-friend words its own meanings (the earliest form of the world).
        styles = 3: there are three house styles; a shop's false-friend words mean what its style says.
        Word frequencies do not show the style; which words stand in one note does."""
        self.seed, self.crumb, self.styles = seed, crumb, styles
        self.w_steady, self.w_false, self.w_rest = W_STEADY, w_false, 1.0 - W_STEADY - w_false
        srng = np.random.default_rng([seed, 5])
        # One table of false-friend words; a style is a way of matching its four columns to the destinations.
        # So every style writes the same words equally often: the style shows only in what they mean.
        self.false_base = np.stack([_spike(srng, FALSE, 3, crumb) for _ in range(C)])
        perms = [np.arange(C)]
        while len(perms) < max(styles, 1):
            cand = srng.permutation(C)
            if all((cand != q).sum() >= 3 for q in perms):
                perms.append(cand)
        self.style_perms = perms
        self.style_tables = [self.false_base[q] for q in perms]
        rng = np.random.default_rng([seed, 1])
        self.steady = np.stack([_tilt(rng, STEADY) for _ in range(C)])
        self.trad = [np.stack([_spike(rng, TRAD_SIZE, 10, crumb) for _ in range(C)]) for _ in range(TRAD_BLOCKS)]
        self.shops_per_tradition = shops_per_tradition
        self.rho_low, self.rho_high = rho_low, rho_high

    def shop(self, tradition, index, rho=None, label=None, scramble=False, unseen=0.0, slot=None, style="auto"):
        """Shop `index` of tradition `tradition`. Its own words and false-friend meanings are its own.
        scramble: it writes its tradition's words but means something else by them.
        unseen: share of its writing in words that no other shop uses (its slot)."""
        rng = np.random.default_rng([self.seed, 2, tradition, index])
        rho = float(rng.uniform(self.rho_low, self.rho_high)) if rho is None else float(rho)
        own_words = rng.choice(OWN_POOL, OWN_EACH, replace=False)
        order = rng.permutation(C) if scramble else np.arange(C)
        slot = (tradition * 4 + index) % SLOTS if slot is None else slot
        table = np.zeros((C, V))
        rest = 1.0 - unseen
        if style == "auto":          # past shops: every tradition holds every style
            style = (tradition + index) % self.styles if self.styles else None
        W_STEADY, W_FALSE, W_REST = self.w_steady, self.w_false, self.w_rest
        own_perm = None
        if style is None and self.styles:
            prng = np.random.default_rng([self.seed, 6, tradition, index])
            while own_perm is None or any((own_perm != q).sum() < 3 for q in self.style_perms):
                own_perm = prng.permutation(C)
        for c in range(C):
            table[c, S0:S0 + STEADY] += rest * W_STEADY * self.steady[c]
            private = _spike(rng, FALSE, 3, self.crumb)          # always drawn, so that old worlds stay the same
            if style is not None:
                false_c = self.style_tables[style][c]
            elif self.styles:                      # a style of its own: the same words, matched its own way
                false_c = self.false_base[own_perm[c]]
            else:
                false_c = private
            table[c, F0:F0 + FALSE] += rest * W_FALSE * false_c
            lo = T0 + TRAD_SIZE * tradition
            table[c, lo:lo + TRAD_SIZE] += rest * W_REST * rho * self.trad[tradition][order[c]]
            table[c, O0 + own_words] += rest * W_REST * (1 - rho) * _spike(rng, OWN_EACH, 8, self.crumb)
            if unseen:
                lo = U0 + SLOT_SIZE * slot
                table[c, lo:lo + SLOT_SIZE] += unseen * _spike(rng, SLOT_SIZE, 3, self.crumb)
        table /= table.sum(1, keepdims=True)
        name = label if label is not None else f"{'ABC'[tradition]}{index}{'*' if scramble else ''}"
        made = Shop(table, tradition, rho, name, (tradition, index))
        made.style = style
        return made

    def past_shops(self):
        return [self.shop(g, i) for g in range(TRAD_BLOCKS) for i in range(self.shops_per_tradition)]

    def new_shops(self, count=6, first=100, unseen=0.0, style="known"):
        """Shops met later, one after another through the traditions. Their slots are their own.
        style "known": one of the past styles in turn. style None: a style of its own, that no past shop has."""
        out = []
        for i in range(count):
            st = None if (style is None or not self.styles) else (i // TRAD_BLOCKS + i) % self.styles
            out.append(self.shop(i % TRAD_BLOCKS, first + i, label=f"new{i + 1}-{'ABC'[i % TRAD_BLOCKS]}",
                                 unseen=unseen, slot=20 + (i % 20), style=st))
        return out


def book(shop, seed, count, part=0):
    """A shop's book of sorted bags: notes with their destinations. `part` keeps books apart (0 book, 1 exam)."""
    return shop.notes(np.random.default_rng([seed, 7, part, shop.index[0], shop.index[1]]), count)


def frequencies(counts):
    """One row per note: how often each written word appears, as a share of the note."""
    total = counts.sum(1, keepdims=True)
    return counts / np.maximum(total, 1e-12)


def overlap(freq_a, freq_b):
    """Share of writing the two shops have in common, from unlabelled notes only (no destination used)."""
    a, b = freq_a.mean(0), freq_b.mean(0)
    return float(np.minimum(a, b).sum())


def agreeing_overlap(counts_a, dest_a, counts_b, dest_b):
    """Shared writing that also agrees about destinations: needs some sorted bags on both sides."""
    a, b = frequencies(counts_a).mean(0), frequencies(counts_b).mean(0)
    qa, qb = _word_profile(counts_a, dest_a), _word_profile(counts_b, dest_b)
    return float((np.minimum(a, b) * (qa * qb).sum(1)).sum())


def _word_profile(counts, dest):
    """For every written word, the share of each destination among its appearances (smoothed), unit length."""
    table = np.zeros((V, C))
    for c in range(C):
        table[:, c] = counts[dest == c].sum(0)
    table += .5
    table /= table.sum(1, keepdims=True)
    return table / np.linalg.norm(table, axis=1, keepdims=True)
