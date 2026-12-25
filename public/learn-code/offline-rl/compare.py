"""All network runs of the lesson. Settings, seeds and steps are fixed in this file.

    python compare.py tune mixed 100 102        tuning notebooks 100, 101, 102: five steps, three dials
    python compare.py refine mixed 100 102      settings next to the winner (after `choose`)
    python compare.py choose                    reads runs/tune-*, writes runs/chosen.json
    python compare.py chosen mixed 2000 2009    final notebooks: chosen settings, and other gates and penalties
    python compare.py long mixed 2000 2004      values after 500 to 20,000 updates
    python compare.py final mixed 2000 2002     30 policies for each notebook, with fitted Q evaluation
    python compare.py old mixed 1000 1009       the chosen settings on the notebooks of the first search
    python compare.py report                    tables from the saved runs, without training

Every run is saved in runs/ with its policy. Scores come from the exact model of the world:
a real user of a notebook has no such score."""
import glob
import json
import math
import sys
import time

import numpy as np
import torch

import many_runs
from cql import SCALE, STATES_IN, network
from make_notebooks import best_trips, count_table, make_notebook
from sail_cart import GAMMA, P, R, SAILS, START, STATES, always, score, start_value, values_of

HOURS, UPDATES = 2000, 2000
ARMS = ("clone", "best trips", "plain", "allowed", "cql")
# the method's own dial; positions 1, 3 and 5 are tried with every step, the others only beside a winner
LADDER = {"clone": (250, 500, 700, 1000, 1400, 2000, 4000),        # updates before it stops
          "best trips": (0.75, 0.5, 0.4, 0.3, 0.2, 0.1, 0.05),     # share of trips it keeps
          "plain": (0.003, 0.01, 0.02, 0.03, 0.06, 0.1, 0.3),      # kappa, the rate of the slow copy
          "allowed": (0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.8),        # min_share
          "cql": (0.005, 0.02, 0.05, 0.1, 0.2, 0.5, 2.0)}          # c_cql
DIALS = {arm: ladder[1::2] for arm, ladder in LADDER.items()}
STEPS, OUTSIDE = (3e-5, 1e-4, 3e-4, 1e-3, 3e-3), {3e-5: 1e-5, 3e-3: 1e-2}
KAPPAS = (0.03, 0.01, 0.1)                    # slow copy of allowed and CQL: 0.03 first, the others beside a winner
CHOICE_STEPS = (1e-4, 1e-3)                   # section 9: 30 policies for each notebook
FIRST = {"plain": (1e-3, 0.003, None), "allowed": (1e-3, 0.2, 0.03), "cql": (1e-3, 0.1, 0.03)}    # mixed, first search (steps 0.001 and 0.003 only)
LIMIT, FEW = 0.05, 5                          # the rule: rare share at most 5%, rare = fewer than five tries
NAMES = ("random", "careful", "mixed", "master")


def slow(arm):
    return 0.03 if arm in ("allowed", "cql") else None


def grid(arm, steps=STEPS):
    """Written order of the settings (step, dial, slow copy); the first one wins a tie."""
    return [(lr, dial, slow(arm)) for dial in DIALS[arm] for lr in steps]


def beside(arm, best):
    """Stage 2: the dial's two neighbours, other slow copies, and one more step if the best step is an end."""
    lr, dial, kappa = best
    ladder, at = LADDER[arm], LADDER[arm].index(dial)
    more = [(lr, ladder[at - 1], kappa), (lr, ladder[at + 1], kappa)]
    if arm in ("allowed", "cql"):
        more += [(lr, dial, k) for k in KAPPAS[1:]]
    if lr in OUTSIDE:
        more += [(OUTSIDE[lr], d, kappa) for d in DIALS[arm]]
    return more


def tables_of(book, keep=None):
    return [torch.tensor(x, dtype=torch.float32) for x in count_table(book, keep)]


def stack(list_of_tables):
    return [torch.stack(t) for t in zip(*list_of_tables)]


