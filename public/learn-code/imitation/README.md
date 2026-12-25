# Imitation learning: the programs

Python 3 with NumPy; `maxent.py` and the test also need SciPy. Run everything from this folder. No graphics card is needed.
We used one core of a laptop that was also doing other work.

| Program | What it does |
|---|---|
| `mountain_path.py` | The path: `reset`, `step`, exact values, visits and chances. The other programs import it. |
| `growth.py` | How a small chance of a mistake grows with the length of the task. |
| `clone.py` | Copies made from notes, and what their agreement does and does not tell. |
| `dagger.py` | DAgger, with answers, own steps and falls counted. |
| `rewards.py` | Which rewards explain the porter, and what each does after the rockfall. |
| `maxent.py` | The most even explanation: three routes by hand, then the whole path. |
| `gail.py` | GAIL as a table, once with the map and once from walks. |
| `cues.py` | A misleading cue, an average, a porter who errs. |
| `compare.py` | All measured comparisons. `python compare.py run answers 1000 1200` runs 200 seeds, `python compare.py tables` prints the tables from `runs/`. |
| `test_imitation.py` | Checks. |

All of them take seconds, except `compare.py run`: about a second for each run of GAIL, more with many walks a round.

`*.stdout.txt` holds what the programs printed for us. `runs/` keeps every run with its seed, so that you can compute other intervals.
`chosen.json` is the setting of GAIL that came out of the tuning runs. `data-provenance.md` says what had been seen before the final runs.
