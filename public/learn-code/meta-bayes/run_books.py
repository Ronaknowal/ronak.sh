"""Ten books of each size, every method on the same book.

python run_books.py second 100 7000     one book of 100 clocks with two makers, seed 7000: every method; saves runs/
python run_books.py first 5 8000 300   300 books of 5 clocks with one maker: the methods without training
python run_books.py report              tables from runs/
"""
import glob, json, sys, time
import numpy as np
from scipy.stats import t as student
from books import averaged_belief, bell, bell_belief, crowd, line, two_bell_belief, two_bells
from clocks import DAYS, MEANS, cell_shares, draw_clocks, mark, one_maker, point, summary, two_makers


def second(size, seed):
    import torch
    from network import learn, mark_net
    from particles import as_belief, bells_slope, climb, learned_starts, spaced
    begin = time.time()
    _, x, off = draw_clocks(np.random.default_rng(seed), size, "two makers")
    truth, shares, rows, notes = two_makers(MEANS), cell_shares(), {}, {}
    def add(name, b):
        rows[name] = summary(mark(b, truth), shares).round(6).tolist()
    height, slope, width = line(x, off)
    answer = lambda m: height + slope * m
    add("one answer", point(MEANS, answer))
    add("one answer, measured width", point(MEANS, answer, sd=width))
    rng, middles = np.random.default_rng(seed + 50_000), []
    for _ in range(5):
        i = rng.integers(0, size, size)
        h, s, _ = line(x[i], off[i])
        middles.append(DAYS * (h + s * MEANS))
    middles = np.array(middles).T
    add("five answers", (np.full(middles.shape, 0.2), middles, np.full(middles.shape, np.sqrt(DAYS) * 2)))
    add("bell", bell_belief(MEANS, x, off))
    add("two bells", two_bell_belief(MEANS, x, off))
    add("the book itself", crowd(MEANS, x, off))
    share, centre, spread, wobble = two_bells(x, off)
    slope = bells_slope(share, centre, spread, wobble)
    starts = spaced(5, share, centre, spread)
    for push in (True, False):
        for steps in (100, 300):
            p = climb(starts, MEANS, slope, steps, push=push)
            add(f"particles, {steps} steps, {'push' if push else 'no push'}", as_belief(p, wobble))
        if size == 1000:
            move, extra = learned_starts(x.mean(1), off, *bell(x, off), push, seed)
            add(f"learned starts, {'push' if push else 'no push'}", as_belief(move(torch.tensor(MEANS)[:, None]), wobble, extra))
    for bells, name in ((1, "network, one bell"), (2, "network, two bells")):
        net, wobble, stop, decay = learn(x, off, bells, seed)
        rows[name] = summary(mark_net(net, wobble), shares).round(6).tolist()
        notes[name] = dict(steps=stop, decay=decay)
    with open(f"runs/second-{size}-seed{seed}.json", "w") as f:
        json.dump(dict(rows=rows, notes=notes), f, indent=1)
    print(size, seed, notes, f"{time.time() - begin:.0f} s", flush=True)


def first(size, seed, books):
    truth, shares, rng, rows = one_maker(MEANS[::8]), cell_shares("one maker"), np.random.default_rng(seed), []
    weight = shares[::8] / shares[::8].sum()
    for _ in range(books):
        _, x, off = draw_clocks(rng, size)
        row = []
        for b in (bell_belief(MEANS[::8], x, off), averaged_belief(MEANS[::8], x, off), crowd(MEANS[::8], x, off)):
            cover, width, score = mark(b, truth)
            row += [weight @ cover, weight @ width, weight @ score]
        rows.append(row)
    with open(f"runs/first-{size}-seed{seed}-books{books}.json", "w") as f:
        json.dump(np.round(rows, 5).tolist(), f)


def interval(v):
    v = np.asarray(v)
    half = student.ppf(0.975, len(v) - 1) * v.std(ddof=1) / np.sqrt(len(v))
    return v.mean(), v.mean() - half, v.mean() + half


def report():
    exact = summary(mark(two_makers(MEANS), two_makers(MEANS)), cell_shares())
    for size in (100, 1000):
        files = sorted(glob.glob(f"runs/second-{size}-seed*.json"))
        runs = [json.load(open(f)) for f in files]
        get = lambda name, k: np.array([r["rows"][name][k] for r in runs])
        print(f"\nTwo makers, {size} past clocks, mean of {len(runs)} books: cover, unclear clocks, width, score, unclear clocks")
        print(f"  {'knows both makers':32s} {exact[0]:.1%} {exact[1]:.1%} {exact[2]:6.1f} {exact[3]:.3f} {exact[4]:.3f}")
        for name in runs[0]["rows"]:
            c, u, w, s, us = (get(name, k).mean() for k in range(5))
            print(f"  {name:32s} {c:.1%} {u:.1%} {w:6.1f} {s:.3f} {us:.3f} | score in each book:", *(f"{v:.2f}" for v in get(name, 3)))
        def gap(a, b, k, text):
            print(f"  {text}: %+.4f [%+.4f, %+.4f], positive in {(get(a, k) > get(b, k)).sum()} of {len(runs)}" % interval(get(a, k) - get(b, k)))
        print("Differences with 95% t interval")
        gap("network, two bells", "bell", 1, "a  unclear cover, two-bell network - bell")
        print("   unclear cover of the two-bell network: %.4f [%.4f, %.4f]" % interval(get("network, two bells", 1)))
        gap("network, two bells", "network, one bell", 3, "b  score, two-bell network - one-bell network")
        gap("network, two bells", "the book itself", 3, "c  score, two-bell network - the book itself")
        gap("two bells", "network, two bells", 3, "   score, two bells - two-bell network")
        gap("two bells", "the book itself", 3, "   score, two bells - the book itself")
        gap("the book itself", "bell", 3, "   score, the book itself - bell")
        for steps in (100, 300):
            gap(f"particles, {steps} steps, push", f"particles, {steps} steps, no push", 0, f"d  cover, push - no push, {steps} steps")
        if size == 1000:
            gap("learned starts, push", "learned starts, no push", 3, "   score, learned starts, push - no push")
        print("   chosen steps and decay:", *(f"{r['notes'][n]['steps']}/{r['notes'][n]['decay']}" for n in runs[0]["notes"] for r in runs))
    print("\nOne maker: cover, width, score of the bell | averaged over spreads | the book itself")
    for f in sorted(glob.glob("runs/first-*.json"), key=lambda f: int(f.split("-")[1])):
        v = np.array(json.load(open(f)))
        cells = [f"{v[:, k].mean():.1%} (+-{1.96 * v[:, k].std() / np.sqrt(len(v)):.1%}) {v[:, k+1].mean():5.1f} {v[:, k+2].mean():.3f}" for k in (0, 3, 6)]
        print(f"  {f.split('-')[1]:>4s} past clocks, {len(v)} books:", " | ".join(cells))


if __name__ == "__main__":
    if sys.argv[1] == "report":
        report()
    elif sys.argv[1] == "second":
        for seed in sys.argv[3:]:
            second(int(sys.argv[2]), int(seed))
    else:
        first(*map(int, sys.argv[2:5]))
