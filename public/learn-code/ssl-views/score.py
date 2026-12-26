"""Reads what trainings.py saved and measures it with ssl_eval.py.
python score.py [--folder runs]      writes results.json and answers.npz into this folder, prints the tables
"""
import argparse
import json
import pathlib

import numpy as np

import rules
from buttons import tin
from ssl_eval import (blank_columns, coin_labels, few_label_draws, few_label_probe, interval, knn_probe,
                      linear_probe, spread_and_rank, twin_score)

HERE = pathlib.Path(__file__).parent
TASKS = {"holes": "four", "family": "blue"}
HAND = {"pixels": lambda x: x.reshape(len(x), -1), "mean colour": rules.mean_colour, "ring means": rules.ring_means,
        "ring waves": rules.ring_waves, "description": rules.description}


def measure(F, T, number, answers, name):
    """All scores of one set of features on one tin. F: tables for train, val and test."""
    tr, va, te = T["train"], T["val"], T["test"]
    out = {"dropped": int(blank_columns(F["train"]).sum()), "twin": twin_score(F["test"], te["button"])}
    out["spread"], out["rank"] = spread_and_rank(F["test"])
    for task, key in TASKS.items():
        draws = few_label_draws(tr[key], tr["button"], 8, 20, number)
        right = dict(linear=linear_probe(F["train"], tr[key], F["test"], F["val"], va[key]) == te[key],
                     near=knn_probe(F["train"], tr[key], F["test"]) == te[key],
                     few=few_label_probe(F["train"], tr[key], F["test"], draws) == te[key])
        for probe, r in right.items():
            out[f"{task} {probe}"] = float(r.mean())
            answers[f"{number}|{name}|{task}|{probe}"] = r.sum(0).astype(np.uint8) if r.ndim == 2 else np.packbits(r)
    return out


def coin_toss(F, T, number):
    """Three photographs of every button carry its coin. Asked: the fourth one, or photographs of new buttons."""
    tr, te = T["train"], T["test"]
    known, fourth = np.arange(len(tr["button"])) % 4 < 3, np.arange(len(te["button"])) % 4 == 3
    coin, new = coin_labels(tr["button"], number), coin_labels(te["button"], 10**6 + number)
    asked = {"by photograph": (F["train"][~known], coin[~known], tr["button"][~known]),
             "by button": (F["test"][fourth], new[fourth], te["button"][fourth])}
    out = {}
    for split, (rows, y, button) in asked.items():
        for k in (1, 11):
            out[f"{split} {k}"] = float(np.mean(knn_probe(F["train"][known], coin[known], rows, k) == y))
        out[f"{split} linear"] = float(np.mean(linear_probe(F["train"][known], coin[known], rows) == y))
        same = knn_probe(F["train"][known], tr["button"][known], rows, 1) == button
        out[f"{split} forecast"] = float(.5 + same.mean() / 2)
    return out


def units(h):
    """moving: features of h that change over the photographs (by more than 0.00001 of the table's size).
    open: features above 0 for at least one photograph, so that the head's usual ReLU lets something through."""
    size = np.sqrt((h ** 2).mean())
    return {"h above 0": float((h > 0).mean()), "h moving": int((h.std(0) > 1e-5 * size).sum()), "h open": int((h > 0).any(0).sum())}


def main(folder):
    load = lambda name: np.load(folder / f"{name}.npz")
    dial, untrained, agree = load("dial"), load("untrained"), {k: load(f"agree-{k}") for k in ("plain", "leaky")}
    labels, longer = load("labels"), load("longer")
    tins = [int(t) for t in untrained["tin"]]
    reaches = sorted({int(r) for r in dial["reach"]})
    scores, coins, collapse, few, answers = {}, {}, {}, {}, {}
    note = lambda table, name, row: table.setdefault(name, []).append(row)
    for i, number in enumerate(tins):
        T = tin(number)
        learned = {"untrained": {s: untrained[s][i] for s in ("train", "val", "test")}}
        for r in reaches:
            j = int(np.flatnonzero((dial["tin"] == number) & (dial["reach"] == r))[0])
            learned[f"reach {r}"] = {s: dial[s][j] for s in ("train", "val", "test")}
        hand = {n: {s: f(T[s]["x"]) for s in ("train", "val", "test")} for n, f in HAND.items()}
        for name, F in {**learned, **hand}.items():
            note(scores, name, measure(F, T, number, answers, name))
        for name in ("reach 0", "reach 60", "pixels"):
            note(coins, name, coin_toss({**learned, **hand}[name], T, number))
        for name, a in agree.items():
            F = {s: a[s][i] for s in ("train", "val", "test")}
            row = measure(F, T, number, answers, f"agree {name}")
            row["double"] = float(np.abs(a["double"][i] - F["test"]).max())
            row["loss"] = [float(a["loss"][i, 0]), float(a["loss"][i, -1])]
            zero = np.flatnonzero(a["loss"][i] == 0)
            row["zero from"] = int(zero[0]) if len(zero) else None
            row.update(units(F["test"]))
            row["z spread"], row["z rank"] = spread_and_rank(a["z"][i])
            note(collapse, name, row)
        z = dict(zip(("z spread", "z rank"), spread_and_rank(untrained["z"][i])))
        note(collapse, "untrained", {**scores["untrained"][-1], **z, **units(untrained["test"][i])})
        y, F = T["test"]["four"], {**learned, **hand}
        draws = few_label_draws(T["train"]["four"], T["train"]["button"], 8, 20, number)[:2]
        for name, source in (("probe", "reach 60"), ("ring waves", "ring waves")):
            said = few_label_probe(F[source]["train"], T["train"]["four"], F[source]["test"], draws)
            note(few, name, [float(v) for v in (said == y).mean(1)])
        for arm in ("scratch", "tuned"):
            for name in ("searched", "first try"):
                note(few, f"{arm} {name}", [float(np.unpackbits(labels[f"{name}|{arm}|{number}|{d}"]).mean()) for d in (0, 1)])
        for r in (0, 60):
            j = int(np.flatnonzero((longer["tin"] == number) & (longer["reach"] == r))[0])
            note(scores, f"longer {r}", measure({s: longer[s][j] for s in ("train", "val", "test")}, T, number, answers, f"longer {r}"))
        print(f"tin {number} measured", flush=True)
    np.savez_compressed(HERE / "answers.npz", **answers, **{f"labels|{k}": labels[k] for k in labels.files})
    result = dict(tins=tins, reaches=reaches, scores=scores, coins=coins, collapse=collapse, few=few)
    (HERE / "results.json").write_text(json.dumps(result), encoding="utf8")
    report(result)


