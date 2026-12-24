# Word embeddings: programs

Run every program from one folder with Python 3.12. The programs import each other, so keep them together.
Vectors and results go into a subfolder `vectors/`.

| Order | File | What it does | Time | Peak memory |
| --- | --- | --- | --- | --- |
| 1 | `news_corpus.py` | reads and cleans the news texts, builds the word list | under a minute | 0.4 GB |
| 2 | `one_step.py` | one skip-gram step by hand, the CBOW slope, where a score settles | seconds | 0.5 GB |
| 3 | `counts_pmi_svd.py` | neighbour counts, surprise, short vectors; saves `svd-w1`, `svd-w5`, `svd-w10` | a few minutes | 1.2 GB |
| 4 | `skipgram.py --seed 0` to `--seed 4` | skip-gram with negative sampling, or CBOW with `--cbow` | 4 to 7 minutes each | 0.9 GB |
| 5 | `glove.py --seed 0` | GloVe | 5 to 10 minutes | 1.3 GB |
| 6 | `fasttext_pieces.py --run 0` to `--run 2`, then `--run 0 --all` | words from pieces, tested on 300 hidden words | 6 to 12 minutes each | 1.1 GB |
| 7 | `target_fit.py` | trained scores against the target of negative sampling | minutes | 1.4 GB |
| 8 | `evaluate.py` | analogies and the neighbour-only baseline | minutes | 1.0 GB |
| 9 | `small_corpus.py` | other seeds, rare words, less text | minutes | 1.4 GB |
| 10 | `bias_check.py` | the association test and its check with ordinary words | minutes | 0.4 GB |
| 11 | `bias_words.py` | the same test with pronouns and family nouns | under a minute | 0.4 GB |
| 12 | `classify.py` | sorting news texts with few labels | minutes | 0.9 GB |

`word_lists.py` holds the word pairs, names and test words. `library_route.py` shows the same training in gensim;
it was not run, because gensim was not installed.

Packages used: NumPy 2.4, SciPy, scikit-learn, PyTorch 2.6, pandas with pyarrow, huggingface_hub.
`evaluate.py` also needs transformers and the `bert-base-uncased` weights.
Peak memory is the most memory the program held at one time in the run measured (Windows, two to four threads). For `skipgram.py`, `glove.py`,
`fasttext_pieces.py` and `classify.py` only the first 40 to 220 seconds were measured. Run one program at a time:
together they can fill a laptop with 8 GB.
Times are from a laptop processor that was busy with other work, with two threads.

Each `*.stdout.txt` file holds the complete output of one run (skip-gram and GloVe: seed 0). The one for `fasttext_pieces.py`
holds four runs in a row: `--run 0`, `--run 1`, `--run 2` and `--run 0 --all`. The texts are described in `data-provenance.md`.
