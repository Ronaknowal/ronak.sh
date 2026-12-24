"""IBM Model 1: learn which words translate which from sentence pairs alone.

  python align.py                     three toy pairs in exact fractions, then sample-pairs.tsv
  python align.py --blender FOLDER    also 20,355 real pairs from your own copy of Blender
"""
import argparse, collections, math, re, statistics, time
from fractions import Fraction
from prepare_data import NO_BLENDER, add_blender_option, blender_or_none, load_blender, load_sample, split_blender

NULL = "<null>"                                             # source word for target words with no partner


def words(text):
    return re.findall(r"\{\w+\}|\w+|[^\w\s]", text.lower())


def model1(pairs, rounds, one=1.0):
    """t[y, x]: probability that source word x is translated as target word y."""
    t = collections.defaultdict(lambda: one)                # round 0: every word equally likely
    for _ in range(rounds):
        count = collections.defaultdict(lambda: 0 * one)
        total = collections.defaultdict(lambda: 0 * one)
        for source, target in pairs:
            for y in target:
                whole = sum(t[y, x] for x in source)
                for x in source:                            # y is shared out among the source words
                    share = t[y, x] / whole
                    count[y, x] += share
                    total[x] += share
        t = collections.defaultdict(lambda: 0 * one, {(y, x): c / total[x] for (y, x), c in count.items()})
    return t


def pair_score(t, source, target, floor=1e-6):
    """Average log probability of the target words. Low means: these words do not explain each other."""
    return statistics.mean(math.log(max(floor, sum(t[y, x] for x in source) / len(source))) for y in target)


def links(t, source, target):
    return [(y, max(source, key=lambda x: t[y, x])) for y in target]


def best(t, x, n=3):
    rows = sorted(((p, y) for (y, given), p in t.items() if given == x), reverse=True)[:n]
    return ", ".join(f"{y} {p:.2f}" for p, y in rows)


TOY = [("la casa", "the house"), ("la flor", "the flower"), ("casa azul", "blue house")]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    add_blender_option(parser)
    args = parser.parse_args()

    toy = [(a.split(), b.split()) for a, b in TOY]
    print("three toy pairs, t(y | x) in exact fractions")
    for rounds in (1, 2, 3):
        t = model1(toy, rounds, Fraction(1))
        print(f"  round {rounds}: " + "  ".join(f"t({y}|{x}) = {t[y, x]}" for y, x in [("the", "la"), ("house", "la"), ("flower", "la")]))
    print(f"  round 20: t(the|la) = {model1(toy, 20)['the', 'la']:.4f}")
    alone = model1(toy[:1], 50, Fraction(1))
    print(f"  first pair alone, round 50: t(the|la) = {alone['the', 'la']}, t(house|la) = {alone['house', 'la']}\n")

    rows = [r for r in load_sample() if r["planted_fault"] != "copied source"]
    pairs = [([NULL] + words(r["spanish"]), words(r["english"])) for r in rows]
    t = model1(pairs, 10)
    print(f"{len(rows)} written pairs, English given Spanish, 10 rounds")
    for x in ("foto", "carpeta", "borrar", "archivos", "posible"):
        print(f"  {x:<10}{best(t, x)}")
    back = model1([([NULL] + y, x[1:]) for x, y in pairs], 10)
    print("Spanish given English")
    print(f"  {'cannot':<10}{best(back, 'cannot')}")
    source, target = words("No es posible abrir la carpeta"), words("Cannot open the folder")
    print("links, English word <- Spanish word:", ", ".join(f"{y} <- {x}" for y, x in links(t, [NULL] + source, target)))
    print("links, Spanish word <- English word:", ", ".join(f"{y} <- {x}" for y, x in links(back, [NULL] + target, source)))

    print("\nlowest scores, each pair judged by a table learned from the other pairs")
    scored = []
    for i, (source, target) in enumerate(pairs):
        others = model1(pairs[:i] + pairs[i + 1:], 10)
        scored.append((pair_score(others, source, target), rows[i]))
    for score, r in sorted(scored, key=lambda s: s[0])[:5]:
        print(f"  {score:6.2f}  {r['spanish']} | {r['english']}   {r['planted_fault'] and '(planted: ' + r['planted_fault'] + ')'}")

    folder = blender_or_none(args.blender)
    if not folder:
        print("\n" + NO_BLENDER)
        return
    data = split_blender(load_blender(folder))
    real = [([NULL] + words(r["es"]), words(r["en"])) for r in data["train"]]
    began = time.time()
    t = model1(real, 8)
    print(f"\n{len(real):,} Blender pairs, English given Spanish, 8 rounds, {time.time() - began:.0f} s")
    for x in ("hueso", "malla", "curva", "archivo", "posible", "la"):
        print(f"  {x:<10}{best(t, x, 4)}")
    back = model1([([NULL] + y, x[1:]) for x, y in real], 8)
    print(f"Spanish given English\n  {'cannot':<10}{best(back, 'cannot', 4)}")
    held = [([NULL] + words(r["es"]), words(r["en"])) for r in data["test"]]
    true = [pair_score(t, x, y) for x, y in held]
    shifted = [pair_score(t, held[(i + 1) % len(held)][0], y) for i, (_, y) in enumerate(held)]
    wins = sum((a > b) + (a == b) / 2 for a in true for b in shifted) / len(true) ** 2
    print(f"600 held-out pairs: a true pair outscores a pair shifted by one row {100 * wins:.1f} times in 100")


if __name__ == "__main__":
    main()
