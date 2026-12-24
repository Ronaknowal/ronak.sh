"""Two repairs for the trained readers, without new training.

Reading by sentence: read every sentence of a passage alone, keep the span with the best margin.
Widening: if the span lies inside a capitalised phrase of its sentence, give the whole phrase.
Both were found by looking at the first archive. --second scores the second archive, which was
fixed beforehand (second_test_plan.md).

Usage: python repairs.py --work FOLDER [--second] [--device cpu]
"""
import argparse
import hashlib
import json
import os
import re
import statistics

import numpy as np

from archive import ANSWERABLE, UNANSWERABLE, auc, text
from no_answer import choose
from score_answers import exact, normalise, token_f1
from shortcuts import SMALL, interval, phrases, rule_sentence
from train_reader import load, pick_device, predict, tokenizer

HERE = os.path.dirname(os.path.abspath(__file__))
WAYS = ("as trained", "widened", "by sentence", "by sentence, widened")


def sentences(passage):
    """(start, text) of every sentence."""
    cuts = [0] + [m.end() for m in re.finditer(r"(?<=[.!?])\s+", passage)] + [len(passage)]
    return [(a, passage[a:b].rstrip()) for a, b in zip(cuts, cuts[1:]) if passage[a:b].strip()]


def widen(passage, a, b):
    """The capitalised phrase around passage[a:b] in its own sentence; the span itself if there is none."""
    for start, s in sentences(passage):
        if start <= a < start + len(s):
            at = 0
            for p in phrases(s):
                at = s.index(p, at)
                if start + at <= a and b <= start + at + len(p):
                    return p.rstrip(".,'")
                at += len(p)
    return passage[a:b]


def read(net, tok, questions, passages, maxlen=128):
    """Answers in all four ways, and the margin of the whole and of the sentence-wise reading."""
    whole = predict(net, tok, questions, passages, maxlen=maxlen)
    parts = [(i, start, s) for i, p in enumerate(passages) for start, s in sentences(p)]
    got = predict(net, tok, [questions[i] for i, _, _ in parts], [s for _, _, s in parts], maxlen=maxlen)
    best = {}
    for (i, start, _), g in zip(parts, got):
        if i not in best or g["margin"] > best[i]["margin"]:
            best[i] = dict(margin=g["margin"], at=[start + g["at"][0], start + g["at"][1]])
    out = []
    for i, (p, w) in enumerate(zip(passages, whole)):
        a, b = best[i]["at"]
        out.append({"as trained": w["answer"], "widened": widen(p, *w["at"]), "by sentence": p[a:b],
                    "by sentence, widened": widen(p, a, b), "margin": w["margin"], "sentence margin": best[i]["margin"]})
    return out


def rule_widened(question, passage):
    """The strongest rule from shortcuts.py, given the same widening."""
    answer, asked = rule_sentence(question, passage), set(normalise(question).split()) - SMALL
    start, s = max(sentences(passage), key=lambda x: len(asked & set(normalise(x[1]).split())))
    at = start + s.find(answer)
    return widen(passage, at, at + len(answer)) if answer else ""


