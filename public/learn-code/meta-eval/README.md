# Programs of the lesson "Meta-Learning Evaluation, Task Shift & Adaptation Baselines"

Python 3 with NumPy. No download, no graphics card, under 100 MB of memory. Set `OMP_NUM_THREADS=1`. Run everything from this folder.

| Program | What it does | Time here |
|---|---|---|
| `by_hand.py` | the learned habit on two notes, with its surprise (section 3) | at once |
| `settings.py` | chooses the settings of all methods on worlds 1 to 3: in parks, on the drill, on the warm drill (section 6) | 2 minutes |
| `worlds.py 101 120` | the test: 20 worlds with the chosen settings (sections 4 to 7) | 2 to 3 minutes |
| `report.py` | every table and difference of the test, from `runs/worlds.json` | at once |
| `dial.py` | one dial over its whole range on the worlds of the test; it chooses nothing (lab of section 6) | half a minute |
| `far_drill.py` | two drills farther from the hill, added after the test (section 6) | 20 seconds |
| `leaky_plan.py` | a plan with a fault, for practice 6 | half a minute |
| `test_kiosks.py` | slow, plain forms of every formula against the fast ones | at once |

`kiosks.py` holds the world and the seven methods.

`worlds.py` adds to a file that exists. To run the test afresh, give another name: `python worlds.py 101 120 again.json`, then `python report.py runs/again.json`.

| File in `runs/` | What it holds |
|---|---|
| `settings_scores.json` | the score of every setting that was tried, world by world |
| `settings.json`, `settings.txt` | the chosen settings; settings at the end of a list are marked |
| `worlds.json`, `worlds.txt` | every score of the 20 worlds; the tables printed by `report.py` |
| `kiosks_of_world_101.npz` | the score of each of the 400 kiosks of one world |
| `dial.json` | the curves of the lab |
| `far_drill.json`, `far_drill.txt` | choices and scores of the two farther drills; what the program printed |
| `tuning_worlds.json`, `tuning_worlds.txt` | six other worlds (4 to 9), run before the test to check the program |
| `seconds.txt` | processor time of each run |

The times depend on the machine.
