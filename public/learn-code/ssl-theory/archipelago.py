"""The found camera: 12 places on 3 islands, two photographs a day. Everything here is computed, nothing is trained.

python -B archipelago.py        (NumPy only, about a minute)
"""
import itertools
import math
import os

os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np

N = 12
ISLAND = np.repeat([0, 1, 2], 4)                     # places 0-3 on A, 4-7 on B, 8-11 on C; 0, 4 and 8 are harbours
POSITION = np.array([[60, 56], [40, 76], [20, 56], [40, 36],        # A: harbour in the east
                     [118, 54], [98, 34], [118, 14], [138, 34],     # B: harbour in the south
                     [176, 56], [196, 76], [216, 56], [196, 36.]])  # C: harbour in the west
FAR = np.isin(np.arange(N), [10, 11])                # the far side of C, behind the pass
QUESTIONS = {"island A?": ISLAND == 0, "island B?": ISLAND == 1, "island C?": ISLAND == 2,
             "far side of C?": FAR, "every other place?": np.arange(N) % 2 == 0}
QUESTIONS = {name: np.where(yes, 1.0, -1.0) for name, yes in QUESTIONS.items()}


# ---------------------------------------------------------------- the world

def pair_table(road=.2, ferry=.02, closed=None):
    """T[i, j]: share of the partners of place i that show place j. `closed` is the traffic left over the pass on C."""
    step = np.zeros((N, N))
    for island in range(3):
        for i in range(4):
            a, b = 4 * island + i, 4 * island + (i + 1) % 4
            over_pass = closed is not None and (a, b) in ((9, 10), (11, 8))
            step[a, b] = step[b, a] = closed if over_pass else road
    for a, b in ((0, 4), (4, 8), (8, 0)):
        step[a, b] = step[b, a] = ferry
    step += np.diag(1 - step.sum(1))                 # otherwise the photograph is taken at the day's base itself
    return step @ step                               # base -> photograph, twice


def bits(P):
    """Shared information of a joint table, in bits."""
    P = P / P.sum()
    independent, seen = np.outer(P.sum(1), P.sum(0)), P > 0
    return float((P[seen] * np.log2(P[seen] / independent[seen])).sum())


def shared_bits(T, code):
    """Shared information of the codes of two partners; `code` gives every place a symbol."""
    member = np.eye(max(code) + 1)[np.asarray(code)]
    return bits(member.T @ T @ member)


# ---------------------------------------------------------------- the promise

def slow_questions(T):
    """Rates in falling order, and the questions that belong to them (mean square 1)."""
    rates, phi = np.linalg.eigh(T)
    order = np.argsort(-rates, kind="stable")
    return rates[order], phi[:, order] * math.sqrt(len(T))


def loss_features(T, k):
    """The k best features of the spectral loss: every slow question multiplied by the root of its rate."""
    rates, phi = slow_questions(T)
    return phi[:, :k] * np.sqrt(np.maximum(rates[:k], 0))


def disagreement(T, y):
    """How often two partners give different answers."""
    return float((T * (y[:, None] != y[None])).sum() / len(T))


def left_over(features, y):
    """Mean square that the best weighted sum of the features leaves, and the places answered wrongly."""
    fit = features @ np.linalg.lstsq(features, y, rcond=None)[0]
    return float(((y - fit) ** 2).mean()), int((np.where(np.round(fit, 9) > 0, 1, -1) != y).sum())


def promise(T, y, k):
    rate = slow_questions(T)[0][k]                   # counted from 0, so this is the first question left out
    return 2 * disagreement(T, y) / (1 - rate)


# ---------------------------------------------------------------- other readers and scores

def one_label_each(features):
    """Places named rightly from one labelled place on each island, nearest one wins, ties shared; mean of all 64 choices."""
    distance = ((features[:, None] - features[None]) ** 2).sum(-1)
    right = 0.0
    for chosen in itertools.product(range(0, 4), range(4, 8), range(8, 12)):
        d = distance[:, list(chosen)]
        near = np.isclose(d, d.min(1, keepdims=True), atol=1e-9)
        right += (near[np.arange(N), ISLAND] / near.sum(1)).sum()
    return right / 64


def circle_loss(order, T, tau=.5):
    """Agreement and evenness in the limit, for 12 places spread evenly on a circle in this order."""
    angle = np.empty(N)
    angle[np.asarray(order)] = 2 * np.pi * np.arange(N) / N
    same = np.cos(angle[:, None] - angle[None])
    return float(-(T * same).sum() / N / tau + np.log(np.exp(same / tau).mean(1)).mean())


def spectral_loss(F, T):
    return float(-2 * np.trace(F.T @ T @ F) / N + ((F @ F.T) ** 2).mean())


def descend(T, k=3, steps=4000, seed=0):
    F = .3 * np.random.default_rng(seed).standard_normal((N, k))
    for _ in range(steps):
        F -= .05 * 4 * (F @ (F.T @ F) / N - T @ F)
    return F


