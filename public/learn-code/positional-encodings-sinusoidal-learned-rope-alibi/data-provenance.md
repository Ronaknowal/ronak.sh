# Notes on the data

## Where the movements come from

The Libras Movement dataset was collected by Daniel Baptista Dias, Sarajane Marques Peres and Helton Hideraldo Bíscaro at the University of São Paulo. It is published by the UCI Machine Learning Repository under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): [dataset page](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement), [DOI 10.24432/C5GC82](https://doi.org/10.24432/C5GC82).

| File | What it is | SHA-256 |
|---|---|---|
| `movement_libras.data` | the data, unchanged | `97ebdaa6a9b28ab4a2cdd84b14f19a95a7456a46137c362b65a0669eca3c3c4d` |
| `movement_libras.names` | the authors' description, unchanged | `1b0702f0b664c84e66a908f07a967e56f18aea2b8a85d40f44a0d1cc2fd18c35` |

Each of the 360 rows holds 45 hand positions (x and y, between 0 and 1) and one of 15 movement types. The y values are measured from the top, as in a video frame, so a drawing must put small y at the top. The movements lasted about seven seconds. Four people took part in two sessions, but the rows do not say who performed them. A score on this data therefore says nothing about a new person.

## How the lesson uses them

- 30 rows repeat another row exactly. Only the first copy is kept, which leaves 330 movements.
- The movements are split within each type: 220 for training, 50 for choosing the best epoch and 60 for the final test (four per type).
- Coordinates are rescaled from 0–1 to −1–1 with `2x − 1`. Position IDs 0–44 give the order of the samples, not seconds.
- Five models are trained from the same starting weights. They differ only in how position enters.
- The lesson shows source row 77, the first test movement of type 4. Edited versions of it have no true type and are never counted in a score.

## Files you can run or open

| File | What it does |
|---|---|
| `movement-position-study.py` | trains the five models and prints the tables |
| `movement-position-results.json` | split, training history and scores of that run |
| `position-models.json` | trained weights and the outputs for every edit |
| `movement-none.json`, `movement-sinusoidal.json`, `movement-learned.json`, `movement-rope.json`, `movement-alibi.json` | one model each, as loaded by the lesson page |
| `positions-and-cache.py` | the four position methods and a checked cache, in NumPy |
| `position-formula-checks.py` | recomputes the lesson's formulas and writes `position-formula-results.json` |

The saved results come from Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2 on one CPU thread. Another environment can select other epochs and give other counts.
