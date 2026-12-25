# Safe RL: the programs

Python 3 with NumPy; `visits.py` also needs SciPy. Run everything from this folder. No graphics card is needed. Times are for one core of a
laptop that was also doing other work.

| Program | What it does | Time |
|---|---|---|
| `crane.py` | The harbour crane: environment (`reset`, `step`), the same world as a table, planning for a fixed charge. The others import it. | |
| `mix.py` | One lift by hand; the 15 corners; the best mix; all 177,147 policies without a coin; four worlds. | seconds |
| `visits.py` | The best plan under a limit as a linear program over visits. | seconds |
| `multiplier.py` | Why the multiplier swings, on one lift. | seconds |
| `limits.py` | Average, chance and tail; endings and cuts; shields with a poor meter. | seconds |
| `cpo_step.py` | A step with a limit on KL and on cost, solved exactly, against its guess and its ceiling. | seconds |
| `how_many.py` | How many shifts stand behind a claim. | seconds |
| `learn.py` | The learners: no limit, fixed charge, multiplier, proportional term, shield. | about 1 second per run |
| `results.py` | Every number of section 9 from the saved runs. Trains nothing. | seconds |
| `test_safe_rl.py` | Checks of the world, the plans and the learner. | under a minute |

`*.stdout.txt` holds what the programs printed for us. `results/runs.json` keeps every final run and `results/tuning.json` the chosen settings, so
that you can compute other intervals. `data-provenance.md` says what had been seen before the final runs.

None of these programs is meant for a real machine. The crane is a table of invented numbers.