def measure(name, arm, setting, seed, N, Q, allowed=None):
    """Everything that is reported about one run. Q: outputs for the 40 states (a clone's are not values)."""
    Q = Q.numpy().astype(float)
    shown = Q if allowed is None else np.where(allowed, Q, -np.inf)
    sails = shown.argmax(1)
    policy = always(sails)
    tries = np.take_along_axis(N, sails[:, None], 1)[:, 0]
    move = np.einsum("sa,sat->st", policy, P)
    visits = np.linalg.solve(np.eye(STATES) - GAMMA * move.T, START)
    visits, hours = visits / visits.sum(), N.sum(1) / N.sum()
    row = dict(name=name, arm=arm, lr=setting[0], dial=setting[1], kappa=setting[2], seed=seed, sails=sails.tolist(),
               value=start_value(policy), score=score(policy),
               untried=float(visits[tries == 0].sum()), rare=float(visits[(tries > 0) & (tries < FEW)].sum()),
               rare_share=float(hours[tries < FEW].sum()), agree=float(hours[sails == N.argmax(1)].sum()))
    if allowed is not None:
        row.update(one_open=float(hours[allowed.sum(1) == 1].sum()))
    if arm not in ("clone", "best trips"):
        error = SCALE * Q - values_of(policy, P, R)[0]
        level = float(hours @ error[np.arange(STATES), sails])
        row.update(promise=float(SCALE * START @ shown.max(1)), level=level, added=level - float(hours @ error.mean(1)))
    return row


def train_all(name, seeds, jobs, updates=UPDATES, marks=()):
    """jobs: list of (arm, (step, dial, slow copy)). Returns one row for each job and seed."""
    books = {s: make_notebook(name, HOURS, s) for s in seeds}
    full = {s: tables_of(books[s]) for s in seeds}
    counts = {s: full[s][0].numpy() for s in seeds}
    gate = {}
    if any(arm == "allowed" for arm, _ in jobs):                   # the clone that opens and closes the gate
        out, _ = many_runs.train("clone", stack([full[s] for s in seeds]), [s + 7000 for s in seeds], 1e-3, 2000)
        gate = dict(zip(seeds, torch.softmax(out, 2)))
    rows = []
    for arm in ARMS:
        runs = [(setting, s) for a, setting in jobs if a == arm for s in seeds]
        if not runs:
            continue
        lr, dial, kappa, ids = [[x[0][i] for x in runs] for i in range(3)] + [[x[1] for x in runs]]
        allowed, steps, extra = None, updates, {}
        tables = stack([full[s] for s in ids])
        if arm == "clone":
            steps, extra = int(max(dial)), dict(stop=dial)
        elif arm == "best trips":
            tables = stack([tables_of(books[s], best_trips(books[s], d)) for d, s in zip(dial, ids)])
        elif arm == "plain":
            extra = dict(kappa=dial)
        elif arm == "allowed":
            chances = torch.stack([gate[s] for s in ids])
            allowed = chances >= torch.tensor(dial).reshape(-1, 1, 1) * chances.max(2, keepdim=True).values
            extra = dict(kappa=kappa, allowed=allowed)
        else:
            extra = dict(kappa=kappa, c_cql=dial)
        kind = "clone" if arm in ("clone", "best trips") else "values"
        end, saved = many_runs.train(kind, tables, ids, lr, steps, marks=marks, **extra)
        for mark, out in (saved or {updates: end}).items():
            for i, (setting, s) in enumerate(runs):
                row = measure(name, arm, setting, s, counts[s], out[i], None if allowed is None else allowed[i].numpy())
                rows.append(dict(row, updates=mark) if marks else row)
    return rows, full


def add_evaluation(rows, full, updates=UPDATES, marks=()):
    """Fitted Q evaluation: value every policy with the notebook alone."""
    tables = stack([full[r["seed"]] for r in rows])
    policy = torch.tensor(np.stack([always(r["sails"]) for r in rows]), dtype=torch.float32)
    out, saved = many_runs.train("evaluate", tables, [r["seed"] + 500 for r in rows], 1e-3, updates, kappa=0.03, policy=policy, marks=marks)
    start = torch.tensor(START, dtype=torch.float32)
    for name, values in [("fitted", out)] + [(f"fitted_{mark}", saved[mark]) for mark in marks]:
        for row, value in zip(rows, SCALE * ((policy * values).sum(2) @ start)):
            row[name] = float(value)


