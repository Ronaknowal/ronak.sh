"""Made-up signs: which rule profits from seeing all questions, and from which knowledge?

python signs.py describe 1200 test      about a minute: draws the world, fits the map, stores the numbers
python signs.py tune 1290 1291          every setting of every rule on the tuning worlds (validation signs)
python signs.py choose                  writes settings.json
python signs.py final 1200              one final world (test signs), all exams
python signs.py vote                    the dial of the vote with five named examples, chosen on 1290 and 1291,
                                        and its scores on the cards of the final worlds
Everything is written to the folder runs/. The described worlds go to the folder cache/.
"""
import os
import sys
import time
import json
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np
import rules as r
from cards import deal, same_of_each, uneven, one_kind, strangers

GRID = {
    "renewed": [dict(tau=t, weight=w) for t in (.025, .05, .1, .2, .4) for w in (.1, .3, 1, 3)],
    "counted": [dict(tau=t, extra=e) for t in (.025, .05, .1, .2, .4) for e in (.3, 1, 3, 10)],
    "spreading": [dict(tau=t, alpha=a, near=k) for t in (.05, .1, .2, .4, .8) for a, k in ((.5, 5), (.8, 5), (.95, 5), (.8, 10))],
    "renewed, told equal": [dict(tau=t, weight=w, equal=True) for t in (.1, .2, .4, .8, 1.6) for w in (.1, .3, 1, 3)],
    "equal totals only": [dict(tau=t) for t in (.05, .1, .2, .4, .8)],
}
RULE = {"renewed": r.renewed, "counted": r.counted, "spreading": r.spreading,
        "renewed, told equal": r.renewed, "equal totals only": r.equal_totals_only}
USUAL = "15 of each"


def exams(T, seed):
    g = np.random.default_rng(seed)
    e = {f"{n} of each": same_of_each(T, 5, n) for n in (1, 2, 3, 6, 10, 15)}
    e["uneven"] = uneven(g, T, 5, 30, 2., 15)
    e["very uneven"] = uneven(g, T, 5, 30, .5, 15)
    e["one kind"] = one_kind(g, T, 5, 15)
    return e


def load(world):
    z = np.load(f"cache/{world}.npz")
    return z["map"].reshape(600, 20, -1), z["part"]


def save(name, data):
    os.makedirs("runs", exist_ok=True)
    with open(f"runs/{name}.json", "w", newline="\n") as f:
        json.dump(data, f, indent=0)


def describe(world, which):
    from glyphs import make_glyphs, split_signs
    from rivals import stroke_features, centre
    from linear_map import fit_linear_map
    from exact import exact_one_shot
    w = make_glyphs(world)
    parts = split_signs(w)
    flat = w.flat()
    strokes = stroke_features(flat)
    mapped = fit_linear_map(w, parts["train"], ridge=0.1)(flat)
    floor = {n: float(exact_one_shot(t, parts[which], 20, [5])[0][0])
             for n, t in (("raw pixels", flat), ("centred pixels", centre(flat)), ("stroke directions", strokes), ("linear map", mapped))}
    os.makedirs("cache", exist_ok=True)
    np.savez(f"cache/{world}.npz", map=mapped.astype(np.float32), part=parts[which])
    save(f"floors-{world}", {"world": world, "signs": which, "one question, 1 named, 5 classes": floor})
    print(world, which, {k: round(v, 4) for k, v in floor.items()})


def tune(worlds, T=100):
    out = {}
    for world in worlds:
        table, part = load(world)
        for K in (1, 5):
            for exam, counts in exams(T, 3).items():
                if exam in ("2 of each", "3 of each", "10 of each"):
                    continue
                X, Q, y, _ = deal(table, part, np.random.default_rng(world), 5, K, counts)
                cell = out.setdefault(f"{K} named", {}).setdefault(exam, {})
                cell.setdefault("average", []).append(float(r.right(r.average(X, Q), y).mean()))
                for rule, settings in GRID.items():
                    cell.setdefault(rule, []).append([float(r.right(RULE[rule](X, Q, **s), y).mean()) for s in settings])
    save("tuning", {"worlds": worlds, "cards": T, "grid": GRID, "scores": out})