def few_days(days, cards, rng, step_T):
    """Slow questions from the pairs of one card only. Wrong share for "which island"; unseen places count as wrong.
    A card can fall into more than three separate parts. Then more than three questions have the rate 1, and three are kept at random."""
    wrong = np.empty(cards)
    joint = (step_T / N).ravel()
    for c in range(cards):
        W = rng.multinomial(days, joint).reshape(N, N) / days
        W = (W + W.T) / 2
        size = W.sum(1)
        seen = size > 0
        A = W[np.ix_(seen, seen)] / np.sqrt(np.outer(size[seen], size[seen]))
        rates, phi = np.linalg.eigh(A)
        rates, phi = rates[::-1], phi[:, ::-1]       # phi already carries the weight sqrt(size) for least squares
        cut = rates[min(2, len(rates) - 1)]
        tied = np.flatnonzero(abs(rates - cut) < 1e-9)
        turn = np.linalg.qr(rng.standard_normal((len(tied), len(tied))))[0]
        F = np.c_[phi[:, :tied[0]], (phi[:, tied] @ turn)[:, :3 - tied[0]]]
        root = np.sqrt(size[seen])[:, None]
        fit = F @ np.linalg.lstsq(F, root * np.eye(3)[ISLAND[seen]], rcond=None)[0] / root
        wrong[c] = ((fit.argmax(1) != ISLAND[seen]).sum() + (~seen).sum()) / N
    return wrong


def table(T, ks):
    print(f"{'question':20}{'partners disagree':>19}{'average leaves':>16}{'k':>4}{'promised':>10}{'found':>8}{'places wrong':>14}")
    for name, y in QUESTIONS.items():
        for k in ks:
            found, wrong = left_over(slow_questions(T)[1][:, :k], y)
            print(f"{name:20}{disagreement(T, y):19.4f}{left_over(np.ones((N, 1)), y)[0]:16.3f}{k:4}{promise(T, y, k):10.3f}{found:8.3f}{wrong:14}")


if __name__ == "__main__":
    T, own = pair_table(), np.eye(N)
    print("partners on one island: %.3f" % (T[ISLAND[:, None] == ISLAND].sum() / N))

    print("\n1. shared information, and naming the island from one labelled place on each")
    rates, phi = slow_questions(T)
    slow = phi[:, :3]
    same_symbol = np.unique(slow.round(6), axis=0, return_inverse=True)[1].ravel()
    for name, code, F in (("a mark for every place", range(N), own), ("the island only", ISLAND, np.eye(3)[ISLAND]),
                          ("three slowest questions", same_symbol, slow)):
        print(f"   {name:24}{shared_bits(T, list(code)):7.3f} bits   {one_label_each(F):5.1f} of 12 right")
    orders = math.factorial(12) / (2 * math.factorial(4) * math.factorial(8))
    print(f"   numberings in which one cut finds island A: 1 in {orders}")
    print(f"   with the date printed on it (365 dates): {bits(T) + math.log2(365):.2f} bits; three symbols for the date {bits(np.diag([122, 122, 121])):.3f}")

    print("\n2. twelve places on a circle, tau 0.5")
    rng = np.random.default_rng(1)
    shuffled = [rng.permutation(N) for _ in range(5000)]
    print("   each photograph has only its own partner: sorted %.4f, 5,000 random orders %.4f to %.4f" % (
        circle_loss(range(N), own), min(circle_loss(o, own) for o in shuffled), max(circle_loss(o, own) for o in shuffled)))
    losses = np.array([circle_loss(o, T) for o in shuffled])
    print("   days overlap: sorted %.3f, 5,000 random orders: mean %.3f, lowest %.3f" % (circle_loss(range(N), T), losses.mean(), losses.min()))
    inside = [list(itertools.permutations(range(4 * i, 4 * i + 4))) for i in range(3)]
    best = min((circle_loss(a + b + c, T), a + b + c) for a in inside[0] for b in inside[1] for c in inside[2])
    print("   lowest of all orders with three island arcs: %.3f, order %s" % (best[0], best[1]))
    print("   three island arcs: 1 order in %.2f" % (math.factorial(11) / (2 * math.factorial(4) ** 3)))

    print("\n3. rates:", rates.round(3))
    F = descend(T)
    print("   spectral loss reached %.6f, by the formula %.6f" % (spectral_loss(F, T), -(rates[:3] ** 2).sum()))
    table(T, (3,))

    print("\n4. the pass on C nearly closed; rates:", slow_questions(pair_table(closed=.005))[0].round(3))
    table(pair_table(closed=.005), (3, 4))

    print("\n5. twelve dates printed on the photographs: rates of the pairs", np.linalg.eigvalsh(np.kron(own, T))[::-1][:14].round(3))
    y = np.tile(QUESTIONS["island A?"], 12)
    print("   'island A?' from all 12 date questions leaves %.3f" % left_over(np.kron(own, np.ones((N, 1))), y)[0])

    print("\n6. slow questions from few days, 10,000 cards each; share of places wrong for 'which island'")
    rng = np.random.default_rng(2)
    for days in (12, 25, 50, 100, 200):
        print(f"   {days:4} days: {few_days(days, 10_000, rng, T).mean():.3f}")

    print("\n7. an encoder that can only add up weighted map positions")
    F = np.c_[np.ones(N), POSITION]
    for name in ("island A?", "island B?", "island C?"):
        y = QUESTIONS[name]
        print(f"   {name}: promised {promise(T, y, 3):.3f}, slowest questions leave {left_over(slow, y)[0]:.3f}, positions leave {left_over(F, y)[0]:.3f} and miss {left_over(F, y)[1]} places")

    print("\n8. one labelled place on each island, by the size of the features")
    print("   (with other numbers of features the cut would fall between equally slow questions)")
    for name, W, ks in (("open road", T, (3, 7, 12)), ("pass nearly closed", pair_table(closed=.005), (3, 4, 7, 12))):
        for k in ks:
            print(f"   {name:20}k = {k:2}: sizes of the loss {one_label_each(loss_features(W, k)):5.1f} of 12, all made equally large {one_label_each(slow_questions(W)[1][:, :k]):5.1f}")
