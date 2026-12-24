# Music generation: programs

Run every program from this folder with Python 3.12 and keep the files together: they import one another. Only `offset_order.py`
(torch and transformers) and `train_tunes.py` (torch) need a library.

| File | What it does |
| --- | --- |
| `offset_order.py` | writes four streams with an offset, undoes it, compares with the order used by transformers for MusicGen |
| `streams.py` | counts runs; exact share of broken pairs for three orders and two made-up worlds |
| `tunes.py` | the rules, the complete lists of phrases, the training and test tunes, the two scores, what a writer gets back from a plan |
| `note_table.py` | the two note tables; `python note_table.py out/tables.json` also saves all continuations |
| `train_tunes.py` | one small network: `python train_tunes.py long 0 0 out` (or `plan`; setting 0 or 1; seed). Processor, 1 thread |
| `score_tunes.py` | all scores of the lesson from the saved answers: `python score_tunes.py out` |
| `floors.py` | how often unrelated phrases match |
| `try_plans.py` | the start of practice 5 |

`answers/` holds the saved continuations of every run, so `python score_tunes.py answers` repeats the result tables without training.
Each `*.stdout.txt` file holds the complete output of one run. `data-provenance.md` says how the tunes were made and scored.

`train_tunes.py` saves its state every 250 steps and stops by itself after 8 minutes. The same command then continues it up to step 4,000.
