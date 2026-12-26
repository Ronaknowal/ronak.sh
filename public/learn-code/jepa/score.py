"""Read the saved features with the shared ruler (ssl_eval.py), and the rivals that need no training.

Main exam: 2 labelled pictures of each of the 8 cloths. Beside it: 10 of each. 20 draws, the same rows for every
encoder of a seed; chance is 1/8.

    python score.py runs            features -> runs/scores.json
    python score.py runs rivals     pixels and the frequency rules -> runs/rivals.json
"""
import json, sys
from pathlib import Path

import numpy as np

from quilts import draw, patches, strengths_by_piece, stripe_strengths
from ssl_eval import blank_columns, few_label_draws, few_label_probe

LABELLED, VALIDATION, TEST, DRAWS = (2, 800), (3, 1000), (4, 2000), 20


def exam(f, seed, part=TEST):
    """f: features of the 800 labelled pictures, then of the exam pictures. {labels per cloth: share named rightly}"""
    kind, truth = [draw(p[1], 10 * seed + p[0])[1] for p in (LABELLED, part)]
    f = np.asarray(f, float); known, new = f[:LABELLED[1]], f[LABELLED[1]:]
    score = lambda many: float((few_label_probe(known, kind, new, few_label_draws(kind, np.arange(len(kind)), many, DRAWS, seed)) == truth).mean())
    return {"2": round(score(2), 5), "10": round(score(10), 5), "blank": int(blank_columns(known).sum())}


def blurred_strengths(x):
    """The frequency rule with neighbouring waves added up, which forgives a small change of width or direction."""
    power, near = np.abs(np.fft.fft2(x)) ** 2, np.arange(-3, 4)
    weight = np.exp(-near**2 / 2) / np.exp(-near**2 / 2).sum()
    for axis in (1, 2):
        power = sum(w * np.roll(power, n, axis) for w, n in zip(weight, near))
    return power[:, :, :17].reshape(len(x), -1)


def rivals(seeds):
    out = []
    for seed in seeds:
        for world in ("quilts", "cloth"):
            x = np.concatenate([draw(p[1], 10 * seed + p[0], world == "quilts")[0] for p in (LABELLED, TEST)])
            for name, f in (("pixels", x.reshape(len(x), -1)), ("frequency rule, whole picture", stripe_strengths(x)), ("frequency rule, by piece", strengths_by_piece(x)),
                            ("frequency rule, blurred", blurred_strengths(x))):
                out.append(dict(seed=seed, world=world, rival=name, **exam(f, seed)))
                print(out[-1], flush=True)
    return out


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    if "rivals" in sys.argv:
        (folder / "rivals.json").write_text(json.dumps(rivals(range(2001, 2011))))
        raise SystemExit
    goal = folder / "scores.json"
    scores = json.loads(goal.read_text()) if goal.exists() else {}
    for path in sorted(folder.glob("features_*.npz"), key=lambda p: int(p.stem.split("_t")[-1])):
        step, q = path.stem.split("_t")[-1], np.load(path)
        for name, f in zip(q["names"], q["features"]):
            if step in scores.get(str(name), {}):
                continue
            scores.setdefault(str(name), {})[step] = exam(f, int(str(name).split("_s")[-1]), VALIDATION if len(f) == 1800 else TEST)
        goal.write_text(json.dumps(scores)); print(path.stem, flush=True)
