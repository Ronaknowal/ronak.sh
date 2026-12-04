# Run the PCA teaching programs

Use Python 3.12 with NumPy, SciPy and scikit-learn. The recorded outputs were
produced with NumPy 2.3.5, SciPy 1.18.1 and scikit-learn 1.9.1. These are
ordinary installed numerical primitives: the scratch code assembles and explains
the PCA, range, batch, kernel, posterior or proximal operations around them.
Dense examples use finite real values at moderate representable scales. Their
dtype, rank, tie and zero policies are explained in the lesson; they are not
arbitrary-scale or complex-valued numerical libraries.

Download a complete named source from the common file index. Every program runs
on its own with `python <name>.py` from its download directory, except for these
groups, which need their siblings in the same directory:

- `pca_two_columns.py` with the complete `matrix_decomposition_scratch.py`.
- `pca_metrics.py` with `centered_pca.py`.
- `pca_representation_choices.py` with `centered_pca.py`.
- `pca_whitening.py` with `centered_pca.py`.
- `saved_pca_queries.py` with `pca_saved_state.json` and `wine.csv`.
- `saved_pca_correlations.py` and `saved_pca_outcomes.py`, each with
  `saved_pca_queries.py`, `pca_saved_state.json` and `wine.csv`.
- `pca_applications.py` with `pca_saved_state.json`.

Imported local files have guarded demonstration mains: importing their reusable
operations does not run another example.

## The four constructed records

`svd.py`, `library.py`, `eigen.py`, `centered_pca.py` and `pca_two_columns.py`
all use the records A = (1, 1), B = (2, 0), C = (4, 4) and D = (5, 3).
`library.py` repeats the fit with scikit-learn's `PCA`; `eigen.py` repeats it
through the covariance eigenvectors and checks that both routes reconstruct the
same table.

## The Wine and Gaussian results

The Wine programs (`wineScaling.py`, `budget.py`, `originalUnits.py`,
`pipeline.py`) call scikit-learn's bundled `load_wine()`, so they need no
download. `budget.py` and `originalUnits.py` both make the stratified seed-42
split into 133 training and 45 validation rows and fit the scaler and PCA on the
training rows only.

To inspect the saved results without fitting anything, run

```sh
python saved_pca_queries.py
```

It reads the supplied state and CSV, checks that their measurements and
categories correspond, prints the full-collection default and changed query,
traces the 133-row training branch and scans the saved validation budget.
`python saved_pca_correlations.py` reports the section 7 feature/score
normalization; `python saved_pca_outcomes.py` reports the section 10.4 sample
fraction and the section 8 prediction outcomes. None of them fits an estimator or
draws a new sample. Their thirteen input coordinates use the CSV's fixed feature
order; the CSV category column is not a PCA feature. `pca_saved_state.json`
stores the fitted numerical arrays, with the PCA mean after standardization set
to exactly zero. The raw rows of the Gaussian sample are not stored and are not
needed.

## Run your own experiments

Practice tasks and the mini-project ask for new calculations and fits. Copy the
program you change into a separate experiment directory, label its output as
your result, and keep the downloaded sources and recorded outputs as they are.

**A compression budget.** Copy `budget.py`. Declare your budget before running,
then change the final comparison `ratio <= 0.10` to your budget and print all
fourteen ratios with `print(np.round(ratios, 4))`. Report the last failing and
the first passing count. To study split sensitivity, declare a new seed (for
example 43) before fitting and keep the budget, metric, baseline and candidate
counts fixed. To see one row in original units, make the same seed and `k`
changes in a copy of `originalUnits.py` and print, for validation position 0,

```python
row = validation[0]
print("row", row)
print("original", wine.data[row])
print("decoded", original_units[0])
```

Neither selection curve is an untouched final test. Record versions and the
split's row indices with each run.

**Noise-only spectra.** Copy `gaussian.py`. Change the generator seed and the
sample shape, for example to seed 24 and `size=(100, 20)`, and print
`pca.explained_variance_ratio_` for the full spectrum. Each sample fits its own
basis, while the population share of any fixed two-coordinate projection stays
2/20 = .10. Use several declared draws or an appropriate null model before giving
a component a scientific meaning; two draws are not a calibrated stability test.
Your decimals need not match other numerical versions.

**A prediction comparison.** Copy `pipeline.py` and first run its matched
no-PCA, k = 2 and k = 8 routes on all five seed-42 stratified folds. Then declare
one additional comparison before seeing any result, for example logistic
regression with `C=.5`: change `LogisticRegression(max_iter=2000)` to
`LogisticRegression(C=.5, max_iter=2000)` and rerun all three settings on the
same folds and accuracy metric. Report every fold and the mean for both
configurations, not only a winner. Every scaler, PCA and classifier is fitted
inside its training fold. These are development comparisons; a final predictive
claim needs a separately reserved test evaluated only after the choices are
locked.

**A descriptive map.** Copy `wineScaling.py` with the raw or standardized
metric declared. Use `scores[:, :2]` as coordinates and `cultivar` only for
plotting marks. The map describes the supplied collection, not unseen
classifier performance.

## Optional solver

`pca_structured_variants.py` includes a complete NumPy PCP loop and an optional
CVXPY comparison. Without CVXPY the scratch route still runs and the optional
branch reports `optional_package_unavailable`. The recorded output used an
available convex solver and prints its actual status and objective; other solver
versions can give slightly different finite-tolerance values.

The common index also supplies every recorded output file. Recorded outputs show
the result of their own run; another environment may differ in the last
displayed digits.
