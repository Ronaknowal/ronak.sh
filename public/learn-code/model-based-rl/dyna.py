"""Q-learning in the hedge maze with extra updates, drawn from a notebook (Dyna-Q) or from a pile of old moves (replay).

    python dyna.py walk                       one arm, a few runs, printed
    python dyna.py tune   last-50             nine settings, 20 runs each, saved in results/
    python dyna.py small  gate-last           nine more settings with smaller steps, for the hedge that gives way
    python dyna.py final  last-50             100 fresh runs with the chosen setting, saved in results/
    python dyna.py again  gate-last           the same setting on 100 other seeds
    python dyna.py slower last-50             the same 100 seeds with step size 0.01, not chosen by tuning
    python dyna.py fine                       notebook and pile with 50 updates again, checked every 10 steps
    python dyna.py report                     the tables, from the saved runs

Many runs go side by side (first axis). Each run has two streams of random numbers, one for the
walk and one for the paper updates. So all arms take the same walk until the first arrival.
Only standard Q-learning updates are used, for real moves and for paper moves alike.
"""
import json
import sys
import time
from math import comb
from pathlib import Path

import numpy as np

from maze import BEFORE, COLS, F, GAMMA, ROWS, S, SHUT, WITH_GAP, plan

CELLS, CHECK, IN_A_ROW = ROWS * COLS, 100, 5
#            source of the paper moves, updates per real step, chance that the hedge beside F gives way
ARMS = {"none-0": ("none", 0, 0.0), "last-5": ("last", 5, 0.0), "last-50": ("last", 50, 0.0),
        "replay-5": ("replay", 5, 0.0), "replay-50": ("replay", 50, 0.0),
        "gate-last": ("last", 50, 0.1), "gate-counts": ("counts", 50, 0.1), "gate-replay": ("replay", 50, 0.1),
        "often-last": ("last", 50, 0.7), "often-counts": ("counts", 50, 0.7)}


def greedy_value(Q, opens):
    """Exact value at S of the best move in every cell, for each run."""
    runs, best = np.arange(len(Q))[:, None], Q.argmax(2)
    shut, gap = SHUT[np.arange(CELLS), best], WITH_GAP[np.arange(CELLS), best]
    V = np.zeros((len(Q), CELLS))
    for _ in range(200 if opens else 40):
        value = lambda nxt: np.where(nxt == F, 1.0, GAMMA * V[runs, nxt])
        V = (1 - opens) * value(shut) + opens * value(gap) if opens else value(shut)
        V[:, F] = 0
    return V[:, S]


def learn(source, N_plan, alpha, epsilon, seeds, steps, opens=0.0, check=CHECK):
    """alpha and epsilon: one number for each run. Returns the checks (checks, runs) and the first arrivals."""
    n, run = len(seeds), np.arange(len(seeds))
    walks = [np.random.default_rng([seed, 1]) for seed in seeds]
    papers = [np.random.default_rng([seed, 2]) for seed in seeds]
    Q, state = np.zeros((n, CELLS, 4)), np.full(n, S)
    last = np.zeros((n, CELLS, 4), int)                     # the notebook: where the move led last time
    seen, lines, n_lines = np.zeros((n, CELLS, 4), bool), np.zeros((n, CELLS * 4), int), np.zeros(n, int)
    moved = np.zeros((n, CELLS, 4, 2))                      # counts: stayed, went on
    onto = np.zeros((n, CELLS, 4), int)                     # where it led when it went on
    pile = np.zeros((n, steps, 3), np.int16)                # replay: state, move, next state
    first, checks = np.full(n, -1), []

    def update(s, a, nxt):                                  # F ends the evening: no value after it
        target = np.where(nxt == F, 1.0, GAMMA * Q[run, nxt].max(1))
        Q[run, s, a] += alpha * (target - Q[run, s, a])

    for t in range(steps):
        if t % 500 == 0:                                    # random numbers, 500 steps at a time
            u = np.stack([g.random((500, 7)) for g in walks], 1)
            v = np.stack([g.random((500, N_plan, 2)) for g in papers], 2) if N_plan else None
        ties, explore, any_move, chance = u[t % 500, :, :4], u[t % 500, :, 4], u[t % 500, :, 5], u[t % 500, :, 6]
        move = np.where(explore < epsilon, (4 * any_move).astype(int), (Q[run, state] + 1e-9 * ties).argmax(1))
        nxt = np.where(chance < opens, WITH_GAP[state, move], SHUT[state, move])
        update(state, move, nxt)

        new = ~seen[run, state, move]
        lines[run[new], n_lines[new]] = (4 * state + move)[new]
        n_lines += new
        seen[run, state, move], last[run, state, move] = True, nxt
        moved[run, state, move, (nxt != state).astype(int)] += 1
        onto[run, state, move] = np.where(nxt != state, nxt, onto[run, state, move])
        pile[:, t] = np.stack([state, move, nxt], 1)

        for k in range(N_plan):
            pick, luck = v[t % 500, k].T
            if source == "replay":                          # evenly over old moves
                update(*pile[run, (pick * (t + 1)).astype(int)].astype(int).T)
                continue
            s, a = divmod(lines[run, (pick * n_lines).astype(int)], 4)     # evenly over lines already seen
            if source == "last":
                update(s, a, last[run, s, a])
            else:
                stayed, went = moved[run, s, a].T
                update(s, a, np.where(luck * (stayed + went) < went, onto[run, s, a], s))

        first = np.where((nxt == F) & (first < 0), t + 1, first)
        state = np.where(nxt == F, S, nxt)
        if (t + 1) % check == 0:
            checks.append(greedy_value(Q, opens))
    return np.array(checks), first, moved


