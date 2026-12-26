# A small table reader: the programs

A small transformer practises on made-up tables ("melon carts") and then forecasts for a new table in one pass. Exact answers and ordinary methods stand beside it.

Needed: Python 3.12, NumPy, PyTorch 2; scikit-learn for `real_tables.py` (its four small tables come with the package, nothing is downloaded).

| File | What it does | Time here |
| --- | --- | --- |
| `count_carts.py` | the exact share for ringing and dull melons, by formula and by counting a million carts | a second |
| `swap_rows.py` | attention by hand: rows swapped, place numbers, equal rows, blank row | a second |
| `wrong_list.py` | a field that is not in the list, against a plain count | a few seconds |
| `together.py` | three melons judged apart, together and one after another | a second |
| `small_reader.py` | a complete small table reader in one file | one to two minutes, processor |
| `practice.py` | numbers of the practice questions | a second |
| `carts.py`, `reader.py`, `rivals.py` | made-up carts and their exact share; the network; the ordinary methods | imported |
| `train.py` | trains many networks side by side; needs a graphics card | see `runs/log-*.txt` |
| `tune_rivals.py`, `examine_rivals.py` | settings and scores of the ordinary methods | about 20 seconds each |
| `examine.py` | scores the lists of rules and the networks | see `runs/log-examine.txt` |
| `test_table_reader.py` | small checks | a few seconds |

Printed output is saved beside the short programs as `*.stdout.txt`, raw scores of all runs in `runs/`, and the averages behind the page in `results.json`. Where numbers come from: `data-provenance.md`.

To train again: `python train.py finals 5000 both:blank:STEP:11 ...` with the groups named in `runs/log-finals.txt`, then `python examine.py` and `python examine_rivals.py`. Results on another card will differ in the last digits.
