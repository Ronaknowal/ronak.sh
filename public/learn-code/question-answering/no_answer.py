"""Choose a no-answer threshold on development data, then see what it does elsewhere.

Usage: python no_answer.py --work FOLDER
"""
import argparse
import json
import re

import numpy as np

from archive import ANSWERABLE, UNANSWERABLE, auc, text
from score_answers import exact
from train_reader import load, pick_device, predict, tokenizer


def grade(rows):
    """Each row: margin, whether an answer exists, whether the best span is right."""
    m = np.array([r["margin"] for r in rows])
    return m, np.array([r["exists"] for r in rows], bool), np.array([r["right"] for r in rows], bool)


def score(rows, tau):
    """Share of questions handled rightly: a right answer, or silence where there is none."""
    m, exists, right = grade(rows)
    said = m > tau
    return float(np.mean(np.where(exists, said & right, ~said)))


def choose(rows):
    m = np.sort([r["margin"] for r in rows])
    cuts = np.concatenate([[m[0] - 1], (m[:-1] + m[1:]) / 2, [m[-1] + 1]])
    return float(max(cuts, key=lambda t: score(rows, t)))


def auc_interval(yes, no, draws=5000):
    wins = np.array([[(a > b) + 0.5 * (a == b) for b in no] for a in yes])
    rng = np.random.default_rng(0)
    got = [wins[rng.integers(0, len(yes), len(yes))][:, rng.integers(0, len(no), len(no))].mean() for _ in range(draws)]
    return np.percentile(got, [2.5, 97.5])


def auc_gap(a_yes, a_no, b_yes, b_no, draws=5000):
    """Interval for AUC(a) minus AUC(b), both on the same questions."""
    beat = lambda y, n: np.array([[(p > q) + 0.5 * (p == q) for q in n] for p in y])
    d, rng = beat(a_yes, a_no) - beat(b_yes, b_no), np.random.default_rng(0)
    got = [d[rng.integers(0, len(d), len(d))][:, rng.integers(0, d.shape[1], d.shape[1])].mean() for _ in range(draws)]
    return d.mean(), *np.percentile(got, [2.5, 97.5])


def shared_words(q, c):
    words = lambda s: set(re.findall(r"\w+", s.lower()))
    return len(words(q) & words(c)) / len(words(q))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="qa-work")
    ap.add_argument("--device", default="auto")
    args = ap.parse_args()
    device, tok = pick_device(args.device), tokenizer()
    net = load(args.work, "full", 0, device)
    news = json.load(open(f"{args.work}/questions.json"))
    town = [dict(question=q, passage=text(p), accepted=a) for p, q, a in ANSWERABLE] + \
           [dict(question=q, passage=text(p), accepted=[]) for p, q, _ in UNANSWERABLE]
    sets = {"development": news["dev"], "headline test": news["test"], "archive": town}
    out = {}
    for name, rows in sets.items():
        got = predict(net, tok, [r["question"] for r in rows], [r["passage"] for r in rows], maxlen=96 if name != "archive" else 128)
        out[name] = []
        for r, g in zip(rows, got):
            accepted = r["accepted"] if "accepted" in r else [r["answer"]] if r["answer"] else []
            out[name].append(dict(margin=g["margin"], exists=bool(accepted), right=bool(accepted) and bool(exact(g["answer"], accepted)),
                                  question=r["question"], answer=g["answer"]))
    tau = choose(out["development"])
    print(f"threshold chosen on development data: {tau:.2f}\n")
    print("share handled rightly       answer always   say nothing   chosen threshold")
    for name, rows in out.items():
        print(f"{name:<14}{len(rows):>6}      {score(rows, -1e9):>10.3f}{score(rows, 1e9):>14.3f}{score(rows, tau):>17.3f}")

    print("\nheadline test: answer only above a cut-off (every question counts, with or without an answer)")
    print("answered   wrong among the answered")
    m, exists, right = grade(out["headline test"])
    order = np.argsort(-m, kind="stable")
    for share in (0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0):
        k = round(share * len(m))
        print(f"{share:>8.0%}   {1 - right[order[:k]].mean():.3f}")

    print("\nchance that a question with an answer has the higher margin (AUC)")
    for name, rows in out.items():
        yes, no = [r["margin"] for r in rows if r["exists"]], [r["margin"] for r in rows if not r["exists"]]
        print(f"{name:<34}{auc(yes, no):.3f}")
    rows = out["archive"]
    for label, keep in (("archive, all questions", lambda q: True), ("archive, who and which only", lambda q: q.split()[0] in ("Who", "Which"))):
        yes = [r["margin"] for r in rows if r["exists"] and keep(r["question"])]
        no = [r["margin"] for r in rows if not r["exists"] and keep(r["question"])]
        lo, hi = auc_interval(yes, no)
        print(f"{label:<34}{auc(yes, no):.3f}  [{lo:.3f}, {hi:.3f}]  {len(yes)} against {len(no)}")
    s = [shared_words(r["question"], r["passage"]) for r in town]
    n = len(ANSWERABLE)
    print(f"{'archive, words shared (no model)':<34}{auc(s[:n], s[n:]):.3f}")
    margin = [r["margin"] for r in rows]
    print("margin minus shared words, 95%% interval  %+.3f  [%+.3f, %+.3f]" % auc_gap(margin[:n], margin[n:], s[:n], s[n:]))

    said = [r for r in rows if r["margin"] > tau]
    print(f"\narchive at that threshold: answered {len(said)} of {len(rows)}; right {sum(r['right'] for r in said)}, "
          f"wrong span {sum(r['exists'] and not r['right'] for r in said)}, no answer exists {sum(not r['exists'] for r in said)}")
    edges = np.arange(-15, 21)  # counts per unit of margin, for the lesson's threshold lab
    bins = {}
    for name in ("headline test", "archive"):
        m, exists, right = grade(out[name])
        bins[name] = {k: np.histogram(np.clip(m[keep], -14.5, 19.5), edges)[0].tolist()
                      for k, keep in (("right", right), ("wrong", exists & ~right), ("none", ~exists))}
    json.dump(dict(tau=tau, edges=edges.tolist(), bins=bins, rows=rows), open(f"{args.work}/archive_margins.json", "w"), indent=1)


if __name__ == "__main__":
    main()
