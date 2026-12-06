# Libras Movement: source, license and preparation

## Source and license

[UCI Libras Movement, dataset 181](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement), DOI [10.24432/C5GC82](https://doi.org/10.24432/C5GC82). Credit Daniel Dias, Sarajane Peres and Helton Bíscaro, University of São Paulo, 2009. UCI publishes the data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the credit and the license link when you share the data, and say what you changed.

`movement_libras.data` and `movement_libras.names` are the published files, byte for byte.

## What a row means

There are 360 rows, 24 in each of 15 classes. A row holds 90 ordered numbers, x1, y1, …, x45, y45, and a class label from 1 to 15. They describe the centre of the hand in 45 frames of a video of about 7 seconds, scaled to the range 0 to 1. x is measured from the left edge of the image and y from the top edge, so y grows downwards. Four performers took part in two sessions, but a row does not say which performer or session it came from. The data therefore cannot show how well a model works for a new performer, and it does not give physical speed.

The classes are: 1 curved swing, 2 horizontal swing, 3 vertical swing, 4 anti-clockwise arc, 5 clockwise arc, 6 circle, 7 horizontal straight line, 8 vertical straight line, 9 horizontal zigzag, 10 vertical zigzag, 11 horizontal wavy, 12 vertical wavy, 13 face-up curve, 14 face-down curve, 15 tremble. The Python programs count classes from 0.

## Preparation

1. Rows with exactly the same coordinates are copies. Only the first copy of each path is used, which leaves 330 different paths and drops 30 copies.
2. Within each class, NumPy's `default_rng(73)` shuffles the row numbers. The first two thirds, rounded down, are used for fitting, the last 4 for the final check, and the rest for validation. The totals are 220, 60 and 50.
3. Every coordinate is mapped by 2x − 1. Nothing about this step is learned from the data.

## Programs and results

`trajectory_memory_models.py` trains two small classifiers, each with seeds 17 and 41, and a logistic-regression baseline. It writes `trajectory-results.json` (row numbers, losses per epoch, errors) and `trajectory-memory-fits.npz` (the fitted weights; load it with `allow_pickle=False`). `continuation_checks.py` then cuts, edits and reverses two of the paths and writes `investigation-checks.json`.

The published numbers come from Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0 on a CPU and scikit-learn 1.9.1, with two CPU threads and deterministic algorithms.

`linear_memory_mechanisms.py` and its `mechanism-results.json` use no recorded data: they evaluate the small worked examples of the lesson.
