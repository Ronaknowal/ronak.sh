# Simulation environments: programs

Put all files in one folder and run them from there. Python 3.10 or later with NumPy is enough; `throughput.py` also uses JAX and PyTorch if they are installed.

| File | What it does | Time on our laptop |
| --- | --- | --- |
| `free_fall.py` | two update orders and Runge-Kutta against the formula for a falling ball | under 1 s |
| `bounce.py` | one bounce, computed with different rules and steps | about 10 s |
| `stack_and_slide.py` | sweeps over a pile of boxes; sliding and creeping boxes | about 3 s |
| `paddle_ball.py` | the environment: contact treatments, one ball, a batch | import it |
| `test_paddle_ball.py` | the tests | about 15 s |
| `soft_and_hard.py` | one policy in soft worlds and in the exact one, three causes tested | about 3 min |
| `tuned_in_simulation.py` | tunes a policy in eight simulators and scores it in the exact world; writes a CSV file | a few minutes |
| `clocks.py` | the same policy tuned for six control intervals; writes a CSV file | a few minutes |
| `two_checks.py` | why short control intervals fail with a soft contact; what random settings score in a faulty simulator | a few minutes |
| `throughput.py` | control steps per second; add `--card` for the graphics card | about 2 min |
| `drag_and_ceiling.py` | solution of practice 5 | about 1 s |
| `gymnasium_route.py` | the same world behind Gymnasium's interface. **We did not run it**: Gymnasium is not installed here | |

`test_paddle_ball.py` can also be run with pytest. Files that end in `.stdout.txt` hold what each program printed on our machine.
