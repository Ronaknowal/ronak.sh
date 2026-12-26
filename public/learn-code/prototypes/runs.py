"""Every measurement of the lesson.

    python runs.py tune 1090 1091 1092     # validation signs: every setting on its list -> runs/tune-1090.json ...
    python runs.py choose                  # best mean over these worlds -> settings.json
    python runs.py final 1000              # test signs, chosen settings, one world -> runs/final-1000.json

All rules and all descriptions get the same cards. Scores are counts of right answers.
"""
import json
import os
import sys
import time

import numpy as np

import words as told
from rules import (Fitted, averages, best_of_class, closest_to_all, nearest_average, nearest_card, pulled,
                   several_averages, soft_vote, unit)
from spaces import NAMES, PAST, W, along_the_line, directions_in_use, tables, treat, width_and_gap

HERE = os.path.dirname(os.path.abspath(__file__))
SIGNS = {"tune": np.arange(360, 440), "final": np.arange(440, 600)}
PENALTIES = [.003, .01, .03, .1, .3, 1, 3, 10, 30, 100, 300, 1000]
PRICES = [1, 1.5, 2, 2.5, 3, 4, 6]                       # in units of the usual squared width of a past sign
TAUS = [.01, .02, .03, .05, .07, .1, .15, .2, .3, .5]    # sharpness of the soft vote
DEALS = {"tune": 150, "final": 100}                      # deals for each table entry; uneven examples need ten times as many
WORD_DEALS = 400
SHOWN = ["raw pixels", "stroke directions", "linear map"]  # final worlds: forms and uneven examples in these three


def deal(rng, signs, N, drawings):
    """N different signs and, for each, `drawings` different writers: rows of the tables [N, drawings]."""
    chosen = rng.choice(signs, N, replace=False)
    return chosen[:, None] * W + np.argsort(rng.random((N, W)), 1)[:, :drawings]


class Count(dict):
    def add(self, name, score, truth, weight=None):
        right, asked = self.get(name, (0, 0))
        hit = score.argmax(1) == truth
        self[name] = (right + int(hit.sum()), asked + len(truth))


def equal_cards(table, seed, signs, deals, settings=None):
    """F1. 20 ways; 2, 5 or 10 cards for each sign; 10 questions for each."""
    out = {}
    for K in (2, 5, 10):
        rng, count, N = np.random.default_rng([seed, 1, K]), Count(), 20
        truth, labels = np.repeat(np.arange(N), 10), np.repeat(np.arange(N), K)
        for _ in range(deals):
            rows = deal(rng, signs, N, K + 10)
            cards, asked = table[rows[:, :K].ravel()], table[rows[:, K:].ravel()]
            c = averages(cards, labels, N)
            count.add("average", nearest_average(asked, c), truth)
            count.add("average, scaled again, cosine", unit(asked) @ unit(c).T, truth)
            count.add("nearest card", nearest_card(asked, cards, labels, N), truth)
            count.add("point closest to all", nearest_average(asked, closest_to_all(cards, labels, N)), truth)
            fitted = Fitted(asked, cards, labels, N)
            for penalty in PENALTIES if settings is None else [settings[f"{K} cards"]]:
                count.add(f"fitted {penalty}" if settings is None else "fitted", fitted(penalty), truth)
        out[f"{K} cards"] = count
    return out


def forms(table, seed, signs, deals, width, settings=None):
    """F2. A class is J signs under one name. 10 ways, 8 cards in all, 8 questions."""
    out = {}
    for J in (1, 2, 4):
        rng, count, N = np.random.default_rng([seed, 2, J]), Count(), 10
        each = 8 // J
        labels, form = np.repeat(np.arange(N), 8), np.repeat(np.arange(N * J), each)
        for _ in range(deals):
            rows = deal(rng, signs, N * J, 2 * each)
            cards, asked = table[rows[:, :each].ravel()], table[rows[:, each:].ravel()]
            count.add("average", nearest_average(asked, averages(cards, labels, N)), labels)
            count.add("nearest card", nearest_card(asked, cards, labels, N), labels)
            count.add("two averages", several_averages(asked, cards, labels, N), labels)
            count.add("forms known", best_of_class(nearest_average(asked, averages(cards, form, N * J)), np.repeat(np.arange(N), J), N), labels)
            for price in PRICES if settings is None else [settings["price"]]:
                count.add(f"split {price}" if settings is None else "split while it pays", several_averages(asked, cards, labels, N, price * width), labels)
            for tau in TAUS if settings is None else [settings["tau"]]:
                count.add(f"vote {tau}" if settings is None else "soft vote", soft_vote(asked, cards, labels, N, tau), labels)
            fitted = Fitted(asked, cards, labels, N)
            for penalty in PENALTIES if settings is None else [settings["forms"]]:
                count.add(f"fitted {penalty}" if settings is None else "fitted", fitted(penalty), labels)
        out[f"{J} forms"] = count
    return out


