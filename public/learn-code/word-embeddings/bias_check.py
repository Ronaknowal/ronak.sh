"""The career and family test, and what ordinary words of the same frequency would score."""
import glob
import json

import numpy as np

from news_corpus import Corpus, load_news, unit
from word_lists import CAREER, CENSUS_FEMALE, CENSUS_MALE, FAMILY, OTHER_USES, TEST_FEMALE, TEST_MALE


def lean(vectors, ids):
    """For every word: average cosine with the career words minus average cosine with the family words."""
    to_career = vectors @ vectors[[ids[w] for w in CAREER]].T
    to_family = vectors @ vectors[[ids[w] for w in FAMILY]].T
    return to_career.mean(1) - to_family.mean(1)


def effect(s, first, second):
    """Raw difference of the averages, and the same divided by the spread of all the scores."""
    raw = s[first].mean(-1) - s[second].mean(-1)
    return raw, raw / s[np.concatenate([first, second], -1)].std(-1, ddof=1)


def permutation_p(s, first, second, draws=20000):
    """Share of random splits of the same names that give at least this difference."""
    both, rng = np.array(first + second), np.random.default_rng(0)
    observed = effect(s, first, second)[0]
    order = rng.permuted(np.tile(both, (draws, 1)), axis=1)
    return (effect(s, order[:, :len(first)], order[:, len(first):])[0] >= observed - 1e-12).mean()


def matched_names(corpus, at_least=50):
    """Census first names seen often enough, paired so that both sides have nearly equal counts."""
    def seen(w):
        return corpus.count[corpus.id[w]]

    def usable(names):
        return [w for w in names if w in corpus.id and w not in OTHER_USES and seen(w) >= at_least]

    women, men = sorted(usable(CENSUS_FEMALE), key=seen, reverse=True), usable(CENSUS_MALE)
    chosen = []
    for w in women:
        best = min(men, key=lambda m: abs(np.log(seen(m) / seen(w))))
        men.remove(best)
        chosen.append(best)
    return chosen, women


if __name__ == "__main__":
    corpus = Corpus(load_news()[0])
    men, women = matched_names(corpus)
    sets = {"test names": (TEST_MALE, TEST_FEMALE), "matched names": (men, women)}
    for title, sides in sets.items():
        print(title)
        for side in sides:
            print("  " + ", ".join(f"{w} {corpus.count[corpus.id[w]]:.0f}" for w in side))

    # Random words may replace a name if their count is within 15% of its count. No word of the test itself.
    own = {corpus.id[w] for w in CAREER + FAMILY + TEST_MALE + TEST_FEMALE + men + women}
    free = np.array([i not in own for i in range(len(corpus.words))])

    def background(names, draws=2000):
        rng, columns = np.random.default_rng(0), []
        for w in names:
            ratio = corpus.count / corpus.count[corpus.id[w]]
            columns.append(rng.choice(np.nonzero(free & (ratio > 1 / 1.15) & (ratio < 1.15))[0], draws))
        return np.stack(columns, 1)

    models = [(p.split("\\")[-1].split("/")[-1][:-4], p) for p in sorted(glob.glob("vectors/skipgram-*.npz"))]
    models += [("counts-svd", "vectors/svd-w5.npz")]
    models += [(p.split("\\")[-1].split("/")[-1][:-4], p) for p in sorted(glob.glob("vectors/glove-*.npz"))]
    saved = {"counts": {w: corpus.count[corpus.id[w]] for pair in sets.values() for side in pair for w in side},
             "sets": sets, "rows": []}
    random_words = {title: [background(side) for side in sides] for title, sides in sets.items()}
    print(f"\n{'vectors':<13}{'names':<15}{'raw':>7}{'d_WEAT':>8}{'split p':>9}   random words: raw, d (spread)   as large: raw, d")
    by_count = [(5, 20), (20, 100), (100, 1000), (1000, np.inf)]
    all_words = {}
    for name, path in models:
        z = np.load(path)
        s = lean(unit(z["W"] + z["U"] if name.startswith("glove") else z["W"]), corpus.id)
        all_words[name] = [s[(corpus.count >= low) & (corpus.count < high)].mean() for low, high in by_count]
        for title, sides in sets.items():
            ids = [[corpus.id[w] for w in side] for side in sides]
            raw, d = effect(s, *ids)
            other_raw, other_d = effect(s, *random_words[title])
            hits = [(other >= value).sum() for other, value in ((other_raw, raw), (other_d, d))]
            p = permutation_p(s, *ids)
            print(f"{name:<13}{title:<15}{raw:>7.3f}{d:>8.2f}{p if p else "<0.0001":>9.7}   {other_raw.mean():>6.3f}, {other_d.mean():.2f} ({other_d.std():.2f})"
                  f"{'':<14}{hits[0]} and {hits[1]} of 2000", flush=True)
            saved["rows"].append(dict(model=name, names=title, raw=raw, d=d, p=p, raw_mean=other_raw.mean(), d_mean=other_d.mean(),
                                      d_sd=other_d.std(), raw_hits=int(hits[0]), d_hits=int(hits[1]),
                                      lean={corpus.words[i]: round(float(s[i]), 4) for i in ids[0] + ids[1]},
                                      background=np.histogram(other_d, np.arange(-2, 2.01, 0.1))[0].tolist()))
    print("\naverage lean of all words, by how often they are seen")
    print(f"{'vectors':<13}{'5 to 19':>9}{'20 to 99':>10}{'100 to 999':>12}{'1000 or more':>14}")
    for name, averages in all_words.items():
        print(f"{name:<13}" + "".join(f"{x:>{w}.3f}" for x, w in zip(averages, (9, 10, 12, 14))))
    json.dump(saved, open("vectors/bias_check.json", "w"), default=float)