def choose():
    """For every rule: the setting that is best on the usual exam (15 of each), all settings within half a
    point of it, and the setting that is best on the mean of all six exams."""
    d = json.load(open("runs/tuning.json"))
    out = {}
    for named, exam in d["scores"].items():
        for rule, settings in d["grid"].items():
            a = {e: np.mean(v[rule], 0) for e, v in exam.items()}
            usual, mixed = a[USUAL], np.mean(list(a.values()), 0)
            tied = [i for i in np.argsort(-usual, kind="stable") if usual[i] >= usual.max() - .005]
            out.setdefault(named, {})[rule] = {"usual": settings[tied[0]], "tied with it": [settings[i] for i in tied[1:]], "mixed": settings[int(mixed.argmax())]}
    with open("settings.json", "w", newline="\n") as f:
        json.dump(out, f, indent=1)


def final(world, T=200):
    table, part = load(world)
    chosen = json.load(open("settings.json"))
    out = {}
    for K in (1, 5):
        for j, (exam, counts) in enumerate(exams(T, world).items()):
            X, Q, y, signs = deal(table, part, np.random.default_rng([world, K, j]), 5, K, counts)
            score = {"average": r.average(X, Q), "batch average": r.batch_centred(X, Q)}
            if exam == "1 of each":
                score["one to one"] = r.one_to_one(X, Q)
            for rule, c in chosen[f"{K} named"].items():
                score[rule + " | usual"] = RULE[rule](X, Q, **c["usual"])
                if c["mixed"] != c["usual"]:
                    score[rule + " | mixed"] = RULE[rule](X, Q, **c["mixed"])
                if rule == "renewed" and K == 1:
                    for s in c["tied with it"]:
                        score[f"{rule} | tau {s['tau']}, weight {s['weight']}"] = r.renewed(X, Q, **s)
            out[f"{K} named, {exam}"] = {n: float(r.right(s, y).mean()) for n, s in score.items()}
    # Whose are the unnamed? 30 of them, never the question itself.
    X, Q, y, signs = deal(table, part, np.random.default_rng([world, 99]), 5, 1, same_of_each(T, 5, 12))
    first = (np.arange(60) % 12) < 6
    same, asked, truth = Q[:, first], Q[:, ~first], y[:, ~first]
    foreign = strangers(table, part, np.random.default_rng([world, 98]), signs, 30)
    half = np.concatenate([same[:, ::2], foreign[:, :15]], 1)
    for how in ("usual", "mixed"):
        s = chosen["1 named"]["renewed"][how]
        for name, U in (("the questions", asked), ("other drawings of the same signs", same), ("half strangers", half), ("strangers", foreign)):
            out.setdefault("whose", {})[f"{name} | {how}"] = float(r.right(r.renewed(X, asked, others=U, **s), truth).mean())
    out["whose"]["average"] = float(r.right(r.average(X, asked), truth).mean())
    save(f"final-{world}", {"world": world, "cards": T, "right": out})


def vote_dial(T=200):
    """With one named example the vote gives the same answers as the average, so only five named are scored."""
    taus, tuning = (.05, .1, .2, .4, .8, 1.6), []
    for world in (1290, 1291):
        table, part = load(world)
        for exam, counts in exams(100, 3).items():
            if exam in ("2 of each", "3 of each", "10 of each"):
                continue
            X, Q, y, _ = deal(table, part, np.random.default_rng(world), 5, 5, counts)
            tuning.append([float(r.right(r.vote(X, Q, t), y).mean()) for t in taus])
    tau = taus[int(np.mean(tuning, 0).argmax())]
    out = {}
    for world in range(1200, 1205):
        table, part = load(world)
        for j, (exam, counts) in enumerate(exams(T, world).items()):
            X, Q, y, _ = deal(table, part, np.random.default_rng([world, 5, j]), 5, 5, counts)
            out.setdefault(exam, []).append(float(r.right(r.vote(X, Q, tau), y).mean()))
    save("vote", {"taus": taus, "tuning": tuning, "chosen": tau, "5 named": out})
    print("tuning", np.round(np.mean(tuning, 0), 4), "chosen", tau, {k: round(float(np.mean(v)), 4) for k, v in out.items()})


if __name__ == "__main__":
    start = time.process_time()
    what = sys.argv[1]
    if what == "describe":
        describe(int(sys.argv[2]), sys.argv[3])
    elif what == "tune":
        tune([int(a) for a in sys.argv[2:]])
    elif what == "choose":
        choose()
    elif what == "vote":
        vote_dial()
    else:
        final(int(sys.argv[2]))
    print(what, *sys.argv[2:], "processor seconds", round(time.process_time() - start, 1), flush=True)
