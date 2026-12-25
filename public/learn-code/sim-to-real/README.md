# Sim-to-real: programs

Put all files in one folder and run them from there. Python 3.10 or later with NumPy is enough for the world, the hand rules and the exact results. Training (`learn.py`, `experiment.py`, `memory_test.py`, `speed_test.py`) also needs PyTorch; the processor is enough.

| File | What it does |
| --- | --- |
| `slide.py` | the icing slide: motion, delay, lag time, sticking, random machines. Import it |
| `test_slide.py` | nine checks of the world, the learner's input and the sorting rule |
| `gaps.py` | sections 1 and 2: three hand rules, one change at a time |
| `delay.py` | section 3: largest stable step share, swings per step, the traces by hand |
| `fit.py` | section 4: fits to recordings, twins, a sticking machine |
| `ranges.py` | sections 5 to 7: one step share for a range of machines |
| `hand_rules.py` | the sorting rule and the other rules written by hand. Import it |
| `hand_scores.py` | chooses the hand rules on tuning machines, scores them, sets the alarm; writes `results/hand.json` |
| `learn.py` | PPO, several runs side by side. Import it |
| `experiment.py` | one short job per call: `tune ARM` or `final ARM PART [UPDATES]`; writes into `results/` |
| `report.py` | reads `results/` and prints the comparison of section 8 |
| `memory_test.py` | does a trained policy react to how the tray moved, and to its own pushes? |
| `speed_test.py` | the same question with equal speed in both cases: does it know how strong the machine is? |
| `trials.py` | section 10: exact intervals, clean trials, stopping distances |
| `faulty_randomiser.py` | practice 6: contains four faults on purpose |

To repeat the training from the start: `tune` for the arms C, G, E, B and `one`, and again with the step sizes 0.004, 0.008 and 0.016 for each of them; write the chosen step sizes into `results/step-sizes.json`; then `final` for A, B, C, G, E, C2, G2, E2, B2 and C16 (parts 0 and 1), `final C 0 300` and `final C 1 300`, D and S (parts 0 to 3) and F (parts 0 and 1); then `hand_scores.py`, `report.py`, `memory_test.py` and `speed_test.py`. The arms are named at the top of `experiment.py`. `results/` holds our own files, including the trained networks (`.npz`).

Files that end in `.stdout.txt` hold what each program printed on our machine.
