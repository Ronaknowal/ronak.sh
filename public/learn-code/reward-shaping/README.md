# Reward shaping and curiosity: the programs

Python 3 with NumPy. `curiosity.py`, `scaling.py`, `televisions.py` and the test also need PyTorch. Run everything from this folder;
no graphics card is needed. We used Python 3.12 and NumPy 2.4. Times are for one core of a laptop that was also doing other work.

| Program | What it does |
|---|---|
| `house.py` | The house, its environment (`reset`, `step`), the distances and value iteration. The other programs import it. |
| `rare_reward.py` | How long a random walk waits for the ring, from linear equations. Seconds. |
| `payments.py` | When a payment for coming closer changes the best way; the shaped values; the hall with the street door. Seconds. |
| `same_learner.py` | Shaping against starting values, with the score kept or dropped at a cut. Seconds. |
| `count_bonus.py` | Table learners with and without bonuses, 100 runs each. A few minutes. |
| `moving_target.py` | A steady and a fading bonus under four step sizes. Seconds. |
| `two_streams.py` | The sofa and the ladder, the near and the far prize, two maxima. Seconds. |
| `curiosity.py` | `python curiosity.py rnd fresh`: one bonus, one television, 20 runs. 10 to 60 seconds; with features trained beforehand about 4 minutes. |
| `televisions.py` | The tables of the lesson, from the saved runs. No training. |
| `scaling.py` | Can a random network's copy tell a new place from a known one, with and without scaling? `python scaling.py 300` uses other seeds. Some minutes. |
| `test_reward_shaping.py` | Checks of the house, the payments and the bonuses. About ten seconds. |

`*.stdout.txt` holds what the programs printed for us. `results/` keeps one value per run, so that you can compute other intervals.
`data-provenance.md` says where the worlds come from and what had been seen before the final runs.
