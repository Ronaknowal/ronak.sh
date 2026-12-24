"""Train the same small network from clip labels with four pooling rules, and once from timed labels.

python clip_labels.py          trains what is missing (3 seeds, sets A and B), then prints the tables
python clip_labels.py --short  a quick trial: 1 seed, set A, 60 training steps, nothing saved
"""
import sys

import numpy as np

import sets
from intervals import average_precision, by_home
from network import listen, standardise, trained
from rules import event_counts, rates, segment_counts, to_events
from sounds import KINDS

RULES = ["max", "average", "linear softmax", "attention", "timed labels"]
SEEDS = (0, 1, 2)
AFTER = dict(width=3, gap=4, shortest=3)           # majority of 3 steps, close gaps under 0.5 s, drop under 0.3 s


def best_threshold(score, y):
    """The threshold with the largest F1 on validation labels."""
    options = np.unique(np.quantile(score, np.r_[np.linspace(0.02, 0.98, 97), 0.985, 0.99, 0.995]))
    f1 = [2 * ((score >= t) & (y > 0)).sum() / ((score >= t).sum() + (y > 0).sum()) for t in options]
    return float(options[int(np.argmax(f1))])


def scores_for(which, rule, seed, short=False):
    """Step and clip scores of one trained network on validation and test homes."""
    net, mean, spread = trained(which, rule, seed, steps=60 if short else None, keep=not short)
    out = {}
    for name, d in (("val", sets.validation(which)), ("test", sets.test(which))):
        out[name + "_steps"], out[name + "_clips"] = listen(net, standardise(d["mel"], mean, spread)[0], rule)
    return out


def measure(s, val, test):
    """All the numbers the tables need, for one trained network."""
    m, kinds = {}, range(len(KINDS))
    m["clip AP by kind"] = [average_precision(test["tags"][:, k], s["test_clips"][:, k]) for k in kinds]
    m["clip AP"] = np.mean(m["clip AP by kind"])
    m["step AP by kind"] = [average_precision(test["steps"][..., k], s["test_steps"][..., k]) for k in kinds]
    m["step AP"] = np.mean(m["step AP by kind"])
    true = test["steps"] > 0
    for name, limits in (("clip", [best_threshold(s["val_clips"][:, k], val["tags"][:, k]) for k in kinds]),
                         ("timed", [best_threshold(s["val_steps"][..., k].ravel(), val["steps"][..., k].ravel()) for k in kinds])):
        on = s["test_steps"] >= np.array(limits)
        m[name + " precision"], m[name + " recall"] = (on & true).sum() / max(on.sum(), 1), (on & true).sum() / true.sum()
        if name == "clip":                                      # wrong steps inside clips that were rightly called "no"
            no = (s["test_clips"] < np.array(limits)) & (test["tags"] == 0)
            m["missed"], m["false"], m["hidden"] = (~on & true).sum(), (on & ~true).sum(), (on & no[:, None]).sum()
        m[name + " events"], m[name + " segments"] = [], []
        for p, truth in zip(s["test_steps"], test["events"]):
            found = to_events(p, limits, KINDS, **AFTER)
            c = event_counts(truth, found)
            m[name + " events"].append([c["correct"], c["false"], c["missed"]])
            c = segment_counts(truth, found, 10)
            m[name + " segments"].append([c["correct"], c["false"], c["missed"]])
    return m


def f1(counts, rows=slice(None)):
    hit, false, missed = np.array(counts)[rows].sum(0)
    return rates(dict(correct=hit, false=false, missed=missed))[2]


if __name__ == "__main__":
    short = "--short" in sys.argv
    results = {}
    for which in ("A",) if short else ("A", "B"):
        val, test = sets.validation(which), sets.test(which)
        for rule in RULES:
            for seed in (0,) if short else SEEDS:
                results[which, rule, seed] = measure(scores_for(which, rule, seed, short), val, test)
        got = lambda rule, key: [m[key] for (w, r, _), m in results.items() if (w, r) == (which, rule)]
        line = lambda values: " ".join(f"{v:.2f}" for v in values)
        print(f"\nSet {which}: {len(test['mel'])} test clips from {len(set(test['home']))} homes. One number per training seed.")
        print(f"guessing: clip AP {test['tags'].mean():.2f}, step AP {test['steps'].mean():.2f}")
        print(f"{'trained with':15s} {'clip AP':>14s} {'step AP':>14s}   threshold from clip labels      threshold from timed labels")
        print(f"{'':45s}   step precision, recall          step precision, recall")
        for r in RULES:
            print(f"{r:15s} {line(got(r, 'clip AP'))} {line(got(r, 'step AP'))}   " + "   ".join(
                f"{line(got(r, t + ' precision'))}, {line(got(r, t + ' recall'))}" for t in ("clip", "timed")))
        print(f"\n{'F1 over':15s} scoring segments, events      scoring segments, events")
        for r in RULES:
            print(f"{r:15s} " + "   ".join(f"{line([f1(c) for c in got(r, t + ' segments')])}, {line([f1(c) for c in got(r, t + ' events')])}" for t in ("clip", "timed")))
        for key in ("clip AP by kind", "step AP by kind"):
            print(f"\n{key}, mean of seeds  " + " ".join(f"{k:>8s}" for k in KINDS))
            for r in RULES:
                print(f"{r:31s} " + " ".join(f"{v:8.2f}" for v in np.mean(got(r, key), 0)))
        print("\nattention, threshold from clip labels: true steps missed " + " ".join(str(v) for v in got("attention", "missed"))
              + "; false steps " + " ".join(str(v) for v in got("attention", "false"))
              + "; of these in clips it rightly calls no " + " ".join(str(v) for v in got("attention", "hidden")))
        if not short:
            def gap(rows):
                return np.mean([f1(a, rows) - f1(b, rows) for a, b in zip(got("linear softmax", "clip events"), got("max", "clip events"))])
            low, high = by_home(test["home"], gap, 1000)
            print(f"\nlinear softmax minus max, event F1, threshold from clip labels: {gap(slice(None)):+.2f}, 95% over homes {low:+.2f} to {high:+.2f}")
            homes = np.unique(test["home"])
            each = lambda rule, key: np.array([np.mean([f1(c, test["home"] == h) for c in got(rule, key)]) for h in homes])
            middle = each("linear softmax", "clip events")
            print(f"homes where it is ahead of max: {(middle > each('max', 'clip events')).sum()} of {len(homes)};"
                  f" where timed labels are ahead of it: {(each('timed labels', 'timed events') > middle).sum()} of {len(homes)}")
