# Learned Optimizers & Learning to Optimize: programs

You need Python 3.10 or later with NumPy and SciPy. We used one processor thread and less than 400 MB. Put all files in one folder, keep the folder `runs`, and start the programs there. Nothing is downloaded.

| File | What it does | Processor time |
|---|---|---|
| `rules.py` | Pianos, networks, all rules, one training, the exam, the outer loop | used by the others |
| `tuning.py home` | Tries the dials of plain Adam for one use; writes `runs/tune_home.json` | 2 to 43 s for each use |
| `second_memory.py home` | Adds the second memory as a dial, starting from `tuning.py`; writes `runs/tune4_home.json`. `second_memory.py learned` gives the finished rules that dial, and the network rule an extra ratio | 1 to 32 s for each use |
| `learn_rule.py network 21 100 300` | Learns one rule: kind, seed, turns, outer rounds; writes `runs/network_21_100.npz` | 20 to 60 s |
| `exam_again.py "home" "400 turns"` | **The exam of the page**, on new pianos; writes `runs/again_<use>.npz` | 2 minutes for all eight |
| `use_rules.py "home" "400 turns"` | The first exam, before the second memory was tuned; writes `runs/exam_<use>.npz` | 1 minute for all eight |
| `use_rules.py speeds` | Reads the speed of every block and scores the network reduced to its average speeds | seconds |
| `parts.py` | Switches parts of the finished network rule off, on the pianos of the first exam | 36 s |
| `summarise.py` | Reads `runs`, prints every error and comparison, writes `results.json` | seconds |
| `pins.py save` | All exact numbers of sections 4 and 5; writes `runs/pins.json` | 31 s |
| `two_turns.py` | The two turns by hand | seconds |
| `practice_rule.py` | A solution of practice task 6; try the task first | 2 s |
| `test_learned_opt.py` | Tests: slopes by small changes, Adam against a plain version, the common start, a saved exam repeated | 10 s |

The names of the uses are the keys of `USES` in `tuning.py`. Order for a full repeat: `tuning.py` for all uses, `learn_rule.py`, `use_rules.py`, `second_memory.py` for all uses and `learned`, `exam_again.py`, `summarise.py`. In the programs the 15 numbers are called `blocks`.

The `.stdout.txt` files hold the printed output.
