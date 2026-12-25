"""All runs of the lesson.

python compare.py tune <notebook> <seed> <step size> [updates] [network,network]
                                           prediction loss on fresh pages after 300, 600, ... updates
python compare.py choose                   one setting per arm, written to runs/settings.json
python compare.py run <notebook> <seed>    one fresh notebook, all arms of that notebook
python compare.py report                   the tables of the lesson, from the saved runs
python compare.py look <notebook> <seed> <step size> <updates> [network] [training seed]
                                           one network with a setting of your choice, printed and not saved
python compare.py others                   the looks at other settings after the final runs, from runs/after-the-finals
"""
import glob, json, sys, time
import numpy as np

ARMS = {  # name: (sees past steps, gets the number, keeps the best tenth of the pages)
    "clone": (False, False, False),
    "best-trips clone": (False, False, True),
    "number network": (False, True, False),
    "sequence clone": (True, False, False),
    "transformer": (True, True, False),
    "best-trips sequence clone": (True, False, True),
    "present-only transformer": (True, True, False),     # the transformer with one half-hour in its input at a time
}
PLAN = {  # notebook: (arms, number asked for)
    "steady-whole": (["clone", "best-trips clone", "number network", "transformer"], 21),
    "lucky-whole": (["clone", "best-trips clone", "number network", "transformer"], 30),
    "few-lucky": (["number network", "transformer"], 30),
    "steady-halves": (["number network", "transformer"], 12),
    "poster": (["clone", "number network", "sequence clone", "transformer", "best-trips sequence clone", "present-only transformer"], 21),
}
STEPS, UPDATES = [1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2], [300, 600, 1200, 2400, 4800]   # 0.03: only for networks that chose 0.01; 0.0001 and 4800: looked at, never chosen
TUNE = {"steady-whole": ["clone", "best-trips clone", "number network", "transformer"],
        "poster": ["clone", "number network", "sequence clone", "transformer", "best-trips sequence clone"]}
ASKS = [0, 3, 6, 9, 12, 15, 18, 21, 24, 30, 60]
PAGES = 300


def build(arm, seed):
    import torch
    from networks import DecisionTransformer, NowNetwork
    torch.manual_seed(seed)
    past, number, _ = ARMS[arm]
    if arm == "present-only transformer": return DecisionTransformer(number, sees_past=False)
    return DecisionTransformer(number) if past else NowNetwork(number)


def tune(name, seed, lr, most=2400, arms=None):
    from networks import best_tenth, loss_on, make_notebook, tensors, train
    import torch
    book, fresh = make_notebook(name, PAGES, seed), make_notebook(name, PAGES, seed + 50000)
    rows, start = [], time.process_time()
    for arm in arms or TUNE[name]:
        best = ARMS[arm][2]
        pages, judge = (best_tenth(book), tensors(best_tenth(fresh))) if best else (book, tensors(fresh))
        def look(network, at):
            with torch.no_grad(): rows.append(dict(arm=arm, lr=lr, updates=at, loss=loss_on(network, judge).item()))
        train(build(arm, seed), pages, seed, lr, most, at={u: (lambda net, u=u: look(net, u)) for u in UPDATES if u <= most})
    save(f"runs/tune-{name}-{seed}-{lr:g}{'' if most == 2400 else f'-{most}'}.json", dict(notebook=name, seed=seed, seconds=time.process_time() - start, rows=rows))


