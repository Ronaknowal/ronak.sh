"""Use trained vectors: choose a cut-off, meet its two errors, count a pond, pick a card.

Reads runs/vectors-<k>.npz (made by compare.py): vectors of development newts and of test newts, six photos each.
"""
import math, os, sys
import numpy as np
from twin import error_rates, split_pairs, table

HERE = os.path.dirname(os.path.abspath(__file__))
POND, CARDS, SECOND, MET = 250, 100, 100, 40         # 100 x 100 / 40 = 250


def two_errors(same, other, cut):
    """Share of true pairs turned away, share of strangers let in."""
    return (same > cut).mean(), (other <= cut).mean()


def pond_size(cards, second, matches):
    """Chapman's version of cards x second / matches. It stays finite with no match at all."""
    return (cards + 1) * (second + 1) / (matches + 1) - 1


def one_visit(d, card_newt, photo_newt, rng, cards=CARDS, second=SECOND, met=MET):
    """Draw a pond of newts from a table (rows: new photos, columns: cards). Returns the smaller table and its truth."""
    newts = rng.permutation(np.unique(card_newt))
    on_card, caught = newts[:cards], np.r_[newts[:met], newts[cards:cards + second - met]]
    columns = [np.flatnonzero(card_newt == i)[0] for i in on_card]
    rows = [rng.choice(np.flatnonzero(photo_newt == i)) for i in caught]
    own = np.where(np.arange(second) < met, np.arange(second), -1)       # which column is its own card, or -1
    return d[np.ix_(rows, columns)], own


def count(d, own, cut):
    """The nearest card counts as a match if it is within the cut-off."""
    best, near = d.argmin(1), d.min(1) <= cut
    return near.sum(), (near & (best != own)).sum()                      # matches, false ones among them


def in_short_list(d, own, k):
    """How many newts have their own card among the k nearest."""
    has = own >= 0
    rank = (d[has] < d[has, own[has]][:, None]).sum(1)
    return (rank < k).sum()


def right_card(d, own, n):
    """Chance that the own card is nearest among n cards, the other n-1 drawn at random. Exact, no simulation."""
    others = d.shape[1] - 1
    farther = (d > d[np.arange(len(d)), own][:, None]).sum(1)
    return np.mean([math.comb(f, n - 1) / math.comb(others, n - 1) for f in farther])


def questions(z, card=0, photos=(1, 2)):
    """z[newt, photo]: one card for each newt, new photos as questions. Returns table, newt of card, newt of photo."""
    n = len(z)
    return table(z[:, photos].reshape(-1, z.shape[2]), z[:, card]), np.arange(n), np.repeat(np.arange(n), len(photos))


def average_cards(z, k):
    """k photos on each card, as one average vector or as k separate ones; photo 5 is the question."""
    mean = z[:, :k].mean(1)
    one = table(z[:, 5], mean / np.linalg.norm(mean, axis=1, keepdims=True)).argmin(1)
    each = np.stack([table(z[:, 5], z[:, r]) for r in range(k)]).min(0).argmin(1)
    return (one == np.arange(len(z))).mean(), (each == np.arange(len(z))).mean()


def load(run):
    f = np.load(os.path.join(HERE, "runs", f"vectors-{run}.npz"))
    return {name: f[name].astype(np.float64) for name in f.files}


def pairs(z):
    flat = z.reshape(-1, z.shape[2])
    return split_pairs(table(flat, flat), np.repeat(np.arange(len(z)), z.shape[1]))


def ponds(d, card_newt, photo_newt, cut, draws=400, seed=0):
    """Means over many draws of the same visit."""
    rng, rows = np.random.default_rng(seed), []
    for _ in range(draws):
        small, own = one_visit(d, card_newt, photo_newt, rng)
        r, false = count(small, own, cut)
        rows.append([r, false, pond_size(CARDS, SECOND, r), in_short_list(small, own, 5), in_short_list(small, own, 10),
                     pond_size(CARDS, SECOND, in_short_list(small, own, 10))])
    return np.mean(rows, 0)


def main():
    runs = [k for k in range(6) if os.path.exists(os.path.join(HERE, "runs", f"vectors-{k}.npz"))]
    print("CUT-OFF: chosen on 200 development newts, used on 200 test newts")
    print("run | equal errors: cut-off, refused, let in | 1 in 100 let in: cut-off, refused, let in")
    cuts = []
    for k in runs:
        z = load(k); same, other = pairs(z["dev"]); cut = error_rates(same, other)[2]; strict = np.quantile(other, 0.01)
        s, o = pairs(z["test"]); cuts.append(cut)
        print("  %d |  %.3f  %4.1f%%  %4.1f%%  |  %.3f  %4.1f%%  %4.1f%%" % (k, cut, *(100 * e for e in two_errors(s, o, cut)), strict, *(100 * e for e in two_errors(s, o, strict))))
    print("\nTHE POND of 250: 100 cards, 100 newts on the second visit, 40 of them have a card. Means of 400 draws.")
    print("run | cut-off | matches | false | estimate | own card in first 5, in first 10 (of 40) | estimate from the short list of 10")
    for k, cut in zip(runs, cuts):
        q = questions(load(k)["test"]); r = ponds(*q, cut)
        print("  %d |  %.3f  |  %5.1f  | %4.1f  |  %5.0f   |  %.1f  %.1f  |  %.0f" % (k, cut, *r))
    print("\nrun 0 at other cut-offs"); q = questions(load(0)["test"])
    for cut in (0.40, 0.45, 0.50, 0.55, 0.60, 0.65, 0.70, 0.75):
        print("   %.2f    matches %5.1f, false %4.1f, estimate %4.0f" % (cut, *ponds(*q, cut)[:3]))
    rng = np.random.default_rng(1)                   # a matcher that never errs, with the overlap left to chance
    luck = [pond_size(100, 100, (rng.permutation(250)[:100] < 100).sum()) for _ in range(20000)]
    print("\na perfect matcher, 20,000 visits: middle 90%% of estimates %.0f to %.0f" % tuple(np.quantile(luck, (.05, .95))))
    print("\nRIGHT CARD FIRST, one photo on each card\nrun | " + " ".join("%4d cards" % n for n in (2, 5, 20, 100, 200)))
    for k in runs:
        d, _, who = questions(load(k)["test"]); print("  %d | " % k + "    ".join("%5.1f%%" % (100 * right_card(d, who, n)) for n in (2, 5, 20, 100, 200)))
    print("\n200 CARDS, more photos on a card: average vector / nearest photo")
    for k in runs:
        z = load(k)["test"]; print("  %d | " % k + "    ".join("%d: %.1f%% / %.1f%%" % (n, *(100 * a for a in average_cards(z, n))) for n in (1, 2, 3, 5)))


if __name__ == "__main__":
    main()
