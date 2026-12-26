# Programs of the lesson "Meta-Learning Benchmarks"

Python 3. No download, no graphics card. Set `OMP_NUM_THREADS=1`. Run everything from this folder.

| Program | Needs | What it does |
|---|---|---|
| `chart_line.py` | nothing | exact chances for two readers on five lines of a chart; the score at which an answer tells most (section 3) |
| `two_readers.py` | NumPy | two rules that learned nothing, on five difficulties (practice 8) |
| `average_rank.py` | nothing | how a new entrant changes who leads (section 6) |
| `eye_charts.py 710` ... `eye_charts.py 719` | NumPy, SciPy, PyTorch | one world of the three experiments (sections 1, 3, 4, 5 and 6); about eleven minutes of processor time each |
| `eye_charts_report.py` | NumPy, SciPy | every table of the three experiments, from the saved worlds in `runs/` |

`charts.py` makes the same signs with weaker or stronger habits of the writers, and puts them on other paper.
`glyphs.py` makes the drawings, `rivals.py` holds the simple descriptions, `linear_map.py` the linear map, `net.py` the network, `exact.py` the mean over all episodes. Those five are shared by several lessons and tested by `test_glyphs.py` and `test_linear_map.py`. `reference.npz` holds 240 drawings of world 0 for a comparison. `test_meta_bench.py` tests this lesson's own programs.
Printed output of our runs is in the files ending in `.stdout.txt`.
