"""Votes against averages on drawn signs: one, two and four forms; the dial; uneven cards.

    python exams.py tune 990          every setting, on validation signs (worlds 990, 991, 992)
    python exams.py choose            one setting for each rule and description -> settings.json
    python exams.py final 910         the chosen settings, on test signs (worlds 910 to 921)

Each run of tune and final writes runs/<mode>-<world>.json.
"""
import json
import sys
import time

import numpy as np

from signs import NAMES, TEST, VALIDATION, deal, tables, width_and_gap
from vote import average_rule, averages, cosine_kernel, corrected, nearest, squared_distance, vote

TAUS = [1000, 1, 1 / 2, 1 / 4, 1 / 8, 1 / 12, 1 / 16, 1 / 24, 1 / 32, 1 / 48, 1 / 64, 1 / 128]
PENALTIES = [.03, .1, .3, 1, 3, 10, 30, 100]
STRAIGHT = [.003, .01, .03, .1, .3, 1, 3, 10, 30, 100, 300, 1000]     # penalties of the straight-line rival
# name: ways, forms, examples of each form (None: 1 to 10 at random), asked drawings of each form, cards
EXAMS = {"5-way 5-shot": (5, 1, 5, 10, 300), "20-way 5-shot": (20, 1, 5, 10, 60),
         "1 form": (10, 1, 8, 8, 150), "2 forms": (10, 2, 4, 4, 150), "4 forms": (10, 4, 2, 2, 150),
         "uneven 5-way": (5, 1, None, 10, 300), "uneven 20-way": (20, 1, None, 10, 60)}


def card(world, exam, number, signs):
    ways, forms, k, asked, _ = EXAMS[exam]
    rng = np.random.default_rng([world, list(EXAMS).index(exam), number])
    counts = [[k] * forms] * ways if k else [[c] for c in rng.integers(1, 11, ways)]
    return deal(rng, signs, ways, counts, asked)


def all_rules(x, dealt, N, K0, setting=None):
    """name -> scores. With `setting` only the chosen values; otherwise every value of every list."""
    rows, labels, forms, questions, _ = dealt
    e, q = x[rows], x[questions]
    cos, among = q @ e.T, e @ e.T
    out = {"average": average_rule(q, e, labels, N), "pulled average": average_rule(q, e, labels, N, K0),
           "nearest": nearest(cos, labels, N)}
    for i, tau in enumerate(TAUS):
        out[f"sum|{i}"] = vote(cos, labels, N, tau)
        out[f"mean|{i}"] = vote(cos, labels, N, tau, per_class=True)
    for i, tau in enumerate(TAUS[1:], 1):
        want = range(len(PENALTIES)) if setting is None else [setting["corrected"][1]] if setting["corrected"][0] == i else []
        if want:
            for j, s in zip(want, corrected(cosine_kernel(cos, tau), cosine_kernel(among, tau), labels, N, [PENALTIES[j] for j in want])):
                out[f"corrected|{i}|{j}"] = s
    want = range(len(STRAIGHT)) if setting is None else [setting["straight"][0]]
    for j, s in zip(want, corrected(cos, among, labels, N, [STRAIGHT[j] for j in want])):
        out[f"straight|{j}"] = s
    if forms.max() + 1 > N:
        c, J = averages(e, forms, forms.max() + 1), (forms.max() + 1) // N
        out["forms known"] = (-squared_distance(q, c)).reshape(len(q), N, J).max(2)
    return out


def run(mode, world):
    began = time.time()
    settings = json.load(open("settings.json")) if mode == "final" else None
    signs, table = (TEST if mode == "final" else VALIDATION), tables(world)
    out = {"world": world, "width": {}, "exams": {}}
    for name in NAMES:
        x = table[name]
        width, gap = width_and_gap(x)
        out["width"][name] = [width, gap]
        for exam, (N, *_, cards) in EXAMS.items():
            right, by_count = {}, {}
            uneven = exam.startswith("uneven")
            for number in range(cards):
                dealt = card(world, exam, number, signs)
                truth, K = dealt[4], np.bincount(dealt[1], minlength=N)
                for rule, score in all_rules(x, dealt, N, width / gap, settings and settings[name]).items():
                    hit = score.argmax(1) == truth
                    right.setdefault(rule, []).append(hit.mean())
                    if uneven:
                        table_ = by_count.setdefault(rule, np.zeros((11, 2)))
                        np.add.at(table_, K[truth], np.stack([hit, np.ones(len(hit))], 1))
            result = {"right": {r: float(np.mean(v)) for r, v in right.items()}}
            if uneven:                                   # pooled over all cards: right answers and questions for 1 to 10 examples
                result["by count"] = {r: t[1:].astype(int).tolist() for r, t in by_count.items()}
            out["exams"].setdefault(exam, {})[name] = result
        print(mode, world, name, round(time.time() - began), "s", flush=True)
    json.dump(out, open(f"runs/{mode}-{world}.json", "w"), separators=(",", ":"))


def choose(worlds=(990, 991, 992)):
    """For each rule and description the setting with the best mean over the seven exams and three worlds."""
    runs = [json.load(open(f"runs/tune-{w}.json")) for w in worlds]
    settings, edges = {}, []
    for name in NAMES:
        settings[name] = {}
        every = {r: np.mean([run_["exams"][e][name]["right"][r] for run_ in runs for e in EXAMS])
                 for r in runs[0]["exams"]["5-way 5-shot"][name]["right"]}
        for rule in ("sum", "mean", "corrected", "straight"):
            best = max((r for r in every if r.startswith(rule + "|")), key=every.get)
            place = [int(i) for i in best.split("|")[1:]]
            settings[name][rule] = place
            longest = {"sum": [11], "mean": [11], "corrected": [11, 7], "straight": [11]}[rule]
            edges += [f"{name}, {rule}: {place}" for i, last, first in zip(place, longest, (rule == "corrected", 0)) if i in (first, last)]
            shown = [f"tau 1/{1 / TAUS[place[0]]:g}"] * (rule != "straight") + [f"r {(STRAIGHT if rule == 'straight' else PENALTIES)[place[-1]]}"] * (rule in ("corrected", "straight"))
            print(f"{name:18s} {rule:10s} {', '.join(shown):18s} mean score {every[best]:.4f}")
    print("at the end of a list:", edges or "none")
    json.dump(settings, open("settings.json", "w"), indent=1)


if __name__ == "__main__":
    if sys.argv[1] == "choose":
        choose()
    else:
        run(sys.argv[1], int(sys.argv[2]))
