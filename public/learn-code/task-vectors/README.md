# Task Vectors & Gradient Descent in Transformers: programs

You need Python 3.10 or later with NumPy. `one_layer.py` and `networks.py` also need PyTorch. We used Python 3.12, NumPy 2.4 and PyTorch 2.6. Put all files in one folder and run them there, in this order.

| File | What it does | Where and how long it ran |
|---|---|---|
| `taxi.py` | The town, the plain methods (steps, ridge, least squares, nearest receipt, conjugate gradient), attention without softmax, the three hand-built machines, the fit of a swap | (imported) |
| `exact_checks.py` | The hand example; one to four layers against one to four gradient steps in three ways of looking; the three machines against the step; the swap test on the machines with its controls | processor, 7 seconds |
| `rivals.py` | Every plain method on the same 20,000 exam prompts for 1 to 16 receipts, settings searched on 20,000 other prompts; the law of one step on 200,000 prompts; traffic towns | processor, 43 seconds |
| `one_layer.py` | Trains ten single layers without softmax (plain and traffic towns) and compares them with the tuned step | processor, one thread, 26 seconds |
| `networks.py time`, `train 4000`, `measure 4000 0.001 read-first:0.0003`, `longer 4000 0.001 8000` | Trains the small transformers side by side, then swaps and note tests | graphics card (RTX 2060): 0.6, 4.8, 1.2 and 4.4 minutes |
| `analyze.py` | Turns the saved fares of the networks into `results.json` and prints the tables | processor, 19 seconds |

`networks.py` stops if there is no graphics card. Set `TAXI_ALLOW_CPU=1` to run it on a processor; it is the same program, far slower, and the last digits can differ between devices and runs. `TAXI_RAW` names the folder for the large raw files (weights of all 48 networks at six points, and one fare per network, point and exam prompt). They are not shipped. `analyze.py` needs them; everything it derives is in `results.json`.

The files ending in `.stdout.txt` hold what the programs printed. `runs/` holds what the programs saved: `exact.json`, `rivals.json` (with every searched list and its scores), `one_layer.json`, `search.json` (the choice of the step size), `measured_N4000.json` and `measured_seed41_N8000.json` (every swap row and note test of every network). `results.json` holds every network's share at every saved point, medians and 95% t intervals.

Words: a prompt is K receipts (ride and fare), the asked ride and an arrow. "Share missing" is the mean squared error against the fare without noise, divided by the mean square of that fare; saying 0 scores 1.
