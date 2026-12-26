# Implicit MAML: programs

Needs Python 3 with NumPy and PyTorch. Run inside this folder. Each program prints what `<name>.stdout.txt` holds. No graphics card is used.

| File | What it does | Time here, one thread |
|---|---|---|
| `goats.py` | Two goats on one peg: ends, shares, slope at the peg, short days, resting places of three rules | seconds |
| `meadows.py` | One goat with a ditch, a fence, two clover patches: true share against the formula | seconds |
| `end_slope.py` | The method for any PyTorch losses, checked on the goats and on a small smooth network | seconds |
| `linear_world.py` | 1,000 linear tasks: the error of six slopes against two targets | seconds |
| `cost.py` | Memory and processor time of four ways to one slope | about 1.5 minutes |
| `creases.py` | Where long walks end: `python creases.py run KIND` computes, `python creases.py` prints the saved answers | 1.5 to 5 minutes for each kind |
| `direction.py` | Direction of the averaged end-point slope (2, 5 and 10 rounds) against the exact slope of the walk, after 20 and 100 steps | under a minute |
| `sine_net.py`, `test_sine_net.py` | The sine network with slopes written by hand, and its test against autograd | seconds |
| `sine_tasks.py` | The sine tasks, unchanged from the MAML lesson | imported |

Saved answers: `creases-*.json` (one value for each task). `trained_starts.npy`: five starts, see `data-provenance.md`.
