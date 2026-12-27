# Whole-Brain Emulation & Connectomics: programs

A simulated mini-brain of 120 rate cells, its wiring map, and the ways of predicting from the map; and a five-cell
circuit whose wiring never changes. Everything is simulated; no data set is used. NumPy and SciPy, one processor
thread (set `OMP_NUM_THREADS=1`).

| file | what it does |
|---|---|
| `connectome_sim.py` | the mini-brain, its map (with optional errors), every way of predicting and the scores; one run per seed and condition (`python connectome_sim.py --cond base --seeds 3501-3520 --out runs.jsonl`); `--export-lab2 3501` writes the data of the page's second lab |
| `hub_circuit.py` | the five-cell circuit over a grid of strengths and tiring times, with the time-step check (`python hub_circuit.py --out hub.json`); prints `hub_circuit.stdout.txt` |
| `judge.py` | reads `runs.json` and `hub.json`, prints every table and the success lines (`judge.stdout.txt`) and writes the page's results module |
| `practice_mixed.py` | the run behind the solution of practice 3 (stimulations that mix two senses); prints `practice_mixed.stdout.txt` |
| `practice_mixed.stdout.txt` | its output (the practice's answer) |
| `runs.json` | every final run (a list; each entry names its condition and seed) |
| `hub.json` | the circuit's grid, the 0.5 ms check and any calls it changed |
| `data-provenance.md` | where every number comes from |

Final worlds 3501 to 3520 at the base condition, 3501 to 3510 at every other condition, 3501 for the time-step check.
Conditions are listed at the top of `connectome_sim.py`.
