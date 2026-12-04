# Setup and files

Every programme in this lesson runs offline on your own machine. Download the files into one folder, install the packages and run any programme by name, for example `python fold_fitted_pipeline.py`. [Running the lesson files](programmes/README.md) has the full setup commands for Windows, macOS and Linux.

## What you need

- Python 3.12.
- The packages in [requirements.txt](programmes/requirements.txt): NumPy, SciPy, pandas and scikit-learn. The outputs shown in the lesson came from the pinned versions.
- For `cv_optuna.py` only: Optuna. [requirements-optuna.txt](programmes/requirements-optuna.txt) lists the environment that produced its output. It pins different scikit-learn and NumPy versions from `requirements.txt`, so install it in a separate environment; [Running the lesson files](programmes/README.md) gives the commands.

## Programmes

| File | What it shows | Section |
| --- | --- | --- |
| [`cv_tiny.py`](programmes/cv_tiny.py) | Three folds built by hand, with each held-out prediction | 2 |
| [`fold_fitted_pipeline.py`](programmes/fold_fitted_pipeline.py) | Training-only preparation and KNN, beside a scikit-learn pipeline | 2 |
| [`split_information_contracts.py`](programmes/split_information_contracts.py) | Group, time and coverage rules for splits; mapping inner positions to source rows | 3 |
| [`finite_selection_optimism.py`](programmes/finite_selection_optimism.py) | How choosing among rules raises the expected validation score | 4 |
| [`nested_procedure_from_indices.py`](programmes/nested_procedure_from_indices.py) | A complete nested selection and refit on sixteen rows | 4 |
| [`parameter_spaces_and_sampling.py`](programmes/parameter_spaces_and_sampling.py) | Grids, conditional spaces, log-uniform draws and hit probabilities | 5 |
| [`cv_penguins.py`](programmes/cv_penguins.py) | The nested Penguins experiment | 6 |
| [`search_results_and_refit.py`](programmes/search_results_and_refit.py) | A cost-capped selection rule, failed fits and callable refit | 6 |
| [`risk_and_covariance_exact.py`](programmes/risk_and_covariance_exact.py) | Exact risk and covariance calculations | 7 |
| [`bootstrap_the_whole_statistic.py`](programmes/bootstrap_the_whole_statistic.py) | Rerunning a whole select-and-refit rule on bootstrap draws | 7 |
| [`holdout_mse_identity.py`](programmes/holdout_mse_identity.py) | The holdout identity behind nested uncertainty estimates | 7 |
| [`discrete_adaptive_search.py`](programmes/discrete_adaptive_search.py) | A search that proposes trials from its own history | 8 |
| [`cv_optuna.py`](programmes/cv_optuna.py) | The Penguins selection searched by Optuna's TPE sampler | 8 |
| [`resource_tournaments.py`](programmes/resource_tournaments.py) | Successive halving and Hyperband resource accounting | 8 |
| [`ordinary_halving_audit.py`](programmes/ordinary_halving_audit.py) | scikit-learn's halving search, round by round | 8 |
| [`practice_answers.py`](programmes/practice_answers.py) | Checks the numerical practice answers; open it after trying the tasks | 10 |

Each programme's output, as shown in the lesson, is in the file of the same name ending `.stdout.txt`.

## Data

| File | Contents |
| --- | --- |
| [`penguins.csv`](programmes/penguins.csv) | 344 Palmer Penguins records, including the rows with missing values |
| [`data-provenance.md`](programmes/data-provenance.md) | Where the data come from, the CC0 licence and how the experiment uses them |
| [`nested-experiment.json`](programmes/nested-experiment.json) | The Penguins experiment's split IDs, candidate scores, predictions and selections |
| [`calculated-inputs.json`](programmes/calculated-inputs.json) | The same experiment with the arrays for the small worked examples |
| [`nested_lineage.json`](programmes/nested_lineage.json) | Every fitted state, neighbour and vote behind `nested_procedure_from_indices.py`'s summary |
| [`bootstrap_audit.json`](programmes/bootstrap_audit.json) | Every inner fit and query behind `bootstrap_the_whole_statistic.py`'s summary |

The JSON files number folds from 0, as Python does: fold 0 in a file is fold 1 in the lesson's drawings and prose.

## Imports between files

`split_information_contracts.py`, `nested_procedure_from_indices.py`, `search_results_and_refit.py` and `bootstrap_the_whole_statistic.py` import functions from `fold_fitted_pipeline.py`. `cv_optuna.py` imports from `cv_penguins.py`. `practice_answers.py` imports from several teaching files. Keep the files together so these imports work. Importing a file does not run its main code, except for `cv_tiny.py` and `cv_optuna.py`.
