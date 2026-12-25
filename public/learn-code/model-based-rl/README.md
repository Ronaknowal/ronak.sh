# Learned models of the world: the programs

Python 3 with NumPy. The pendulum programs and `doubt.py` also need PyTorch. Put all files in one folder and run them there; no graphics card is needed.
We used Python 3.12, NumPy 2.4 and PyTorch 2.6. Times are for one core of a laptop that was also doing other work.

| Program | What it does | Time |
|---|---|---|
| `maze.py` | The hedge maze, planning with a notebook, one false line, a notebook with 136 wrong lines, forgotten endings. All exact. The other maze programs import it. | seconds |
| `dyna.py` | Q-learning with paper updates from a notebook or from a pile of old moves. `python dyna.py walk` is a short trial, `report` prints the tables from the saved runs, `tune`, `small`, `final`, `again`, `slower` and `fine` repeat them. | up to a minute for each arm |
| `missing_lines.py` | Looks into the notebooks of learners that kept pushing the hedge. Written after the runs of `dyna.py` had been seen. | about a minute |
| `drift.py` | How a small error grows, four plans, more plans, the bound on values | seconds |
| `paper_practice.py` | A policy that improves only on paper: promised and received | seconds |
| `doubt.py` | Five models on resampled data: error against disagreement, ten seeds | about a minute |
| `pendulum_model.py` | One learning run on the pendulum: learn a model, plan in it with CEM, act by MPC. Written to be read. `--true` plans with the true equations. | about two minutes |
| `look_ahead.py` | The same planner with the true equations and 10 to 30 steps ahead | about two minutes |
| `race.py` | The learned model against SAC. `report` prints the tables from the saved runs; the other commands repeat them. | up to 20 minutes a command |
| `many_sac.py` | Our copy of the SAC lesson's program for many runs, with a setting for updates per step. The additions are marked. | imported |
| `repeat_saved_run.py` | Shows that the copy, with one update per step, repeats ten saved runs of that lesson. Needs its folder `sac` beside this one. | about a minute |
| `sac.py`, `rooms.py`, `pendulum.py` | Unchanged copies from the lessons on SAC and on environment contracts | imported |
| `test_model_based.py`, `test_pendulum.py` | Tests | seconds |

`*.stdout.txt` holds what the programs printed for us. `results/` keeps every run, so that you can compute other summaries.
A long training run that is repeated on another computer can differ from ours through rounding.
`data-provenance.md` says where the worlds come from and what had been seen before the final runs.
