"""Can an answer be guessed from things that should not matter (gate), or from simple picture summaries (baseline)?

The first two parts ran before any bridge was scored. The third part, reading outlines, was added after the scores of the
bridges were known, because a review found the summaries of the second part too weak."""

import json, numpy as np
import scenes as S
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.tree import DecisionTreeClassifier

sp = S.splits()
tr, va = sp["train"], sp["val"]


def summaries(s):
    a = np.asarray(S.draw_scene(s), float)
    g = s["grey"]
    ink = np.abs(a - g).max(2) > 8
    m = a.mean((0, 1))
    out = [a.mean(), *m, ink.mean()]
    for c in range(4):
        q = (slice(112 * (c // 2), 112 * (c // 2) + 112), slice(112 * (c % 2), 112 * (c % 2) + 112))
        out += [ink[q].mean(), *a[q].mean((0, 1))]
    return out


def nuisance(s, x, kind):
    o = s["objects"]
    f = [s["grey"], *s["order"]]
    for k in o:
        f += [k["size"], k["dx"], k["dy"], k["turn"]]
    if kind != "presence":
        i = [j for j, k in enumerate(o) if k["shape" if kind == "color" else "corner"] == x][0]
        f += [i, s["order"].index(i), *(o[i][n] for n in ("size", "dx", "dy", "turn"))]
    return f + [float(x == j) for j in range(6)]


qt, qv = S.questions(tr, 21), S.questions(va, 22)
Z = {n: (np.array([summaries(s) for s in d])) for n, d in (("tr", tr), ("va", va))}


def onehot(x, n=6):
    return np.eye(n)[x]


def cross(F, x):  # let every wording have its own weights
    H = onehot(x)
    return np.concatenate([H, (F[:, None, :] * H[:, :, None]).reshape(len(F), -1)], 1)


rep = {}
for kind in ("color", "place", "presence"):
    yt = np.array([S.answer(s, kind, x) for s, x in zip(tr, qt[kind])])
    yv = np.array([S.answer(s, kind, x) for s, x in zip(va, qv[kind])])
    A, B = (np.array([nuisance(s, x, kind) for s, x in zip(d, q[kind])], float) for d, q in ((tr, qt), (va, qv)))
    r = {}
    for nm, m in (
        ("logistic", make_pipeline(StandardScaler(), LogisticRegression(max_iter=500))),
        ("tree", DecisionTreeClassifier(max_depth=3, random_state=0)),
    ):
        r["gate " + nm] = float((m.fit(A, yt).predict(B) == yv).mean())
    mu, sd = Z["tr"].mean(0), Z["tr"].std(0)
    F, G = (Z["tr"] - mu) / sd, (Z["va"] - mu) / sd
    for nm, cols in (
        ("brightness", [0]),
        ("mean color", [1, 2, 3]),
        ("total ink", [4]),
        ("all per corner", list(range(5, 21))),
        ("all summaries", list(range(21))),
    ):
        m = LogisticRegression(max_iter=600)
        r["summary " + nm] = float(
            (
                m.fit(cross(F[:, cols], np.array(qt[kind])), yt).predict(cross(G[:, cols], np.array(qv[kind]))) == yv
            ).mean()
        )
    rep[kind] = r
    print(kind, {k: round(v, 3) for k, v in r.items()}, flush=True)


# Third part. No CLIP and no language model: cut out the painted spot of each corner, measure it, and look up the answer.
def spots(scene):
    """For each corner: height, width and area of the painted spot, and its mean color. Zeros for an empty corner."""
    a = np.asarray(S.draw_scene(scene), float)
    painted = np.abs(a - scene["grey"]).max(2) > 8
    out = np.zeros((4, 6))
    for c in range(4):
        q = (slice(112 * (c // 2), 112 * (c // 2) + 112), slice(112 * (c % 2), 112 * (c % 2) + 112))
        if painted[q].any():
            y, x = np.nonzero(painted[q])
            out[c] = [np.ptp(y) + 1, np.ptp(x) + 1, len(y), *a[q][painted[q]].mean(0)]
    return out


def bent(F):  # the numbers, their squares and products, so that a straight border in them can be a curve
    n = F.shape[-1]
    return np.concatenate([F] + [F[..., [i]] * F[..., [j]] for i in range(n) for j in range(i, n)], -1)


M = {n: np.array([spots(s) for s in d]) for n, d in (("train", tr), ("val", va), ("test", sp["test"]))}
where = [(i, o["corner"], o["shape"], o["color"]) for i, s in enumerate(tr) for o in s["objects"]]
rows, corners, shapes, colors = map(np.array, zip(*where))
painter = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000, C=100)).fit(M["train"][rows, corners, 3:], colors)


def answers(name, scenes, questions, model, cols):
    """One shape reader and one color reader answer all three kinds."""
    F = M[name]
    full = F[:, :, 2] > 0
    P = np.zeros((len(scenes), 4, 6))
    P[full] = model.predict_proba(bent(F[full][:, cols]))
    named = np.where(full, P.argmax(2), -1)
    color = np.full(full.shape, -1)
    color[full] = painter.predict(F[full][:, 3:])
    i = np.arange(len(scenes))
    corner = np.array(questions["place"])
    best = P[i, :, np.array(questions["color"])].argmax(1)  # the corner that looks most like the named shape
    said = {
        "place": [S.SHAPES[k] for k in named[i, corner]],
        "color": [S.NAMES[k] for k in color[i, best]],
        "presence": ["yes" if (named[j] == x).any() else "no" for j, x in enumerate(questions["presence"])],
    }
    return {
        k: float(np.mean([a == S.answer(s, k, x) for a, s, x in zip(said[k], scenes, questions[k])])) for k in said
    }


print("reading outlines, added later. Validation scenes: percent right on place, color, presence")
tried = {}
for label, cols in (("area", [2]), ("height, width", [0, 1]), ("height, width, area", [0, 1, 2])):
    for C in (1, 100, 10000):
        model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=5000, C=C))
        model.fit(bent(M["train"][rows, corners][:, cols]), shapes)
        r = answers("val", va, qv, model, cols)
        tried[label, C] = np.mean(list(r.values())), model, cols
        print(f"  {label:20s} C {C:5d} ", *(f"{100 * r[k]:5.1f}" for k in ("place", "color", "presence")), flush=True)
choice = max(tried, key=lambda k: tried[k][0])
r = answers("test", sp["test"], S.questions(sp["test"], 23), *tried[choice][1:])
print("chosen on validation:", *choice)
print("  2,000 test scenes          ", *(f"{100 * r[k]:5.1f}" for k in ("place", "color", "presence")))