def good_step(checks, best, check=CHECK, in_a_row=IN_A_ROW):
    """First check of five (`in_a_row`) with at least 95% of the best value; -1 if there is none."""
    ok = checks >= 0.95 * best
    row = np.array([ok[i:i + in_a_row].all(0) for i in range(len(ok) - in_a_row + 1)])
    return np.where(row.any(0), (row.argmax(0) + 1) * check, -1)


def run_arm(arm, alpha, epsilon, seeds, steps):
    source, N_plan, opens = ARMS[arm]
    best, began = plan(SHUT, opens=opens)[0][S], time.process_time()
    checks, first, moved = learn(source, N_plan, np.asarray(alpha, float), np.asarray(epsilon, float), seeds, steps, opens)
    return dict(arm=arm, steps=steps, seeds=list(seeds), best=round(float(best), 5), first=first.tolist(),
                good=good_step(checks, best).tolist(), late_share=[round(float(x), 5) for x in (checks[-20:] / best).mean(0)],
                checks=[[round(float(x), 4) for x in row] for row in checks.T],
                pushes=moved[:, BEFORE, 1].sum(1).astype(int).tolist(), seconds=round(time.process_time() - began, 1))


SETTINGS = [(alpha, epsilon) for alpha in (0.1, 0.3, 1.0) for epsilon in (0.05, 0.1, 0.2)]
SMALL = [(alpha, epsilon) for alpha in (0.003, 0.01, 0.03) for epsilon in (0.05, 0.1, 0.2)]     # added later, at the gate


def save(name, data):
    path = Path(__file__).parent / "results" / (name + ".json")
    path.with_suffix(".part").write_text(json.dumps(data), encoding="utf8")
    path.with_suffix(".part").replace(path)


def choose(arm):
    """The setting fixed by the rule in the data note, from the tuning runs."""
    gate = arm.startswith("gate")
    data = [json.loads((Path(__file__).parent / "results" / f"{name}-{arm}.json").read_text()) for name in (["small"] if gate else []) + ["tune"]]
    settings = (SMALL if gate else []) + SETTINGS
    n = len(settings)
    good, share = (np.concatenate([d[key] for d in data]).reshape(n, 20) for key in ("good", "late_share"))
    share = share.mean(1)
    middle = [float(np.median(np.where(g < 0, 10**9, g))) for g in good]
    if gate:
        i = min(range(n), key=lambda j: (-round(share[j], 9), settings[j]))
    else:
        i = min(range(n), key=lambda j: (-(good[j] > 0).sum(), middle[j], settings[j]))
    return settings[i], [(settings[j], int((good[j] > 0).sum()), middle[j], round(float(share[j]), 3)) for j in range(n)]


def spread(values, statistic, draws=10_000):
    """A number over runs with a 95% bootstrap interval. `values`: (runs,) or (runs, 2) for pairs."""
    v = np.asarray(values, float)
    sets = v[np.random.default_rng(0).integers(0, len(v), (draws, len(v)))]
    return statistic(v[None])[0], *np.percentile(statistic(sets), [2.5, 97.5])


def exact(k, n):
    """Exact 95% interval (Clopper and Pearson) for a chance, from k of n."""
    up_to = lambda j, p: sum(comb(n, i) * p**i * (1 - p)**(n - i) for i in range(j + 1))

    def turn(low_enough):                                   # halve the range until the limit is found
        low, high = 0.0, 1.0
        for _ in range(50):
            p = (low + high) / 2
            low, high = (p, high) if low_enough(p) else (low, p)
        return low
    return 0.0 if k == 0 else turn(lambda p: 1 - up_to(k - 1, p) < 0.025), 1.0 if k == n else turn(lambda p: up_to(k, p) > 0.025)


