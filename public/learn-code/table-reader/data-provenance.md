# Where the numbers come from

All numbers about melons are from made-up carts; every program here has fixed seeds. No data was collected and nothing was downloaded.

| On the page | Program | Saved in |
| --- | --- | --- |
| 0.783, a million carts, the score curve | `count_carts.py` | `count_carts.stdout.txt` |
| swapped rows, equal rows, blank row by hand | `swap_rows.py` | `swap_rows.stdout.txt` |
| three melons together | `together.py` | `together.stdout.txt` |
| networks with and without a blank row | `train.py` (groups `tiny:...`), `examine.py` | `runs/scores-readers.npz`, `results.json` (`count`) |
| a field that is not in the list | `wrong_list.py` | `wrong_list.stdout.txt` |
| scores on step, slope and ring fields | `train.py`, `examine.py`, `examine_rivals.py` | `runs/scores-readers.npz`, `runs/scores-rivals.npz` (one number for every method, kind, size and cart), `results.json` (`made`, `gaps`) |
| settings of the ordinary methods | `tune_rivals.py` | `runs/tuning-rivals.json` (all 30 settings each) |
| step sizes of the networks | `train.py` | `runs/log-search.txt`, `runs/log-search-wide.txt` |
| real tables | `real_tables.py`: iris, wine, breast cancer, diabetes as they come with scikit-learn | `results.json` (`real`) |

- **Seeds.** Networks 11 to 15 (with rings and in the ringing market 11 to 13); step-size search 10; settings of the ordinary methods 902; test carts 1001; real tables 1002, 1003, 1004. All trained networks are reported.
- **The search.** The first search run ended with an error after its last training step, before it could score fresh carts. The step sizes were therefore chosen by the loss over the last 500 steps, that is, on 32,000 carts that were new when they were scored.
- **Intervals.** 95% t intervals over 400 carts for a difference between two methods on the same carts. They do not cover other programs or other tables. An interval end closer to zero than 0.0001 is not counted as clear of zero, because the per-cart scores are stored as 16-bit numbers.
- **Weights.** `runs/weights-finals.npz` holds the five main networks (steps and slopes); the weights of the others were left out to save space. To run `examine.py` again, train all 19 first.
- **The network in the page** is the one with seed 11, chosen before any result was known, rounded to one byte for each weight. On 600 test tables (steps, slopes and rings, 1 to 40 known rows, 30 asked points each) its forecasts differ from those of the full network by at most 0.032, on most of them by less than 0.007.
- **Iris** (R. A. Fisher), **wine**, **breast cancer Wisconsin** and **diabetes** (Efron and colleagues, 2004) are described in the scikit-learn documentation. Diabetes is used as a yes-or-no question: above or below the middle value.
