"""Score the saved answers of the four designs, beside tables and models without a network.

python compare.py simple     fits the models without a network once and saves their answers (some minutes)
python compare.py            prints everything from the saved answers (seconds)
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "2")
import collections, glob, json, sys
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from draw_notes import KINDS, OFFSET, make

DESIGNS = ["one_stream", "late_all_rows", "late_one_vector", "added"]
PENALTIES = (.001, .01, .1, 1, 10)


def reader(x, y, x_val, y_val):
    """Logistic regression on the 256 cells; its penalty is chosen on the validation drawings."""
    fits = [make_pipeline(StandardScaler(), LogisticRegression(C=c, max_iter=300)).fit(x, y) for c in PENALTIES]
    return max(fits, key=lambda f: f.score(x_val, y_val))


def table(keys, answers):
    """For every key the commonest training answer; for a key never seen, the commonest answer of all."""
    counts = collections.defaultdict(collections.Counter)
    for key, value in zip(keys, answers):
        counts[key][value] += 1
        counts[None][value] += 1
    best = {key: c.most_common(1)[0][0] for key, c in counts.items()}
    return lambda new: np.array([best.get(key, best[None]) for key in new])


def without_networks():
    parts = {name: make(name, n, seed) for name, n, seed in (("train", 72, 11), ("validation", 56, 12), ("test", 56, 13))}
    found = {}
    for kind, name in enumerate(KINDS):
        d = {p: {k: v[data["kind"] == kind] for k, v in data.items()} for p, data in parts.items()}
        x = {p: d[p]["drawing"].reshape(len(d[p]["answer"]), -1) for p in d}
        y = {p: d[p]["answer"] for p in d}
        whole = {p: list(map(tuple, d[p]["note"])) for p in d}
        noun, claim = ({p: d[p][w].tolist() for p in d} for w in ("noun", "claim"))
        rows = {}
        notes = [(key["validation"], key["test"], table(key["train"], y["train"])) for key in (claim, noun, whole)]
        best = max(notes, key=lambda n: (n[2](n[0]) == y["validation"]).mean())     # a tie goes to the shorter key
        rows["note alone"] = best[2](best[1])
        see = reader(x["train"], y["train"], x["validation"], y["validation"])
        rows["drawing alone"] = see.predict(x["test"])
        single = {"note alone": (best[2](best[0]) == y["validation"]).mean(), "drawing alone": see.score(x["validation"], y["validation"])}
        rows["better single input"] = rows[max(single, key=single.get)]
        if kind == 3:                                                          # read the sign in each corner, then look it up
            read = {p: np.zeros((len(y[p]), 4), int) for p in d}
            for c in range(4):
                sign = {p: 3 * d[p]["place"] + d[p]["signs"][:, c] for p in d}
                f = reader(x["train"], sign["train"], x["validation"], sign["validation"])
                read["test"][:, c] = f.predict(x["test"])
            rows["table: whole note"] = rows["table: one word"] = read["test"][np.arange(len(y["test"])), d["test"]["claim"]]
        else:
            f = reader(x["train"], d["train"]["place"], x["validation"], d["validation"]["place"])
            place = {p: f.predict(x[p]).tolist() for p in ("train", "test")}
            place["train"] = d["train"]["place"].tolist()
            for label, key in (("table: whole note", whole), ("table: one word", noun if kind == 1 else claim)):
                rows[label] = table(zip(key["train"], place["train"]), y["train"])(list(zip(key["test"], place["test"])))
            rows["place read from the drawing"] = np.where(np.array(place["test"]) == d["test"]["place"], y["test"], -1)
        found |= {f"{name}|{k}": (v == y["test"]) for k, v in rows.items()}
    np.savez_compressed("simple_answers.npz", **found)


def interval(gain, layout, seed=7, draws=10000):
    """95% interval of a mean difference when the 36 test layouts are drawn again."""
    means = np.array([gain[layout == g].mean() for g in range(36)])
    picks = np.random.default_rng(seed).integers(0, 36, (draws, 36))
    return np.percentile(means[picks].mean(1), [2.5, 97.5])


if __name__ == "__main__":
    if sys.argv[1:] == ["simple"]:
        without_networks()
        sys.exit()
    saved, simple = np.load("simple_answers.npz"), {k: {} for k in KINDS}
    for key in saved.files:
        simple[key.split("|")[0]][key.split("|")[1]] = saved[key]
    test = make("test", 56, 13)
    kind, out = test["kind"], {"simple": {}, "runs": {}, "chosen": {}, "differences": {}}
    print("WITHOUT A NETWORK: right answers in percent")
    print(f"{'':30s}" + "".join(f"{k:>9s}" for k in KINDS))
    for label in ("note alone", "drawing alone", "better single input", "place read from the drawing", "table: whole note", "table: one word"):
        cells = [100 * simple[k][label].mean() if label in simple[k] else None for k in KINDS]
        out["simple"][label] = [None if c is None else round(c, 1) for c in cells]
        print(f"{label:30s}" + "".join(f"{'-' if c is None else format(c, '.1f'):>9s}" for c in cells))
    new = [test["new"][kind == k] for k in (0, 2)]
    for label in ("table: whole note", "table: one word"):
        split = [[round(100 * simple[k][label][n == flag].mean(), 1) for flag in (False, True)] for k, n in zip(("Same", "Flip"), new)]
        out["simple"][label + ", known and new"] = split
        print(f"  {label}: known pairs {split[0][0]} / {split[1][0]}, new pairs {split[0][1]} / {split[1][1]} (Same / Flip)")
    runs = {}
    for name in sorted(glob.glob("runs/*.json")):
        run = json.load(open(name))
        scores = np.load(name[:-5] + ".npz")["test"]
        target = test["answer"] + np.array(OFFSET)[kind]
        run["right"] = scores.argmax(1) == target
        top = scores.max(1, keepdims=True)
        loss = np.log(np.exp((scores - top).astype(float)).sum(1)) - (scores[np.arange(len(target)), target] - top[:, 0])
        run["loss"] = [float(loss[kind == k].mean()) for k in range(4)]
        runs[run["design"], run["rate"], run["seed"]] = run
    print("\nNETWORKS: right answers in percent, and the loss on Flip (always saying 1/2 gives 0.693)")
    print(f"{'design':17s}{'rate':>6s}{'seed':>5s}" + "".join(f"{k:>9s}" for k in KINDS) + f"{'mean':>8s}{'Flip known':>12s}{'new':>7s}{'loss':>7s}{'validation':>12s}")
    for design in DESIGNS:
        tried = {r: np.mean(runs[design, r, 0]["validation_accuracy"]) for r in (.001, .003)}
        rate = .001 if tried[.001] >= tried[.003] else .003
        out["chosen"][design] = rate
        for (d, r, s), run in sorted(runs.items()):
            if d != design:
                continue
            by = [100 * run["right"][kind == k].mean() for k in range(4)]
            flips = [100 * run["right"][(kind == 2) & (test["new"] == f)].mean() for f in (False, True)]
            sames = [100 * run["right"][(kind == 0) & (test["new"] == f)].mean() for f in (False, True)]
            out["runs"][f"{d} {r} {s}"] = {"by_kind": [round(b, 1) for b in by], "flip_known_new": [round(f, 1) for f in flips],
                "same_known_new": [round(f, 1) for f in sames], "loss": [round(v, 3) for v in run["loss"]], "chosen": bool(r == rate),
                "train": [round(100 * v, 1) for v in run["train_accuracy"]], "validation": round(100 * float(np.mean(run["validation_accuracy"])), 1),
                "weights": run["weights"], "seconds": run["seconds"], "steps": run["steps"]}
            print(f"{d:17s}{r:6.3f}{s:5d}" + "".join(f"{b:9.1f}" for b in by) + f"{np.mean(by):8.1f}{flips[0]:12.1f}{flips[1]:7.1f}{run['loss'][2]:7.3f}"
                  f"{100 * np.mean(run['validation_accuracy']):12.1f}{'  chosen' if r == rate else ''}")
    print("\nDIFFERENCES at the chosen rates, mean of two seeds, in points; interval over new sets of 36 layouts")
    mean = {d: np.mean([runs[d, out["chosen"][d], s]["right"] for s in (0, 1)], 0) for d in DESIGNS}
    for label, a, b in (("keeping all rows, against one vector", "late_all_rows", "late_one_vector"),
                        ("one stream, against late with all rows", "one_stream", "late_all_rows"),
                        ("one stream, against late with one vector", "one_stream", "late_one_vector"),
                        ("one stream, against added", "one_stream", "added")):
        print(label)
        for k, name in enumerate(KINDS):
            here = kind == k
            gain = 100 * (mean[a] - mean[b])[here]
            low, high = interval(gain, test["layout"][here])
            seeds = [100 * float((runs[a, out["chosen"][a], s]["right"][here].mean() - runs[b, out["chosen"][b], s]["right"][here].mean())) for s in (0, 1)]
            out["differences"][f"{a} - {b}, {name}"] = [round(float(v), 1) for v in (gain.mean(), low, high, *seeds)]
            print(f"  {name:8s}{gain.mean():+7.1f}   from {low:+.1f} to {high:+.1f}   seeds {seeds[0]:+.1f}, {seeds[1]:+.1f}")
    json.dump(out, open("results.json", "w"), indent=1)