def count(k, n):
    low, high = exact(k, n)
    return f"{k} of {n} [{100 * low:.0f}% to {100 * high:.0f}%]"


def paired(a, b):
    """Two learners on the same seeds: runs in which only one of them fails, and the exact two-sided p."""
    one, two = int((a & ~b).sum()), int((~a & b).sum())
    return one, two, min(1.0, 2 * sum(comb(one + two, j) for j in range(min(one, two) + 1)) / 2**(one + two))


def report():
    load = lambda name: json.loads((Path(__file__).parent / "results" / f"{name}.json").read_text())
    late = lambda run: np.where(np.array(run["good"]) < 0, 10**6, run["good"])     # never good: later than all others
    median = lambda v: np.median(v, 1)
    text = lambda x: "not in 10,000" if x > 10**5 else f"{x:,.0f}"
    print("1. The solid hedge: 100 fresh runs of 10,000 real steps. Medians; [95% bootstrap interval]")
    print("   learner     step, explore   first arrival           good at                 wait between            never good [exact 95%]   seconds")
    for arm in ("none-0", "last-5", "last-50", "replay-5", "replay-50"):
        run = load("maze-" + arm)
        first, good = np.where(np.array(run["first"]) < 0, 10**6, run["first"]), late(run)
        columns = [spread(v, median) for v in (first, good, np.where(good < 10**5, good - first, 10**6))]
        print(f"   {arm:10s}  {run['alpha']}, {run['epsilon']:<10}  " + "  ".join(f"{text(m) + ' [' + text(a) + ', ' + text(b) + ']':22s}" for m, a, b in columns)
              + f"  {count(sum(g < 0 for g in run['good']), 100):24s} {run['seconds']:.0f}")
    pair = [late(load(a)) - np.array(load(a)["first"]) for a in ("maze-last-50", "maze-replay-50")]
    same = np.array(load("maze-last-50")["first"]) == np.array(load("maze-replay-50")["first"])
    print(f"   the same first arrival in notebook 50 and pile 50: {same.sum()} of 100 runs")
    m, a, b = spread(np.stack(pair, 1), lambda v: np.median(v[..., 0], 1) / np.median(v[..., 1], 1))
    print(f"   median wait, notebook 50 over pile 50: {m:.2f} [{a:.2f}, {b:.2f}]")
    wins = [(pair[0] < pair[1]).sum(), (pair[0] > pair[1]).sum(), (pair[0] == pair[1]).sum()]
    print(f"   run by run: notebook shorter in {wins[0]}, pile shorter in {wins[1]}, equal in {wins[2]}")

    print("   the same two with step size 0.01 in place of 0.1 (the smallest step size tried), and real moves only; same seeds:")
    slow = []
    for arm in ("none-0", "last-50", "replay-50"):
        run = load("slower-" + arm)
        slow.append(late(run) - np.array(run["first"]))
        m, a, b = spread(slow[-1], median)
        end = np.array(load("maze-" + arm)["checks"])[np.array(load("maze-" + arm)["good"]) < 0, -1]
        print(f"     {arm:10s} median wait {text(m)} [{text(a)}, {text(b)}], never good {count(sum(g < 0 for g in run['good']), 100)}; "
              f"with 0.1 never good {len(end)}, value of their last walk {end.min():.3f} to {end.max():.3f}")
    m, a, b = spread(np.stack(slow[1:], 1), lambda v: np.median(v[..., 0], 1) / np.median(v[..., 1], 1))
    print(f"     median wait, notebook over pile: {m:.2f} [{a:.2f}, {b:.2f}]")

    fine = load("maze-fine")
    waits = np.stack([np.where(np.array(fine[k]["good"]) < 0, 10**6, np.array(fine[k]["good"]) - fine[k]["first"]) for k in ("last", "replay")], 1)
    m, a, b = spread(waits, lambda v: np.median(v[..., 0], 1) / np.median(v[..., 1], 1))
    print(f"   checked every 10 steps: median wait {np.median(waits[:, 0]):.0f} and {np.median(waits[:, 1]):.0f}, ratio {m:.2f} [{a:.2f}, {b:.2f}]; "
          f"notebook shorter in {(waits[:, 0] < waits[:, 1]).sum()}, pile in {(waits[:, 0] > waits[:, 1]).sum()}, equal in {(waits[:, 0] == waits[:, 1]).sum()}")

    mean = lambda v: v.mean(1)
    print("\n2. The hedge gives way with chance 0.1: mean share of the best value over the last 20 checks, 100 runs")
    for name, title in (("maze", "seeds 2001 to 2100"), ("again", "a repeat, seeds 8001 to 8100"), ("first", "the first search, smallest step size 0.1; seeds 2001 to 2100")):
        print(f"   {title}")
        runs = {arm: load(f"{name}-{arm}") for arm in ("gate-last", "gate-counts", "gate-replay")}
        share = {arm: np.array(run["late_share"]) for arm, run in runs.items()}
        bad = {arm: np.array(run["good"]) < 0 for arm, run in runs.items()}
        lost = {arm: np.array(run["checks"])[:, -1] == 0 for arm, run in runs.items()}
        for arm, run in runs.items():
            m, a, b = spread(share[arm], mean)
            print(f"     {arm:12s} step {run['alpha']}, explore {run['epsilon']}: {m:.3f} [{a:.3f}, {b:.3f}]   never good {count(bad[arm].sum(), 100)}"
                  f"   best walk never arrives at the last check: {lost[arm].sum()}")
        for two in ("gate-last", "gate-replay"):
            m, a, b = spread(share["gate-counts"] - share[two], mean)
            print(f"     gate-counts minus {two}: {m:.3f} [{a:.3f}, {b:.3f}]")
            for text_, rows in (("never good", bad), ("never arrives", lost)):
                one, other, p = paired(rows["gate-counts"], rows[two])
                print(f"       {text_}: only with counts {one}, only with {two} {other}, exact paired p = {p:.3f}")
    print("   settings tried at the gate, mean share of 20 tuning runs, the best three of 18:")
    for arm in ("gate-last", "gate-counts", "gate-replay"):
        rows = sorted(choose(arm)[1], key=lambda r: -r[3])[:3]
        print(f"     {arm:12s} " + "; ".join(f"step {r[0][0]}, explore {r[0][1]}: {r[3]:.3f}" for r in rows))

    print("\n3. A pilot: the hedge gives way with chance 0.7, the left way is best. 20 runs of 6,000 steps")
    for arm in ("often-last", "often-counts"):
        run = load("maze-" + arm)
        bad = np.array(run["good"]) < 0
        print(f"   {arm:12s} mean share {np.mean(run['late_share']):.3f}, never good {bad.sum()} of 20; "
              f"pushes at the hedge in those runs: {sorted(np.array(run['pushes'])[bad].tolist())}")


