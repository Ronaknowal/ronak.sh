"""The test: every saved model on trays drawn once from fresh seeds, by group, beside two simple baselines.

    python groups.py            needs models/ and limits.json (see suppress.py)
"""
import json
import os

import cv2
import numpy as np
import torch
from sklearn.ensemble import RandomForestClassifier

from ap import ap_table, judge, summary
from detector import TRAINING_SEED, cached, detect, load
from suppress import counts, final, models
from trays import NAMES, overlaps

GROUPS = {"ordinary": (500, 6, {}),
          "crowded, 10 to 16 objects": (300, 7, dict(count=(10, 16))),
          "half size": (300, 8, dict(scale=.5)),
          "checked cloth": (300, 10, dict(checked=True)),
          "equal sizes, no drink": (300, 11, dict(same_size=True, drink=False))}
DRAWS = 300


def blobs(picture, limit=40):
    """No learning: pixels unlike the surface, joined into blobs, named by size and fill."""
    smooth = cv2.GaussianBlur(picture.astype(np.float32), (3, 3), 0)
    unlike = np.abs(smooth - np.median(picture.reshape(-1, 3), 0)).max(2) > limit
    _, _, stats, _ = cv2.connectedComponentsWithStats(unlike.astype(np.uint8), connectivity=8)
    rows = []
    for x, y, w, h, n in stats[1:]:
        if n >= 25:
            kind = 2 if n / (w * h) < .5 or min(w, h) < 14 else 1 if max(w, h) > 32 else 0
            rows.append((n / (n + 200.), kind, [x, y, x + w, y + h]))
    rows.sort(key=lambda r: -r[0])
    return (np.array([r[0] for r in rows]), np.array([r[1] for r in rows], int),
            np.array([r[2] for r in rows], np.float32).reshape(-1, 4))


def shape(b):
    w, h = b[:, 2] - b[:, 0], b[:, 3] - b[:, 1]
    return np.c_[w, h, np.minimum(w, h) / np.maximum(w, h), np.abs(w - h)]


def rename(rows, forest):
    """The same blobs, ranked as before, with the class that a forest gives their shape."""
    names = forest.predict(shape(np.concatenate([b for _, _, b in rows])))
    ends = np.cumsum([len(b) for _, _, b in rows])[:-1]
    return [(s, k, b) for (s, _, b), k in zip(rows, np.split(names, ends))]


def placed(detections, truth, kinds):
    """For every object with a box in the right place: the best-scored such box, the class it names, the true class, the true box and the number of the tray."""
    rows = []
    for n, ((_, k, b), t, tk) in enumerate(zip(detections, truth, kinds)):
        if len(t):
            on = overlaps(t, b) >= .5
            rows += [(b[on[i].argmax()], k[on[i].argmax()], tk[i], t[i], n) for i in range(len(t)) if on[i].any()]
    return tuple(np.array(column) for column in zip(*rows))


def close_pairs(detections, truth, kinds, score_limit, least=.45):
    """Same-class objects whose boxes overlap by at least `least`: how many pairs, and in how many both are found."""
    pairs = both = 0
    for (s, k, b), t, tk in zip(detections, truth, kinds):
        if len(t) < 2:
            continue
        near = overlaps(t, t) * (tk[:, None] == tk[None])
        hit = (overlaps(t, b) >= .5) & (tk[:, None] == k[None]) & (s >= score_limit)[None]
        for i, j in zip(*np.where(np.triu(near, 1) >= least)):
            pairs += 1
            both += hit[i].any() and hit[j].any() and (hit[i] | hit[j]).sum() > 1
    return pairs, both


def error_kinds(detections, truth, kinds, score_limit):
    """Every reported box and every object gets one name (a simple form of the TIDE list, IoU 0.5 and 0.1)."""
    n = dict.fromkeys(["right", "duplicate", "wrong class", "poor place", "nothing there", "missed"], 0)
    for (s, k, b), t, tk in zip(detections, truth, kinds):
        m = s >= score_limit
        k, b, used = k[m], b[m], np.zeros(len(t), bool)
        iou = overlaps(b, t) if len(t) and len(b) else np.zeros((len(b), len(t)))
        for d in range(len(b)):
            own = np.where(tk == k[d], iou[d], 0) if len(t) else np.zeros(0)
            free = np.where(used, 0, own)
            if len(t) and free.max() >= .5:
                used[free.argmax()] = True
                n["right"] += 1
            elif len(t) and own.max() >= .5:
                n["duplicate"] += 1
            elif len(t) and iou[d].max() >= .5:
                n["wrong class"] += 1
            elif len(t) and iou[d].max() >= .1:
                n["poor place"] += 1
            else:
                n["nothing there"] += 1
        n["missed"] += int((~used).sum())
    return n


def spread(values, digits=1):
    return f"{np.mean(values):.{digits}f} ({min(values):.{digits}f} to {max(values):.{digits}f})"