# ------------------------------------------------------------------ summaries

def middle_mean(x):
    """Mean of the middle half (IQM); the runs at the edges count in part."""
    x = np.sort(np.asarray(x, float), axis=-1)
    n = x.shape[-1]
    weight = np.clip(np.minimum(np.arange(1, n + 1), 0.75 * n) - np.maximum(np.arange(n), 0.25 * n), 0, None)
    return x @ weight / (0.5 * n)


def interval(x, summary=middle_mean, draws=10000):
    """Summary with a 95% bootstrap interval over runs."""
    x = np.asarray(x, float)
    again = summary(x[np.random.default_rng(0).integers(len(x), size=(draws, len(x)))])
    return float(summary(x)), *(float(v) for v in np.quantile(again, [0.025, 0.975]))


def text(x):
    return "{:.1f} ({:.1f} to {:.1f})".format(*interval(x))


def exact(k, n):
    """k of n with the exact 95% interval of its rate (Clopper and Pearson), in percent."""
    def tail(p, low):
        ks = range(k, n + 1) if low else range(k + 1)
        return sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in ks)
    ends = []
    for low in (True, False):
        a, b = 0.0, 1.0
        for _ in range(50):
            mid = (a + b) / 2
            a, b = (mid, b) if (tail(mid, low) < 0.025) == low else (a, mid)
        ends.append(a)
    return f"{k} of {n} ({0 if k == 0 else 100 * ends[0]:.0f} to {100 if k == n else 100 * ends[1]:.0f}%)"


def load(pattern):
    rows = [row for file in sorted(glob.glob(f"runs/{pattern}.json")) for row in json.load(open(file))]
    for row in rows:
        row.setdefault("kappa", slow(row["arm"]))              # the first files did not name the fixed 0.03
    return rows


def setting_of(row):
    return row["lr"], row["dial"], row["kappa"]


def scores_of(rows, arm, setting):
    return np.array([r["score"] for r in rows_of(rows, arm, setting)])


def rows_of(rows, arm, setting):
    return sorted((r for r in rows if r["arm"] == arm and setting_of(r) == tuple(setting)), key=lambda r: r["seed"])


def winner(rows, arm, settings):
    """Highest mean score; a tie goes to the setting that comes first by dial, step and slow copy."""
    order = sorted(set(settings), key=lambda s: (LADDER[arm].index(s[1]), s[0], KAPPAS.index(s[2]) if s[2] else 0))
    means = [np.mean(scores_of(rows, arm, s)) for s in order]
    return next(s for s, m in zip(order, means) if m > max(means) - 1e-6), list(zip(order, means))


def choose():
    """Mean score over the tuning notebooks, first on the grid, then with the settings beside its winner."""
    chosen = {}
    for name in NAMES:
        for arm in ARMS:
            rows = [r for r in load(f"tune-{name}-*") if r["arm"] == arm]
            best, table = winner(rows, arm, grid(arm))
            more = beside(arm, best)
            if all(len(scores_of(rows, arm, s)) == 6 for s in more):
                best, table = winner(rows, arm, grid(arm) + more)
                state = "chosen"
            else:
                state = "stage 1"
            top = max(m for _, m in table)
            tied = [s for s, m in table if m > top - 1e-6]
            ends = []
            for i, word in enumerate(("step", "dial", "slow copy")):
                tried = {s[i] for s, _ in table}
                if best[i] is not None and len(tried) > 1 and any({s[i] for s in tied} == {end(tried)} for end in (min, max)):
                    ends.append(word)
            chosen.setdefault(name, {})[arm] = best
            print(f"{name:8s}{arm:11s}{state} {best}, mean {top:.1f}, {len(table)} settings, tied {len(tied)}{', at an end: ' + ' and '.join(ends) if ends else ''} | "
                  + " ".join(f"{s[0]:g}/{s[1]:g}{'/' + format(s[2], 'g') if s[2] else ''}: {m:.1f}" for s, m in table))
    json.dump(chosen, open("runs/chosen.json", "w"))


