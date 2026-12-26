"""The final runs of the lesson, one job per call, so that no call is long. Every job saves, for every arm and
every festival of the common test lists, the summed squared error on the unseen squares (runs/*.npz).
make_results.py turns those into the numbers on the page.

python -B run_finals.py reader <seed> <both|sums|spread> [steps]   practise one reader, save its weights
python -B run_finals.py bells <seed> <both|spread> <sizes...>       fit mixtures of bells to that past
python -B run_finals.py main | alone | pooled | pooled-per-count | lookup | between | odd

Seeds, fixed before any of this ran: pasts and learners 201, 202, 203; test list 301; exceptions 302.
"""
import os, sys, json, time
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
import festival as F, rivals as R, reader as N, plain_nets as P

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "runs")
PASTS = {"both": (1.0, 0.0), "sums": (1.0,), "spread": (0.0, 0.1, 0.2, 0.3, 0.7, 0.8, 0.9, 1.0)}
SEEDS = (201, 202, 203)
MAIN = [(q, s) for q in (1.0, 0.0) for s in F.SEENS]            # one crew, two crews
OTHER = [(q, s) for q in (0.5, 1.5) for s in F.SEENS]           # between the practised rules, outside them
PER, PER_OTHER = 200, 150                                        # festivals per cell
WIDTHS = {7: 0.8, 12: 1.1}                                       # look-up; chosen on list 97 with past seed 1
clock = time.process_time


def cells(which, n):
    return {c: F.test_list(301, c[0], c[1], n) for c in which}


def reader_file(kind, seed, steps):
    return os.path.join(RUNS, f"reader-{kind}-past{seed}-seed{seed}-{steps}steps-rate0.02-width32.npz")


def bells_file(kind, seed):
    return os.path.join(RUNS, f"bells-{kind}-past{seed}.npz")


def load_bells(kind, seed):
    f = np.load(bells_file(kind, seed))
    sizes = [int(k) for k in f["sizes"]]
    fits = {k: [(float(w), m, c) for w, m, c in zip(f[f"w{k}"], f[f"m{k}"], f[f"c{k}"])] for k in sizes}
    return fits, dict(zip(sizes, f["held"]))


class Scores:
    """Summed squared error per festival: {arm: [cells, festivals]}."""
    def __init__(self, which, n):
        self.which, self.data, self.out = which, cells(which, n), {}
        self.count = np.array([(~self.data[c][2]).sum((1, 2)) for c in which])

    def add(self, name, f, first=None):
        rows = []
        for c in self.which:
            t, y, m = self.data[c]
            k = len(t) if first is None else first
            se = np.full(len(t), np.nan)
            se[:k] = F.errors(f(y[:k], m[:k], c), t[:k], m[:k])[0]
            rows.append(se)
        self.out[name] = np.array(rows)
        print(name.ljust(44), " ".join("%5.2f" % np.sqrt(np.nansum(r) / self.count[i][~np.isnan(r)].sum()) for i, r in enumerate(self.out[name])), flush=True)

    def save(self, name):
        np.savez(os.path.join(RUNS, name), cells=np.array(self.which), count=self.count, **self.out)
        print("processor s %.1f" % clock())


def main():
    s = Scores(MAIN, PER)
    print("miss in minutes: one crew at 7 9 12 15 seen squares, then two crews")
    s.add("always 10 minutes", lambda y, m, c: R.always(y, m))
    s.add("nearest seen", lambda y, m, c: R.nearest(y, m))
    s.add("told the sum", lambda y, m, c: R.told_sum(y, m))
    rng = np.random.default_rng([201, 5])
    s.add("told both rules (sampled)", lambda y, m, c: R.told_rules(y, m, rng, (0.0, 1.0)))
    for seed in SEEDS:
        old = F.past(seed, PASTS["both"])
        s.add(f"one bell, past {seed}", lambda y, m, c: R.fill(R.one_bell(old), y, m)[0])
        fits, held = load_bells("both", seed)
        chosen = max(fits, key=lambda k: held[k])
        for k in fits:
            s.add(f"bells {k}, past {seed}", lambda y, m, c: R.fill(fits[k], y, m)[0])
        s.out[f"bells chosen, past {seed}"] = s.out[f"bells {chosen}, past {seed}"]
        print("   size chosen on the held-back past festivals:", chosen, {k: round(float(v), 3) for k, v in held.items()})
        net = N.load(reader_file("both", seed, 3000))
        s.add(f"reader, past {seed}", lambda y, m, c: N.answer(net, y, m))
    for kind in ("sums", "spread"):
        net = N.load(reader_file(kind, 201, 3000))
        s.add(f"reader practised on {kind}, past 201", lambda y, m, c: N.answer(net, y, m))
    longer = reader_file("both", 201, 6000)
    if os.path.exists(longer):
        net = N.load(longer)
        s.add("reader, past 201, 6000 steps", lambda y, m, c: N.answer(net, y, m))
    net = N.init(np.random.default_rng([201, 6]), 32, 3)
    s.add("untrained reader", lambda y, m, c: N.answer(net, y, m))
    s.save("main.npz")