def uneven(table, seed, signs, deals, width, between, settings=None):
    """F3. 5 ways; each sign has its own number of cards, 1 to 10. Counts are kept by that number."""
    rng, N, centre = np.random.default_rng([seed, 3]), 5, table[:PAST * W].mean(0)
    truth, right, asked_of = np.repeat(np.arange(N), 10), {}, np.zeros(11, int)
    in_shares = {}
    for _ in range(10 * deals):
        rows, K = deal(rng, signs, N, W), rng.integers(1, 11, N)
        labels = np.repeat(np.arange(N), K)
        cards = table[np.concatenate([rows[n, :K[n]] for n in range(N)])]
        asked = table[rows[:, 10:].ravel()]
        c = averages(cards, labels, N)
        plain = nearest_average(asked, c)
        score = {"average": plain, "bias corrected": plain + width / K,
                 "scaled to length 1": nearest_average(asked, unit(c)),
                 "pulled": nearest_average(asked, pulled(c, K, width / between, centre)),
                 "nearest card": nearest_card(asked, cards, labels, N)}
        fitted = Fitted(asked, cards, labels, N)
        for penalty in PENALTIES if settings is None else [settings["uneven"]]:
            score[f"fitted {penalty}" if settings is None else "fitted"] = fitted(penalty)
        np.add.at(asked_of, K, 10)
        for name, s in score.items():
            hit = (s.argmax(1) == truth).reshape(N, 10).sum(1)
            np.add.at(right.setdefault(name, np.zeros(11, int)), K, hit)
            in_shares[name] = in_shares.get(name, 0) + float((hit / 10) @ K / K.sum())
    return {"asked": asked_of[1:].tolist(), "right": {n: r[1:].tolist() for n, r in right.items()},
            "in shares": {n: v / (10 * deals) for n, v in in_shares.items()}}


def from_words(name, raw_table, table, seed, signs, width, drawn, settings=None):
    """F4. 5 ways. A stand-in from words alone, and mixed with the average of K cards."""
    points, used = told.pen_strokes(seed)
    said = told.word_table(points, used)
    centres = table.reshape(600, W, -1).mean(1)
    sketch = unit(drawn - raw_table[:PAST * W].astype(np.float64).mean(0))
    both = np.hstack([said, 3 * sketch])
    past, early, late = np.arange(PAST), np.arange(280), np.arange(280, PAST)      # late: the last 4 past scripts
    guess, error = {"drawn from the words": sketch}, {}
    miss = lambda g, rows: ((g[rows] - centres[rows]) ** 2).sum(1).mean() - width / W
    error["drawn from the words"] = miss(sketch, past)
    for title, told_as in (("learned from the words", said), ("learned from both", both)):
        trial = {p: miss(told.fit_map(told_as[early], centres[early], p)(told_as), late) for p in (.03, .1, .3, 1, 3, 10)}
        penalty = min(trial, key=trial.get)
        guess[title], error[title] = told.fit_map(told_as[past], centres[past], penalty)(told_as), trial[penalty]
    out = {"different descriptions": len(np.unique(said, axis=0)), "error": error, "K_w": {t: width / e for t, e in error.items()}}
    truth, N = np.repeat(np.arange(5), 10), 5
    for K in (0, 1, 2, 5):
        rng, count = np.random.default_rng([seed, 4]), Count()
        for _ in range(WORD_DEALS):
            rows = deal(rng, signs, N, 15)
            own, asked = rows[:, 0] // W, table[rows[:, 5:].ravel()]
            c = table[rows[:, :K]].mean(1) if K else None
            if K:
                count.add("cards alone", nearest_average(asked, c), truth)
            for title, g in guess.items():
                k = width / error[title]
                count.add(title, nearest_average(asked, (K * c + k * g[own]) / (K + k) if K else g[own]), truth)
        out[f"{K} cards"] = count
    return out


