"""Score the nine kept networks on the test part: errors, pairs of arms, and how late they write."""
import csv

import numpy as np
import torch

import nine_sounds as ns
from scoring import CACHE, interval, load, per_voice, rate, write_down
from train_namers import Namer, score

ARMS = {"times-one-way": ("the times", "so far"), "order-one-way": ("the order", "so far"), "order-whole": ("the order", "whole clip")}


def networks():
    """{arm: [(seed, network, mean, sd), ...]}: the better rate on seed 11 (development part), then seeds 11, 12, 13."""
    out = {}
    for arm in ARMS:
        first = {r: torch.load(CACHE / f"{arm}-11-{r}.pt", weights_only=True)["dev"] for r in ("0.002", "0.005")}
        r = min(first, key=first.get)
        out[arm] = []
        for seed in (11, 12, 13):
            saved = torch.load(CACHE / f"{arm}-{seed}-{r}.pt", weights_only=True)
            net = Namer(arm == "order-whole")
            net.load_state_dict(saved["net"])
            out[arm].append((seed, net, saved["mean"].numpy(), saved["sd"].numpy()))
        print(f"{arm:14s} development error, seed 11: rate .002 {first['0.002']:.1f} %, rate .005 {first['0.005']:.1f} %, taken {r}")
    return out


def only(said):
    return [[n for n, _ in a] for a in said]


if __name__ == "__main__":
    dev, test = load("development"), load("test")
    rows, errors, waits = [], {}, {}
    nets = networks()
    print("\narm            told       hears        hold   seed 11   seed 12   seed 13     mean, 95% over 40 voices")
    for arm, runs in nets.items():
        on_dev = [score(n, dev, m, s) for _, n, m, s in runs]
        hold = min(range(1, 5), key=lambda h: np.mean([rate(dev, only([write_down(o.argmax(1), h) for o in out])) for out in on_dev]))
        each, errors[arm], waits[arm] = [], [], []
        for seed, net, m, s in runs:
            said = [write_down(o.argmax(1), hold) for o in score(net, test, m, s)]
            each.append(rate(test, only(said)))
            e, n = per_voice(test, only(said))
            errors[arm].append(e)
            for i, ((_, a, times), o) in enumerate(zip(test, said)):
                late = ""
                if [k for k, _ in o] == [t[2] for t in times] and arm != "order-whole":
                    # column j is known when frame 2j + 1 and the second half of its window have passed
                    late = [round(1000 * ((2 * j + 1) * .01 + .0125 - end)) for (_, j), (_, end, _) in zip(o, times)]
                    waits[arm].append([(k, w, round(1000 * (t[1] - t[0]))) for (k, _), w, t in zip(o, late, times)])
                rows.append([arm, seed, hold, i, " ".join(ns.NAMES[k] for k, _ in o), " ".join(map(str, late))])
        errors[arm] = np.array(errors[arm])
        low, high = interval(lambda p: 100 * errors[arm][:, p].sum((0, 2)) / 3 / n[p].sum(1), len(n))
        print(f"{arm:14s} {ARMS[arm][0]:10s} {ARMS[arm][1]:12s} {hold}    " + "".join(f"{x:7.1f} % " for x in each) + f"   {np.mean(each):5.1f} %  ({low:.1f} to {high:.1f})")
    print("\ndifference in points, same voices, 95% over voices; seeds with a lower error for the first")
    for a, b in (("order-one-way", "times-one-way"), ("order-whole", "order-one-way")):
        d = errors[a] - errors[b]
        low, high = interval(lambda p: 100 * d[:, p].sum((0, 2)) / 3 / n[p].sum(1), len(n))
        print(f"{a} minus {b}: {100 * d.sum() / 3 / n.sum():+.1f}  ({low:+.1f} to {high:+.1f});  {(d.sum(1) < 0).sum()} of 3 seeds, "
              f"{(d.sum(0) < 0).sum()} voices lower, {(d.sum(0) > 0).sum()} higher, {(d.sum(0) == 0).sum()} equal")
    print("\nms from the end of a sound to the moment its name is written, clips that are right throughout")
    for arm in ("times-one-way", "order-one-way"):
        for kinds, label in (((1, 2, 3, 4, 5, 6, 9), "the other seven"), ((7, 8), "t and k")):
            w = np.array([x[1] for c in waits[arm] for x in c if x[0] in kinds])
            if not len(w):
                print(f"{arm:14s} {label:16s} no clip was right throughout")
                continue
            print(f"{arm:14s} {label:16s} {len(w):5d} sounds   middle {np.median(w):5.0f}   middle half {np.percentile(w, 25):.0f} to {np.percentile(w, 75):.0f}   written before the end {100 * (w < 0).mean():.0f} %")
    with open("score_namers.csv", "w", newline="") as f:
        csv.writer(f).writerows([["arm", "seed", "hold", "test_clip", "answer", "ms_after_end_of_each_sound"], *rows])
