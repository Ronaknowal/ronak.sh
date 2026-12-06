# Libras Movement data and the movement study

## The data

The study uses **Libras Movement** by Daniel Baptista Dias, Sarajane Marques Peres and Helton Hideraldo Bíscaro (University of São Paulo).

- Citation: Dias, D., Peres, S., & Bíscaro, H. (2009). *Libras Movement*. UCI Machine Learning Repository. [DOI 10.24432/C5GC82](https://doi.org/10.24432/C5GC82)
- Page: [UCI Libras Movement](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement)
- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep this attribution when you share the data or anything made from it.

Both data files are unmodified copies from the UCI archive.

| File | SHA-256 |
|---|---|
| `movement_libras.data` | `97ebdaa6a9b28ab4a2cdd84b14f19a95a7456a46137c362b65a0669eca3c3c4d` |
| `movement_libras.names` | `1b0702f0b664c84e66a908f07a967e56f18aea2b8a85d40f44a0d1cc2fd18c35` |

Each of the 360 rows describes one hand movement. It holds 45 points in order, each with an x and a y coordinate between 0 and 1 (y is measured from the top of the frame), followed by the movement class, 1 to 15. Every class has 24 rows. The points are positions of the centre of the hand in a video of about seven seconds. They are not complete signs, sentences or body poses.

Four people performed the movements in two sessions, but the rows do not say who performed which one. The study therefore cannot test how well a model handles a new person.

## How the data is split

1. Thirty rows repeat the coordinates of another row. Keep the first copy of each, which leaves 330 movements. Copies always have the same class.
2. Shuffle the rows of each class with NumPy's generator, seed 73.
3. Of each class, use the first two thirds for training, the last four rows for testing and the rest for validation. This gives 220 training, 50 validation and 60 test movements.

`study-results.json` lists the row numbers of each part, counted from 1.

Each coordinate is scaled from 0–1 to −1–1. Each point also gets a time tag that rises evenly from −1 for the first point to 1 for the last. The tag is a position in the movement, not a time in seconds.

## The models

- Each model has two blocks with 24 features, two attention heads and a GELU feed-forward network of width 48.
- Pre-norm and post-norm models start from the same weights for the same seed. Both end with a LayerNorm, the mean over the points and a linear map to 15 classes. Each has 10,263 parameters.
- There are six fits: both placements with the seeds 101, 102 and 103. Each runs for 180 epochs on the whole training set with Adam at learning rate .003, without weight decay or dropout.
- The weights kept are those with the highest validation macro F1. Ties go to the lower validation loss, then to the earlier epoch.

`movement-models.json` holds the two seed 101 models with their results for source row 77.

## Versions

The published results come from Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0 on the CPU and scikit-learn 1.9.1. Other versions can give slightly different weights. With Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2, all six fits classify the same number of test movements correctly. One of them, post-norm with seed 102, keeps epoch 171 instead of 170.
