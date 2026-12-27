# Neural simulation workflows: programs

Programs of the lesson *Brian2, Nengo & Neural Simulation Workflows*.
Python 3.12 with NumPy, one processor thread. Brian2 and Nengo are not used: `simlib.py`,
`cuba.py` and `nef.py` are our own NumPy code that does what their documentation describes.

| file | what it is |
|---|---|
| `simlib.py` | one integrate-and-fire cell (the benchmark cell) at a steady current, stepped five ways; the firing-rate formula |
| `e1_one_cell.py`, `e1.stdout.txt`, `e1.json` | 150 currents, five programs, eight steps; the opening's four programs; the unit slip; the rates for the page's first lab. About 6 processor minutes |
| `cuba.py` | the 4,000-cell network of Brian2's CUBA example, written in NumPy |
| `e2_network.py` | the network on seeds 1101 to 1120 at eight programs, two nudges per seed; `python e2_network.py 1101 1105` runs seeds 1101 to 1105; `spread` runs 20 nudged reruns of seed 1101; `rasters` saves the spikes of cells 0 to 149 of seeds 1101 to 1103 |
| `e2_*.json`, `e2_*.stdout.txt` | its saved results and what each part printed |
| `nef.py` | a Nengo-style ensemble: tuning by Nengo's defaults, regularised least-squares read-out weights, a cell step with the spike time inside the step or on the tick |
| `e3_ensemble.py`, `e3_<cells>.json`, `e3_<cells>.stdout.txt` | the ensemble computing x squared at 30, 100, 300 and 1,000 cells, ten seeds each: `python e3_ensemble.py 100` |
| `test_standin.py`, `test_standin.stdout.txt` | runs `nef.py`'s cell step beside a transcription of Nengo's quoted LIF.step lines, and checks the gain-and-bias rule |
| `unit_check.py`, `unit_check.stdout.txt` | a ten-line dimension check, and the exact case catching a unit slip |
| `judge.py`, `judge.stdout.txt` | judges the twelve lines written down before the three experiments were run, from the saved results |
| `data-provenance.md` | where every number comes from |

The page's first lab runs the arithmetic of `simlib.py` in JavaScript (`src/learn/data/simflow-model.js`);
the other labs draw the saved results.
