# Programs of the lesson on Barlow Twins and VICReg

Python 3.10 or later, with `numpy`, `scipy` (only `exact.py`) and `torch`. No downloads.

| File | What it does | Time |
|---|---|---|
| `by_hand.py` | every small calculation of the lesson | seconds |
| `losses.py` | the two losses, and InfoNCE as an outside reference | used by the others |
| `exact.py` | the best possible cards in an office with three properties | minutes |
| `your_width.py` | practice 6: train at a width and with weights of your choice | minutes on a processor |
| `trainings.py`, `score.py` | the experiments of sections 6 to 8 | a graphics card is advised |
| `cases.py`, `networks.py`, `rivals.py`, `ssl_eval.py` | pictures, networks, methods for comparison, measuring | used by the others |
| `test_decorrelation.py` | checks of all of these | under a minute |

The full experiment, in this order:

```
python trainings.py tune --folder runs
python score.py labels --folder runs
python score.py choose --folder runs
python trainings.py tune-more --folder runs      # if a best setting lies at an edge
python score.py choose --more --folder runs
python trainings.py final --folder runs
python trainings.py width --folder runs
python trainings.py batch --folder runs
python trainings.py checks --folder runs
python score.py labels-final --folder runs
python score.py measure --folder runs
python score.py checks --folder runs
```

`python score.py tables` prints the tables from `results.json` without any training.

`python score.py chosen --folder .` chooses the settings again from the saved scores `tuning-110.json` and `tuning-111.json`.

Printed outputs: `by_hand.stdout.txt`, `exact.stdout.txt`, `your_width.stdout.txt`, `chosen.stdout.txt` (`score.py choose`), `tables.stdout.txt` (`score.py tables`) and `checks.stdout.txt` (`score.py checks`).
