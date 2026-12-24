"""How close does one hour of reading come to a graph's true share of right facts?  NumPy; a few seconds.

200 entries with 1 to 10 facts, 90% of the facts right, in three layouts of errors. Finding an entry costs 45 seconds and
checking one fact 25 (times of Gao et al., 2019). Entries are drawn with a chance in proportion to their facts, up to m
facts of each are read, and the estimate is the mean of the entries' shares. m = 1 is reading single facts.
"""
import numpy as np

ENTRIES, WRONG, HOUR, FIND, CHECK = 200, 0.10, 3600, 45, 25
LAYOUTS = {"scattered": None, "together": 0.6, "whole entries": 1.0}


def graph(rng, layout):
    """Return facts per entry and right facts per entry."""
    size = rng.choice([1, 2, 3, 4, 6, 10], ENTRIES)
    wrong, left = np.zeros(ENTRIES, int), round(WRONG * size.sum())
    if LAYOUTS[layout] is None:
        owner = np.repeat(np.arange(ENTRIES), size)
        wrong = np.bincount(rng.choice(owner, left, replace=False), minlength=ENTRIES)
    else:
        for e in rng.permutation(ENTRIES):
            wrong[e] = min(left, rng.binomial(size[e], LAYOUTS[layout]))
            left -= wrong[e]
    return size, size - wrong


def one_hour(rng, size, right, m, repeats=1):
    """Read for one hour, `repeats` times. Return shares of right facts, facts read, and which places were reached."""
    order = rng.choice(ENTRIES, (repeats, HOUR // (FIND + CHECK)), p=size / size.sum())
    read = np.minimum(size[order], m)
    inside = np.cumsum(FIND + CHECK * read, axis=1) <= HOUR
    return rng.hypergeometric(right[order], size[order] - right[order], read) / read, read, inside


def summary(share, read, inside):
    """Estimate, its two standard errors, entries, facts and 'nothing wrong found', for each repeat."""
    n, facts = inside.sum(1), (read * inside).sum(1)
    p = (share * inside).sum(1) / n
    by_entry = np.sqrt((((share - p[:, None]) ** 2) * inside).sum(1) / (n - 1) / n)
    return p, np.sqrt(p * (1 - p) / facts), by_entry, n, facts, ((share == 1) | ~inside).all(1)


def likeness(size, right):
    """How alike two facts of one entry are: 0 = as facts anywhere, 1 = all right or all wrong together."""
    p, many = right.sum() / size.sum(), size > 1
    both = (right[many] * (right[many] - 1) / (size[many] - 1)).sum() / size[many].sum()
    return (both - p * p) / (p * (1 - p))


def main(graphs=10, repeats=5000, seed=88001):
    print("layout         likeness   m  entries  facts   mean   spread   95% interval holds the truth       all clean")
    print("                                                             facts as separate   by entry")
    for number, layout in enumerate(LAYOUTS):
        worlds = [graph(np.random.default_rng([seed, number, g]), layout) for g in range(graphs)]
        rho = np.mean([likeness(*w) for w in worlds])
        for m in (1, 2, 3, 5):
            rows = []
            for g, (size, right) in enumerate(worlds):
                rng, truth = np.random.default_rng([seed, number, g, m]), right.sum() / size.sum()
                p, plain, entry, n, facts, clean = summary(*one_hour(rng, size, right, m, repeats))
                miss = np.abs(p - truth)
                rows.append([n.mean(), facts.mean(), p.mean(), p.std(), (miss <= 1.96 * plain).mean(),
                             (miss <= 1.96 * entry).mean(), clean.mean()])
            a = np.mean(rows, axis=0)
            print(f"{layout:14} {rho:7.2f}  {m:2}  {a[0]:6.1f}  {a[1]:5.1f}  {a[2]:.3f}    {a[3]:.3f}"
                  f"          {a[4]:.0%}             {a[5]:.0%}           {a[6]:.1%}", flush=True)
    print("\nNothing wrong in n entries does not mean nothing wrong. With 95% confidence at most this share is wrong:",
          ", ".join(f"n = {n}: {1 - 0.05 ** (1 / n):.1%}" for n in (24, 31, 51)))


if __name__ == "__main__":
    main()
