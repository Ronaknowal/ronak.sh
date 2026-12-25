# Programs of the partial observability lesson

Every program runs on a laptop processor and needs no download. Run them from this folder.

| File | What it does | Needs |
| --- | --- | --- |
| `bridges.py` | The two bridges and the lamp as an environment with `reset` and `step`. The open bridge appears only in `info`. | NumPy |
| `belief.py` | The belief update, checked against a sum over all paths of the open bridge. | NumPy |
| `belief_value.py` | Best value of every belief for 0 to 8 looks left, from straight lines. | NumPy |
| `histories.py` | Lists all strings of readings with their chances; exact return of any policy. Used by the others. | NumPy |
| `memory_ladder.py` | Best fixed policy for windows of 1 to 7, by an integer program, beside belief policies. Several minutes. Writes `memory_ladder.json`. | NumPy, SciPy |
| `recurrent_policy.py` | Trains the recurrent policies on their exact expected return, and prints the summary of the saved runs. | NumPy, PyTorch |
| `wrong_model.py` | A perfect planner with a wrong lamp or a wrong swap chance. | NumPy |
| `replayed_pieces.py` | Three ways to start the memory in the middle of an episode. | NumPy, PyTorch |
| `sequence_batch.py` | Reset, the last observation of a cut episode, padding and lead-in, on a small batch made by hand. | PyTorch |
| `lift.py` | A solution of practice 6. | NumPy |
| `test_pomdp.py` | Checks of all of the above, among them exact returns against simulated episodes. | all |

`recurrent_runs.npz` holds the 30 trained runs: score, training curve, and the weights at every 50th
step. To train one again: `python recurrent_policy.py train road-3 2000` (arm, seed). It takes one to
two minutes and about 500 MB of memory. After all 30, `python recurrent_policy.py collect` writes the file.

The `*.py.stdout.txt` files hold the output shown in the lesson, made with Python 3.12.8, NumPy 2.4.4,
SciPy 1.16.2 and PyTorch 2.6.0 on two processor threads. Other
versions can change the last digits, and the training runs may then end a little differently.

`data-provenance.md` says where the numbers come from.
