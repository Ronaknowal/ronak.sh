# Libras Movement: data and how the lesson uses it

Source: [UCI Libras Movement, dataset 181](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement), DOI [10.24432/C5GC82](https://doi.org/10.24432/C5GC82). Credit: Daniel Dias, Sarajane Peres and Helton Bíscaro, University of São Paulo, 2009. UCI publishes the dataset under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Keep this attribution, and say what you changed, if you reuse the files.

`movement_libras.data` and `movement_libras.names` are copied byte for byte from the [official archive](https://archive.ics.uci.edu/static/public/181/libras+movement.zip), downloaded in September 2026.

| File | SHA-256 |
| --- | --- |
| Official archive | 486f22f63919002a991be4042d7c7489a56cbd5f40f2930a24f80744c93e7105 |
| movement_libras.data | 97ebdaa6a9b28ab4a2cdd84b14f19a95a7456a46137c362b65a0669eca3c3c4d |
| movement_libras.names | 1b0702f0b664c84e66a908f07a967e56f18aea2b8a85d40f44a0d1cc2fd18c35 |

## What the rows contain

There are 360 rows, 24 for each of 15 movement classes. Each row has 90 coordinates in the order x1, y1, ..., x45, y45, followed by a class label from 1 to 15. The collectors chose 45 evenly spaced frames from time-normalized videos of about 7 seconds and tracked the centre of one hand in unit space. Four people took part in two sessions, but the rows do not say which person or session they came from. The data therefore cannot measure how well a model works for another person or session. It also gives no exact time intervals or physical speeds, and a hand path is not the full meaning of a sign.

The classes are: 1 curved swing, 2 horizontal swing, 3 vertical swing, 4 anti-clockwise arc, 5 clockwise arc, 6 circle, 7 horizontal straight-line, 8 vertical straight-line, 9 horizontal zigzag, 10 vertical zigzag, 11 horizontal wavy, 12 vertical wavy, 13 face-up curve, 14 face-down curve, 15 tremble. The programs subtract 1 from each label.

## Preparation

`prepare` in `latent_trajectory_classifier.py` groups rows with exactly equal coordinates, checks that their labels agree, and keeps the first row of each group. That leaves 330 distinct paths out of 360. The groups are listed in `trajectory-results.json`.

Within each class, NumPy's `default_rng(73)` shuffles the paths. The first two thirds, rounded down, are for fitting; the last four are for testing; the rest are for validation. The totals are 220, 50 and 60, and no path appears in two groups. Because people and sessions are unknown, the groups may still share a person.

Each coordinate becomes 2x - 1, and each point gets an order tag that runs evenly from -1 to 1. The mean baseline uses the two average coordinates. The ordered baseline uses all 90 coordinates. No preparation step learns from the data.

## Models and result files

The program trains two logistic baselines with C=1, and latent models of width 24 with 1 or 4 latent rows and seeds 11 and 29. The latent models use Adam with learning rate .005 for 80 full-batch epochs, and the epoch with the lowest validation cross-entropy is kept. The stored results come from Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1. Other versions can give slightly different latent fits.

- `trajectory-results.json`: the groups, loss histories, chosen epochs, confusion matrices and error counts.
- `small-fits.npz`: the fitted weights and the scores for every row. Load it with NumPy's default `allow_pickle=False`.
- `trajectory-models.json`: the four fitted latent models, the mean baseline and the 50 validation paths used by the lesson's path lab.
- `investigation-checks.json`: the numbers behind the path lab's starting example, validation row 7.
