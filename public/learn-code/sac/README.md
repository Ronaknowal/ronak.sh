# SAC: programs

You need Python 3.10 or later, NumPy and PyTorch (we used Python 3.12, NumPy 2.4 and PyTorch 2.6 on a processor). Put all files in one folder and run them there. Gymnasium is not needed: `pendulum.py` is our own version, written from its documented equations.

| File | What it does | Time |
|---|---|---|
| `supper.py` | The two dishes and the pot, all exact: soft values, the best soft policy and what it costs, soft policy iteration, waiting | seconds |
| `squashed_gaussian.py` | The squashed bell curve: its density checked by an integral and by draws, the safe form in 32 bits, its entropy | seconds |
| `one_decision.py` | One amount: the slope through a draw, two humps, two critics and the temperature | half a minute; `python one_decision.py 200` is faster |
| `temperature.py` | Two states and a temperature that sets itself | seconds |
| `sac.py` | One SAC run, written to be read: `python sac.py 1000` | one to three minutes |
| `many_sac.py` | The same agent, many runs side by side; every run draws from its own seed | imported |
| `compare.py` | The comparisons of section 11: `run` one arm, `report 100` (tuning) or `report 1000` (fresh runs) | 1 to 4 minutes for each arm |
| `floors.py` | Scores of simple policies on the same starts | seconds |
| `rooms.py`, `pendulum.py` | The two worlds, copies of the files of the DDPG and TD3 lesson | imported |
| `test_sac.py`, `test_rooms.py`, `test_pendulum.py` | Tests of the agent and of both worlds: `python test_sac.py` | under a minute together |

The `.stdout.txt` files hold the printed output (`report-tuning` is `report 100`, `report` is `report 1000`). The last part of `report 1000`, SAC beside TD3 and DDPG, needs the folder `ddpg-td3/runs` beside this one. The folder `runs` holds the result of every run, so you can compute other summaries without training again. A run repeated alone, or beside other runs, can differ a little from the saved one through rounding: the matrix products are shared. In a repeat of Pendulum run 1005 (rewards times 0.01, learned) the return after 5,000 steps was -975 instead of -1,016, the final one -144.6 instead of -143.9.