def alone():
    s = Scores(MAIN, PER)
    s.add("plain network per festival", lambda y, m, c: P.alone(y, m, 201))
    s.save("alone.npz")
    s = Scores([(q, 12) for q in (1.0, 0.0)], PER)
    s.add("plain network per festival, pair numbers", lambda y, m, c: P.alone(y, m, 201, pair_numbers=True), first=50)
    s.add("plain network per festival", lambda y, m, c: P.alone(y, m, 201), first=50)
    s.add("nearest seen", lambda y, m, c: R.nearest(y, m), first=50)
    s.add("average of the seen squares", lambda y, m, c: np.broadcast_to(((y * m).sum((1, 2)) / m.sum((1, 2)))[:, None, None], y.shape), first=50)
    s.save("pair-numbers.npz")


def pooled():
    s = Scores(MAIN, PER)
    t, y, m = [np.concatenate([s.data[c][i] for c in MAIN]) for i in range(3)]
    answers = P.pooled(y, m, 201)
    s.add("one plain network for all 1,600 new festivals", lambda yy, mm, c: answers[MAIN.index(c) * PER:][:PER])
    s.save("pooled.npz")
    # how much does the pooling give? 12 seen squares, both rules mixed: pools of 1 and of 20 festivals
    twelve = [(1.0, 12), (0.0, 12)]
    s = Scores(twelve, PER)
    for size, per_rule in ((1, 10), (20, 40)):
        t, y, m = [np.concatenate([s.data[c][i][:per_rule] for c in twelve]) for i in range(3)]
        order = np.arange(2 * per_rule).reshape(2, per_rule).T.ravel()            # the two rules take turns, so every pool holds both
        back = np.argsort(order)
        ans = P.pooled_small(y[order], m[order], 201, size)[back]
        s.add(f"pools of {size}", lambda yy, mm, c: ans[twelve.index(c) * per_rule:][:per_rule], first=per_rule)
    s.add("one plain network for all 1,600 new festivals", lambda yy, mm, c: answers[MAIN.index(c) * PER:][:PER])
    s.save("pooled-sizes.npz")


def pooled_per_count():
    """Added AFTER the planned run was read: the planned network pooled 1,600 festivals and gave each one about 120
    visits in its 3,000 steps, fewer than in the trial that fixed its settings (192). Here one network per number of
    seen squares pools the 400 festivals of that number (both rules), same settings, 480 visits each."""
    s = Scores(MAIN, PER)
    answers = {}
    for seen in F.SEENS:
        pair = [(1.0, seen), (0.0, seen)]
        t, y, m = [np.concatenate([s.data[c][i] for c in pair]) for i in range(3)]
        ans = P.pooled(y, m, 201)
        answers.update({c: ans[i * PER:][:PER] for i, c in enumerate(pair)})
    s.add("one plain network for the 400 new festivals of a count", lambda yy, mm, c: answers[c])
    s.save("pooled-per-count.npz")


def lookup():
    old = F.past(201, PASTS["both"])
    which = [(0.0, 7), (0.0, 12)]
    s = Scores(which, PER)
    s.add("look-up, past 201", lambda y, m, c: R.look_up(old, y, m, (WIDTHS[c[1]],))[0], first=100)
    s.save("lookup.npz")