def rule_table(rows, judge="fitted"):
    """Choosing one of the 30 policies of each notebook without a trip."""
    first = {arm: i for i, arm in enumerate(ARMS)}
    lost, removed, place = {}, [], []
    for seed in sorted({r["seed"] for r in rows}):
        mine = sorted((r for r in rows if r["seed"] == seed), key=lambda r: (first[r["arm"]], grid(r["arm"], CHOICE_STEPS).index(setting_of(r))))
        assert len(mine) == 30
        best = max(r["score"] for r in mine)
        clone = next(r for r in mine if r["arm"] == "clone" and (r["lr"], r["dial"]) == (1e-3, 2000))
        trips = next(r for r in mine if r["arm"] == "best trips" and (r["lr"], r["dial"]) == (1e-3, 0.3))
        valued = [r for r in mine if "promise" in r]
        pick = {"best by true score": best,
                "any setting (mean)": np.mean([r["score"] for r in mine]),
                "highest promise": max(valued, key=lambda r: r["promise"])["score"],
                "highest fitted value": max(mine, key=lambda r: r[judge])["score"],
                "always the clone": clone["score"], "always the best 30% of trips": trips["score"]}
        for limit in (LIMIT, 0.02, 0.1, 0.2):
            left = [r for r in mine if r["rare_share"] <= limit]
            pick[f"rare share at most {limit:.0%}, then fitted"] = (max(left, key=lambda r: r[judge]) if left else clone)["score"]
            if limit == LIMIT:
                removed.append(30 - len(left))
                place.append(any(r["score"] > best - 1e-6 for r in left))
        for key, value in pick.items():
            lost.setdefault(key, []).append((value, best - value))
    return lost, removed, place


def gap(rows):
    return [r["promise"] - r["value"] for r in rows]


