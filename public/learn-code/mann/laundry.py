"""One day at the laundry, and lists kept by hand. Needs only NumPy.

A day: 5 customers, 25 pieces, each piece from a customer drawn at random, five baskets dealt anew.
The right basket of a piece is called one piece later, so a guess may use every EARLIER piece with its basket.

    table = world_table(2000)                          # one row of 40 numbers per drawing, length 1
    day   = days(rng, SIGNS["test"], 600)
    right = one_line(table, day, cut=0.3)              # [days, pieces] True or False

Whole tables may be kept in a folder: LAUNDRY_TABLES=folder makes world_table read w<seed>.npy there if it exists.
"""
import numpy as np

SIGNS = {"past": np.arange(0, 360), "val": np.arange(360, 440), "test": np.arange(440, 600)}
DRAWINGS, CUSTOMERS, PIECES = 20, 5, 25
BASKET_COUNT = CUSTOMERS
RIDGE = 0.3                                            # chosen on tuning world 2090, then kept


def world_table(seed):
    """Draw one world of 600 signs x 20 drawings; describe each drawing with a map learned from the 360 past signs."""
    import os
    kept = f"{os.environ.get('LAUNDRY_TABLES', '')}/w{seed}.npy"
    if os.path.exists(kept):
        return np.load(kept)
    from glyphs import make_glyphs, split_signs
    from linear_map import fit_linear_map
    world = make_glyphs(seed)
    return fit_linear_map(world, split_signs(world)["train"], ridge=RIDGE)(world.flat())


