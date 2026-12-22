# About the data of the VQ-VAE lesson

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical Recognition
of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine Learning
Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16; the programmes divide by 16. The split is
the one of the autoencoder and VAE lessons: seed 0, 1,257 training, 269 validation and 271 test
images, with no image in two splits. The codebooks, encoders and decoders are trained on the
training images; validation images choose the saved weights and the priors' pseudo-counts; test
images give every reported error, cost and bound.

## The small hand examples

The four-row codebook and the point (0.4, −0.1) of sections 2 and 3, and the one-number codebook
of the line lab, are made-up numbers chosen so that every step can be checked by hand. The 10,000
random points of `quantise_by_hand.py` are drawn from a normal distribution with seed 0.

## What these data cannot show

All splits contain digits by the same 13 writers. Each image is cut into only four quarters, so a
code is four indices; real VQ-VAEs use grids of hundreds of positions and codebooks of hundreds or
thousands of rows, where unused rows and the cost of the prior matter far more. The codes are short (16
bits), so many unseen digits share their code with some training image: 38% of the test images
do. The sampling audit therefore compares each prior's rate of exact copies with that held-out
rate rather than reading every copy as memory. The pixels take only 17 values, so the log-likelihood bounds are numbers for comparing
models on the same images, not probabilities of an image.