def report():
    chosen = json.load(open("runs/chosen.json"))
    print("Fresh final notebooks. (a to b) is a 95% interval over notebooks. Score: mean of the middle half.")
    print("Every setting was chosen with exact scores on tuning notebooks; a real user has none.")
    with torch.no_grad():
        untrained = [score(always(network(seed)(STATES_IN).argmax(1).numpy())) for seed in range(2000, 2020)]
    print(f"Without any training, the same 20 starting networks: score {text(untrained)}, lowest {min(untrained):.0f}, highest {max(untrained):.0f}")
    for title, pattern in (("", "chosen"), ("old notebooks, ", "old")):
        for name in NAMES:
            final = load(f"{pattern}-{name}-*")
            got = {arm: rows_of(final, arm, chosen[name][arm]) for arm in ARMS}
            print(f"\n{title}{name}: {len(got['clone'])} notebooks")
            for arm in ARMS:
                x = np.array([r["score"] for r in got[arm]])
                line = f"  {arm:11s}{str(tuple(s for s in chosen[name][arm] if s)):22s} score {text(x)}, lowest {x.min():.0f}, highest {x.max():.0f}"
                for other in ("clone", "best trips"):
                    if arm != other:
                        base = np.array([r["score"] for r in got[other]])
                        same = sum(a["sails"] == b["sails"] for a, b in zip(got[arm], got[other]))
                        line += f"\n      minus {other}: {text(x - base)}, over 10 below in {exact(int((x < base - 10).sum()), len(x))}, same policy in {same}"
                line += f"\n      visited hours, mean: untried sail {100 * np.mean([r['untried'] for r in got[arm]]):.0f}%, rarely tried {100 * np.mean([r['rare'] for r in got[arm]]):.0f}%"
                if "promise" in got[arm][0]:
                    line += (f"\n      promise minus true value {text(gap(got[arm]))}; promise above 0.25 in {exact(sum(r['promise'] > 0.25 for r in got[arm]), len(x))}, "
                             f"highest promise {max(r['promise'] for r in got[arm]):.1f}")
                print(line)
            s = {a: np.array([r["score"] for r in got[a]]) for a in ARMS}
            print("  " + "; ".join(f"{a} minus {b}: {text(s[a] - s[b])}" for a, b in (("allowed", "cql"), ("allowed", "plain"), ("cql", "plain"))))

    print("\nThe first search (steps 0.001 and 0.003 only) on the same fresh mixed notebooks")
    final = load("chosen-mixed-*")
    base = scores_of(final, "clone", chosen["mixed"]["clone"])
    for arm, setting in FIRST.items():
        x, rows = scores_of(final, arm, setting), rows_of(final, arm, setting)
        print(f"  {arm:8s}score {text(x)}, minus clone {text(x - base)}, over 10 below in {exact(int((x < base - 10).sum()), len(x))}, "
              f"now minus then {text(scores_of(final, arm, chosen['mixed'][arm]) - x)}, promise minus true {text(gap(rows))}, "
              f"untried {100 * np.mean([r['untried'] for r in rows]):.0f}%, rarely tried {100 * np.mean([r['rare'] for r in rows]):.0f}%")

    print("\nHow much care, at the chosen step and slow copy. Same: share of logged hours with the commonest sail (mean)")
    for name, arm in (("mixed", "cql"), ("mixed", "allowed"), ("careful", "allowed")):
        final = load(f"chosen-{name}-*")
        base = scores_of(final, "clone", chosen[name]["clone"])
        lr, own, kappa = chosen[name][arm]
        for dial in sorted({*DIALS[arm], own}):
            rows = rows_of(final, arm, (lr, dial, kappa))
            x = np.array([r["score"] for r in rows])
            line = (f"  {name} {arm} {dial}: score {text(x)}, minus clone {text(x - base)}, over 10 below in {exact(int((x < base - 10).sum()), len(x))}, "
                    f"promise minus true {text(gap(rows))}, above 0.25 in {exact(sum(r['promise'] > 0.25 for r in rows), len(x))}, same {100 * np.mean([r['agree'] for r in rows]):.0f}%")
            print(line + (f", one sail allowed in {100 * np.mean([r['one_open'] for r in rows]):.1f}% of logged hours" if arm == "allowed" else ""))

    print("\nLength of training: mixed notebooks")
    rows = load("long-*")
    for arm in ("plain", "allowed", "cql"):
        for mark in MARKS:
            x = sorted((r for r in rows if r["arm"] == arm and r["updates"] == mark), key=lambda r: r["seed"])
            if x:
                y = np.array([r["score"] for r in x])
                print(f"  {arm:8s}{mark:6d} updates: score {text(y)}, over 10 below the clone in {exact(int((y < base_of(chosen, x) - 10).sum()), len(y))}, "
                      f"untried {100 * np.mean([r['untried'] for r in x]):.0f}%, rarely tried {100 * np.mean([r['rare'] for r in x]):.0f}%, promise minus true {text(gap(x))}, highest promise {max(r['promise'] for r in x):,.1f}, above 0.25 in {exact(sum(r['promise'] > 0.25 for r in x), len(x))}")

    print("\nChoosing one of 30 policies without a trip")
    alarmed = {}
    for name in ("random", "careful", "mixed"):
        final = load(f"final-{name}-*")
        lost, removed, place = rule_table(final)
        print(f"{name}: {len(removed)} notebooks. The 5% rule removed {min(removed)} to {max(removed)} policies (median {np.median(removed):.0f}); "
              f"no policy passed in {sum(k == 30 for k in removed)}; a best policy was still there in {exact(sum(place), len(place))}")
        rule = np.array(lost["rare share at most 5%, then fitted"])[:, 0]
        for key, pairs in lost.items():
            pairs = np.array(pairs)
            print(f"  {key:40s} score {text(pairs[:, 0])}, lost {text(pairs[:, 1])}")
        for other in ("always the clone", "always the best 30% of trips"):
            print(f"  the 5% rule minus {other}: {text(rule - np.array(lost[other])[:, 0])}")
        for judge in ("fitted_500", "fitted_1000", "fitted", "fitted_4000"):
            some = [r for r in final if judge in r]
            if some:
                table, _, _ = rule_table(some, judge)
                a, b = (np.array(table[k])[:, 1] for k in ("highest fitted value", "rare share at most 5%, then fitted"))
                print(f"  judge trained for {judge[7:] or 2000} updates, {len(a)} notebooks: fitted value alone lost {text(a)}, after the drop {text(b)}")
        clone = {r["seed"]: r["score"] for r in final if r["arm"] == "clone" and (r["lr"], r["dial"]) == (1e-3, 2000)}
        for arm in ("plain", "allowed", "cql"):
            for dial in DIALS[arm]:
                for lr in CHOICE_STEPS:
                    rows = rows_of(final, arm, (lr, dial, slow(arm)))
                    up = [r["score"] - clone[r["seed"]] for r in rows if r["promise"] > 0.25]
                    alarmed.setdefault(arm, []).extend(up)
                    if up:
                        print(f"  alarm: {arm} {lr:g}/{dial:g} promises above 0.25 in {len(up)} of {len(rows)}; score minus clone from {min(up):.0f} to {max(up):.0f}, "
                              f"over 10 below in {sum(u < -10 for u in up)}, over 10 above in {sum(u > 10 for u in up)}; highest promise {max(r['promise'] for r in rows):,.1f}")
    for arm, up in alarmed.items():
        print(f"alarms in all, {arm}: {len(up)}; the policy is over 10 below its clone in {sum(u < -10 for u in up)}, within 10 in {sum(abs(u) <= 10 for u in up)}, over 10 above in {sum(u > 10 for u in up)}")


