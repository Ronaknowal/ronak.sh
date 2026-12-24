"""Non-maximum suppression by hand, and limits chosen on the validation trays.

    python suppress.py          hand trace, check against torchvision, then the models found in models/
"""
import glob
import json
import re

import numpy as np
import torch
from torchvision.ops import nms as torchvision_nms

from ap import ap_table, judge, summary
from trays import NAMES, overlaps

KEEP = 100  # boxes per picture that are scored


def suppress(scores, kinds, boxes, limit):
    """Keep the best box, delete boxes of its class that overlap it by more than the IoU limit, repeat."""
    kept = []
    for c in np.unique(kinds):
        own = np.flatnonzero(kinds == c)
        own = own[np.argsort(-scores[own], kind="stable")]
        close = overlaps(boxes[own], boxes[own]) > limit
        deleted = np.zeros(len(own), bool)
        for i in range(len(own)):
            if not deleted[i]:
                kept.append(own[i])
                deleted |= close[i]
    kept = np.array(kept, int)
    return kept[np.argsort(-scores[kept], kind="stable")]


def final(raw, limit):
    """Raw detections to at most KEEP boxes per picture; limit None means no suppression."""
    out = []
    for s, k, b in raw:
        i = np.arange(len(s)) if limit is None else suppress(s, k, b, limit)
        out.append((s[i[:KEEP]], k[i[:KEEP]], b[i[:KEEP]]))
    return out


def counts(judged, score_limit):
    """At IoU level 0.5: share of objects found, boxes on an object per object found, wrong boxes per picture."""
    found = sum((j["right"][0] & (j["score"] >= score_limit)).sum() for j in judged)
    near = sum((j["near"] & (j["score"] >= score_limit)).sum() for j in judged)
    seen = sum((j["score"] >= score_limit).sum() for j in judged)
    objects, pictures = sum(j["truths"].sum() for j in judged), len(judged[0]["truths"])
    return found / objects, near / max(found, 1), (seen - near) / pictures


def models():
    """{rule: {(set, seed): path}} for every saved model."""
    out = {}
    for path in sorted(glob.glob("models/*.pt")):
        rule, data, seed = re.match(r"(.+)-([AB])-(\d+)\.pt", path.replace("\\", "/").split("/")[-1]).groups()
        out.setdefault(rule, {})[data, int(seed)] = path
    return out


if __name__ == "__main__":
    print("two spoons lie head to tail; five raw boxes")
    names = "PQRST"
    boxes = np.array([[20, 20, 52, 50], [22, 19, 53, 50], [26, 16, 58, 46], [27, 17, 58, 47], [70, 60, 94, 84]], float)
    scores, kinds = np.array([.90, .70, .85, .60, .80]), np.array([2, 2, 2, 2, 0])
    for i in range(5):
        print(f"  {names[i]} {NAMES[kinds[i]]:5s} score {scores[i]:.2f}  {boxes[i].astype(int).tolist()}")
    print("  IoU with P:", {names[i]: round(float(overlaps(boxes[:1], boxes)[0, i]), 2) for i in (1, 2, 3)},
          " with R:", {names[i]: round(float(overlaps(boxes[2:3], boxes)[0, i]), 2) for i in (1, 3)})
    for limit in (.5, .7, .95):
        print(f"  IoU limit {limit}: kept", [names[i] for i in suppress(scores, kinds, boxes, limit)])

    g = np.random.default_rng(0)
    corner = g.uniform(0, 90, (300, 2))
    b, s = np.c_[corner, corner + g.uniform(5, 45, (300, 2))].astype(np.float32), g.random(300).astype(np.float32)
    same = all(suppress(s, np.zeros(300, int), b, t).tolist()
               == torchvision_nms(torch.tensor(b), torch.tensor(s), t).tolist() for t in (.1, .3, .5, .7, .9))
    print("same boxes in the same order as torchvision, five limits:", same)

    found = models()
    if not found:
        raise SystemExit("no models/ folder: train one with detector.py first")
    from detector import cached, detect, load
    device = "cuda" if torch.cuda.is_available() else "cpu"
    pictures, truth, kinds = cached("validation", 500, 2)
    print(f"\n500 validation trays, on {device}. AP for each IoU limit, mean over the models of a rule")
    chosen = {}
    for rule, paths in found.items():
        raw = {key: detect(load(path).to(device), pictures) for key, path in paths.items()}
        table = {limit: [summary(ap_table(judge(final(r, limit), truth, kinds)))["AP"] for r in raw.values()]
                 for limit in (None, .3, .4, .5, .6, .7, .8, .9)}
        best = max((k for k in table if k), key=lambda k: np.mean(table[k]))
        judged = [judge(final(r, None), truth, kinds) for r in raw.values()]
        # the highest score limit at which nine objects in ten are found; eight in ten if that is out of reach
        share, score = next((goal, round(float(x), 2)) for goal in (.9, .8, 0) for x in np.arange(.99, .0, -.01)
                            if np.mean([counts(j, x)[0] for j in judged]) >= goal)
        chosen[rule] = dict(iou_limit=best, score_limit=score, found=share)
        print(f"  {rule} ({len(paths)} models): " + ", ".join(f"{k or 'none'} {np.mean(v):.1f}" for k, v in table.items()))
        print(f"    chosen: IoU limit {best}, score limit {score} (at least {share:.0%} of objects found)")
    json.dump(chosen, open("limits.json", "w"), indent=1)
