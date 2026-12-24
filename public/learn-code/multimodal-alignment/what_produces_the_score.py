"""Leave an input out and retrain; shuffle it in the finished model; average; guess from the question."""
import numpy as np
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression

from kitchen import COLUMNS, GOOD, HERE, SEEDS, Model, commonest, line, make_clips

QUESTIONS = [("Is the water running?", "water", 0.02), ("Is the handle open?", "handle", 0.02),
             ("Is there a fault? Half are", "fault", 0.5), ("Is there a fault? 5% are", "fault", 0.05)]
LIMITS = (0.2, 0.1)


def averaged(model, picture, sound):
    """Best score of the form (part from the picture) + (part from the sound) for this model."""
    n = len(picture)
    grid = model.score(np.repeat(picture, n), np.tile(sound, n)).reshape(n, n)
    return (grid.mean(1) + grid.mean(0) - grid.mean() > 0).astype(int)


def shuffled_inside(rng, groups):
    """A new order in which every row gets the row of a member of its own group."""
    order = np.arange(len(groups))
    for g in np.unique(groups):
        order[groups == g] = rng.permutation(order[groups == g])
    return order


def right(said, truth):
    return float((said == truth).mean())


if __name__ == "__main__":
    print("By hand: six clips, handle and water agree. Rule: yes if picture + sound is above 1.")
    v = np.array([0.9, 0.2, 0.8, 0.1, 1.1, 0.4])
    a = np.array([1.0, 0.1, 0.7, 0.3, 0.8, 0.0])
    truth = np.array([1, 0, 1, 0, 1, 0])
    for name, by in [("real pairs", 0), ("sound moved by one clip", 1), ("sound moved by two clips", 2)]:
        both, one = (v + np.roll(a, by) > 1).astype(int), (v > 0.5).astype(int)
        print(f"  {name:26s} sums {' '.join(f'{x:.1f}' for x in v + np.roll(a, by))}   right: both {(both == truth).sum()} of 6, picture rule {(one == truth).sum()} of 6")

    table, saved = {}, {}
    for title, truth_name, faults in QUESTIONS:
        for seed in SEEDS:
            rng = np.random.default_rng([seed, 6, int(1000 * faults)])
            train, test = make_clips(rng, 2000, faults), make_clips(rng, 1000, faults)
            v, a, y = test["picture"], test["sound"], test[truth_name]
            order = rng.permutation(1000)
            inside = shuffled_inside(rng, test["handle"])

            def put(name, value):
                table.setdefault((title, name), []).append(value)

            base = commonest(train[truth_name], 1000)
            put("commonest", right(base, y))
            keep = {"truth": y, "picture": v, "sound": a, "order": order, "inside": inside, "handle": test["handle"], "water": test["water"]}
            # The best any rule can do with these readings, for the fault question at the true noise and share.
            if truth_name == "fault":
                open_, runs = 1 / (1 + np.exp(-(v - 0.5) / GOOD ** 2)), 1 / (1 + np.exp(-(a - 0.5) / GOOD ** 2))
                differ, same = faults * (open_ * (1 - runs) + runs * (1 - open_)), (1 - faults) * (open_ * runs + (1 - open_) * (1 - runs))
                put("best possible", right((differ > same).astype(int), y))
            for kind in COLUMNS:
                model = Model(kind, train, truth_name)
                said, moved, near = model.answer(v, a), model.answer(v, a[order]), model.answer(v, a[inside])
                put((kind, "real"), right(said, y))
                put((kind, "shuffled"), right(moved, y))
                put((kind, "picture shuffled"), right(model.answer(v[order], a), y))
                put((kind, "changed"), float((moved != said).mean()))
                put((kind, "inside"), right(near, y))
                put((kind, "inside changed"), float((near != said).mean()))
                possible = test["water"][order] == test["handle"]
                put((kind, "agree"), right(moved[possible], y[possible]))
                put((kind, "contradict"), right(moved[~possible], y[~possible]))
                put((kind, "contradict share"), float((~possible).mean()))
                put((kind, "averaged"), right(averaged(model, v, a), y) if kind.startswith("both") else right(said, y))
                keep[kind + " said"], keep[kind + " shuffled"], keep[kind + " inside"] = said, moved, near
                if truth_name == "fault":
                    put((kind, "found"), float(said[y == 1].sum()))
                    put((kind, "false alarms"), float(said[y == 0].sum()))
                    put((kind, "faults"), float(y.sum()))
                    for limit in LIMITS:  # report a fault from a lower chance than 50%
                        report = model.score(v, a) > np.log(limit / (1 - limit))
                        put((kind, limit, "found"), float(report[y == 1].sum()))
                        put((kind, limit, "false alarms"), float(report[y == 0].sum()))
                        put((kind, limit, "real"), right(report.astype(int), y))
            for name, values in keep.items():
                saved.setdefault((truth_name, faults, name), []).append(values.astype(np.float32) if name in ("picture", "sound") else values.astype(np.int16 if name in ("order", "inside") else np.uint8))
            if seed == 7000 and truth_name == "water":
                model = Model("both, added", train, "water")
                check = permutation_importance(model.fit, np.c_[v, a], y, n_repeats=30, random_state=0)
                print(f"\nscikit-learn, 30 shuffles of one draw: drop {check.importances_mean[0]:.3f} for the picture, {check.importances_mean[1]:.3f} for the sound")

    print("\nLEAVE OUT AND RETRAIN: share of right answers, 20 draws")
    for title, _, _ in QUESTIONS:
        print(title)
        print(line("  commonest answer", table[title, "commonest"]))
        for kind in COLUMNS:
            print(line("  " + kind, table[title, (kind, "real")]))
        if (title, "best possible") in table:
            print(line("  best any rule could do", table[title, "best possible"]))
    title = QUESTIONS[0][0]
    gain = np.array(table[title, ("both, added", "real")]) - np.array(table[title, ("sound only", "real")])
    print(line("Water: both, added, minus sound only", gain) + f"   above zero in {(gain > 0).sum()} of 20")
    title = QUESTIONS[3][0]
    product = "both, with product"
    print(line("5% faults, with product: faults", table[title, (product, "faults")], 0))
    print(line("  of them found", table[title, (product, "found")], 0))
    print(line("  false alarms", table[title, (product, "false alarms")], 0))
    for limit in LIMITS:
        print(f"  the same model, a fault reported from a chance of {100 * limit:.0f}%")
        print(line("  of them found", table[title, (product, limit, "found")], 0))
        print(line("  false alarms", table[title, (product, limit, "false alarms")], 0))
        print(line("  right answers", table[title, (product, limit, "real")]))

    title = QUESTIONS[0][0]
    print("\nSHUFFLE THE SOUND in the finished models. Question: is the water running?")
    for kind in COLUMNS:
        print(kind)
        for name, label in [("real", "real pairs"), ("shuffled", "sound shuffled"), ("changed", "answers changed"),
                            ("agree", "made pairs that agree"), ("contradict", "made pairs that contradict"), ("contradict share", "share that contradict"),
                            ("inside", "shuffled, same handle state"), ("inside changed", "answers changed")]:
            print(line("  " + label, table[title, (kind, name)]))
    drop = np.array(table[title, ("both, added", "real")]) - np.array(table[title, ("both, added", "shuffled")])
    small = np.array(table[title, ("both, added", "real")]) - np.array(table[title, ("both, added", "inside")])
    print(line("Both, added: drop, any clip", drop))
    print(line("Both, added: drop, same handle", small))

    print("\nAVERAGING: right answers before and after")
    for title, kind in [(QUESTIONS[0][0], "both, added"), (QUESTIONS[2][0], "both, added"), (QUESTIONS[2][0], product)]:
        print(line(f"{title[:20]} {kind[6:]}", table[title, (kind, "real")]))
        print(line("  after averaging", table[title, (kind, "averaged")]))
    title = QUESTIONS[2][0]
    print(line("Half faults, product: sound shuffled", table[title, (product, "shuffled")]))

    print("\nQUESTIONS THAT CAN BE GUESSED: share of right answers, 20 draws")
    usual = np.array([0.9, 0.8, 0.3, 0.7])  # tap open? pan on the stove? window shut? kettle steaming?
    guess = {}
    for seed in SEEDS:
        rng = np.random.default_rng([seed, 7])

        def ask(count, balanced):
            q = rng.integers(0, 4, count)
            y = (rng.random(count) < (0.5 if balanced else usual[q])).astype(int)
            return np.eye(4)[q], y, y + rng.normal(0, 0.6, count)

        (q, y, x), sets = ask(4000, False), {"as collected": ask(1000, False), "balanced": ask(1000, True)}
        models = {"question only": (lambda q, x: q), "picture only": (lambda q, x: np.c_[x]), "question and picture": (lambda q, x: np.c_[q, x])}
        for name, columns in models.items():
            m = LogisticRegression(C=100).fit(columns(q, x), y)
            for which, (tq, ty, tx) in sets.items():
                said = m.predict(columns(tq, tx))
                guess.setdefault((which, name), []).append(right(said, ty))
                saved.setdefault(("questions", which, name), []).append(said.astype(np.uint8))
        for which, (tq, ty, tx) in sets.items():
            guess.setdefault((which, "always yes"), []).append(ty.mean())
            saved.setdefault(("questions", which, "truth"), []).append(ty.astype(np.uint8))
            saved.setdefault(("questions", which, "question"), []).append(tq.argmax(1).astype(np.uint8))
    for which in ("as collected", "balanced"):
        print(which)
        for name in ("always yes", "question only", "picture only", "question and picture"):
            print(line("  " + name, guess[which, name]))
        gap = np.array(guess[which, "picture only"]) - np.array(guess[which, "question and picture"])
        print(line("  picture only minus both", gap) + f"   above zero in {(gap > 0).sum()} of 20")
    np.savez_compressed(HERE / "score_answers.npz", **{"_".join(map(str, k)).replace(" ", "-").replace(",", ""): np.array(v) for k, v in saved.items()})