def between():
    s = Scores(OTHER, PER_OTHER)
    print("miss in minutes: longer + 0.5 x shorter at 7 9 12 15 seen squares, then longer + 1.5 x shorter")
    s.add("always 10 minutes", lambda y, m, c: R.always(y, m))
    s.add("nearest seen", lambda y, m, c: R.nearest(y, m))
    s.add("told the sum", lambda y, m, c: R.told_sum(y, m))
    rng = np.random.default_rng([201, 55])
    s.add("told this rule (sampled)", lambda y, m, c: R.told_rules(y, m, rng, (c[0],)))
    s.add("told the family 0 to 1 (sampled)", lambda y, m, c: R.told_rules(y, m, rng, (0.0, 0.25, 0.5, 0.75, 1.0)))
    for kind in ("both", "spread"):
        old = F.past(201, PASTS[kind])
        s.add(f"one bell, {kind}", lambda y, m, c: R.fill(R.one_bell(old), y, m)[0])
        fits, held = load_bells(kind, 201)
        chosen = max(fits, key=lambda k: held[k])
        s.add(f"bells chosen, {kind}", lambda y, m, c: R.fill(fits[chosen], y, m)[0])
        print("   size", chosen)
    for kind in ("both", "sums", "spread"):
        net = N.load(reader_file(kind, 201, 3000))
        s.add(f"reader practised on {kind}", lambda y, m, c: N.answer(net, y, m))
    s.save("between.npz")


def odd():
    """One seen square is 4 minutes faster than its parts say (12 of 16 seen). Error on the ordinary unseen squares."""
    out = {}
    for share, name in ((1.0, "one crew"), (0.0, "two crews")):
        t, y, m = F.test_list(302, share, 12, 300)
        rng = np.random.default_rng([302, 99, int(share)])
        where = np.array([rng.choice(np.flatnonzero(q)) for q in m.reshape(300, 16)])
        z = y.reshape(300, 16).copy()
        z[np.arange(300), where] -= 4
        z = z.reshape(y.shape)
        for label, grid in (("no exception", y), ("exception", z)):
            aside, found = R.set_aside(grid, m, R.sum_bell())
            arms = {"told the sum": R.told_sum(grid, m), "told the sum, most surprising square set aside": aside, "nearest seen": R.nearest(grid, m)}
            out[f"{name}, {label}"] = {"se": {k: F.errors(p, t, m)[0].tolist() for k, p in arms.items()}, "count": F.errors(aside, t, m)[1].tolist(),
                                       "set aside": found.tolist(), "odd square": where.tolist()}
            print(name, label, {k: round(F.miss(p, t, m), 3) for k, p in arms.items()}, "right square set aside %.3f, a wrong one %.3f, none %.3f" % (
                (found == where).mean(), ((found != where) & (found >= 0)).mean(), (found < 0).mean()), flush=True)
    json.dump(out, open(os.path.join(RUNS, "odd.json"), "w", encoding="utf8", newline="\n"))
    print("processor s %.1f" % clock())


if __name__ == "__main__":
    job = sys.argv[1]
    if job == "reader":
        seed, kind = int(sys.argv[2]), sys.argv[3]
        steps = int(sys.argv[4]) if len(sys.argv) > 4 else 3000
        net = N.practise(F.past(seed, PASTS[kind]), seed, steps)
        N.save(reader_file(kind, seed, steps), net)
        print("reader", kind, seed, steps, "steps,", N.count_weights(net), "weights; processor s %.1f" % clock())
    elif job == "bells":
        seed, kind, sizes = int(sys.argv[2]), sys.argv[3], tuple(int(v) for v in sys.argv[4:])
        _, chosen, held, fits = R.bells(F.past(seed, PASTS[kind]), seed, sizes)
        np.savez(bells_file(kind, seed), sizes=np.array(sizes), held=np.array([held[k] for k in sizes]),
                 **{f"{n}{k}": np.array([b[i] for b in fits[k]]) for k in sizes for i, n in enumerate("wmc")})
        print("bells", kind, seed, {k: round(v, 3) for k, v in held.items()}, "processor s %.1f" % clock())
    else:
        {"main": main, "alone": alone, "pooled": pooled, "pooled-per-count": pooled_per_count, "lookup": lookup, "between": between, "odd": odd}[job]()
