"""Read the saved single answers and print every number the lesson uses. Needs no model and no graphics card."""

import glob
import json
import re

import numpy as np

import scenes as S

TOKENS = json.load(open("answers/answer_tokens.json"))  # the token number of each answer word, with its leading space
test, val, train = (S.splits()[k] for k in ("test", "val", "train"))
Q = S.questions(test, 23)
KINDS = ("color", "place", "presence")
truth = {k: np.array([TOKENS[S.answer(s, k, x)] for s, x in zip(test, Q[k])]) for k in KINDS}
rng = np.random.default_rng(61)
draws = rng.integers(len(test), size=(10000, len(test)))
runs = {}
for f in sorted(glob.glob("answers/test_*.npz")):
    arm, lr, seed = re.match(r"test_(\w+)_([\d.e-]+)_(\d)\.npz", f.replace("\\", "/").split("/")[-1]).groups()
    runs.setdefault(arm, {})[int(seed)] = dict(np.load(f))
out = {}


def interval(per_scene):
    m = per_scene[draws].mean(1)
    return [round(100 * float(v), 1) for v in (per_scene.mean(), *np.quantile(m, [0.025, 0.975]))]


def say(name, value):
    out[name] = value
    print(f"{name:52s}", *(value if isinstance(value, list) else [value]))


def present(kind, scene, x):
    """Token numbers of the three possible answers that are in this scene; the right one first."""
    o = scene["objects"]
    a = [k for k in o if k["shape" if kind == "color" else "corner"] == x] + [
        k for k in o if k["shape" if kind == "color" else "corner"] != x
    ]
    return [TOKENS[S.NAMES[k["color"]] if kind == "color" else S.SHAPES[k["shape"]]] for k in a]


print("--- best answer without a picture (most frequent training answer per wording)")
for k in KINDS:
    got = np.zeros(len(test))
    for x in range(6):
        a = [S.answer(s, k, x) for s in train]
        a = [w for w in a if w]
        if a:
            best = max(sorted(set(a)), key=a.count)
            i = np.array(Q[k]) == x
            got[i] = truth[k][i] == TOKENS[best]
    say(f"no picture | {k}", interval(got))

print("--- bridges, free answers, percent right: mean and interval, then each seed")
right = {}
for arm, seeds in runs.items():
    for k in KINDS:
        R = np.array([seeds[s][f"own|{k}|free"] == truth[k] for s in sorted(seeds)], float)
        right[arm, k] = R.mean(0)
        say(f"{arm} | {k}", interval(R.mean(0)) + [round(100 * float(v), 1) for v in R.mean(1)])
        say(
            f"{arm} | {k} | allowed answers only",
            round(100 * float(np.mean([seeds[s][f"own|{k}|allowed"] == truth[k] for s in seeds])), 1),
        )
    say(f"{arm} | mean of the three kinds", interval(np.mean([right[arm, k] for k in KINDS], 0)))

print("--- errors: right, another object of this scene (first, second), not in this scene, not an allowed word")
for arm, seeds in runs.items():
    for k in ("color", "place"):
        P = np.array([present(k, s, x) for s, x in zip(test, Q[k])])
        allowed = [TOKENS[w] for w in S.ALLOWED[k]]
        A = np.array([seeds[s][f"own|{k}|free"] for s in sorted(seeds)])
        say(
            f"{arm} | {k} | errors",
            [round(100 * float((A == P[:, j]).mean()), 1) for j in range(3)]
            + [
                round(100 * float((~(A[:, :, None] == P[None]).any(2)).mean()), 1),
                round(100 * float((~np.isin(A, allowed)).mean()), 1),
            ],
        )
    y = np.array([seeds[s]["own|presence|free"] for s in seeds])
    say(f"{arm} | presence | share of yes", round(100 * float((y == TOKENS["yes"]).mean()), 1))

print("--- another picture: right for the old picture, answers changed, right for the new picture")
for arm, seeds in runs.items():
    for k in KINDS:
        for form in ("any", "keep"):
            if f"{form}0|{k}|free" not in seeds[0]:
                continue
            r, c, n, per = [], [], [], np.zeros(len(test))
            for s in seeds.values():
                for j in range(5):
                    a = s[f"{form}{j}|{k}|free"]
                    r.append((a == truth[k]).mean())
                    c.append((a != s[f"own|{k}|free"]).mean())
                    per += (a == truth[k]) / (5 * len(seeds))
                    new = [S.answer(test[i], k, x) for i, x in zip(s[f"{form}{j}|{k}|who"], Q[k])]
                    n.append(np.mean([a[i] == TOKENS[w] for i, w in enumerate(new) if w]))
            say(f"{arm} | {k} | {form} other picture", [round(100 * float(np.mean(v)), 1) for v in (r, c, n)])
            say(f"{arm} | {k} | own minus {form}", interval(right[arm, k] - per))

