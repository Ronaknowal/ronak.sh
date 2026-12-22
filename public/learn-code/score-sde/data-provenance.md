# About the data of the score-based models lesson

## The two bumps

`sde_1d.py` defines a distribution of one number: with probability 0.35 a normal value with
mean −1 and standard deviation 0.12, otherwise a normal value with mean 0.8 and standard
deviation 0.2. It is the same distribution as in the DDPM lesson, made for teaching and not
measured. It was chosen because every noisy version of it is again a mixture of two normals,
so its density and its score at every time of both forward SDEs can be computed exactly, and a
trained network or a sampler can be compared with the right answer. The programmes draw from
it with fixed seeds: 4,000 training points with seed 2, and samples and starting points with
the seeds written in each file.

The distance to the data printed by the programmes and the labs is the Wasserstein-1 distance
between the samples and the exact distribution: the area between their two cumulative
distribution functions on −4 to 4. Even samples drawn from the data themselves are not at
distance 0, because of sampling noise; each programme prints or the lesson states how large
that noise is for its number of samples.

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI
Machine Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0
licence (doi 10.24432/C50P49).

Each image began as a 32 × 32 black-and-white scan of a digit written on a form. The scan was
cut into 4 × 4 blocks and each block replaced by its count of dark pixels, giving an 8 × 8
image whose 64 pixels take whole values from 0 to 16. The digits were written by 13 people.

`score_sde_digits.py` splits the images with seed 0 into 1,500 for training and 297 held out.
For training and for likelihoods, each pixel's level v is spread over its bin by adding a
uniform number u in [0, 1) and scaling, (v + u) / 17 × 2 − 1, so that the model sees a
continuous value in [−1, 1) rather than 17 separate spikes; this is uniform dequantisation.
The log-density of the continuous value plus 64 times the logarithm of the bin width 2 / 17,
averaged over the uniform noise, is a lower bound on the log-probability of the grey levels
themselves (by Jensen's inequality); the programme uses one noise draw per image and reports the
result in bits per pixel, an estimate of an upper bound on the true cost.

What these data can show: whether a small score model produces recognisable, varied digits
that are not copies of training images, how three samplers compare on the same network, and
what a likelihood through the flow ODE looks like. What they cannot show: anything about
large images, the network architectures used in published work, or published sample-quality
numbers, which come from far larger models and datasets.
