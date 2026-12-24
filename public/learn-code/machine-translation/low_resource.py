"""Few Catalan-English pairs: does a second source language help?

Four training sets. Each gets the same four trials on development messages, then three runs.

  python low_resource.py                                        explains what it needs
  python low_resource.py --blender FOLDER --floors              copying and look-up, no training
  python low_resource.py --blender FOLDER --arm spanish --size small --dropout 0.2 --steps 2000     one trial
  python low_resource.py --blender FOLDER --arm spanish --seed 0     one run with the chosen setting
  python low_resource.py --report                               compare the runs saved so far
"""
import argparse, collections, itertools, json, random, re
import numpy as np
import torch
from metrics import bleu, bleu_counts, chrf, chrf_counts, corpus_scores
from prepare_data import HERE, NO_BLENDER, add_blender_option, blender_or_none, group_near_duplicates
from translate import END, greedy, prepare_device, shared_vocabulary, short_messages, train

ARMS = ["alone", "blank", "slovak", "spanish"]
SIZES = {"small": dict(width=160, heads=4, blocks=2, hidden=480), "large": dict(width=256, heads=8, blocks=3, hidden=768)}
CHOSEN = {"alone": ("large", 0.4, 4000), "blank": ("large", 0.4, 4000),          # best development chrF of four trials
          "slovak": ("large", 0.2, 4000), "spanish": ("large", 0.2, 4000)}
FEW, SEEDS = 1667, 3


def near(text):
    """Keys that two messages share if they are equal or differ in one word (changed, added or left out)."""
    w = re.findall(r"\w+", text.lower())
    changed = {tuple(w[:i] + ["*"] + w[i + 1:]) for i in range(len(w))}
    return changed, {tuple(w)}, {tuple(w[:i] + w[i + 1:]) for i in range(len(w))}


def fresh_split(folder, n_test=1000):
    """New test messages, taken out of the old training part with everything that resembles them."""
    cache = HERE / "fresh-split.json"
    if cache.exists():
        return json.loads(cache.read_text(encoding="utf8"))
    data = short_messages(folder)
    pool = data["train"]
    group, members = group_near_duplicates([r["en"] for r in pool]), collections.defaultdict(list)
    for i, g in enumerate(group):
        members[g].append(i)
    rng = random.Random(1)
    groups = [m for m in members.values() if len(m) <= 20]
    rng.shuffle(groups)
    test = [rng.choice(m) for m in groups[:n_test]]
    taken = {group[i] for i in test}
    changed, full, shorter, sources = set(), set(), set(), set()
    for r in [pool[i] for i in test] + data["dev"]:
        c, f, s = near(r["en"])
        changed |= c; full |= f; shorter |= s
        sources |= {r[l].lower() for l in ("ca", "es", "sk")}
    train_rows = []
    for i, r in enumerate(pool):
        c, f, s = near(r["en"])
        alike = c & changed or f & full or f & shorter or s & full or sources & {r[l].lower() for l in ("ca", "es", "sk")}
        if group[i] not in taken and not alike:
            train_rows.append(r)
    new = {"train": train_rows, "few": train_rows[:FEW], "dev": data["dev"], "test": [pool[i] for i in test]}
    cache.write_text(json.dumps(new, ensure_ascii=False), encoding="utf8")
    return new


def one_pass(arm, data):
    """All Catalan pairs, and in a mixture equally many others: the next FEW of the list, so that all get their turn."""
    few = [(r["ca"], r["en"]) for r in data["few"]]
    if arm == "alone":
        return lambda epoch: few
    source = {"spanish": lambda r: r["es"], "slovak": lambda r: r["sk"], "blank": lambda r: ""}[arm]
    others = [(source(r), r["en"]) for r in data["train"]]       # the English side is the same in every mixture
    return lambda epoch: few + [others[(epoch * FEW + i) % len(others)] for i in range(FEW)]


