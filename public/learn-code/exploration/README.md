# Exploration and exploitation: the programs

Python 3 with NumPy. `digits_bandit.py` also needs scikit-learn. Run everything from this folder; no graphics card is needed.
The times are for one core of a laptop. We used Python 3.12, NumPy 2.4 and scikit-learn 1.7.

| Program | What it does |
|---|---|
| `bandits.py` | The rules (ε-greedy with a constant or shrinking ε, an optimistic start, UCB1 and its variants, Thompson sampling), the loop that plays them, and the hand calculations of the lesson. Seconds. |
| `regret_three_ways.py` | Realised regret and regret by true means, for four rules, over 1,000 runs. Half a minute. |
| `traps.py` | A starting belief that is sure and wrong, and the final averages of rules that choose their own data. About 20 seconds. |
| `close_up.py` | The single runs and small tables behind the drawings. Seconds. |
| `fair_race.py` | Three families of problems. Each setting is chosen on 400 problems and scored on 1,000 others. The longest program: about 6 minutes. |
| `digits_bandit.py` | A bandit with context: name a handwritten digit and hear only right or wrong. About 5 minutes. |
| `changes.py` | A route gets worse, or an abandoned one gets better: three rules with several speeds of forgetting. About 2 minutes. |
| `delays.py` | Reports that come in batches, with and without counting the pulls still waiting. About 1 minute. |
| `junctions.py` | A world with several states: how many episodes until the prize is found? About 1 minute. |
| `test_bandits.py` | Checks of the rules and the worlds. About 20 seconds. |

`*.stdout.txt` holds what each program printed for us. `results/` holds the numbers behind every table and drawing; the
`.npz` files keep one value per run, so that you can compute other intervals. `data-provenance.md` says where the data comes from
and what had been seen before the final runs.
