# Evaluation metrics: data and calculation provenance

The small inspection, residual and document-ranking tables in the lesson are constructed teaching examples. Their scores, labels, probabilities and relevance judgments are not measured classifier benchmarks. `metrics-calculations.py` computes every metric for them and writes the exact results to `metric-results.json`, including the null cases. No external figure was copied.

The measured experiment uses **Banknote Authentication** by Volker Lohweg (2012), [UCI record](https://archive.ics.uci.edu/dataset/267/banknote+authentication), DOI [10.24432/C55P57](https://doi.org/10.24432/C55P57), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). If you reuse it, credit the creator, link the source and license, and describe the subset, split and feature selection below. The source describes wavelet-transformed image features from banknote specimens. It has 1,372 rows, four continuous features and a class code. The CSV keeps the source's feature spelling `curtosis`. Class 1 is treated as the positive class by choice; the source does not state which class code means genuine or forged, so the lesson does not assume one.

The data were downloaded on September 12, 2026 from https://archive.ics.uci.edu/static/public/267/banknote+authentication.zip, and the member `data_banknote_authentication.txt` was read from the archive.

| File | SHA-256 |
|---|---|
| Downloaded ZIP archive | 1e2acd9a2085fadf3d8145c12d3d22af853320d52294a6590c2eaf75fdc05227 |
| Text member inside the archive | d0539aaed2139ba7a587b3e34fb345ce503ff7d5d33dbf9912d8e195ce425cb9 |
| banknote-subset.csv (LF line endings, as checked out by Git and deployed) | c2e95d0eb93487babbb052b42ee34c4edf619f417e01aaaef2ff15bd6c7bcef5 |

## Rows and split

Take `numpy.random.default_rng(23).permutation(1372)[:480]`, keep that order, and record each row's one-based source row number in `source_row`. Rows 0–319 of the subset are labelled `pool` in the CSV, rows 320–399 `development` and rows 400–479 `test`. In this lesson all 320 `pool` rows are used as labelled training data. The semi-supervised and active-learning lessons use the same subset with a different labelling protocol, so their results are not a direct label-budget comparison with this one. All 480 source row numbers are distinct and the three splits do not overlap.

## The evaluation program

`banknote-evaluation.py` uses only the variance and entropy features. It fits a `StandardScaler` and `LogisticRegression(C=1, max_iter=500)` pipeline on the 320 training rows and fits nothing on the development or test rows. It then sweeps the distinct development scores plus a no-alert option and chooses the threshold with the lowest development cost FP + 5FN, where correct decisions cost 0 and equal costs are broken by taking the highest threshold. The model and threshold are frozen before any test prediction is scored.

For comparison it also reports a fixed threshold of 0.5 and a constant score equal to the training fraction of class 1. That constant score is evaluated at threshold 0.5 and at the threshold 1/6 that the cost matrix implies (choose positive when the probability is at least 1/(1 + 5)); neither threshold is chosen from test labels. The costs are illustrative decision units, not monetary consequences.

The selected threshold, 0.12013000807724628, costs 18 on the development rows but 26 on the test rows, while the fixed 0.5 threshold costs 24 on the test rows. The lesson reports this unfavourable comparison as it is; no threshold was chosen afterwards from the test rows. `banknote-evaluation-results.json` holds the development and test probabilities and labels, the selected threshold, the cost of every development candidate, the source row numbers, the curve arrays, the counts and the summary scores. These curves describe this fitted model on this split; they are not estimates of performance in general and carry no confidence bands.

## Software

The evaluation program's shown output comes from a run with Python 3.12.14, NumPy 2.3.5 and scikit-learn 1.9.1. A run of the evaluation program with Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2 prints exactly the same output. The metric program's shown output comes from a run with those 1.7.2 versions. The metric program checks its grouped ROC-AUC and AP and its exponential-gain NDCG against scikit-learn, and asserts three null cases: reordering items with equal scores, moving a threshold within an interval that contains no score, and swapping two documents of equal grade.