def table(name, questions, passages, accepted, net_answers, silent=None):
    n = len(questions)
    rule = [rule_sentence(q, p) for q, p in zip(questions, passages)]
    wide = [rule_widened(q, p) for q, p in zip(questions, passages)]
    marks = lambda given: [exact(g, a) for g, a in zip(given, accepted)]
    share = lambda given: sum(token_f1(g, a) > 0 for g, a in zip(given, accepted))
    print(f"\n{name}: {n} questions, exact matches (in brackets: answers that share a word with an accepted one)")
    print(f"  {'rule, name in closest sentence':<32}{sum(marks(rule)):>5} ({share(rule)})")
    print(f"  {'the same rule, widened':<32}{sum(marks(wide)):>5} ({share(wide)})")
    for way in WAYS:
        print(f"  {'reader, ' + way:<32}" + "  ".join(f"{sum(marks([r[way] for r in rows])):>5} ({share([r[way] for r in rows])})" for rows in net_answers))
    both = [marks([r["by sentence, widened"] for r in rows]) for rows in net_answers]
    for label, base in (("reader as trained", [marks([r["as trained"] for r in rows]) for rows in net_answers]), ("rule", [marks(rule)] * 3), ("rule widened", [marks(wide)] * 3)):
        for seed, (x, y) in enumerate(zip(both, base)):
            lo, hi = interval([a - b for a, b in zip(x, y)], list(range(n)))
            print(f"  both repairs minus {label:<18} seed {seed}  {np.mean(x) - np.mean(y):+.3f}  [{lo:+.3f}, {hi:+.3f}]")
    if silent:
        for seed, (rows, none) in enumerate(zip(net_answers, silent)):
            print(f"  margin separates questions with and without an answer (AUC), seed {seed}: "
                  f"whole passage {auc([r['margin'] for r in rows], [r['margin'] for r in none]):.3f}, "
                  f"by sentence {auc([r['sentence margin'] for r in rows], [r['sentence margin'] for r in none]):.3f}")
    return rule, wide


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="qa-work")
    ap.add_argument("--device", default="auto")
    ap.add_argument("--second", action="store_true")
    args = ap.parse_args()
    device, tok = pick_device(args.device), tokenizer()
    nets = [load(args.work, "full", seed, device) for seed in range(3)]
    print("device", device)
    if args.second:
        raw = open(os.path.join(HERE, "archive_two.json"), "rb").read()
        digest = hashlib.sha256(raw).hexdigest()
        assert digest in open(os.path.join(HERE, "second_test_plan.md"), encoding="utf8").read(), "not the archive that the plan names"
        print("second archive, SHA-256", digest)
        d = json.loads(raw)
        yes = [(q, d["passages"][p], a) for p, q, a in d["answerable"]]
        no = [(q, d["passages"][p]) for p, q in d["unanswerable"]]
        name, path = "second archive", "second_answers.json"
    else:
        sets = json.load(open(f"{args.work}/questions.json"))
        train = [x for x in sets["train"] if x["answer"]]
        size = lambda ps: (statistics.median(len(p.split()) for p in ps), statistics.median(len(sentences(p)) for p in ps))
        print("median words and sentences per passage: training %g and %g, archive %g and %g"
              % (*size({x["passage"] for x in train}), *size({text(p) for p, _, _ in ANSWERABLE})))
        titles = set("President Prime Minister Mr Mrs Dr Sen Senator Secretary Chancellor King Prince Chairman Coach Judge Gen General "
                     "Pope Captain Sir Foreign Defense Justice Rep Gov Governor Attorney State".split())
        people, cut = [x for x in train if x["type"] == "PER"], 0
        for x in people:
            before = re.search(r"([A-Z][\w.'-]*) $", x["passage"][:re.search(r"(?<!\w)" + re.escape(x["answer"]) + r"(?!\w)", x["passage"]).start()])
            cut += bool(before) and before[1].strip(".") not in titles
        print(f"person answers in training whose first marked place follows another capitalised word, no title: {cut} of {len(people)}")
        yes, no = [(q, text(p), a) for p, q, a in ANSWERABLE], [(q, text(p)) for p, q, _ in UNANSWERABLE]
        name, path = "first archive", "first_answers.json"
    ask = lambda rows, n=128: [read(net, tok, [r[0] for r in rows], [r[1] for r in rows], n) for net in nets]
    found, none = ask(yes), ask(no)
    rule, wide = table(name, *map(list, zip(*yes)), found, none)
    json.dump(dict(answerable=[dict(question=y[0], accepted=y[2], rule=r, rule_widened=w, reader=[f[i] for f in found]) for i, (y, r, w) in enumerate(zip(yes, rule, wide))],
                   unanswerable=[dict(question=x[0], reader=[f[i] for f in none]) for i, x in enumerate(no)]),
              open(os.path.join(HERE, path), "w", encoding="utf8", newline="\n"), indent=1, ensure_ascii=False)
    if not args.second:
        for seed, (net, rows, silent) in enumerate(zip(nets, found, none)):  # a cut-off for every seed, from development data
            dev = predict(net, tok, [x["question"] for x in sets["dev"]], [x["passage"] for x in sets["dev"]])
            tau = choose([dict(margin=g["margin"], exists=bool(x["answer"]), right=bool(x["answer"]) and bool(exact(g["answer"], [x["answer"]]))) for g, x in zip(dev, sets["dev"])])
            print(f"  seed {seed}: cut-off from development data {tau:.2f}; no answer given to {sum(r['margin'] <= tau for r in silent)} of {len(silent)} "
                  f"questions without an answer and to {sum(r['margin'] <= tau for r in rows)} of {len(rows)} with one")
        news = [(x["question"], x["passage"], [x["answer"]]) for x in sets["test"] if x["answer"]]
        table("headline test", *map(list, zip(*news)), ask(news, 96))


if __name__ == "__main__":
    main()
