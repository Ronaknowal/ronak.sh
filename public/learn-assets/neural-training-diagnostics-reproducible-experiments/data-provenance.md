# Data and recorded results for Neural Training Diagnostics & Reproducible Experiments

This note explains where the Wine data comes from, how it was split, and what each downloadable file contains.

## The dataset

**Wine**, Stefan Aeberhard and M. Forina (1992), UCI Machine Learning Repository, DOI [10.24432/C5PC7J](https://doi.org/10.24432/C5PC7J), [dataset page](https://archive.ics.uci.edu/dataset/109/wine). It records a chemical analysis of wines from three cultivars grown in the same Italian region; the classification target is the cultivar. There are 178 examples and 13 real-valued features, with class counts 59, 71 and 48.

The UCI page licenses the data under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Credit: Aeberhard and Forina, UCI Machine Learning Repository, with the DOI above.

`wine.csv` is the copy bundled with scikit-learn 1.9.1 (`sklearn.datasets.load_wine`), exported on 13 September 2026. Every feature value matches that bundled data exactly. The export adds a zero-based row ID as the first column, adds a header, and maps the UCI class codes 1, 2 and 3 to 0, 1 and 2. Row IDs and targets are not model inputs. The shuffled-label experiment changes targets only inside the program; the CSV itself is never altered.

`wine.csv` SHA-256: `68386101f5ee41ef2a03d50bb8fe6dc5d4ac86aac31b6e987616be00a8c9c728`.

Column order after the row ID and target: alcohol, malic_acid, ash, alcalinity_of_ash, magnesium, total_phenols, flavanoids, nonflavanoid_phenols, proanthocyanins, color_intensity, hue, od280/od315_of_diluted_wines, proline. The names keep scikit-learn's spellings. The thirteen columns do not share one measurement unit.

## The split

`split.json` lists the row IDs of each role. It was made with NumPy 2.3.5 `default_rng(2026)`: within each class (in the order 0, 1, 2) the row IDs are permuted, the first 24 go to training, the next 12 to validation, and the rest are reserved as a test set. Training (72 rows) and validation (36 rows) are therefore class balanced; the 70 test rows have class counts 23, 35 and 12. The tiny 12-row subset is the first 4 training IDs of each class. The file stores the IDs themselves, because a seed alone does not identify membership across library versions.

The CSV has no grouping or time keys, so a random row split supports only this exercise, not a claim about wine from a new producer or year. The test rows are listed for transparency and are never evaluated by these programs. The feature mean and population standard deviation are computed from the 72 training rows only; the same transform is applied to every row, and the tiny diagnostic reuses it.

## The files

| File | What it contains |
| --- | --- |
| `experiment-protocol.md` | The settings, seeds, budgets, split and planned comparisons, written before the first neural training run. `wine-results.json` records its SHA-256 hash, so download this exact copy before rerunning the program. |
| `wine_diagnostics.py`, `wine-results.json` | Float64 CPU runs: the tiny called and omitted-update runs, and clean and shuffled-label training with seeds 3, 7 and 19. Every evaluated update, the fitted scaling, the activation quantiles, every final row prediction and the environment are recorded. |
| `wine-seed-3.json`, `wine-seed-7.json`, `wine-seed-19.json`, `wine-pairs.json` | Per-seed extracts of `wine-results.json` that the lesson's interactive plots load. |
| `checkpoint_replay.py`, `checkpoint-results.json` | A CPU run saved after update 5 and continued through update 12: uninterrupted, fully restored, and with one state category left out at a time. |
| `calculations.py`, `calculation-results.json` | Exact rational scalar updates, an autograd versus finite-difference comparison, and four-way BatchNorm mode probes with their null cases. |
| `diagnostic-measurements.py` | NumPy and standard-library measurements of the lesson's constructed examples; it prints results and writes no file. |
| `diagnostic-library-bridge.py` | The same constructed examples through ordinary PyTorch, plus `gradcheck`, a tensor hook and anomaly detection; it prints results and writes no file. |

## Environment

`wine-results.json` was recorded with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0+cu124 on Windows, running on the CPU with float64, one Torch thread and deterministic algorithms; it stores these under `environment`. An earlier run with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0+cpu gave identical split, scaling, activation and training numbers. The checkpoint results in `checkpoint-results.json` were recorded with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0+cpu. scikit-learn is needed only to export or re-check the CSV, not to run the programs. No timing or speed claim is made.

Rerunning `checkpoint_replay.py` under a different PyTorch version still gives an exact match for the full restore and a divergence for every omitted category, but the final parameter distances can differ from the recorded ones. The lesson's table therefore states that its distances come from the PyTorch 2.14.0+cpu run.

## How the checkpoint comparison is set up

Each omission leaves out one state category and restores everything else. In the "clear momentum" treatment the current learning rate and parameter-group settings are restored and only the momentum buffers are removed, so a question about momentum history does not also change the learning rate. The scheduler is constructed before the optimizer state is loaded. The global Torch generator is restored after all constructors; a separate Torch generator owns the data permutations. The checkpoint is taken at a completed update with cleared gradients. These single-process CPU results do not establish a resume procedure for multiple data workers, distributed training or a different device.

The programs that record results write their JSON file next to themselves when run, so keep a copy of the downloaded results before changing any setting. Nothing is downloaded at run time: there is no checkpoint file on disk, remote model, data downloader or experiment-tracking service; the replay's serialization goes through an in-memory buffer.
