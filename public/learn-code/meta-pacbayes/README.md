# PAC-Bayes Bounds for Meta-Learning: programs

You need Python 3.10 or later with NumPy and SciPy. We used Python 3.12 on one processor thread. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `bounds.py` | Every promise of the lesson as a function; prints the sums done by hand | seconds |
| `dogs.py` | The dogs, the list of 174 learners, and the exact error of each learner: a sum over all 75,582 notebooks of eight walks | 15 to 45 seconds |
| `kennels.py promises 100 2000 9105` | 2,000 kennels with 100 dogs, seed 9105; each signs its promises; saves them in `runs` | up to a minute |
| `kennels.py report` | Reads `runs` and prints the tables | seconds |
| `kennels.py votes` | One vote for each dog against one vote for each walk | 10 seconds |
| `walks.py more` | 4 to 128 walks for each dog | about a minute |
| `walks.py alone` | One dog alone: all walks and the bound, or a split | about a minute |
| `walks.py void` | A prior chosen after looking; dogs from another source | under a minute |
| `practice_spread.py` | The run behind the last practice task; try the task first | about a minute |
| `test_meta_pacbayes.py` | Tests: bounds against a root finder and SciPy, the lemma for unequal chances, the change of shares, the exact table against brute force for three walks | half a minute |

The `.stdout.txt` files hold the printed output. The files in `runs` carry their settings in their names, so nothing is overwritten by a run with other settings.