if __name__ == "__main__":
    what, arms = sys.argv[1], sys.argv[2:]
    if what == "report":
        report()
        sys.exit()
    if what == "fine":                                      # good: at least 95% of the best at 41 checks in a row, 400 steps
        out, best, seeds = {}, plan(SHUT)[0][S], range(2001, 2101)
        for source in ("last", "replay"):
            checks, first, _ = learn(source, 50, np.full(100, 0.1), np.full(100, 0.1), seeds, 4000, check=10)
            out[source] = dict(first=first.tolist(), good=good_step(checks, best, 10, 41).tolist())
        save("maze-fine", out)
        sys.exit()
    for arm in arms or ["none-0", "last-5", "replay-5"]:
        if what in ("tune", "small"):                       # nine settings x 20 runs in one batch
            alpha, epsilon = np.repeat(np.array(SETTINGS if what == "tune" else SMALL), 20, 0).T
            out = run_arm(arm, alpha, epsilon, list(range(100, 120)) * 9, 5000)
            del out["checks"]
            save(f"{what}-{arm}", out)
        elif what in ("final", "again"):
            (alpha, epsilon), _ = choose(arm)
            seeds = range(2001, 2101) if what == "final" else range(8001, 8101)
            out = run_arm(arm, [alpha] * 100, [epsilon] * 100, seeds, 10000)
            save(("maze-" if what == "final" else "again-") + arm, out | dict(alpha=alpha, epsilon=epsilon))
        elif what == "slower":                              # a check after a review: 0.1 was the smallest step size tried
            epsilon = choose(arm)[0][1]
            out = run_arm(arm, [0.01] * 100, [epsilon] * 100, range(2001, 2101), 10000)
            save(f"slower-{arm}", out | dict(alpha=0.01, epsilon=epsilon))
        elif what == "often":                               # the pilot with a hedge that gives way 7 times in 10
            out = run_arm(arm, [0.1] * 20, [0.1] * 20, range(100, 120), 6000)
            save(f"maze-{arm}", out | dict(alpha=0.1, epsilon=0.1))
        else:
            out = run_arm(arm, [0.1] * 10, [0.1] * 10, range(10), 3000)
        print(arm, "never good:", sum(g < 0 for g in out["good"]), "of", len(out["good"]), "| seconds", out["seconds"], flush=True)
