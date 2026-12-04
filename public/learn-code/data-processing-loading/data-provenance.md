# Iris data used by Data Processing & Loading

`iris.csv` holds the corrected Iris dataset as distributed with scikit-learn 1.9.1: 150 rows with stable IDs 1–150, four measurements in centimetres (sepal length, sepal width, petal length, petal width) and a class ID 0–2 for the three species. Rows are in the source order.

Attribution: R. A. Fisher's Iris measurements as distributed by the UCI Machine Learning Repository, CC BY 4.0: https://archive.ics.uci.edu/dataset/53/iris . The scikit-learn notes explain how the corrected copy differs from other published copies: https://scikit-learn.org/stable/datasets/toy_dataset.html#iris-dataset .

The lesson's programmes place IDs divisible by five in validation and fit normalization on the other 120 rows. They check data-pipeline invariants, not classifier performance or a general deployment-valid split. The sepal-area feature is a constructed rectangular proxy, not an additional measurement.