def days(rng, signs, count, pieces=PIECES, fixed=False):
    """-> row of the drawing, basket, sight (1 = first piece of that customer today), each [count, pieces].

    fixed=True: every sign keeps one basket for ever, its number modulo 5; a day then has one customer per basket.
    """
    n = CUSTOMERS
    if fixed:
        dealt = rng.permuted(np.tile(np.arange(n), (count, 1)), axis=1)
        who = signs[rng.integers(len(signs) // n, size=(count, n)) * n + dealt]
        dealt = who % n
    else:
        who = signs[np.argsort(rng.random((count, len(signs))), 1)[:, :n]]
        dealt = np.argsort(rng.random((count, n)), 1)
    customer = rng.integers(n, size=(count, pieces))
    hand = np.argsort(rng.random((count, n, DRAWINGS)), 2)
    each, seen, sight = np.arange(count), np.zeros((count, n), int), np.zeros((count, pieces), int)
    for t in range(pieces):
        seen[each, customer[:, t]] += 1
        sight[:, t] = seen[each, customer[:, t]]
    at = each[:, None]
    return who[at, customer] * DRAWINGS + hand[at, customer, (sight - 1) % DRAWINGS], dealt[at, customer], sight


def two_days(rng, signs, count, same_customers, pieces=PIECES):
    """Two days in a row for a slate that nobody wipes -> row, basket, sight, each [count, 2 * pieces]; sight starts again.

    The second day has five other customers, or the same five with their baskets dealt anew (and other drawings).
    """
    who = signs[np.argsort(rng.random((count, len(signs))), 1)[:, :2 * CUSTOMERS]]
    each, parts, used = np.arange(count)[:, None], [], np.zeros((count, CUSTOMERS), int)
    hand = np.argsort(rng.random((count, 2 * CUSTOMERS, DRAWINGS)), 2)
    for day in range(2):
        shift = 0 if same_customers else day * CUSTOMERS
        dealt = np.argsort(rng.random((count, CUSTOMERS)), 1)
        customer = rng.integers(CUSTOMERS, size=(count, pieces))
        sight = np.stack([(customer[:, :t + 1] == customer[:, t:t + 1]).sum(1) for t in range(pieces)], 1)
        before = used[each, customer] if same_customers else 0
        row = who[each, customer + shift] * DRAWINGS + hand[each, customer + shift, (before + sight - 1) % DRAWINGS]
        np.add.at(used, (np.repeat(np.arange(count), pieces), customer.ravel()), 1)
        parts.append((row, dealt[each, customer], sight))
    return tuple(np.concatenate(p, 1) for p in zip(*parts))


def by_sight(right, sight, last=8):
    return np.array([right[sight == k].mean() for k in range(1, last + 1)])


def likeness(table, row):
    seen = table[row]
    return np.einsum("btd,bsd->bts", seen, seen)


def _answer(score, basket, start=0):
    """score(t, lines [count, t] of one basket, how many) -> [count]; a basket without a line scores 0. Ties by lot."""
    count, pieces = basket.shape
    right, lot = np.zeros((count, pieces), bool), np.random.default_rng(0)
    for t in range(start, pieces):
        total = np.zeros((count, CUSTOMERS))
        for b in range(CUSTOMERS):
            lines = basket[:, :t] == b
            if t:
                total[:, b] = np.where(lines.any(1), score(t, lines, np.maximum(lines.sum(1), 1)), 0)
        right[:, t] = (total + 1e-9 * lot.random(total.shape)).argmax(1) == basket[:, t]
    return right


def one_line(table, day, cut):
    """Read the most similar line. If its likeness is below `cut`, choose a basket without a line."""
    like = likeness(table, day[0])
    return _answer(lambda t, lines, many: np.where(lines, like[:, t, :t], -9).max(1) - cut, day[1])


def evidence_list(table, day, dial, keep=1.0):
    """For every basket add up what its lines say, for or against, and divide by (number of lines) ** power.

    keep < 1: a line's say shrinks by this factor with every later piece, so new lines count more than old ones.
    """
    (a, b, c), power = dial
    like = likeness(table, day[0])
    speaks = a + b * like + c * like ** 2

    def score(t, lines, many):
        trust = lines * keep ** np.arange(t - 1, -1, -1.0)
        return (trust * speaks[:, t, :t]).sum(1) / trust.sum(1).clip(1e-9) ** power
    return _answer(score, day[1])


def line_per_basket(table, day, cut):
    """At most five lines. The call tells which line is the customer's own: write the mean of all its drawings there."""
    seen, basket = table[day[0]], day[1]

    def score(t, lines, many):
        mean = np.einsum("dt,dtk->dk", lines.astype(seen.dtype), seen[:, :t])
        return (mean * seen[:, t]).sum(1) / np.linalg.norm(mean, axis=1).clip(1e-9) - cut
    return _answer(score, basket)


def fit_evidence(table, rng, pairs=60000):
    """How much does a likeness speak for 'same sign'? A log odds a + b*x + c*x*x, fitted on pairs of past drawings."""
    sign, other = rng.integers(360, size=pairs), rng.integers(1, 360, size=pairs)
    one, two = rng.integers(DRAWINGS, size=(2, pairs))
    keep = one != two
    same = (table[sign * DRAWINGS + one] * table[sign * DRAWINGS + two]).sum(1)[keep]
    apart = (table[sign * DRAWINGS + one] * table[(sign + other) % 360 * DRAWINGS + two]).sum(1)
    x = np.r_[same, apart]
    y = np.r_[np.ones(len(same)), np.zeros(len(apart))]
    columns, w = np.c_[np.ones(len(x)), x, x * x], np.zeros(3)
    for _ in range(30):                                                      # Newton steps of a logistic regression
        p = 1 / (1 + np.exp(-columns @ w))
        w += np.linalg.solve((columns * (p * (1 - p))[:, None]).T @ columns + 1e-6 * np.eye(3), columns.T @ (y - p))
    w[0] -= np.log(len(same) / len(apart))                                   # as if both kinds were equally common
    return w


def choose_dials(table, seed=76):
    """Both dials are chosen on days made of PAST signs, by the share right over all pieces."""
    rng = np.random.default_rng(seed)
    curve, day = fit_evidence(table, rng), days(rng, SIGNS["past"], 400)
    cuts, powers = (0.1, 0.2, 0.3, 0.4, 0.5), (0, 0.25, 0.5, 0.75, 1)
    cut = max(cuts, key=lambda c: one_line(table, day, c).mean())
    power = max(powers, key=lambda q: evidence_list(table, day, (curve, q)).mean())
    mean_cut = max(cuts, key=lambda c: line_per_basket(table, day, c).mean())
    # How fast to forget is chosen on past customers who come back on a slate that was not wiped.
    twice = two_days(rng, SIGNS["past"], 400, True)
    keep = max((1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3), key=lambda k: evidence_list(table, twice, (curve, power), k)[:, PIECES:].mean())
    return dict(cut=cut, dial=(curve, power), mean_cut=mean_cut, keep=keep)


def lists(table, day, dials):
    """The lists of the lesson -> name: [days, pieces] right or wrong."""
    return {"one line, never says new": one_line(table, day, -1),
            f"one line, new below {dials['cut']}": one_line(table, day, dials["cut"]),
            "evidence added up": evidence_list(table, day, dials["dial"]),
            "evidence, new lines count more": evidence_list(table, day, dials["dial"], dials["keep"]),
            "one line for each basket": line_per_basket(table, day, dials["mean_cut"])}


def first_sight_ceiling(customers=CUSTOMERS, pieces=PIECES):
    """Best mean at first sight with perfect eyes: the m-th newcomer (m = 0, 1, ...) is right with chance 1/(customers - m)."""
    n, chance = customers, np.eye(customers + 1)[0]                           # chance[k]: k different customers so far
    for _ in range(pieces):
        chance = np.array([chance[k] * k / n + (chance[k - 1] * (n - k + 1) / n if k else 0) for k in range(n + 1)])
    comes = [chance[m + 1:].sum() for m in range(n)]                          # the m-th newcomer appears at all
    return sum(c / (n - m) for m, c in enumerate(comes)) / sum(comes)


def usage_by_hand(day="ABCAD", lines=3, fade=0.9, known="new line"):
    """The worked table of section 5: writing one turn late; whole reads and writes.

    known, as in slate.py: a customer still on the slate gets a "new line", the "old line" again (nothing is wiped: our
    repair), or the "old line, wipe" (the least used line is wiped all the same: the published rule).
    """
    use, slate, out = np.zeros(lines), ["-"] * lines, []
    for t, mark in enumerate(day):
        read, write, note = np.zeros(lines), np.zeros(lines), "nothing"
        if t:
            last = day[t - 1]
            least = int(use.argmin())
            k = slate.index(last) if known != "new line" and last in slate else least
            note = f"{last} over {slate[k]}, line {k + 1}"
            if known == "old line, wipe" and least != k:
                note += f"; {slate[least]} wiped" if slate[least] != "-" else ""
                slate[least] = "-"
            slate[k], write[k] = last, 1
        if mark in slate:
            read[slate.index(mark)] = 1
        use = fade * use + read + write
        out.append((t + 1, mark, note, [round(float(u), 2) for u in use], "".join(slate)))
    return out


if __name__ == "__main__":
    import sys
    print(f"best mean at first sight: {first_sight_ceiling():.4f}   chance: {1 / CUSTOMERS:.2f}")
    for known, title in (("new line", "every piece on a new line"), ("old line, wipe", "a known customer goes back on the old line, the least used line is wiped all the same (published)"),
                         ("old line", "a known customer goes back on the old line, nothing is wiped (our repair)")):
        print("\nthree lines,", title)
        for turn in usage_by_hand(known=known):
            print("  turn {}  table {}  written: {:27s} usage {}  slate {}".format(*turn))
    for seed in map(int, sys.argv[1:] or ["2000"]):
        table = world_table(seed)
        dials, new = choose_dials(table), SIGNS["val" if seed >= 2090 else "test"]
        print(f"\nworld {seed}: cut {dials['cut']}, power {dials['dial'][1]}, cut for means {dials['mean_cut']}, keep {dials['keep']}")
        for title, day, first in (("600 days of 25 pieces", days(np.random.default_rng(77), new, 600), 0),
                                  ("second day, other customers, not wiped", two_days(np.random.default_rng(79), new, 600, False), PIECES),
                                  ("second day, same customers, new baskets, not wiped", two_days(np.random.default_rng(80), new, 600, True), PIECES)):
            print(f"  {title:52s} 1st   2nd   3rd   4th   5th   all")
            for name, right in lists(table, day, dials).items():
                right, sight = right[:, first:], day[2][:, first:]
                print(f"    {name:50s}", *(f"{x:.3f}" for x in by_sight(right, sight, 5)), f"{right.mean():.3f}")
