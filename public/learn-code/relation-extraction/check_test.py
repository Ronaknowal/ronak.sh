"""The giveaway checks again, now with the 150 test wordings. No encoder and no training text is scored for meaning."""
import collections
import json
import re

import numpy as np

import giveaways as G
import worlds as W


def load_test():
    rows = [json.loads(x) for x in (W.HERE / "test_wordings.jsonl").read_text(encoding="utf-8").splitlines()]
    seen = set().union(*(runs(w["text"]) for w in W.load_wordings() if w["part"] == "train"))
    kept = collections.Counter()
    for r in rows:
        r.update(part="test", types=tuple(r["types"]), labels=tuple(r["labels"]), cell=r["labels"][0] if r["labels"] else "none",
                 familiar=bool(runs(r["text"]) & seen), travels=None)
        if r["looks"]:                       # every second look-alike of a relation, in file order, is a companion
            r["travels"] = r["looks"] if kept[r["looks"]] % 2 == 0 else None
            kept[r["looks"]] += 1
    return rows


def runs(text):
    """Every run of three words with no slot among them."""
    out = set()
    for piece in re.split(r"\{\w\}", text.lower()):
        w = re.findall(r"[\w']+", piece)
        out |= {tuple(w[i:i + 3]) for i in range(len(w) - 2)}
    return out


def right_of(ws):
    return np.array([[r in w["labels"] for r in W.RELATIONS] for w in ws])


def deal(ws):
    folds, rng = np.zeros(len(ws), int), np.random.default_rng(7)
    for t in W.TYPE_PAIRS:
        for cell in W.ALLOWED[t] + ["none"]:
            at = np.array([i for i, w in enumerate(ws) if w["types"] == t and w["cell"] == cell])
            folds[rng.permutation(at)] = np.arange(len(at)) % 10
    return folds


def from_train(train, test, names):
    """Fit on the 260, answer the 150: the clue has to hold for both writers."""
    both = train + test
    folds = np.array([1] * len(train) + [0] * len(test))
    x = G.table([G.measures(w["text"]) for w in both], names)
    y, p = right_of(both), np.zeros((len(both), len(W.RELATIONS)))
    for j, r in enumerate(W.RELATIONS):
        mine = np.array([w["types"] == W.TYPES[r] for w in both])
        a, b = mine & (folds == 1), mine & (folds == 0)
        p[b, j] = G.LogisticRegression(C=1.0, max_iter=1000).fit(x[a], y[a, j]).predict_proba(x[b])[:, 1] if x.shape[1] else y[a, j].mean()
    return p[len(train):]


if __name__ == "__main__":
    train, test = W.load_wordings(), load_test()
    print("familiar test wordings:", sum(r["familiar"] for r in test), dict(collections.Counter(r["cell"] for r in test if r["familiar"])))
    print("second name first:", {c: f"{sum(r['text'].find('{B}') < r['text'].find('{A}') for r in test if r['cell'] == c)}/{sum(r['cell'] == c for r in test)}" for c in W.RELATIONS + ["none"]})
    for c in W.RELATIONS + ["none"]:
        mine = [G.measures(r["text"]) for r in test if r["cell"] == c]
        print(f"  {c:10} words {np.mean([m['words'] for m in mine]):.1f}  between {np.mean([m['between'] for m in mine]):.1f}  digits {np.mean([m['digits'] > 0 for m in mine]):.2f}  commas {np.mean([m['commas'] > 0 for m in mine]):.2f}  other names {np.mean([m['other_names'] for m in mine]):.2f}")
    single = list(G.measures("{A} knows {B}."))
    plans = {"types only": []} | {n.replace("_", " "): [n] for n in single} | {"all of them together": single}
    both = train + test
    tries = {"150 alone, ten folds": (test, lambda n: G.out_of_fold(test, n, deal(test))),
             "all 410, ten folds": (both, lambda n: G.out_of_fold(both, n, deal(both))),
             "learned on 260, asked on 150": (test, lambda n: from_train(train, test, n))}
    for title, (ws, run) in tries.items():
        right, hits = right_of(ws), {}
        draw = np.random.default_rng(7).integers(len(ws), size=(4000, len(ws)))
        weights = [np.bincount(d, minlength=len(ws)) for d in draw]
        print("\n" + title)
        for name, use in plans.items():
            p = run(use)
            hits[name] = h = (p >= G.best(p, right)) & (p > 0)
            rank = G.ranking(p, right, ws)
            gain = G.f1(h, right) - G.f1(hits["types only"], right)
            lo, hi = np.percentile([G.f1(h, right, w) - G.f1(hits["types only"], right, w) for w in weights], (2.5, 97.5))
            mark = "   <- flagged" if gain > 0.05 and lo > 0 else ""
            print(f"{name:22} F1 {G.f1(h, right):.2f}   against types {100 * gain:+5.1f} [{100 * lo:+.1f}, {100 * hi:+.1f}]   ranking {rank.mean():.2f} (highest {W.RELATIONS[rank.argmax()]} {rank.max():.2f}){mark}")