def column(rows, key):
    return np.array([r[key] for r in rows], float)


def report(R):
    say = lambda d: "%+.3f  [%+.3f, %+.3f]" % interval(d)
    print("\nMeans over", len(R["tins"]), "tins. all: 2,000 labelled photographs. near: 11 neighbours. few: 8 labels a class.")
    names = ["holes linear", "holes near", "holes few", "family linear", "family near", "family few", "twin", "spread", "rank", "dropped"]
    print(f"{'':14s}" + "".join(f"{n.replace('linear', 'all'):>12s}" for n in names))
    for name, rows in R["scores"].items():
        print(f"{name:14s}" + "".join(f"{column(rows, n).mean():12.3f}" for n in names))
    S = R["scores"]
    print("\nThe three questions, 95% t intervals")
    for text, key, a, b in (("holes, few labels: reach 60 minus reach 0", "holes few", 60, 0),
                            ("family, few labels: reach 60 minus reach 180", "family few", 60, 180),
                            ("twin: reach 0 minus reach 60", "twin", 0, 60)):
        print(f"{text:46s}", say(column(S[f"reach {a}"], key) - column(S[f"reach {b}"], key)))
    print("\nThree times as many steps: reach 60 minus reach 0")
    for key in ("holes few", "holes linear", "twin"):
        print(f"{key:14s} 800 steps {say(column(S['reach 60'], key) - column(S['reach 0'], key))}   "
              f"2,400 steps {say(column(S['longer 60'], key) - column(S['longer 0'], key))}")
    for name in ("reach 0", "reach 60", "longer 0", "longer 60"):
        print(f"{name:14s} holes, few labels, every tin:", " ".join(f"{v:.2f}" for v in column(S[name], "holes few")))
    print("\nHoles from the first two draws of 8 labels a class")
    few = {k: np.array(v) for k, v in R["few"].items()}
    for k, v in few.items():
        against = "" if k == "probe" else "minus probe " + say((v - few["probe"]).mean(1))
        print(f"{k:18s} {v.mean():.3f}  worst {v.min():.3f}  at 0.55 or lower: {(v <= .55).sum()} of {v.size}  {against}")
    print(f"{'searched minus first try, scratch':34s}", say((few["scratch searched"] - few["scratch first try"]).mean(1)))
    print(f"{'tuned minus scratch, both searched':34s}", say((few["tuned searched"] - few["scratch searched"]).mean(1)))
    print("\nA coin toss for every button")
    for name, rows in R["coins"].items():
        for split in ("by photograph", "by button"):
            c = {k: column(rows, f"{split} {k}") for k in ("1", "11", "linear", "forecast")}
            print(f"{name:10s} {split:14s} nearest {c['1'].mean():.3f} (forecast {c['forecast'].mean():.3f})  11 nearest "
                  f"{c['11'].mean():.3f}  linear {c['linear'].mean():.3f}  nearest minus 0.5: {say(c['1'] - .5)}")
    print("\nTraining that asks only for agreement")
    for name, rows in R["collapse"].items():
        c = lambda k: column(rows, k)
        text = (f"{name:10s} h: spread {c('spread').mean():.3f} rank {c('rank').mean():.1f} above 0 {c('h above 0').mean():.3f} moving {[r['h moving'] for r in rows]} open {[r['h open'] for r in rows]}   z: spread "
                f"{c('z spread').mean():.2g} (largest {c('z spread').max():.2g}) rank {c('z rank').mean():.1f}   holes all {c('holes linear').mean():.3f} "
                f"few {c('holes few').mean():.3f}  family all {c('family linear').mean():.3f} few {c('family few').mean():.3f}  twin {c('twin').mean():.3f}")
        if "loss" in rows[0]:
            for key in ("holes linear", "holes few", "family few"):
                text += f"\n           {key} minus untrained {say(c(key) - column(R['collapse']['untrained'], key))}"
            zero = [r["zero from"] for r in rows]
            text += (f"\n           loss {np.mean([r['loss'][0] for r in rows]):.2e} to {np.mean([r['loss'][1] for r in rows]):.2e}, exactly 0 from step {zero}, "
                     f"single against double precision {c('double').max():.1e}")
        print(text)


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("--folder", default=HERE / "runs", type=pathlib.Path)
    a.add_argument("--again", action="store_true", help="only print the tables from results.json")
    a = a.parse_args()
    report(json.loads((HERE / "results.json").read_text())) if a.again else main(a.folder)