print("--- paired differences, percent points")
for a, b in (("patches", "averaged"), ("patches", "pooled"), ("averaged", "pooled")):
    if a in runs and b in runs:
        for k in KINDS:
            say(f"{a} minus {b} | {k}", interval(right[a, k] - right[b, k]))
            say(f"{a} minus {b} | {k} | each start", [round(100 * float((runs[a][s][f"own|{k}|free"] == truth[k]).mean() - (runs[b][s][f"own|{k}|free"] == truth[k]).mean()), 1) for s in sorted(runs[a])])

P = np.load("answers/probe.npz")
print("--- probes on the same numbers, and probe minus bridge")
for arm in ("pooled", "averaged", "patches"):
    for k in KINDS:
        p = np.array([TOKENS[S.ALLOWED[k][i]] for i in P[f"{arm}|{k}"]]) == truth[k]
        say(f"probe {arm} | {k}", interval(p.astype(float)))
        if arm in runs:
            say(f"probe minus bridge, {arm} | {k}", interval(p - right[arm, k]))

R = np.load("answers/reader.npz")
print("--- frozen GPT-2 with true sentences: free, allowed")
for f in ("caption", "places", "places, 4 solved"):
    for k in KINDS:
        if f"{f}|{k}|free" in R:
            say(
                f"text: {f} | {k}",
                [round(100 * float((R[f"{f}|{k}|{m}"] == truth[k]).mean()), 1) for m in ("free", "allowed")],
            )

print("--- captions: exact, with an invented shape, with an invented color-shape pair, invented share of named shapes")
for arm, seeds in runs.items():
    rows = []
    for s in sorted(seeds):
        c = []
        for text, sc in zip(seeds[s]["captions"], test):
            pairs = re.findall(r"(\w+) (" + "|".join(S.SHAPES) + ")", str(text))
            there = {(S.NAMES[o["color"]], S.SHAPES[o["shape"]]) for o in sc["objects"]}
            bad = [p for p in pairs if p[1] not in {t[1] for t in there}]
            c.append([str(text) == S.caption(sc), bool(bad), any(p not in there for p in pairs), len(bad), len(pairs)])
        c = np.array(c, float)
        rows.append([*c[:, :3].mean(0), c[:, 3].sum() / c[:, 4].sum()])
    say(f"{arm} | captions", [round(100 * float(v), 1) for v in np.mean(rows, 0)])
json.dump(out, open("results.json", "w"), indent=1)

print(
    "--- looked at after scoring: place questions, by whether the other corner of the same half (top or bottom) holds a shape"
)
corner = np.array(Q["place"])
beside = np.array([any(o["corner"] == c ^ 1 for o in s["objects"]) for s, c in zip(test, corner)])
shape_at = [{o["corner"]: TOKENS[S.SHAPES[o["shape"]]] for o in s["objects"]} for s in test]
say("scenes with a shape beside / none", [int(beside.sum()), int((~beside).sum())])
say("knows top from bottom, guesses left or right", round(100 * float(np.where(beside, 0.5, 1).mean()), 1))
for arm, seeds in runs.items():
    A = np.array([seeds[s]["own|place|free"] for s in sorted(seeds)])
    ok = A == truth["place"]
    half = np.array([[a in (w.get(c), w.get(c ^ 1)) for a, w, c in zip(row, shape_at, corner)] for row in A])
    say(
        f"{arm} | place | shape beside, none beside",
        [round(100 * float(ok[:, m].mean()), 1) for m in (beside, ~beside)],
    )
    say(f"{arm} | place | shape beside, each seed", [round(100 * float(v), 1) for v in ok[:, beside].mean(1)])
    say(f"{arm} | place | names a shape of the right half", round(100 * float(half.mean()), 1))
for arm, seeds in runs.items():
    pairs = lambda t: sorted(re.findall(r"(\w+) (" + "|".join(S.SHAPES) + ")", t))
    say(
        f"{arm} | captions, right three pairs in any order",
        [
            round(
                100
                * float(np.mean([pairs(str(t)) == pairs(S.caption(s)) for t, s in zip(seeds[k]["captions"], test)])),
                1,
            )
            for k in sorted(seeds)
        ],
    )
capital = {"yes": 3363, "no": 1400}
said = {f: R[f"{f}|presence|free"] for f in ("caption", "places")}
for f, a in said.items():
    want = np.array([capital[S.answer(s, "presence", x)] for s, x in zip(test, Q["presence"])])
    say(f"text: {f} | presence, capital Yes and No accepted", round(100 * float((a == want).mean()), 1))
json.dump(out, open("results.json", "w"), indent=1)
