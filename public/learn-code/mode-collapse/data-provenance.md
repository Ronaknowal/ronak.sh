# Where the data in this lesson come from

## The ring

The ring is made by the programmes themselves; nothing is downloaded. It is a mixture of eight
round Gaussian bumps ("modes"), equally likely, with centres evenly spaced on a circle of radius 2
(mode 0 at (2, 0), then anticlockwise) and standard deviation 0.05 in each direction. Every
mini-batch of real points is a fresh draw from this mixture (`sample_ring` in `ring_common.py`),
so a model can be checked against the exact truth: we know where every mode is and how much of the
data it holds (one eighth).

The same toy is used throughout the GAN literature. Metz and colleagues (2017) used eight modes on
a circle of radius 2 with standard deviation 0.02; the PacGAN and VEEGAN papers used a circle of
radius 1 with standard deviation 0.01. This lesson uses a wider standard deviation, 0.05, so that
the modes are visible in the drawings and the good-sample disc (radius 0.15) is not much smaller
than a sample dot.

## The counts

A generated point is a *good sample* when it lies within 3 standard deviations (0.15) of its
nearest centre. A mode is *covered* when at least 1% of all generated points are good samples
there (20 of the 2,000 used by `train_ring.py`, 4 of the 400 in the lesson's first lab). The
literature's rule is looser (a mode is counted when any sample lands within 3 standard deviations);
the 1% rule stops a single stray point from counting as a covered mode. For one round Gaussian in
two dimensions, a share 1 − exp(−9/2) = 0.9889 of points lies within 3 standard deviations, so
even perfect samples score about 0.99, not 1.

## Saved runs

- `results.json`: for every compared run (six methods, seeds 0 to 4), the modes covered and the
  good-sample share at every 250th step, the two losses, the seconds the run took, and the first
  300 of its 2,000 final samples (made from fixed noise with seed 7).
- `replay.json`: two complete runs (the plain run with seed 0 and the R1 run with γ = 10 and seed 1)
  with, at every 250th step, the counts and losses, the first 300 samples rounded to two decimals,
  and the discriminator's probability D(x) on a 25 × 25 grid from −3 to 3, stored as a whole
  percentage (`d_percent`, rows running from y = −3 to y = 3). `make_replay.py` makes it from the
  two runs saved by `train_ring.py --grid --save`. The lesson's replay lab draws the first 150 of
  those samples.
- `compare_remedies.py.stdout.txt` and `compare_remedies_validation.stdout.txt`: the summaries printed for the
  evaluation seeds 0 to 4 and for the two validation seeds (100 and 101) used to choose the R1
  strength and the two learning rates.

## Iris petals

`iris_petals.py` uses Fisher's iris measurements (150 flowers, 50 each of setosa, versicolor and
virginica), which ship with scikit-learn as `sklearn.datasets.load_iris`, so nothing is downloaded.
Only petal length and petal width are used, standardised to mean 0 and standard deviation 1. The
data were first used by R. A. Fisher in "The use of multiple measurements in taxonomic problems"
(1936). The description that comes with scikit-learn (`load_iris().DESCR`, scikit-learn 1.7.2)
says its copy is taken from Fisher's paper and matches the copy in R, not the one in the UCI
repository.