def choose():
    cells = {}
    for f in sorted(glob.glob("runs/tune-*.json")):
        d = json.load(open(f))
        for r in d["rows"]: cells.setdefault((r["arm"], r["lr"], r["updates"]), {})[d["notebook"], d["seed"]] = r["loss"]
    chosen = {}
    for arm in ARMS:
        if arm == "present-only transformer": chosen[arm] = chosen["transformer"]; continue
        need = 3 * sum(arm in arms for arms in TUNE.values())
        table = {(lr, u): float(np.mean(list(cells[arm, lr, u].values()))) for lr in STEPS for u in UPDATES if len(cells.get((arm, lr, u), {})) == need}
        lr, updates = min((c for c in table if c[1] <= 2400 and c[0] > 1e-4), key=table.get); chosen[arm] = dict(lr=lr, updates=updates)
        print(f"\n{arm}: step {lr:g}, {updates} updates, loss {table[lr, updates]:.4f}\n  step    " + "".join(f"{u:>8d}" for u in UPDATES))
        for step in STEPS:
            if any((step, u) in table for u in UPDATES): print(f"  {step:<8g}" + "".join(f"{table[step, u]:8.4f}" if (step, u) in table else "       -" for u in UPDATES))
    save("runs/settings.json", chosen)


def run(name, seed):
    from networks import act, best_tenth, loss_on, make_notebook, tensors, train
    settings, start = json.load(open("runs/settings.json")), time.process_time()
    book, fresh = make_notebook(name, PAGES, seed), make_notebook(name, PAGES, seed + 50000)
    total = book["coins"].sum(1)
    often = [int(g) for g in np.unique(total) if (total == g).sum() >= 5]
    arms, planned = PLAN[name]
    ask, top = planned if name == "few-lucky" else max(often), int(total.max())
    out = dict(notebook=name, seed=seed, mean=float(total.mean()), highest=top, highest_on_five=max(often), asked=ask,
               pages_with_asked=int((total == ask).sum()), lucky_pages=int((total >= 30).sum()), pages_by_number={str(int(g)): int((total == g).sum()) for g in np.unique(total)}, arms={})
    for arm in arms:
        network, begin = build(arm, seed), time.process_time()
        untrained = float(act(network, [ask], name)[0][0])
        train(network, best_tenth(book) if ARMS[arm][2] else book, seed, **settings[arm])
        asks = [ask, top] + ASKS if ARMS[arm][1] else [ask]
        got, did, *_ = act(network, asks, name)
        out["arms"][arm] = dict(received=float(got[0]), did=did[0], untrained=untrained, seconds=time.process_time() - begin)
        if ARMS[arm][1]:
            out["arms"][arm].update(received_top=float(got[1]), curve=[float(x) for x in got[2:]], curve_did=did[2:])
    if name == "lucky-whole":      # other shares of best pages, for information
        for share in (.05, .2, .4):
            network = build("best-trips clone", seed)
            keep = np.argsort(-total, kind="stable")[: int(round(share * PAGES))]
            train(network, {k: book[k][keep] for k in ("place", "action", "coins", "shown")}, seed, **settings["best-trips clone"])
            out.setdefault("other_shares", {})[str(share)] = float(act(network, [0], name)[0][0])
    out["seconds"] = time.process_time() - start
    save(f"runs/{name}-{seed}.json", out)


def save(path, data):
    import os
    with open(path + ".part", "w", newline="\n") as f: json.dump(data, f, indent=1)
    os.replace(path + ".part", path)


def iqm(x):
    """Mean of the middle half; the outer values count in part when the number of runs is not a multiple of 4."""
    x, n = np.sort(np.asarray(x, float)), len(x)
    left = np.clip(np.arange(1, n + 1) - n / 4, 0, 1); right = np.clip(n - n / 4 - np.arange(n), 0, 1)
    w = np.minimum(left, right)
    return float((w * x).sum() / w.sum())


def interval(x, draws=10000):
    rng, x = np.random.default_rng(0), np.asarray(x, float)
    return np.percentile([iqm(x[rng.integers(0, len(x), len(x))]) for _ in range(draws)], [2.5, 97.5])


def exact(k, n):
    """95% Clopper-Pearson interval for k of n, by bisection."""
    from math import comb
    def upper_tail(p): return sum(comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(k, n + 1))
    def lower_tail(p): return sum(comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(0, k + 1))
    def solve(f, rising):
        a, b = 0.0, 1.0
        for _ in range(60):
            m = (a + b) / 2
            if (f(m) < .025) == rising: a = m
            else: b = m
        return a
    return (0.0 if k == 0 else solve(upper_tail, True)), (1.0 if k == n else solve(lower_tail, False))


