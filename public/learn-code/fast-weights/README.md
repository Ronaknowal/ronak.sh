# Fast-Weight Programmers: programs

You need Python 3.10 or later with NumPy. `train_writer.py` and two of the tests also need PyTorch. We used Python 3.12, NumPy 2.4 and PyTorch 2.6 on one thread of a processor; no graphics card. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `desk.py` | Ines and Raj by hand: write, read, crosstalk, correcting, and the desk as attention without softmax | seconds |
| `how_many.py` | How many singers fit: wrong answers, errors with and without the dials, errors by age | half a minute |
| `rule_evening.py` | One rule behind all wishes: the laws against drawn evenings, notebooks, a new rule, noise, bleed and whitening | a minute |
| `lab_curves.py` | The two simulated curves of the last lab | three minutes |
| `train_writer.py` | Trains the writers. `python train_writer.py settings adding` (also `correcting`, `notebook`, `raw`) tries rates and lengths; `python train_writer.py final` trains the ten writers for each way and runs all tests, with the settings in `runs/plan.json`; `python train_writer.py dials` trains the same writers again, saves their key maps and picks the dials for 4, 8, 16 and 32 pairs | several minutes for each |
| `club.py` | The functions that the others share | (imported) |
| `test_fast_weights.py` | Tests: the hand trace, laws against drawn evenings, limits (weak correcting is adding, a blunt notebook is adding), the training code against the plain functions | a minute |

The files ending in `.stdout.txt` hold what the programs printed. `runs` holds the raw results of the runs, `results.json` the tables: every writer, means and 95% t intervals.

The programs write a wish as p numbers for each singer and a desk as loudspeakers x microphones. "Missing" is the squared error for one loudspeaker; silence scores 1.
