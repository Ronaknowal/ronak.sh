# Programs for "Text Preprocessing & Cleaning"

You need Python 3.12 with `numpy`, `scipy`, `scikit-learn`, `regex` and `datasets`; `entity_case.py` also needs `torch` and `transformers`. `own_names.mjs` runs in Node 22 without packages. The outputs next to the programs were made with Python 3.12.8 (Unicode 15.0), regex 2026.4.4 and Node 22.18 (Unicode 16, CLDR 47). Counts of graphemes can differ by a few with another Unicode version.

## In seconds, without a dataset

| Program | Section |
| --- | --- |
| `string_units.py`, `own_names.mjs` | 1–3 |
| `match_key.py` | 3–4 |
| `cut_words.py`, `text_rules.py` (the shared rules) | 5 |
| `contract.py` | 10 |
| `practice_dates.py` | practice 2 |

## With AG News

`agnews.py` loads the dataset (downloaded by `datasets` on the first run) and splits the training file into pool, tune and compare rows. Run the programs in this order, because later ones read what earlier ones save in the folder `work/` (or the folder named in `TEXT_WORK`).

| Program | Section | Time on a laptop processor |
| --- | --- | --- |
| `near_duplicates.py` | 8 | 2–4 minutes |
| `corpus_audit.py` | 7 | 1–2 minutes |
| `sentence_ends.py`, `audit_threshold.py` | 6, 8 | under 1 minute |
| `cleaning_ablation.py`, then `cleaning_ablation.py test` | 7 | about 15 minutes |
| `split_effect.py natural LR` (and `natural NN`, `stress LR`, `stress NN`, `report`) | 9 | about 15 minutes |
| `serve_mismatch.py` | 10 | about 5 minutes |
| `entity_case.py` | 10 | 2–10 minutes |

The 7,600 test rows are not untouched. A trial during the design of the lesson scored nine recipes on them, another compared the labels of matched test rows with those of their training rows, `split_effect.py` uses them, and `cleaning_ablation.py test` was started three times (stopped by a time limit, finished, repeated to save the answers). Read its result as a check, not as a final score.

The rule "both lists" in `sentence_ends.py` and the run "damage removed" at 20,000 rows were added after other results on the same rows had been seen.

No program prints or saves the text of an article. `pair_labels.csv` and `period_labels.csv` hold row numbers, positions and the lesson author's labels. See `data-provenance.md`.
