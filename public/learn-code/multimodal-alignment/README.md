# Programs for matched inputs, missing inputs and fair tests

Python 3.12 with NumPy, SciPy and scikit-learn made the outputs shown in the lesson. No data and no downloads are needed. Keep all files in one folder.

| Program | What it does |
|---|---|
| `kitchen.py` | makes the clips and the small models; used by the others |
| `audit_pairs.py` | the interval for wrong pairs, and how often it is right for three ways of drawing a sample |
| `align_clocks.py` | slides sound along picture, finds a shift and a drift, counts false faults |
| `split_by_recording.py` | the same clips split by window and by recording, with two controls |
| `what_produces_the_score.py` | leaving out and training again, three cut-offs for rare faults, shuffling, averaging, questions that can be guessed |
| `missing_and_conflict.py` | what stands in the place of a missing sound, checks before the model, trust from checked clips, and the better single input chosen with them |

Run one with `python audit_pairs.py`, or all with `sh run_all.sh`. All together take about one minute. Each `.stdout.txt` file holds the printed output.

`plan.json` holds the seeds and settings. It was written before the final 20 draws were made. The `.npz` files hold the single answers of every draw, so every number can be computed again without a new run.

A positive lag means that the sound is late.

Shuffling inside groups: if a group has only one member, that clip keeps its own sound and cannot change. Count such groups before you trust the result.

`state_of` in `missing_and_conflict.py` notices an input that is absent, empty, of the wrong length, not a number, one repeated value, or too old. It does not notice swapped inputs, a microphone in the wrong room, or a clock that is wrong by less than its limit.