def world(seed, part, settings=None):
    """One world, saved after every description; a stopped run goes on where it was."""
    path = os.path.join(HERE, "runs", f"{part}-{seed}.json")
    clock, signs, deals, out = time.time(), SIGNS[part], DEALS[part], json.load(open(path)) if os.path.exists(path) else {"world": seed, "part": part}
    every = tables(seed)
    from rivals import stroke_features
    sketches = stroke_features(told.drawn_from_words(*told.pen_strokes(seed)))
    # The drawings from words go through the same linear map as every drawing.
    past = slice(0, PAST * W)
    flat = every["stroke directions"].astype(np.float64)
    middle = flat[past].mean(0)
    mapped = np.linalg.lstsq(flat[past] - middle, every["linear map"][past] - every["linear map"][past].mean(0), rcond=None)[0]
    drawn = {"stroke directions": sketches, "linear map": (sketches - middle) @ mapped + every["linear map"][past].mean(0)}
    for name in NAMES:
        if name in out:
            continue
        table = treat(every[name])
        width, between = width_and_gap(table)
        mine = None if settings is None else settings[name]
        out[name] = {"width": width, "between": between, "along the line": along_the_line(table, signs), "directions": directions_in_use(table, signs),
                     "equal": equal_cards(table, seed, signs, deals, mine)}
        if part == "tune" or name in SHOWN:
            out[name] |= {"forms": forms(table, seed, signs, deals, width, mine), "uneven": uneven(table, seed, signs, deals, width, between, mine)}
        if name in drawn:
            out[name]["words"] = from_words(name, every[name], table, seed, signs, width, drawn[name], mine)
        with open(path, "w") as f:
            json.dump(out, f)
        print(seed, name, round(time.time() - clock, 1), "s", flush=True)


def choose(rows):
    """For each description the setting with the best mean over the tuning worlds."""
    share = lambda c: c[0] / c[1]
    best = lambda values, kind: float(max((k for k in values if k.startswith(kind + " ") and k[len(kind) + 1:].replace(".", "").isdigit()), key=values.get).split()[1])
    out = {}
    for name in NAMES:
        mean = lambda counts: {k: np.mean([share(c[k]) for c in counts]) for k in counts[0]}
        slot = {k: best(mean([r[name]["equal"][k] for r in rows]), "fitted") for k in ("2 cards", "5 cards", "10 cards")}
        mixed = {k: np.mean([share(r[name]["forms"][j][k]) for r in rows for j in ("1 forms", "2 forms", "4 forms")]) for k in rows[0][name]["forms"]["1 forms"]}
        slot |= {"forms": best(mixed, "fitted"), "price": best(mixed, "split"), "tau": best(mixed, "vote")}
        level = {k: np.mean([np.sum(r[name]["uneven"]["right"][k]) / np.sum(r[name]["uneven"]["asked"]) for r in rows]) for k in rows[0][name]["uneven"]["right"]}
        slot["uneven"] = best(level, "fitted")
        out[name] = slot
    return out


if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "runs"), exist_ok=True)
    what, seeds = sys.argv[1], [int(s) for s in sys.argv[2:]]
    if what == "choose":
        rows = [json.load(open(os.path.join(HERE, "runs", f))) for f in sorted(os.listdir(os.path.join(HERE, "runs"))) if f.startswith("tune-")]
        json.dump(choose(rows), open(os.path.join(HERE, "settings.json"), "w"), indent=1)
        print(json.dumps(choose(rows), indent=1))
    else:
        settings = json.load(open(os.path.join(HERE, "settings.json"))) if what == "final" else None
        for seed in seeds:
            world(seed, what, settings)
