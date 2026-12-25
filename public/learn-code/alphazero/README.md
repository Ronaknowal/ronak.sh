# Search, learn, repeat: the programs

Python 3 with NumPy, nothing else. Run everything from this folder. We used Python 3.12 on one core of a laptop that was also doing other work.

| Program | What it does |
|---|---|
| `slot_board.py` | The board, its true results, the hunch, the tree search and the two measures. |
| `look_ahead.py` | Sections 1 to 5: the search from position P, all positions with 1 to 128 simulations, hidden moves, noise, the blind spot, random playouts. Under a minute. |
| `repeat.py` | Section 6: the table loops. Under a minute. |
| `ties.py` | Sections 5 and 6 again with other rules for equal scores: lowest slot, highest slot, random. About a minute. |
| `future_numbers.py` | Section 7: future numbers, the check of equal visits, wrong arrows. Under a minute. |
| `train_loop.py` | Sections 8 and 9: `python train_loop.py A 1000 --out my_runs` trains one learner (A, B, D, E or Eall) with one seed. 10 to 30 seconds. |
| `compare_runs.py` | `python compare_runs.py runs` prints the numbers of section 8 from the 50 final runs, `python compare_runs.py tune --tuning` the choice of the step sizes. No training. |
| `practice_ten.py` | A solution of the main practice task. |
| `test_slot_board.py` | Checks with known answers. |

`*.stdout.txt` holds what the programs printed for us. `runs/` and `tune/` hold one JSON file for each run: every check, what was met, the search
at play and the work done. `data-provenance.md` says what had been seen before the final runs.
