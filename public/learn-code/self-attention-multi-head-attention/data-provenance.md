# Libras Movement: source, license and split

## Source and license

[UCI Libras Movement, dataset 181](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement), DOI [10.24432/C5GC82](https://doi.org/10.24432/C5GC82). Credit Daniel Dias, Sarajane Peres and Helton Bíscaro, University of São Paulo, 2009. UCI publishes the data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the credit and the license link when you share the data, and say what you changed.

`movement_libras.data` and `movement_libras.names` are the published files, byte for byte. The second file describes the variables; open it as Latin-1 text.

## What a row means

There are 360 rows, 24 in each of 15 classes. A row holds 90 numbers, x₁, y₁, x₂, y₂ and so on up to x₄₅, y₄₅, followed by a class number from 1 to 15. The numbers give the centre of the hand in 45 ordered frames of a video of about seven seconds, scaled to the range 0 to 1. A class names a type of movement, such as a clockwise arc. It is not a complete sign or a sentence.

Four performers took part in two sessions, but a row does not say which. The data therefore cannot show how well a model works for a new performer.

## Duplicates and split

1. Thirty rows repeat the coordinates of another row exactly, always with the same class. Only the first copy is used, which leaves 330 different trajectories.
2. Within each class, NumPy's `default_rng(73)` shuffles the row numbers. The first two thirds, rounded down, are for training, the last four are for testing, and the rest are for validation. The totals are 220, 60 and 50.
3. Every coordinate x becomes 2x − 1. Nothing about this step is learned from the data.

Whole trajectories are split, never single points, so no movement appears in two parts.

## Programs and results

`trajectory_attention.py` trains four small classifiers with the seeds 101, 102 and 103. It uses all 220 training rows in every update, Adam with learning rate 0.01, and 200 updates. The saved version of each model is the one with the best validation macro F1; ties go to the lower validation loss. Test rows are scored afterwards.

- `movement-results.json` holds every score, the learning curves, the row numbers of each part and the worked examples of the lesson.
- `attention-model.json` holds the learned weights of the two-head model with seed 101, and its answers for row 77. That row is the first test movement of class 4.

The published results come from Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2 on a CPU with one thread. Other versions can differ in the last digits.
