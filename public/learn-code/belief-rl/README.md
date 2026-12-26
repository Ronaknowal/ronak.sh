# Meta-RL: PEARL, VariBAD & Context-Based Adaptation: programs

You need Python 3.10 or later with NumPy; `learners.py` also needs PyTorch (processor only). Everything runs on one thread. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `plans.py` | Every plan for the week worked out exactly: number of breaks, length of a break, distance of the map, even shares (sections 2 to 4) | a second |
| `foretell.py` | A small belief learned from what was seen next, in four ways, 20 runs each (sections 5 and 6) | a minute |
| `target.py` | What the wrong score teaches before the first walk, without a network (section 5) | seconds |
| `learners.py` | Four small learners for a week of three breaks: `python learners.py recurrent 0.3` (section 7). Needs about 490 MB of memory | 20 seconds for 20 runs |
| `wrong_belief.py` | The stuck door and the fifth door (section 8) | a second |
| `make_results.py` | Collects the runs in `results.json` and prints the tables | seconds |
| `test_all.py` | Thirteen checks | seconds |

The files ending in `.stdout.txt` hold what the programs printed. `foretell-runs.json` and `runs-*.json` hold every final run. `pilots.txt` holds every run made before the final plan was written, failed versions too. `data-provenance.md` says where each number of the lesson comes from.