def shared_forms(data, language):
    """Share of the word forms in the Catalan test messages that also occur in the other language's versions."""
    forms = lambda l: {w for r in data["test"] for w in re.findall(r"[^\W\d_]+", r[l].lower())}
    return len(forms("ca") & forms(language)) / len(forms("ca"))


def counts(outputs, rows):
    return {"bleu": [bleu_counts(o, r["en"]) for o, r in zip(outputs, rows)],
            "chrf": [chrf_counts(o, r["en"]) for o, r in zip(outputs, rows)]}


def run(arm, size, dropout, steps, seed, data, minutes, trial):
    prepare_device()
    tokenizer = shared_vocabulary(data, name="vocabulary-few")   # one for all four sets, learned without the new test
    name = f"{arm}-{size}-{dropout}-{steps}-{seed}"
    print(f"{arm}: {size}, dropout {dropout}, {steps} steps, seed {seed}", flush=True)
    model = train(tokenizer, one_pass(arm, data), [(r["ca"], r["en"]) for r in data["dev"]], steps, seed,
                  HERE / f"paused-{name}.pt", minutes, checks=8, dropout=dropout, **SIZES[size])
    if model is None:
        return
    translate = lambda rows: [tokenizer.decode(o) for o in greedy(model, [tokenizer.encode(r["ca"]) + [END] for r in rows])]
    if trial:                                                    # a trial never sees the test messages
        score = corpus_scores(translate(data["dev"]), [r["en"] for r in data["dev"]])
        print("development: BLEU %.1f  chrF %.1f" % score)
        (HERE / f"trial-{name}.json").write_text(json.dumps(score))
        return
    outputs = translate(data["test"])
    torch.save(model.state_dict(), HERE / f"model-{arm}-{seed}.pt")
    (HERE / f"outputs-{arm}-{seed}.json").write_text(json.dumps(outputs, ensure_ascii=False), encoding="utf8")
    rows = counts(outputs, data["test"])
    print(f"test: BLEU {bleu(rows['bleu']):.1f}  chrF {chrf(rows['chrf']):.1f}")
    (HERE / f"counts-{arm}-{seed}.json").write_text(json.dumps(rows))    # match counts, no sentences


def nearest(queries, sources, english, setting):
    """English side of the training message whose source is most similar to the query."""
    from sklearn.feature_extraction.text import TfidfVectorizer
    table = TfidfVectorizer(analyzer=setting[0], ngram_range=setting[1], sublinear_tf=True).fit(sources)
    alike = table.transform(queries) @ table.transform(sources).T
    return [english[i] for i in np.asarray(alike.argmax(1)).ravel()]


def floors(data, language="ca", rows=None, save=True):
    """What a method without training reaches: repeat the source, or look up the nearest training message."""
    rows = rows or data["few"]
    pair = lambda part: ([r[language] for r in data[part]], [r["en"] for r in data[part]])
    settings = [("word", (1, 1)), ("word", (1, 2)), ("char_wb", (2, 4)), ("char_wb", (3, 5))]
    known = [r[language] for r in rows], [r["en"] for r in rows]
    (dev, dev_en), (test, test_en) = pair("dev"), pair("test")
    best = max(settings, key=lambda s: corpus_scores(nearest(dev, *known, s), dev_en)[1])
    print(f"{language}, {len(rows):,} training messages; look-up compares {best[0]} runs of {best[1][0]} to {best[1][1]}"
          " (chosen on development messages)")
    for name, outputs in (("copy", test), ("nearest", nearest(test, *known, best))):
        print(f"  {name:<9} test: BLEU %.1f  chrF %.1f" % corpus_scores(outputs, test_en))
        if save:
            (HERE / f"floor-{name}.json").write_text(json.dumps(counts(outputs, data["test"])))


