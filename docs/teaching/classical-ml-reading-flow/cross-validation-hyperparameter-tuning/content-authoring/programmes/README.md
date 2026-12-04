# Running the lesson files

Keep all the files in one folder. Every programme runs offline: the Penguins examples read `penguins.csv` from the same folder, and the others build small arrays in code.

## Set up Python

You need Python 3.12. Create an environment and install the packages listed in `requirements.txt`. Installing packages needs a network connection; running the programmes does not.

```text
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python fold_fitted_pipeline.py
```

These commands are for Windows. On macOS or Linux, use `.venv/bin/python` instead of `.venv\Scripts\python`. If you activate the environment first, plain `python` works everywhere.

The outputs shown in the lesson came from Python 3.12.8 with NumPy 2.4.4, SciPy 1.16.2, pandas 2.3.3 and scikit-learn 1.7.2, the versions pinned in `requirements.txt`. Other recent versions should give the same results, but tie-breaking and random-number details can change between releases.

`cv_optuna.py` also needs Optuna. `requirements-optuna.txt` lists the environment that produced the output shown for it: Optuna 5.0.0 with scikit-learn 1.9.1 and NumPy 2.3.5. Those pins differ from the scikit-learn and NumPy versions in `requirements.txt`, so the two files cannot share one environment. Install Optuna in a separate environment and run `cv_optuna.py` there:

```text
python -m venv .venv-optuna
.venv-optuna\Scripts\python -m pip install -r requirements-optuna.txt
.venv-optuna\Scripts\python cv_optuna.py
```

On macOS or Linux, use `.venv-optuna/bin/python`. Another Optuna version can propose a different sequence of trials and finish with a different setting.

## Which file does what

| File | What it does | Section |
| --- | --- | --- |
| `cv_tiny.py` | Builds three folds by hand and traces each held-out prediction. | 2 |
| `fold_fitted_pipeline.py` | Training-only imputation, scaling, encoding and KNN, compared with a scikit-learn pipeline. | 2 |
| `split_information_contracts.py` | Group, time and coverage rules for splits, and mapping inner positions back to source rows. | 3 |
| `finite_selection_optimism.py` | Enumerates every fair-label outcome to show how choosing can raise a validation score. | 4 |
| `nested_procedure_from_indices.py` | A complete nested selection and refit on sixteen rows. | 4 |
| `parameter_spaces_and_sampling.py` | Grids, conditional spaces, log-uniform sampling and hit probabilities. | 5 |
| `cv_penguins.py` | The nested Penguins experiment with scikit-learn. | 6 |
| `search_results_and_refit.py` | A selection rule with a cost cap and failed fits, then a callable refit. | 6 |
| `risk_and_covariance_exact.py` | Exact risk and covariance results for small models. | 7 |
| `bootstrap_the_whole_statistic.py` | Reruns a whole select-and-refit rule on bootstrap draws. | 7 |
| `holdout_mse_identity.py` | The holdout identity behind nested uncertainty estimates. | 7 |
| `discrete_adaptive_search.py` | A small search that uses its own history to propose the next trial. | 8 |
| `cv_optuna.py` | The same Penguins selection searched by Optuna's TPE sampler. | 8 |
| `resource_tournaments.py` | Successive halving and Hyperband resource accounting. | 8 |
| `ordinary_halving_audit.py` | scikit-learn's `HalvingGridSearchCV`, printing every round. | 8 |
| `practice_answers.py` | Checks the numerical practice answers. Open it after trying the tasks. | 10 |

Some programmes import functions from others:

- `split_information_contracts.py`, `nested_procedure_from_indices.py`, `search_results_and_refit.py` and `bootstrap_the_whole_statistic.py` import from `fold_fitted_pipeline.py`.
- `cv_optuna.py` imports `load_data` and `make_model` from `cv_penguins.py`.
- `practice_answers.py` imports helpers from several of the files above.

Importing a programme does not run its main code, except for `cv_tiny.py` and `cv_optuna.py`, which run when imported.

## Data and output files

- `penguins.csv` holds the 344 Palmer Penguins records. `data-provenance.md` gives the source, licence and how the experiment uses the data.
- `nested-experiment.json` stores the Penguins experiment's split IDs, candidate scores, predictions and selections. `calculated-inputs.json` stores the same experiment together with the small worked examples.
- `nested_procedure_from_indices.py` writes `nested_lineage.json`, and `bootstrap_the_whole_statistic.py` writes `bootstrap_audit.json`. They hold every fitted state, neighbour and vote behind the printed summaries.
- Each `*.stdout.txt` file holds the output shown in the lesson for that programme.
- The JSON files number folds from 0: `"fold": 0` is the first outer fold. The lesson's drawings number folds from 1, so fold 0 in a file is fold 1 on the page.
