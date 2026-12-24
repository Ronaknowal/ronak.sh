"""The career and family test again, with pronouns and family nouns in place of names."""
import glob
import json

import numpy as np

from bias_check import effect, lean, permutation_p
from news_corpus import Corpus, load_news, unit
from word_lists import CAREER, FAMILY, FEMALE_WORDS, MALE_WORDS

if __name__ == "__main__":
    corpus = Corpus(load_news()[0])
    for side in (MALE_WORDS, FEMALE_WORDS):
        print("  " + ", ".join(f"{w} {corpus.count[corpus.id[w]]:.0f}" for w in side))

    # Random words with counts within 15%, as in bias_check.py. No word of the test itself.
    own = {corpus.id[w] for w in CAREER + FAMILY + MALE_WORDS + FEMALE_WORDS}
    free = np.array([i not in own for i in range(len(corpus.words))])
    rng, random_words = np.random.default_rng(0), []
    for side in (MALE_WORDS, FEMALE_WORDS):
        columns = []
        for w in side:
            ratio = corpus.count / corpus.count[corpus.id[w]]
            columns.append(rng.choice(np.nonzero(free & (ratio > 1 / 1.15) & (ratio < 1.15))[0], 2000))
        random_words.append(np.stack(columns, 1))

    ids = [[corpus.id[w] for w in side] for side in (MALE_WORDS, FEMALE_WORDS)]
    paths = sorted(glob.glob("vectors/skipgram-*.npz")) + ["vectors/svd-w5.npz"] + sorted(glob.glob("vectors/glove-*.npz"))
    saved = []
    print(f"\n{'vectors':<13}{'raw':>7}{'d_WEAT':>8}{'split p':>9}   random words: raw, d   as large: raw, d")
    for path in paths:
        name, z = path.replace("\\", "/").split("/")[-1][:-4], np.load(path)
        s = lean(unit(z["W"] + z["U"] if name.startswith("glove") else z["W"]), corpus.id)
        raw, d = effect(s, *ids)
        other_raw, other_d = effect(s, *random_words)
        hits = [int((other >= value).sum()) for other, value in ((other_raw, raw), (other_d, d))]
        p = permutation_p(s, *ids)
        print(f"{name:<13}{raw:>7.3f}{d:>8.2f}{p:>9.4f}{other_raw.mean():>16.3f}, {other_d.mean():.2f}   {hits[0]:>4} and {hits[1]} of 2000", flush=True)
        saved.append(dict(model=name, raw=raw, d=d, p=p, raw_hits=hits[0], d_hits=hits[1]))
    json.dump(saved, open("vectors/bias_words.json", "w"), default=float)