def report(draws=2000):
    """Compare the finished runs; name what is missing if there are not enough."""
    missing = [f"{a}, seed {s}" for a in ARMS for s in range(SEEDS) if not (HERE / f"counts-{a}-{s}.json").exists()]
    missing += [f"floor {n}" for n in ("copy", "nearest") if not (HERE / f"floor-{n}.json").exists()]
    if missing:
        print("Nothing to compare yet. Missing: " + "; ".join(missing))
        return
    load = lambda path: json.loads((HERE / path).read_text())
    rows = {"copy": [load("floor-copy.json")] * SEEDS, "nearest": [load("floor-nearest.json")] * SEEDS,
            **{a: [load(f"counts-{a}-{s}.json") for s in range(SEEDS)] for a in ARMS}}
    print(f"{SEEDS} seeds, {len(rows['alone'][0]['chrf'])} test messages")
    print(f"{'method':<10}{'chrF by seed':<24}{'mean':>6}{'BLEU mean':>12}")
    for a in rows:
        scores = [chrf(r["chrf"]) for r in rows[a]]
        by_seed = "  ".join(f"{s:.1f}" for s in scores) if a in ARMS else "no training"
        print(f"{a:<10}{by_seed:<24}{np.mean(scores):>6.1f}{np.mean([bleu(r['bleu']) for r in rows[a]]):>12.1f}")
    print("\nDifferences: average of the runs, 95% interval over runs and messages, then run by run")
    pairs = [("nearest", "alone"), ("nearest", "blank")] + list(itertools.combinations(ARMS, 2))
    for kind, score in (("chrf", chrf), ("bleu", bleu)):
        print("chrF, the main score" if kind == "chrf" else "BLEU")
        table = {a: np.array([r[kind] for r in rows[a]]) for a in rows}      # run, message, counts
        for a, b in pairs:
            rng, differences = np.random.default_rng(0), []
            n = table[a].shape[1]
            for _ in range(draws):
                s, m = rng.integers(0, SEEDS, SEEDS), rng.integers(0, n, n)  # same draw for both
                differences.append(np.mean([score(table[b][i][m]) - score(table[a][i][m]) for i in s]))
            low, high = np.percentile(differences, [2.5, 97.5])
            each = [score(table[b][i]) - score(table[a][i]) for i in range(SEEDS)]
            print(f"  {b + ' - ' + a:<18}{np.mean(each):>+6.1f}  [{low:+.1f}, {high:+.1f}]  "
                  f"{' '.join(f'{d:+.1f}' for d in each)}{'' if low * high > 0 else '  zero is inside'}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    add_blender_option(parser)
    parser.add_argument("--arm", choices=ARMS, default="alone")
    parser.add_argument("--seed", type=int, help="final run with the chosen setting; scored on the test messages")
    parser.add_argument("--size", choices=SIZES, default="small")
    parser.add_argument("--dropout", type=float, default=0.2)
    parser.add_argument("--steps", type=int, default=2000)
    parser.add_argument("--minutes", type=float, help="pause after this long; run again to continue")
    parser.add_argument("--floors", action="store_true")
    parser.add_argument("--report", action="store_true")
    args = parser.parse_args()
    if args.report:
        return report()
    folder = blender_or_none(args.blender)
    if not folder:
        print(NO_BLENDER + "\nThis experiment needs about 15,000 pairs. The 57 written pairs cannot train a translator,"
              "\nso it stops here. The scores measured with Blender 4.5 are in results-low-resource.txt.")
        return
    data = fresh_split(folder)
    print({k: len(v) for k, v in data.items()})
    if args.floors:
        print(f"Catalan test word forms that also occur in Spanish: {100 * shared_forms(data, 'es'):.0f}%,"
              f" in Slovak: {100 * shared_forms(data, 'sk'):.0f}%")
        floors(data)
    elif args.seed is None:
        run(args.arm, args.size, args.dropout, args.steps, 9, data, args.minutes, trial=True)
    else:
        run(args.arm, *CHOSEN[args.arm], args.seed, data, args.minutes, trial=False)


if __name__ == "__main__":
    main()
