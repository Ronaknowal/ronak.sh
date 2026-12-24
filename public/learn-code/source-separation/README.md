# Source separation programs

Python 3.12 with NumPy 2 made the outputs shown in the lesson. No data and no downloads are needed. Keep all files in one folder and run a program with `python mask_cells.py`. Each `.stdout.txt` file holds the printed output.

| Program | What it does | Time on two processor threads |
|---|---|---|
| `sounds.py` | generates voices and noises; the tapered table and its exact way back; used by the others | |
| `mask_cells.py` | four cells, five kinds of mask | 1 s |
| `score.py` | SDR and SI-SDR, and how they mislead; writes `score_clips.csv` | 2 s |
| `mask_limit.py` | masks made from the true parts, six windows; writes `mask_limit.csv` | a few minutes |
| `subtract_noise.py` | spectral subtraction in twelve conditions; writes `subtract_noise.csv` | a few minutes |
| `learn_mask.py` | trains one layer and a small network five times each, then tests them; writes `learn_mask.csv` | a few minutes |
| `error_parts.py` | noise left in and voice changed, the faint hiss of the one-band noise, another α for subtraction; needs `python learn_mask.py weights.npz` first | about a minute |
| `best_order.py` | which output belongs to which voice | 1 s |
| `model_steps.py` | small steps of Demucs and Band-Split RNN, and their sizes | 1 s |

The CSV files hold one row per clip and output, so every mean in the lesson can be computed again.

`score.py` refuses empty, unequal, non-finite and silent input. It does not notice a shifted output, swapped parts or a wrong sample rate: these only give a poor score.

Run times are rough: the programs were run on a busy computer.

Results of `learn_mask.py` can differ in the last digit on another processor or NumPy build.
