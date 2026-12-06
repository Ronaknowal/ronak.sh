# Iris observations used in this lesson

The flower measurements in `iris.csv` are real observed data. The scalar rows, weighted rows and normalization rows in the lesson's drawings and labs are small constructed examples.

## Source and licence

- Dataset: Fisher, R. (1936). Iris [Dataset]. UCI Machine Learning Repository. DOI [10.24432/C56C76](https://doi.org/10.24432/C56C76). [UCI page](https://archive.ics.uci.edu/dataset/53/iris).
- Licence: [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), as stated by UCI. Keep this attribution and the adaptation notes below with the CSV.
- Variant: the copy bundled with scikit-learn 1.9.1 (`sklearn.datasets.load_iris()`). The [load_iris documentation](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html) explains that two incorrect values were corrected in version 0.20 to match Fisher's paper, so this variant matches R and differs from the older UCI `iris.data` file. The CSV is therefore not byte-identical to that older file.

## What was changed

- All 150 rows are kept in the dataset's order, with the four measured features and the class IDs.
- A one-based `row_id` column and a descriptive header were added. The row ID only locates a row; it is not a measurement.
- Measurements are written with one decimal place and class IDs as integers. No observation was synthesized, imputed or removed.

## File

- [iris.csv](iris.csv): ASCII CSV with a header and 150 observations. SHA-256 `777674aa8e8ed6bc0a6758822616f02bceac793e0044a2676d9ee328316bf8b0`.
- Columns: `row_id`, `sepal_length_cm`, `sepal_width_cm`, `petal_length_cm`, `petal_width_cm`, `class_id`. Classes: 0 setosa, 1 versicolor, 2 virginica; 50 observations each.
- The dataset's original question was to distinguish three Iris species from flower measurements. The neural network in this lesson is a teaching experiment about training loops, not a reproduction of Fisher's discriminant analysis or a model for identifying flowers in the field.

## How train_iris.py uses it

[train_iris.py](train_iris.py) reads only `iris.csv`. It splits each species into 40 training and 10 validation rows using NumPy generator seed 17; the training rows alone set the feature means and population standard deviations, and validation rows are never used for normalization or backpropagation. The model is initialized with torch seed 17, and twenty epoch orders are drawn once with NumPy generator seed 29 and shared by both runs.

Both runs train a 4→8→3 tanh network on CPU in float64 with one thread, using SGD with learning rate 0.05 and momentum 0.9, and no clipping, scheduler, dropout, batch normalization, weight decay or mixed precision. Each epoch has effective groups of 32, 32, 32 and 24 rows. One run processes each group in one chunk; the other splits it into chunks of at most 12 rows. A separate run with chunks of at most 7 rows used the same groups. All labels are integer class targets, so the summed cross-entropy divided by the group's row count is the intended objective.

This is one fixed twenty-epoch run chosen to test loop equivalence, with no hyperparameter or seed search. The validation rows are a diagnostic split, not an untouched test set. No timing, memory, deployment or multi-seed measurement was collected, so the counts it prints are not a general accuracy or speed claim. [iris-run-results.json](iris-run-results.json) keeps the full epoch history, including the epochs where validation accuracy drops.

The run shown in the lesson used Python 3.12.14, PyTorch 2.14.0+cpu and NumPy 2.3.5 on Windows. Running `train_iris.py` needs only NumPy and PyTorch; it needs neither scikit-learn nor internet access.