def load(first=2):      # 2: seeds 2000 and up, the runs of the page; 1: the runs of the narrower search
    runs = {name: [json.load(open(f)) for f in sorted(glob.glob(f"runs/{name}-{first}*.json"))] for name in PLAN}
    return runs


def show(x):
    return " ".join(f"{v:.3g}" for v in x)


def look(name, seed, lr, updates, arm="transformer", draw=None):      # draw: another seed for the first weights and the batches; else the seed of the notebook
    from networks import act, best_tenth, loss_on, make_notebook, tensors, train
    import torch
    book, fresh = make_notebook(name, PAGES, seed), make_notebook(name, PAGES, seed + 50000)
    if ARMS[arm][2]: book, fresh = best_tenth(book), best_tenth(fresh)
    draw = seed if draw is None else int(draw)
    network = train(build(arm, draw), book, draw, lr, updates)
    with torch.no_grad(): loss = loss_on(network, tensors(fresh)).item()
    got, did, *_ = act(network, [30 if name in ("lucky-whole", "few-lucky") else 21] + ASKS, name)
    print(json.dumps(dict(notebook=name, seed=seed, network=arm, lr=lr, updates=updates, loss=loss, received=float(got[0]), did=did[0], curve=[float(x) for x in got[1:]])))


def others():
    data, runs = json.load(open("runs/after-the-finals/other-settings.json")), load()
    clone = [r["arms"]["clone"]["received"] for r in runs["lucky-whole"]]; best = [r["arms"]["best-trips clone"]["received"] for r in runs["lucky-whole"]]
    losses = {}
    for f in glob.glob("runs/tune-*.json"):
        for r in json.load(open(f))["rows"]:
            if r["arm"] == "transformer" and (r["lr"], r["updates"]) in ((3e-4, 1200), (1e-4, 2400)): losses.setdefault((r["lr"], r["updates"]), []).append(r["loss"])
    for r in data["transformer_loss_on_tuning_notebooks"]:
        if r["updates"] != 2400: losses.setdefault((r["lr"], r["updates"]), []).append(r["loss"])
    for r in data["transformer"]:
        if r["seed"] < 1000 and r["updates"] == 4800: losses.setdefault((r["lr"], 4800), []).append(r["loss"])
    print("Transformer. Lucky: asked 30, went to the Opera. Halves: asked 21, below 12. Few lucky pages: the notebooks with a page of 30.")
    for lr, updates in ((3e-4, 1200), (1e-4, 2400), (1e-4, 3000), (1e-4, 3600), (1e-4, 4200), (1e-4, 4800)):
        line = f"step {lr:g}, {updates} updates: loss {np.mean(losses[lr, updates]):.4f} on {len(losses[lr, updates])} notebooks"
        if updates == 1200:
            pick = lambda name: [dict(seed=r["seed"], lucky_pages=r["lucky_pages"], did=r["arms"]["transformer"]["did"], most=max(r["arms"]["transformer"]["curve"]),
                                      received=r["arms"]["transformer"]["curve"][ASKS.index(21)] if name in ("steady-halves", "poster") else r["arms"]["transformer"]["received"]) for r in runs[name]]
        else:
            pick = lambda name: [dict(r, most=r.get("most_over_all_numbers", max(r.get("curve", [0])))) for r in data["transformer"] if (r["notebook"], r["lr"], r["updates"]) == (name, lr, updates) and r["seed"] >= 2000]
        lucky, few, halves, poster = pick("lucky-whole"), [r for r in pick("few-lucky") if r["lucky_pages"]], pick("steady-halves"), pick("poster")
        if lucky:
            gap, ahead = [r["received"] - c for r, c in zip(lucky, clone)], [b - r["received"] for r, b in zip(lucky, best)]
            line += (f" | lucky {sum(reached(r['did']) for r in lucky)} of {len(lucky)}, minus clone {iqm(gap):.1f} ({interval(gap)[0]:.1f} to {interval(gap)[1]:.1f}), best-trips clone minus it {iqm(ahead):.1f} ({interval(ahead)[0]:.1f} to {interval(ahead)[1]:.1f})"
                     f" | halves {sum(r['received'] < 12 - 1e-6 for r in halves)} of {len(halves)}, most for any number {max(r['most'] for r in halves):.0f} | few lucky pages {sum(reached(r['did']) for r in few)} of {len(few)}"
                     + (f" | poster 21 in {sum(abs(r['received'] - 21) < 1e-6 for r in poster)} of {len(poster)}" if poster else " | poster not tried"))
        print(line)
    rows = json.load(open("runs/after-the-finals/other-draws.json"))["transformer"]; print("\nThe setting of the page, step 0.0003, 1200 updates, with another draw of the training")
    for k in sorted({r["training_seed"] - r["seed"] for r in rows}):
        a = [r for r in rows if r["training_seed"] - r["seed"] == k]; lucky, halves = [r for r in a if r["notebook"] == "lucky-whole"], [r for r in a if r["notebook"] == "steady-halves"]
        print(f"training seed = notebook seed + {k}: lucky {sum(reached(r['did']) for r in lucky)} of {len(lucky)} | halves {sum(r['received'] < 12 - 1e-6 for r in halves)} of {len(halves)}, most for any number {max(r['most_over_all_numbers'] for r in halves):.0f}")
    rows = data["best_trips_clone"]; print("\nBest-trips clone. Loss on 3 notebooks; lucky street: received 21")
    for lr, updates in sorted({(r["lr"], r["updates"]) for r in rows}):
        a = [r for r in rows if (r["lr"], r["updates"]) == (lr, updates)]; lucky = [r for r in a if r["notebook"] == "lucky-whole"]
        print(f"step {lr:g}, {updates} updates: loss {np.mean([r['loss'] for r in a if r['notebook'] == 'steady-whole']):.4f} | 21 in {sum(abs(r['received'] - 21) < 1e-6 for r in lucky)} of {len(lucky)}")


