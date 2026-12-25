# DDPG and TD3: programs

You need Python 3.10 or later, NumPy and PyTorch (we used Python 3.12, NumPy 2.4 and PyTorch 2.6 on a processor). Put all files in one folder and run them there. Gymnasium is not needed: `pendulum.py` is our own version, written from its documented equations.

| File | What it does | Time |
|---|---|---|
| `greenhouse.py` | One temperature, all exact: the policy gradient theorem against finite differences, the comparison with a random policy, whose states count, waiting | 11 s |
| `promise.py` | One heater setting and noisy answers: how high the promise is where the actor stops; two critics; smoothing | 3 minutes; `python promise.py 200` takes 17 s |
| `limits.py` | tanh, its slope, and the way back from the limit | 3 s |
| `rooms.py` | The greenhouse with four rooms as an environment, with simple rules to compare with | seconds |
| `pendulum.py` | Pendulum as an environment | imported |
| `grid_reference.py` | A strong policy for Pendulum from value iteration on a grid | 20 s |
| `td3.py` | One DDPG or TD3 run, written to be read: `python td3.py ddpg 1000` | a minute or less |
| `many_td3.py` | The same agent, many runs side by side | imported |
| `compare.py` | The comparison of section 10: `run` one arm, `report` a group | 1 to 3 minutes for each arm |
| `test_td3.py`, `test_rooms.py`, `test_pendulum.py` | Tests of the agent and of both worlds: `python test_td3.py` | 30 s together |

The `.stdout.txt` files hold the printed output. The folder `runs` holds the result of every run, so you can compute other summaries without training again: `python compare.py report blur1`.
