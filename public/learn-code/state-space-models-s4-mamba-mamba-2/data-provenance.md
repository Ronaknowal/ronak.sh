# Libras Movement: data notes

Source: [UCI Libras Movement, dataset 181](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement), DOI [10.24432/C5GC82](https://doi.org/10.24432/C5GC82). Created by Daniel Dias, Sarajane Peres and Helton Bíscaro, University of São Paulo, 2009. License: [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the credit and name your changes if you share the data.

The two data files here are byte-for-byte copies of the files in the [UCI archive](https://archive.ics.uci.edu/static/public/181/libras+movement.zip).

| File | SHA-256 |
| --- | --- |
| movement_libras.data | 97ebdaa6a9b28ab4a2cdd84b14f19a95a7456a46137c362b65a0669eca3c3c4d |
| movement_libras.names | 1b0702f0b664c84e66a908f07a967e56f18aea2b8a85d40f44a0d1cc2fd18c35 |

## What a row means

There are 360 rows, 24 for each of 15 movement classes. A row holds 90 coordinates in the order x1, y1, ..., x45, y45, followed by a class label from 1 to 15. x is measured from the left and y from the top, so a larger y is lower in the picture. A plot with y pointing up shows every movement upside down. Each recording comes from a video of about 7 seconds. The dataset authors picked 45 frames spread over the video, marked the centre of the hand in each, and scaled the coordinates to lie between 0 and 1.

Four people performed the movements in two sessions, but the rows do not say who performed them or when. A random split therefore cannot show how well a model works for a new person or a new session. The rows also do not give exact times or physical speeds, and a hand path is not a complete sign.

Classes: 1 curved swing; 2 horizontal swing; 3 vertical swing; 4 anti-clockwise arc; 5 clockwise arc; 6 circle; 7 horizontal straight-line; 8 vertical straight-line; 9 horizontal zigzag; 10 vertical zigzag; 11 horizontal wavy; 12 vertical wavy; 13 face-up curve; 14 face-down curve; 15 tremble. The programs subtract 1 from these numbers.

## Preparation

The function `prepare` in `trajectory_state_models.py` groups rows with identical coordinates, checks that their labels agree, and keeps the first of each group. That leaves 330 different paths; 30 rows were repeats. `trajectory-results.json` lists the groups and the row numbers.

Within each class, NumPy's `default_rng(73)` shuffles the rows. The first two thirds, rounded down, are for fitting; the last four are for assessment; the rest are for validation. The totals are 220, 50 and 60.

Coordinates are changed by the fixed rule 2x - 1, so nothing is learned from validation or assessment rows.

## Training

The program fits an ordered logistic regression with C = 1 and two small sequence models with width 16 and two residual blocks. Each sequence model is trained with seeds 17 and 41 for 100 full-batch epochs with Adam at learning rate 0.003. Validation cross-entropy chooses the epoch.

The results were produced with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1, using two threads and deterministic algorithms. A repeat with other versions gives the same error counts and slightly different decimals.

- `trajectory-results.json`: row roles, losses at every epoch, error counts and confusion matrices.
- `trajectory-state-fits.npz`: fitted weights. Load it with `numpy.load(..., allow_pickle=False)`.
- `trajectory-inference.json`: the two seed-17 models and the 50 validation paths that the page runs in your browser. Their scores differ from PyTorch's by at most 0.0000072.
