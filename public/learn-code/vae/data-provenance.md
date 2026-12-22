# About the data of the VAE lesson

## The commute model

The 60-minute commute of sections 1 to 5 comes from the commute survey of the
generative-modelling lesson. Its traffic model is a made-up process, not a measurement: a traffic
level z drawn from a standard normal distribution, and a commute time of 30 × e^(0.3 z) minutes
plus normal noise with a standard deviation of 2 minutes. `amortised_encoder.py` draws 2,000
commutes from this model, with seed 4, to train its encoders.

## The ring

`vae_common.py` makes points at random angles around a circle of radius 1.5, with radii jittered
by a standard deviation of 0.1: 600 training points with seed 10 and 200 test points with seed 20.
They exist so that a variational autoencoder with a one-number code can be drawn completely, and
so that its log-likelihood can be computed exactly by a grid over the code. They are not
measurements of anything.

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical Recognition
of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine Learning
Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16; the programmes divide by 16. The split is
the one of the autoencoder lesson: seed 0, 1,257 training, 269 validation and 271 test images, with
no image in two splits.

What these images cannot show: all splits contain digits by the same 13 writers. The pixels take
only 17 values, so a density over pixel values, such as the log-likelihoods of sections 7 and 10,
is a number for comparing models on the same images, not a probability of an image. And ten
classes of tiny images are a small world compared with photographs.
