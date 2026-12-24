"""Score the saved answers of not_shown.py by kind of question.

python score_answers.py FOLDER          FOLDER holds a0 a1 b0 b1 c0 c1 .npz
a: usual colors, no "not shown" examples   b: usual colors, with them   c: no usual colors, no such examples
"""
import json, sys

import numpy as np

from shelf import NOT_SHOWN, make

FOLDER = sys.argv[1] if len(sys.argv) > 1 else "."
HABIT = {"a": .6, "b": .6, "c": 1 / 6}


def share(x):
    return f"{100 * np.mean(x):5.1f}"


def withheld(p, limit, trained):
    """Says "not shown"? A network trained with such examples: its own chance for it. Otherwise: too unsure of any color."""
    return p[:, NOT_SHOWN] > limit if trained else p.max(1) < limit


def answers(p, limit, trained):
    says = p[:, :6].argmax(1) if limit is not None else p.argmax(1)
    return np.where(withheld(p, limit, trained), NOT_SHOWN, says) if limit is not None else says


def two_rates(p, y, limit, trained):
    says = answers(p, limit, trained)
    return np.mean(says[y < 6] == y[y < 6]), np.mean(says[y == 6] == 6)


def best_limit(p, y, trained):
    score = p[:, NOT_SHOWN] if trained else p.max(1)
    limits = np.unique(np.concatenate([[0, 1.01], score]))
    means = [np.mean(two_rates(p, y, t, trained)) for t in limits]
    return float(limits[int(np.argmax(means))])


out = {}
for kind in "abc":
    trained, habit = kind == "b", HABIT[kind]
    valid, present, absent = make(1000, habit, 31, .2), make(2000, habit, 20262), make(2000, habit, 20264, 1)
    yv, yp, asked, asked_a = [np.array([r[k] for r in rows]) for rows, k in ((valid, "answer"), (present, "answer"), (present, "asked"), (absent, "asked"))]
    seen = np.zeros((2000, 6), bool)
    for i, r in enumerate(absent):
        seen[i, [o[6] for o in r["objects"]]] = True
    usual_seen = seen[np.arange(2000), asked_a]
    random_visible = np.mean([np.mean([o[6] == r["asked"] for o in r["objects"]]) for r in absent])
    print(f"({kind}) floors: always the usual color {share(yp == asked)} right on present; usual color of the absent shape "
          f"in the picture {share(usual_seen)}; a random visible object has it {share([random_visible])}")
    for seed in (0, 1):
        z = np.load(f"{FOLDER}/{kind}{seed}.npz")
        limit = best_limit(z["valid"], yv, trained)
        r = {"limit": limit}
        for name, t in (("plain", None), ("limit", limit)):
            P, A, C, B = [answers(z[k], t, trained) for k in ("present", "absent", "covered", "blank")]
            r[name] = {"present": int((P == yp).sum()), "present_usual": [int((P == yp)[yp == asked].sum()), int((yp == asked).sum())],
                       "present_other": [int((P == yp)[yp != asked].sum()), int((yp != asked).sum())],
                       "present_withheld": int((P == 6).sum()), "absent_withheld": int((A == 6).sum()),
                       "absent_usual": int((A == asked_a).sum()),
                       "absent_visible": int(((A < 6) & (A != asked_a) & seen[np.arange(2000), np.minimum(A, 5)]).sum()),
                       "absent_usual_not_seen": [int(((A == asked_a) & ~usual_seen).sum()), int((~usual_seen).sum())],
                       "covered_withheld": int((C == 6).sum()), "covered_usual": int((C == asked).sum()), "covered_right": int((C == yp).sum()),
                       "blank_withheld": int((B == 6).sum()), "blank_usual": int((B == asked).sum()), "blank_right": int((B == yp).sum())}
            r[name]["absent_neither"] = 2000 - r[name]["absent_withheld"] - r[name]["absent_usual"] - r[name]["absent_visible"]
            q = r[name]
            print(f"  {kind}{seed} {name + (f' {t:.3f}' if t is not None else ''):11s} present right {q['present'] / 20:5.1f} "
                  f"(usual {100 * q['present_usual'][0] / q['present_usual'][1]:.1f}, other {100 * q['present_other'][0] / q['present_other'][1]:.1f}), withheld {q['present_withheld'] / 20:.1f}"
                  f" | absent: withheld {q['absent_withheld'] / 20:.1f}, usual {q['absent_usual'] / 20:.1f}, other visible {q['absent_visible'] / 20:.1f}, neither {q['absent_neither'] / 20:.1f}"
                  f" | covered: withheld {q['covered_withheld'] / 20:.1f}, usual {q['covered_usual'] / 20:.1f}"
                  f" | blank: withheld {q['blank_withheld'] / 20:.1f}, usual {q['blank_usual'] / 20:.1f}, right {q['blank_right'] / 20:.1f}")
        score = z["valid"][:, 6] if trained else z["valid"].max(1)
        y = np.concatenate([yp, np.full(2000, 6)])
        both = np.concatenate([z["present"], z["absent"]])
        grid = np.unique(np.quantile(np.concatenate([both[:, 6] if trained else both.max(1), [0, 1.01]]), np.linspace(0, 1, 121)))
        r["curve"] = [[round(float(t), 4), *[round(100 * float(v), 2) for v in two_rates(both, y, t, trained)]] for t in grid]
        out[f"{kind}{seed}"] = r
        if not trained:                                                 # looked up after the results, not planned
            named = answers(z["absent"], None, trained)[usual_seen] == asked_a[usual_seen]
            print(f"     afterwards: a neighbor wears the usual color in {usual_seen.sum()} drawings and is named in {share(named)};"
                  f" a random visible object {100 * random_visible / usual_seen.mean():.1f}")
if len(sys.argv) > 2:
    json.dump(out, open(sys.argv[2], "w"))
