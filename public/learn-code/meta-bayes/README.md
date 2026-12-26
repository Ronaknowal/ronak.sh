# Bayesian Meta-Learning (BMAML, VERSA): programs

You need Python 3.10 or later with NumPy and SciPy; `particles.py`, `network.py`, `run_books.py`, `longer.py` and the tests also need PyTorch. We used one processor thread. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `clocks.py` | The clocks, the exact beliefs, and coverage, width and log score as sums over all possible readings; prints the exact tables | 20 seconds |
| `books.py` | What a book teaches without training: plain averages, two fitted bells, the book itself, averaging over spreads, the best line | used by the others |
| `hand_numbers.py` | The sums done by hand in the text | seconds |
| `particles.py` | SVGD on single numbers; one step by hand; particles on the true slope; learned starts | a minute |
| `network.py` | A small network that writes one bell or two, trained on the log score | used by `run_books.py` |
| `run_books.py second 1000 7100` | One book of 1,000 clocks from two makers, seed 7100: every method; saves to `runs` | 1 to 3 minutes |
| `run_books.py first 5 8005 300` | 300 books of 5 clocks from one maker: the methods without training | 1 to 3 minutes |
| `run_books.py report` | Reads `runs` and prints all tables and differences | seconds |
| `longer.py 7100 7101 7102` | The networks with three times the steps | several minutes |
| `wider.py 7000 7001` | Made afterwards: stronger pulls for the network with two bells, books of 100 clocks | half a minute for each book |
| `practice_rare_maker.py` | The run behind the last practice task; try the task first | seconds |
| `test_meta_bayes.py` | Tests: beliefs against a fine grid, marks against drawn clocks, averaging against a grid, one particle step by hand, the network's score | half a minute |

The `.stdout.txt` files hold the printed output. Files in `runs` carry size and seed in their names, so no run overwrites another.
