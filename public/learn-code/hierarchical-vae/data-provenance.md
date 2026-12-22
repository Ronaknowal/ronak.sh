# About the data of the conditional and hierarchical VAE lesson

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical Recognition
of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine Learning
Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16; the programmes divide by 16. Each image
comes with its digit, 0 to 9, which the conditional models use as their label. The split is the one
of the autoencoder and VAE lessons: seed 0, 1,257 training, 269 validation and 271 test images,
with no image in two splits. The label shares used for p(y) are counted on the training images.

## The worked numbers

The Gaussians of `two_gaussians.py` (a proposal N(1.2, 0.3²), priors N(0, 1) and N(1, 0.5²), a
prior N(0.8, 0.6²) and an estimate N(−0.4, 0.3²)) are made-up values chosen to show the
arithmetic. They are not measurements of anything.

## What these data cannot show

All splits contain digits by the same 13 writers. The pixels take only 17 values, so a density over
pixel values, such as the bounds and log-likelihoods of the lesson, is a number for comparing
models on the same images, not a probability of an image. Ten classes of tiny images are a small
world: models with two-number codes and 32 hidden units cannot show what depth buys on
photographs, which is why the lesson reports the published large-scale results separately.
