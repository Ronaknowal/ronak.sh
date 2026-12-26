# In-Context Learning as Meta-Learning: the programs

Python 3.12 with NumPy, SciPy and PyTorch. Run each program from this folder. Without a graphics card only the first group is practical.

| Program | What it does | Time |
|---|---|---|
| `small_barman.py` | two towns, one small network each: one learns to use the list, one only remembers | about a minute |
| `rivals.py` | copy, book, and both together, without training | seconds |
| `rivals_on_towns.py` | the same three rules on the very towns of the final networks (PyTorch on the processor) | seconds |
| `costs.py` | what each way of answering costs, by formula | at once |
| `race.py` | the race between habit and memory, with and without a ready look | seconds |
| `kinds.py` | two kinds of evening, belief and forecast | at once |
| `practice.py` | numbers of the practice tasks | at once |
| `test_barman.py` | checks of the evenings, the network and the formulas | ten seconds |

The large experiment needs a graphics card:

- `net.py` the network, many of them side by side; `town.py` the evenings and the five readings.
- `arms.py` writes the lists of settings: `python arms.py runs/search-list.json` for step sizes 0.0003 to 0.01, `python arms.py runs/search03-list.json 0.03` for the added one.
- `train.py <name> <steps> <list>` trains a list of networks together and writes `runs/<name>.json` (all readings at all marks) and `runs/<name>.pt` (weights). 25 networks for 3,000 steps took 200 seconds on a small card and 0.8 GB.
- `heads.py` needs `final1.pt` and `final2.pt`, which are too large to keep here; `heads.stdout.txt` is what it printed.
- `gpt2.py` needs the package `transformers` and the weights of GPT-2 small, which must be fetched first. `gpt2.stdout.txt` is what it printed.

Files ending in `.stdout.txt` are printed outputs. `results.json` holds every number of the page, `runs/` the scores of all runs. See `data-provenance.md`.