if __name__ == "__main__":
    limits, saved = json.load(open("limits.json")), models()
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"on {device}; mean (lowest to highest) over the models of a rule")
    kept, results, found = {}, {}, {}
    for group, (n, seed, options) in GROUPS.items():
        name = "test-" + group.split(",")[0].replace(" ", "-")
        pictures, truth, kinds = cached(name, n, seed, **options)
        print(f"\n{group}: {n} trays, {sum(map(len, truth))} objects")
        base = judge([blobs(x) for x in pictures.permute(0, 2, 3, 1).numpy()], truth, kinds)
        print(f"  no-learning blobs: AP {summary(ap_table(base))['AP']:.1f}")
        for rule, paths in saved.items():
            limit, score = limits[rule]["iou_limit"], limits[rule]["score_limit"]
            rows = []
            for key, path in paths.items():
                raw = detect(load(path).to(device), pictures)
                plain, cleaned = final(raw, None), final(raw, limit)
                a, b = judge(plain, truth, kinds), judge(cleaned, truth, kinds)
                ta, tb = ap_table(a), ap_table(b)
                found[group, rule, key] = placed(plain, truth, kinds)
                _, named, true, _, _ = found[group, rule, key]
                pairs, both_plain = close_pairs(plain, truth, kinds, score)
                rows.append(dict(plain=summary(ta), cleaned=summary(tb), counts=counts(a, score), cleaned_counts=counts(b, score),
                                 per_class=(100 * np.nanmean(tb, 1)).tolist(), named=np.mean(named == true),
                                 pairs=pairs, both_plain=both_plain, both_cleaned=close_pairs(cleaned, truth, kinds, score)[1],
                                 errors=error_kinds(cleaned, truth, kinds, score)))
                if group == "ordinary":
                    kept[rule, key] = (a, b)
            results[group, rule] = rows
            g = lambda f: [f(r) for r in rows]
            print(f"  {rule} ({len(rows)} models)")
            print(f"    AP without suppression {spread(g(lambda r: r['plain']['AP']))}, with {spread(g(lambda r: r['cleaned']['AP']))};"
                  f" AP50 with {spread(g(lambda r: r['cleaned']['AP50']))}")
            print(f"    at the score limit: objects found {spread(g(lambda r: 100 * r['counts'][0]))}%, boxes per object found "
                  f"{spread(g(lambda r: r['counts'][1]), 2)}, after suppression {spread(g(lambda r: r['cleaned_counts'][1]), 2)}")
            print(f"    right class when the place is right {spread(g(lambda r: 100 * r['named']))}%;  AP with suppression by class "
                  + ", ".join(f"{NAMES[c]} {np.mean([r['per_class'][c] for r in rows]):.1f}" for c in range(3)))
            print(f"    close pairs {rows[0]['pairs']}: both found {spread(g(lambda r: r['both_plain']))}, "
                  f"after suppression {spread(g(lambda r: r['both_cleaned']))}")
            if group == "ordinary":
                print("    boxes after suppression:", {k: round(float(np.mean([r["errors"][k] for r in rows])), 1) for k in rows[0]["errors"]})

    print("\nclass from the true box alone (random forest on width, height, their ratio and difference)")
    _, b, k = cached("A", 3000, TRAINING_SEED["A"])
    forest = RandomForestClassifier(300, min_samples_leaf=5, random_state=0, n_jobs=4).fit(shape(np.concatenate(b)), np.concatenate(k))
    rng = np.random.default_rng(0)
    loose = np.concatenate(b)
    slack = RandomForestClassifier(300, min_samples_leaf=5, random_state=0, n_jobs=4).fit(
        shape(loose + rng.normal(0, 1, loose.shape)), np.concatenate(k))
    for group, (n, seed, options) in GROUPS.items():
        _, b, k = cached("test-" + group.split(",")[0].replace(" ", "-"), n, seed, **options)
        b, k = np.concatenate(b), np.concatenate(k)
        print(f"  {group}: {100 * forest.score(shape(b), k):.0f}%, with sides about 1 px off "
              f"{100 * slack.score(shape(b + rng.normal(0, 1, b.shape)), k):.0f}%, always the commonest class {100 * np.bincount(k).max() / len(k):.0f}%")

    print("\nadded after the results above were known: class from the shape of the networks' own boxes, for the objects they placed")
    print("  best of three forests per model: trained on true boxes, on sides 1 px off, on the model's own boxes on validation trays")
    pictures, truth, kinds = cached("validation", 500, 2)
    own = {}
    for rule, paths in saved.items():
        for key, path in paths.items():
            raw = detect(load(path).to(device), pictures)
            box, _, true, _, _ = placed(final(raw, None), truth, kinds)
            own[rule, key] = RandomForestClassifier(300, min_samples_leaf=5, random_state=0, n_jobs=4).fit(shape(box), true)
    for group in GROUPS:
        for rule, paths in saved.items():
            shown, networks, off = [], [], []
            for key in paths:
                box, named, true, exact, _ = found[group, rule, key]
                shown.append(100 * max(f.score(shape(box), true) for f in (forest, slack, own[rule, key])))
                networks.append(100 * np.mean(named == true))
                off.append(np.abs(box - exact).mean())
            print(f"  {group}, {rule}: shape of own box {spread(shown)}%, network {spread(networks)}%, sides off by {np.mean(off):.1f} px")

    print("\nadded later as well: the same blobs, named by the forest for sides 1 px off")
    for group, (n, seed, options) in GROUPS.items():
        pictures, truth, kinds = cached("test-" + group.split(",")[0].replace(" ", "-"), n, seed, **options)
        rows = [blobs(x) for x in pictures.permute(0, 2, 3, 1).numpy()]
        rows = rename(rows, slack)
        print(f"  {group}: AP {summary(ap_table(judge(rows, truth, kinds)))['AP']:.1f}")

    print("\nadded after a second review: a forest that has met boxes of the same kind of tray")
    print("  shape of own box, five folds: tested on the trays n with n % 5 = fold, trained on the other test trays of the group")
    for group in ("ordinary", "half size"):
        for rule, paths in saved.items():
            shown = []
            for key in paths:
                box, _, true, _, tray = found[group, rule, key]
                right = np.zeros(len(true), bool)
                for fold in range(5):
                    test = tray % 5 == fold
                    model = RandomForestClassifier(300, min_samples_leaf=5, random_state=0, n_jobs=4).fit(shape(box[~test]), true[~test])
                    right[test] = model.predict(shape(box[test])) == true[test]
                shown.append(100 * right.mean())
            print(f"  {group}, {rule}: {spread(shown)}%")

    shifts = (0, .5, 1, 1.5, 2)
    print("\nadded after a second review: AP of the blobs, by how far (px) the sides were shifted when the forest was trained")
    namers = [RandomForestClassifier(300, min_samples_leaf=5, random_state=0, n_jobs=4).fit(
        shape(loose + np.random.default_rng(0).normal(0, 1, loose.shape) * shift), np.concatenate(cached("A", 3000, TRAINING_SEED["A"])[2]))
        for shift in shifts]
    for group, (n, seed, options) in GROUPS.items():
        pictures, truth, kinds = cached("test-" + group.split(",")[0].replace(" ", "-"), n, seed, **options)
        rows = [blobs(x) for x in pictures.permute(0, 2, 3, 1).numpy()]
        scores = [summary(ap_table(judge(rename(rows, f), truth, kinds)))["AP"] for f in namers]
        print(f"  {group}: " + ", ".join(f"{shift} px {a:.1f}" for shift, a in zip(shifts, scores)))

    print(f"\npaired comparisons on the ordinary test, 95% interval from {DRAWS} draws of {GROUPS['ordinary'][0]} trays")
    rng, n = np.random.default_rng(0), GROUPS["ordinary"][0]
    weights = [None] + [np.bincount(rng.integers(0, n, n), minlength=n).astype(float) for _ in range(DRAWS)]
    drawn = {key: np.array([[100 * np.nanmean(ap_table(j, w)) for j in pair] for w in weights]) for key, pair in kept.items()}

    def compare(title, value, left, right):
        shared = [k for k in saved.get(left, {}) if k in saved.get(right, {})]
        if shared:
            d = np.array([value(drawn[left, k]) - value(drawn[right, k]) for k in shared])
            low, high = np.percentile(d.mean(0)[1:], [2.5, 97.5])
            print(f"  {title}: {left} minus {right} = {d[:, 0].mean():.1f}, interval {low:.1f} to {high:.1f}; "
                  f"model by model {[round(v, 1) for v in d[:, 0].tolist()]}")

    gain = lambda x: x[:, 1] - x[:, 0]
    compare("AP gained by suppression", gain, "one-to-many", "one-to-one")
    compare("AP gained by suppression", gain, "no-class-cost", "one-to-one")
    shared = [k for k in saved.get("one-to-many", {}) if k in saved.get("one-to-one", {})]
    if shared:
        d = np.array([drawn["one-to-many", k][:, 1] - drawn["one-to-one", k][:, 0] for k in shared])
        low, high = np.percentile(d.mean(0)[1:], [2.5, 97.5])
        print(f"  AP: one-to-many with suppression minus one-to-one without = {d[:, 0].mean():.1f}, interval {low:.1f} to {high:.1f}; "
              f"model by model {[round(v, 1) for v in d[:, 0].tolist()]}")
    json.dump({f"{g} | {r}": v for (g, r), v in results.items()}, open("results.json", "w"), indent=1, default=float)
