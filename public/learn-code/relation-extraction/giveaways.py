"""Can a rule that never reads the sentence find the relation? Ten-fold test on the wordings, whole wordings left out."""
import re

import numpy as np
from sklearn.linear_model import LogisticRegression

import worlds as W


def measures(text):
    """Numbers and single words that say nothing about the meaning of the sentence as a whole."""
    words = re.findall(r"\{\w\}|[\w']+|[^\w\s{}]", text)
    a, b = words.index("{A}"), words.index("{B}")
    real = [w for w in words if re.match(r"[\w'{]", w)]
    return dict(first_word=words[0].lower(), last_word=real[-1].lower(), words=len(real), characters=len(re.sub(r"\{\w\}", "X", text)),
                between=abs(a - b) - 1, to_start=min(a, b), to_end=len(words) - 1 - max(a, b), second_first=int(b < a),
                other_names=sum(x in text for x in ("{P}", "{C}", "{L}")), commas=text.count(","),
                digits=sum(c.isdigit() for c in text))


def table(rows, names):
    """One column per word, or per quarter of a number's range. Quarters come from all rows; no label is used."""
    columns = []
    for name in names:
        v = [r[name] for r in rows]
        if isinstance(v[0], str):
            columns += [[float(x == u) for x in v] for u in sorted(set(v)) if v.count(u) > 1]
        else:
            cut = np.unique(np.quantile(v, (0.25, 0.5, 0.75)))
            level = np.searchsorted(cut, v, side="left")
            columns += [list((level == k).astype(float)) for k in range(len(cut) + 1)]
    return np.array(columns).T if columns else np.zeros((len(rows), 0))


def out_of_fold(ws, names, folds):
    x = table([measures(w["text"]) for w in ws], names)
    p = np.zeros((len(ws), len(W.RELATIONS)))
    for t in W.TYPE_PAIRS:
        mine = np.array([w["types"] == t for w in ws])
        for r in W.ALLOWED[t]:
            y = np.array([r in w["labels"] for w in ws])
            for k in range(10):
                a, b = mine & (folds != k), mine & (folds == k)
                if x.shape[1]:
                    m = LogisticRegression(C=1.0, max_iter=1000).fit(x[a], y[a])
                    p[b, W.RELATIONS.index(r)] = m.predict_proba(x[b])[:, 1]
                else:
                    p[b, W.RELATIONS.index(r)] = y[a].mean()
    return p


def f1(hit, right, weight=None):
    w = np.ones(len(hit)) if weight is None else weight
    tp = w @ (hit & right).sum(1)
    return 2 * tp / (w @ hit.sum(1) + w @ right.sum(1))


def ranking(p, right, ws):
    """Chance that a wording that states r gets a higher number than one of the same types that does not (.50 = no use)."""
    out = []
    for j, r in enumerate(W.RELATIONS):
        mine = np.array([w["types"] == W.TYPES[r] for w in ws])
        yes, no = p[mine & right[:, j], j], p[mine & ~right[:, j], j]
        out.append(np.mean((yes[:, None] > no) + 0.5 * (yes[:, None] == no)))
    return np.array(out)


def best(p, right):
    """The cut-off with the highest pooled F1 on these rows: generous to every rule alike."""
    cuts = np.arange(0.05, 0.951, 0.05)
    score = [f1((p >= c) & (p > 0), right) for c in cuts]
    return cuts[int(np.argmax(score))]


if __name__ == "__main__":
    ws = W.load_wordings()
    right = np.array([[r in w["labels"] for r in W.RELATIONS] for w in ws])
    folds = np.zeros(len(ws), int)
    rng = np.random.default_rng(7)
    for t in W.TYPE_PAIRS:                    # each fold gets a tenth of every cell
        for cell in W.ALLOWED[t] + ["none"]:
            at = np.array([i for i, w in enumerate(ws) if w["types"] == t and w["cell"] == cell])
            folds[rng.permutation(at)] = np.arange(len(at)) % 10
    single = list(measures("{A} knows {B}."))
    plans = {"types only": []} | {n.replace("_", " "): [n] for n in single} | {"all of them together": single}
    hits, rank = {}, {}
    for name, use in plans.items():
        p = out_of_fold(ws, use, folds)
        rank[name] = ranking(p, right, ws)
        hits[name] = (p >= best(p, right)) & (p > 0)
    draw = np.random.default_rng(7).integers(len(ws), size=(4000, len(ws)))
    weights = np.array([np.bincount(d, minlength=len(ws)) for d in draw])
    base = np.array([f1(hits["types only"], right, w) for w in weights])
    print(f"{len(ws)} wordings, pooled F1 over 7 relations, best cut-off for each rule")
    flagged = []
    for name, h in hits.items():
        gain = f1(h, right) - f1(hits["types only"], right)
        lo, hi = np.percentile([f1(h, right, w) for w in weights] - base, (2.5, 97.5))
        mark = bool(gain > 0.05 and lo > 0)
        flagged += [name] * mark
        print(f"{name:22} F1 {f1(h, right):.2f}   against types {100 * gain:+5.1f} points [{100 * lo:+.1f}, {100 * hi:+.1f}]   ranking {rank[name].mean():.2f} (highest {W.RELATIONS[rank[name].argmax()]} {rank[name].max():.2f})" + ("   <- look" if mark else ""))
    print("flagged:", ", ".join(flagged) or "none")
