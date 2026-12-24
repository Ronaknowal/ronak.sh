# Relation extraction: the programs

Python 3, NumPy and scikit-learn. The programs marked * also need PyTorch, `transformers` and the weights of `bert-base-uncased`
(and `dslim/bert-base-NER` for the notes). They use a graphics card if there is one and run without it, only more slowly.
Run everything from this folder. Set `RELATION_RUNS` to a folder for saved answers and vectors; without it, `runs/` is used.

`answers/` holds the answers of every model in the lesson, without the weights. With `RELATION_RUNS=answers`, `tables.py` and `distant_test.py` compute all tables again in about a minute, without training. To train everything yourself: `vectors.py`, `read_pair.py`, `fine_tune.py` for each run, `learn_from_list.py`, then a file `rate.json` with `{"rate": 5e-5}` in the same folder.

| Program | What it does |
|---|---|
| `label_by_list.py` | Labels twenty sentences from a list of facts and counts wrong and missed labels. Seconds, no data. |
| `score_facts.py` | Scores facts by boundaries and strict, refuses malformed input, compares with scikit-learn. Seconds. |
| `open_triples.py` | Three rules for open triples on the 24 notes, scored in three ways. Seconds. |
| `news_counts.py` | Counts from the marks in `news_rows.json`. No article text is stored here. `news_sample.py` drew the rows; it needs `datasets` and AG News. |
| `check_data.py`, `giveaways.py`, `names_check.py`, `check_test.py`, `shares.py` | Checks on the wordings and the generated worlds, all made before training. |
| `vectors.py` * | Marker vectors of the encoder without training. |
| `read_pair.py` | The models that see part of the input: types, names, words, frozen vectors. Needs `vectors.py`. |
| `cue_words.py`, `cue_test.py` | A list of cue words for each relation, and the program that asks it the test questions. `python cue_test.py test` also saves its answers. Added after the other results had been seen; see `data-provenance.md`. |
| `fine_tune.py` * | One training run: `python fine_tune.py right 2e-5 0 --keep-model`. |
| `learn_from_list.py` | Right and distant labels, and three ways of keeping one sentence, in ten generated worlds: `python learn_from_list.py "1 in 10" 0 10`. |
| `tables.py`, `distant_test.py` | All tables, from the saved answers. |
| `notes_to_facts.py` * | From plain notes to facts, with the place where each fact is lost. |
| `lab_scores.py` * | The scores in the lab “What is it reading?”. |

Shared parts: `worlds.py` (names and generated worlds), `questions.py` (what is asked), `learners.py` (logistic models), `notes.py`, `pairs.py`.
Data: `wordings.txt` (training and development), `test_wordings.jsonl`, `pairs.json`, `notes.txt`, `countries.txt`, `news_rows.json`.
`data-provenance.md` says who wrote and marked what: language models, no person.

`*.stdout.txt` holds the output shown in the lesson. `freeze.py` prints the hashes of the files that were fixed before the first training.
