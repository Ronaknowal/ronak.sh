# Neural ODE lesson: data and calculation sources

## The measured data

Source: [UCI Iris](https://archive.ics.uci.edu/dataset/53/iris), Fisher, R. (1936), DOI [10.24432/C56C76](https://doi.org/10.24432/C56C76), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The file `iris.csv` holds the 150 rows with four centimeter measurements (sepal length, sepal width, petal length, petal width) and the species label (setosa, versicolor or virginica), 50 rows per species. Rows keep their one-based IDs. It is the same corrected copy used in the [Gaussian Mixture Models lesson](/learn/path/full-curriculum/gaussian-mixture-models-gmm-em-algorithm): rows 35 and 38 match UCI's documented corrections, [4.9, 3.1, 1.5, 0.2] and [4.9, 3.6, 1.4, 0.1]. SHA-256 of `iris.csv`: c6fd24e7f41dd55405cbc30f344e648c2f31eedfb24f9dcaba6290998bc26eb7.

The measurements are single flowers, not time series. In the lesson, the solver's clock is representation depth, not elapsed time.

## How the rows are split

Rows with identical feature vectors are grouped first: rows 102 and 143 are duplicates, so only row 102 is scored, leaving 149 unique vectors. NumPy `default_rng(926)` shuffles the unique IDs within each species; the first 30 of each species go to fitting, the next 10 to validation and the rest to assessment. That gives 90 fitting, 30 validation and 29 assessment rows (assessment class counts 10, 10 and 9). The exact IDs are stored under `data.roles` in `study-results.json`.

Standardization uses the fitting rows only. Mean: [5.89, 3.045555555555556, 3.793333333333333, 1.2177777777777776]. Population standard deviation: [0.9057900173636023, 0.4392319334452182, 1.8423897524682449, 0.7836634450207108].

## The fitted study

The study ran with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and SciPy 1.18.1, on one CPU thread in torch float64.

Four models, with 15, 671, 179 and 251 parameters (linear, residual, Neural ODE, augmented ODE), were each fitted with seeds 13, 37 and 61: twelve fits in total. Each fit runs 300 full-batch AdamW updates on the 90 fitting rows, with learning rate 0.01, weight decay 0.001 and betas 0.9 and 0.999. Validation loss is measured after update 1 and every 25 updates; each run keeps the checkpoint with the lowest validation cross-entropy, and only that checkpoint is scored on the assessment rows. All nonlinear models selected update 50; the linear models selected update 300. No setting was changed after the assessment scores were seen, and no seed was dropped. With 29 assessment rows and unequal model sizes, the results do not support a general ranking of architectures.

## Reproduce the files

Put the programs, `iris.csv` and the JSON files in one folder and run, with NumPy, PyTorch and SciPy installed:

~~~text
python neural_ode_study.py
python ode_calculations.py
~~~

The first command refits all twelve models and writes `study-results.json` and `fitted-models.json`. The second loads the saved weights without refitting and writes `calculated-inputs.json`. The saved model states support inference; they do not include optimizer state for resuming training.

`ode_sensitivities.py` needs only NumPy and writes no files. `solver_library_bridge.py` also needs `torchdiffeq` 0.2.5; it was run with PyTorch 2.14.0+cpu and confirmed that the fixed-step Euler state and gradients match the from-scratch `integrate`, and that the adaptive direct and adjoint solves meet their analytic tolerances.

## Constructed and numerical examples

The rotation field, scalar gradient cases, adaptive Euler–Heun runs, stiffness example, augmentation, observation jumps, linear density examples and flow-matching pairs are constructed mathematical examples, not measured data or trained applications. Matrix exponentials and analytic solutions give their reference answers; automatic differentiation and central differences check the fixed-step gradients. The SciPy RK45 and Radau counts are field-evaluation, Jacobian and factorization counts for that SciPy version, not timings.

The real-model checks use the saved seed-37 Neural ODE and augmented ODE, validation rows 64, 70 and 109, petal-length changes of 0, +0.6 and −0.6 cm, and RK4 with 4, 16 and 64 steps or Euler with 4 steps. An independent NumPy forward pass matches PyTorch's states and logits to within 8.881784197001252e−16, and input derivatives agree with central differences to within 2e−8.
