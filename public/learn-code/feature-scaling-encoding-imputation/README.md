# Feature scaling, encoding and imputation: lesson files

Keep this directory together: several programs import helpers from their
neighbours, and penguins_prepare.py reads penguins.csv from the same folder.
No program downloads data. penguins.csv holds all 344 Palmer Penguins rows in
source order with NA cells left in place (CC0 licence).

Create a Python 3.12 environment, install the pinned dependencies once, then run
any program by name:

```shell
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
python -m pip install -r requirements.txt
python fitted_rulers.py
```

The pinned versions are Python 3.12, NumPy 2.3.5, SciPy 1.18.1, pandas 3.0.1
and scikit-learn 1.9.1. fitted_target_encoding.py and local_spline_basis.py use
scikit-learn 1.9 interfaces (an explicit list of splits for TargetEncoder and
SplineTransformer's handle_missing argument), so they stop with an error on
older scikit-learn releases. On another environment the last printed digits of
floating-point results and random draws can differ.

Each program has a matching `.stdout.txt` file with its printed output.
bins_polynomials_cycles.stderr.txt holds that program's warning about quantile
bins too narrow to keep; it is expected, not a failure.

calculated-inputs.json stores the penguin experiment's train/test indices,
fitted medians, means and scales, predictions and the 86 transformed held-out
rows, so you can inspect them without rerunning the experiment.

multiple_imputation_mice.R is an optional R route. It needs R and the mice
package (`install.packages('mice')`, then `Rscript multiple_imputation_mice.R`).
It has no saved output.

practice_solutions.py is the answer key for the practice tasks. Try the tasks
before running it.
