"""BLEU, chrF and the paired bootstrap, from their definitions.

  python metrics.py            eight constructed edits of one reference
  python metrics.py --minilm   also print the cosine of two sentence vectors (needs a cached model)
"""
import argparse, collections, math, re
import numpy as np

SPACE = " "


def words(text):
    """Words and punctuation marks, capital letters kept. Another tokeniser gives another BLEU."""
    return re.findall(r"\w+|[^\w\s]", text)


def ngrams(units, n):
    return collections.Counter(tuple(units[i:i + n]) for i in range(len(units) - n + 1))


def bleu_counts(output, reference, order=4):
    """[output length, reference length, then matched and total n-grams for n = 1..order]"""
    out, ref = words(output), words(reference)
    row = [len(out), len(ref)]
    for n in range(1, order + 1):
        a, b = ngrams(out, n), ngrams(ref, n)
        row += [sum((a & b).values()), sum(a.values())]     # & keeps the smaller count: clipping
    return row


def bleu(rows):
    """Add the counts of all sentences first, then take ONE score."""
    total = np.asarray(rows, float).sum(0)
    out_len, ref_len, matched, tried = total[0], total[1], total[2::2], total[3::2]
    if out_len == 0 or matched.min() == 0:
        return 0.0                                          # no smoothing
    brevity = min(1.0, math.exp(1 - ref_len / out_len))
    return 100 * brevity * math.exp(np.log(matched / tried).mean())


def chrf_counts(output, reference, order=6):
    """[matched, in output, in reference] character n-grams for n = 1..order, spaces removed"""
    out, ref, row = output.replace(SPACE, ""), reference.replace(SPACE, ""), []
    for n in range(1, order + 1):
        a, b = ngrams(out, n), ngrams(ref, n)
        row += [sum((a & b).values()), sum(a.values()), sum(b.values())]
    return row


def chrf(rows, beta=2):
    total = np.asarray(rows, float).sum(0)
    precision = (total[0::3] / np.maximum(total[1::3], 1)).mean()
    recall = (total[0::3] / np.maximum(total[2::3], 1)).mean()
    if precision + recall == 0:
        return 0.0
    return 100 * (1 + beta**2) * precision * recall / (beta**2 * precision + recall)


def corpus_scores(outputs, references):
    pairs = list(zip(outputs, references))
    return bleu([bleu_counts(o, r) for o, r in pairs]), chrf([chrf_counts(o, r) for o, r in pairs])


def paired_bootstrap(rows_a, rows_b, score, draws=2000, seed=0):
    """Draw sentence numbers with repeats; score BOTH systems on the same draw each time."""
    a, b, rng = np.asarray(rows_a), np.asarray(rows_b), np.random.default_rng(seed)
    differences = []
    for _ in range(draws):
        pick = rng.integers(0, len(a), len(a))
        differences.append(score(a[pick]) - score(b[pick]))
    return score(a) - score(b), np.percentile(differences, [2.5, 97.5]), np.array(differences)


REFERENCE = "Remove the selected photos from the shared folder"
EDITS = [
    ("same", "Remove the selected photos from the shared folder"),
    ("same", "Delete the chosen photos from the shared folder"),
    ("same", "Take the selected photos out of the shared folder"),
    ("same", "From the shared folder remove the selected photos"),
    ("changed", "Remove the selected photo from the shared folders"),
    ("changed", "Remove the unselected photos from the shared folder"),
    ("changed", "Add the selected photos to the shared folder"),
    ("reversed", "Do not remove the selected photos from the shared folder"),
]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--minilm", action="store_true")
    args = parser.parse_args()
    encode = None
    if args.minilm:
        from sentence_transformers import SentenceTransformer
        encode = SentenceTransformer("all-MiniLM-L6-v2", device="cpu").encode
        anchor = encode(REFERENCE, normalize_embeddings=True)

    print("reference:", REFERENCE)
    print(f"{'meaning':<10}{'BLEU':>6}{'chrF':>7}" + (f"{'MiniLM':>8}" if encode else "") + "  output")
    for meaning, output in EDITS:
        line = f"{meaning:<10}{bleu([bleu_counts(output, REFERENCE)]):>6.1f}{chrf([chrf_counts(output, REFERENCE)]):>7.1f}"
        if encode:
            line += f"{float(anchor @ encode(output, normalize_embeddings=True)):>8.3f}"
        print(line + "  " + output)

    print("\ncounts for the last edit, n = 1 to 4:")
    counts = bleu_counts(EDITS[-1][1], REFERENCE)
    print("  matched / tried:", ", ".join(f"{m}/{t}" for m, t in zip(counts[2::2], counts[3::2])))


if __name__ == "__main__":
    main()
