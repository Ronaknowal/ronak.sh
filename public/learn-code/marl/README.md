# Multi-agent RL: the programs

Python 3 with NumPy. `team_ppo.py`, the second part of `cross_play.py` and the test also need PyTorch. Run everything from this folder; no graphics
card is needed. We used Python 3.12. Times are for one core of a laptop that was also doing other work.

| Program | What it does |
|---|---|
| `games.py` | The rope as one agent sees it, equilibria of a table, the side door with one or several tries, two learners that circle. Seconds. |
| `dark_change.py` | Independent learners, summed scores and one mind for both on the climbing game, 2,000 runs each. Under a minute. |
| `factorise.py` | The best sum and every best monotone mix of a small table. Seconds. |
| `credit.py` | Shared reward for many hands, counterfactual credit, four exact critics. Seconds. |
| `leaving.py` | Targets when one hand leaves first. Seconds. |
| `strike_the_set.py` | The stage of section 10 with `reset` and `step`, a random team, a rule by hand, and the best possible with full knowledge. Seconds. |
| `team_ppo.py` | `python team_ppo.py 1 0 0.01 1000 20`: shared weights (1), own-view critic (0), step size, first seed, number of runs. Four to five minutes for 20 runs. Writes to `runs/`. |
| `cross_play.py` | The two plays with two cards. With `python cross_play.py runs`, also every Mira with every Joss of the trained teams. |
| `summary.py` | The numbers of sections 10 and 11 from `results.json`. No training. |
| `penalty_game.py` | A solution of the main practice task. |
| `test_marl.py` | Checks of all of these, among them the masks and what each network reads. About a minute. |

`*.stdout.txt` holds what the programs printed for us. `results.json` keeps every run, so that you can compute other intervals.
The runs of one command are computed side by side. How many there are changes the rounding of the sums, and 150 updates make that visible: seed 1001 of the
program with shared weights and the all-seeing critic ended at 3.50 among 20 runs and at 3.09 among 3. To get our numbers again, use our commands: 20 runs from
seed 1000 and 20 from seed 2000, 4 runs from seed 100 for the step sizes. Another machine or version of PyTorch can still give other numbers for a seed.

`data-provenance.md` says where the worlds come from and what had been seen before the final runs.
