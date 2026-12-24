"""The order of the sounds is given. Where does each one start? Five ways and a floor, test part."""
import csv

import numpy as np

import window_rule as wr
from score_namers import networks
from scoring import CACHE, interval, load
from train_namers import score


def path(scores, order):
    """Best way to give every step to the sounds in their order. A step may also belong to no sound (name 0)
    before, between and after them. Returns the first and the last step of every sound."""
    states = [s for k in order for s in (0, k)] + [0]                 # 0 k1 0 k2 ... 0
    gain = np.full(len(states), -np.inf)
    gain[0], gain[1] = scores[0, 0], scores[0, states[1]]
    back = []
    for row in scores[1:]:
        come = np.stack([gain, np.r_[-np.inf, gain[:-1]], np.r_[-np.inf, -np.inf, gain[:-2]]])
        come[2, ::2] = -np.inf                                         # only a 0 may be jumped over
        take = come.argmax(0)
        gain = come.max(0) + row[states]
        back.append(take)
    s = len(states) - 1 if gain[-1] > gain[-2] else len(states) - 2
    walk = [s]
    for take in back[::-1]:
        s -= take[s]
        walk.append(s)
    walk = np.array(walk[::-1])
    return [(np.nonzero(walk == 2 * u + 1)[0][0], np.nonzero(walk == 2 * u + 1)[0][-1]) for u in range(len(order))]


def starts(clips, scores, step, rule="first"):
    out = []
    for (_, a, times), s in zip(clips, scores):
        runs = path(s, [t[2] for t in times])
        if rule == "first":                                            # halfway between that step and the one before it
            out.append([b * step - .005 for b, _ in runs[1:]])
        else:                                                          # halfway between the last step of one name and the first of the next
            out.append([(runs[u][1] + runs[u + 1][0] + 1) / 2 * step - .005 for u in range(len(runs) - 1)])
    return out


def misses(clips, found):
    """voice, clip, sound, quiet before it?, absolute error in ms"""
    out = []
    for i, ((v, _, times), f) in enumerate(zip(clips, found)):
        for u in range(1, len(times)):
            out.append((v, i, u, times[u][0] - times[u - 1][1] > 1e-6, 1000 * abs(f[u - 1] - times[u][0])))
    return np.array(out)


if __name__ == "__main__":
    train, dev, test = load("training"), load("development"), load("test")
    usual = {k: np.mean([b - a for _, _, t in train for a, b, n in t if n == k]) for k in range(1, 10)}

    def shares(clips, weigh):
        out = []
        for _, _, t in clips:
            w = np.cumsum([weigh(s[2]) for s in t])
            out.append(list(t[0][0] + (t[-1][1] - t[0][0]) * w[:-1] / w[-1]))
        return out

    ways = {"equal parts": [shares(test, lambda k: 1)], "usual length of each sound": [shares(test, usual.get)]}
    bands = np.load(CACHE / "bands.npz")
    wr.mean, wr.sd = bands["mean"], bands["sd"]
    W = np.load(CACHE / "window_rule.npz")["w160"]
    ways["window rule, 160 ms ahead"] = [starts(test, wr.score(test, W, 160), .01)]
    nets = networks()
    ways["network told the times"] = [starts(test, score(n, test, m, s), .02) for _, n, m, s in nets["times-one-way"]]
    whole = nets["order-whole"]
    on_dev = {rule: np.mean([misses(dev, starts(dev, score(n, dev, m, s), .02, rule))[:, 4].mean() for _, n, m, s in whole]) for rule in ("first", "halfway")}
    rule = min(on_dev, key=on_dev.get)
    print("CTC, whole clip: rule from the development part:", ", ".join(f"{k} {v:.1f} ms" for k, v in on_dev.items()), "->", rule)
    ways["network told the order (CTC)"] = [starts(test, score(n, test, m, s), .02, rule) for _, n, m, s in whole]
    ways["true starts on 20 ms columns"] = [[[round((t[0] + .005) / .02) * .02 - .005 for t in c[2][1:]] for c in test]]
    print("\nmean distance from the true start of a sound, ms; 95% over 40 voices       no quiet before     quiet before")
    rows = []
    for way, runs in ways.items():
        m = [misses(test, r) for r in runs]
        gap = np.mean([x[:, 4] for x in m], 0)
        v, quiet = m[0][:, 0].astype(int), m[0][:, 3] > 0
        parts = []
        for keep in (~quiet, quiet):
            total = np.bincount(v[keep], gap[keep], 40)
            n = np.bincount(v[keep], minlength=40)
            low, high = interval(lambda p: total[p].sum(1) / n[p].sum(1), 40)
            parts.append(f"{gap[keep].mean():6.1f} ({low:.1f}-{high:.1f})")
        runs_text = "" if len(m) == 1 else "   seeds, no quiet: " + " ".join(f"{x[~quiet, 4].mean():.1f}" for x in m)
        print(f"{way:32s}" + " " * 36 + "   ".join(parts) + runs_text)
        for i in range(len(gap)):
            rows.append([way, *m[0][i, :3].astype(int), int(quiet[i]), *[round(x[i, 4], 1) for x in m]])
    print(f"starts counted: {(~quiet).sum()} without and {quiet.sum()} with quiet before")
    with open("lengths.csv", "w", newline="") as f:
        csv.writer(f).writerows([["way", "voice", "clip", "sound", "quiet_before", "miss_ms_run_1", "run_2", "run_3"], *rows])