def reached(did):
    """Does this evening get to the Opera? (o: on, b: back)"""
    place = 0
    for a in did:
        place = min(2, max(0, place + (a == "o") - (a == "b")))
        if place == 2: return True
    return False


def report():
    runs = load()
    for name, rows in runs.items():
        if not rows: continue
        print(f"\n{name}: {len(rows)} notebooks, asked {sorted({r['asked'] for r in rows})}, highest logged {show(r['highest'] for r in rows)}")
        print("  pages with 30 or more:", show(r["lucky_pages"] for r in rows), "| pages with the asked number:", show(r["pages_with_asked"] for r in rows))
        for arm in PLAN[name][0]:
            got = [r["arms"][arm]["received"] for r in rows]
            line = f"  {arm:26s} received {show(got)} | IQM {iqm(got):.2f} mean {np.mean(got):.2f} untrained mean {np.mean([r['arms'][arm]['untrained'] for r in rows]):.1f}"
            print(line)
            if "clone" in rows[0]["arms"] and arm != "clone":
                gap = [a - r["arms"]["clone"]["received"] for a, r in zip(got, rows)]
                span = "all runs the same" if len({round(g, 6) for g in gap}) == 1 else "interval {:.2f} to {:.2f}".format(*interval(gap))
                fail, good = sum(g <= -3 + 1e-9 for g in gap), sum(g >= 3 - 1e-9 for g in gap)
                print(f"{'':28s} minus clone: IQM {iqm(gap):.2f}, {span}; 3 or more above in {good}, 3 or more below in {fail} of {len(gap)}")
        for arm in ("number network", "transformer"):
            print(f"  {arm:16s} asked", " ".join(f"{a:5d}" for a in ASKS))
            print(f"  {'':16s} mean ", " ".join(f"{np.mean([r['arms'][arm]['curve'][i] for r in rows]):5.1f}" for i in range(len(ASKS))))
            print(f"  {'':16s} least", " ".join(f"{min(r['arms'][arm]['curve'][i] for r in rows):5.1f}" for i in range(len(ASKS))))
            print(f"  {'':16s} most ", " ".join(f"{max(r['arms'][arm]['curve'][i] for r in rows):5.1f}" for i in range(len(ASKS))))
        same = sum(abs(r["arms"]["number network"]["received"] - r["arms"]["transformer"]["received"]) < 1e-6 for r in rows)
        print(f"  transformer and number network received the same in {same} of {len(rows)}")
        if name == "steady-halves":
            for arm in ("number network", "transformer"):
                for a in (15, 21, 30, 60):
                    k = sum(r["arms"][arm]["curve"][ASKS.index(a)] < 12 - 1e-6 for r in rows)
                    print(f"  {arm}, asked {a}: below 12 in {k} of {len(rows)}, above 12 in {sum(r['arms'][arm]['curve'][ASKS.index(a)] > 12 + 1e-6 for r in rows)}")
            top = [max(v for a, v in zip(ASKS, r["arms"]["number network"]["curve"]) if a > 12) for r in rows]
            print("  number network, most received over all numbers above 12:", show(top), "| transformer:", show(max(r["arms"]["transformer"]["curve"]) for r in rows))
        if name in ("lucky-whole", "few-lucky"):
            some = [r for r in rows if r["lucky_pages"]]
            for arm in ("number network", "transformer"):
                k = sum(r["arms"][arm]["did"].startswith("oo") for r in rows); lo, hi = exact(k, len(rows))
                gone = [reached(r["arms"][arm]["did"]) for r in rows]
                print("  {}, asked 30: went to the Opera in {} of {}, interval {:.0f} to {:.0f}%".format(arm, sum(gone), len(rows), *(100 * x for x in exact(sum(gone), len(rows)))),
                      "; among the {} notebooks with a page of 30: {}, interval {:.0f} to {:.0f}%".format(len(some), sum(g for g, r in zip(gone, rows) if r["lucky_pages"]), *(100 * x for x in exact(sum(g for g, r in zip(gone, rows) if r["lucky_pages"]), len(some)))) if len(some) < len(rows) else "", sep="")
                print(f"  {arm}, asked 30: walked straight to the Opera in {k} of {len(rows)}, interval {100 * lo:.0f} to {100 * hi:.0f}%"
                      + (f"; among the {len(some)} notebooks with a page of 30: {sum(r['arms'][arm]['did'].startswith('oo') for r in some)}" if len(some) < len(rows) else ""))
        if name == "lucky-whole":     # added after the first results
            gap = [r["arms"]["best-trips clone"]["received"] - r["arms"]["transformer"]["received"] for r in rows]
            print("  best-trips clone minus transformer: IQM {:.2f}, interval {:.2f} to {:.2f}".format(iqm(gap), *interval(gap)))
        if rows[0].get("other_shares"):
            for share in rows[0]["other_shares"]: print(f"  best-trips clone, share {share}: {show(r['other_shares'][share] for r in rows)}")
    print("\n10 of 10: exact 95% interval {:.0f} to {:.0f}%".format(*(100 * x for x in exact(10, 10))))
    print("processor minutes, fresh runs:", round(sum(r["seconds"] for rows in runs.values() for r in rows) / 60, 1),
          "| tuning:", round(sum(json.load(open(f))["seconds"] for f in glob.glob("runs/tune-*.json")) / 60, 1))


if __name__ == "__main__":
    what = sys.argv[1]
    if what == "tune": tune(sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), int((sys.argv[5:] or [2400])[0]), sys.argv[6].split(",") if len(sys.argv) > 6 else None)
    elif what == "run": run(sys.argv[2], int(sys.argv[3]))
    elif what == "look": look(sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]), *sys.argv[6:8])
    else: {"choose": choose, "report": report, "others": others}[what]()
