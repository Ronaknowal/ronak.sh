# Programs of the lesson on self-distillation

Python 3.10 or later, with `numpy` and `torch`. No downloads. The networks are small ones of our own; none of them is BYOL, SimSiam or DINO.

| File | What it does | Time |
|---|---|---|
| `two_numbers.py` | section 3 and every small calculation of the lesson (Python only) | seconds |
| `your_copy.py` | practice 7: train without a forecast, with a slow copy of your choice | minutes on a processor |
| `houses.py` | draws the towns; the hand rule | used by the others |
| `networks.py` | many students with their older selves in one stack | used by the others |
| `trainings.py`, `score.py` | the experiments of sections 4 to 6 | needs a graphics card; about fifteen minutes of it |
| `rivals.py` | hand rule, linear CCA (processor); training on the labels alone (graphics card) | minutes |
| `tables.py` | prints every table from `measured.json`, without training | seconds |
| `data-provenance.md` | settings tried, what was expected and found, changes and mistakes | |
| `ssl_eval.py` | the ruler: probes, spread, directions, intervals | used by the others |
| `test_self_distillation.py` | checks of all of these | about a minute |

The full experiment, in this order (one after the other, because all write to `measured.json`):

```
python trainings.py draw --folder runs
python trainings.py search --folder runs
python score.py measure --towns 906 907 --folder runs
python score.py choose
python trainings.py final --folder runs
python trainings.py sorting --folder runs
python trainings.py sorting-rescaled --folder runs      # run by mistake first, see data-provenance.md
python score.py measure --towns 906 907 --folder runs
python score.py choose                       # decides between the two rates of the fixed copy
python trainings.py rounds --folder runs
python score.py measure --folder runs
python score.py untouched
python rivals.py search --towns 906 907
python rivals.py final
python rivals.py draw --folder runs
python rivals.py labels --folder runs
python score.py curves --folder runs
python tables.py
```

Printed outputs: `two_numbers.stdout.txt`, `your_copy.stdout.txt`, `choose.stdout.txt` (`score.py choose`), `rivals.stdout.txt` (the searches of `rivals.py`) and `tables.stdout.txt`.
The trained networks and the drawn towns are not kept here. A second run on another machine gives slightly different numbers.