def base_of(chosen, rows):
    """Score of the chosen clone on the notebooks of these rows."""
    clone = {r["seed"]: r["score"] for r in rows_of(load("chosen-mixed-*"), "clone", chosen["mixed"]["clone"])}
    return np.array([clone[r["seed"]] for r in rows])


def jobs_for(what, name):
    if what in ("tune", "final"):
        return [(arm, s) for arm in ARMS for s in grid(arm, STEPS if what == "tune" else CHOICE_STEPS)]
    best = {arm: tuple(s) for arm, s in json.load(open("runs/chosen.json"))[name].items()}
    if what == "refine":
        return [(arm, s) for arm in ARMS for s in beside(arm, best[arm])]
    if what == "long":
        return [(arm, best[arm]) for arm in ("plain", "allowed", "cql")]
    jobs = list(best.items())
    if what == "chosen" and name in ("careful", "mixed"):
        jobs += [("allowed", (best["allowed"][0], d, best["allowed"][2])) for d in DIALS["allowed"]]
    if what == "chosen" and name == "mixed":
        jobs += [("cql", (best["cql"][0], d, best["cql"][2])) for d in DIALS["cql"]] + list(FIRST.items())
    return list(dict.fromkeys(jobs))


MARKS = (500, 1000, 2000, 5000, 10000, 20000)

if __name__ == "__main__":
    what, began = sys.argv[1], time.time()
    if what == "choose":
        choose()
    elif what == "report":
        report()
    else:                                                         # "old": the chosen settings on the first final notebooks
        name, seeds = sys.argv[2], list(range(int(sys.argv[3]), int(sys.argv[4]) + 1))
        jobs = jobs_for(what, name)
        if what in ("tune", "refine"):                            # nothing is trained twice
            have = {(r["arm"], setting_of(r)) for r in load(f"tune-{name}-{seeds[0]}*")}
            jobs = [j for j in jobs if j not in have]
        rows, full = train_all(name, seeds, jobs, MARKS[-1], MARKS) if what == "long" else train_all(name, seeds, jobs)
        if what == "final":
            more = name == "mixed" and seeds[-1] < 2010           # ten notebooks: the judge for twice as long
            add_evaluation(rows, full, 4000 if more else 2000, (500, 1000, 2000) if more else (500, 1000))
            for row in rows:
                if more:
                    row["fitted_4000"], row["fitted"] = row["fitted"], row.pop("fitted_2000")
        label, end = ("tune", {"tune": "-steps", "refine": "-beside"}[what]) if what in ("tune", "refine") else (what, "")
        json.dump(rows, open(f"runs/{label}-{name}-{seeds[0]}{end}.json", "w"))
        print(f"{what} {name} seeds {seeds[0]} to {seeds[-1]}: {len(rows)} rows, {time.time() - began:.0f} s")
