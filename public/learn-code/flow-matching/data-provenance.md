# About the data of the flow-matching lesson

## The two bumps

`fm_1d.py` defines a distribution of one number: with probability 0.35 a normal value with
mean −1 and standard deviation 0.12, otherwise a normal value with mean 0.8 and standard
deviation 0.2. It is the same distribution as in the DDPM and score-based lessons, made for
teaching and not measured. It was chosen because, with standard normal noise, the velocity
of every straight-line path and the point on it are jointly normal within each bump, so the
average velocity at every point and time, the field a flow-matching network learns, can be
computed exactly, and a trained network or a sampler can be compared with the right answer.
The programmes draw from it with the fixed seeds written in each file.

The distance to the data printed by the programmes and the labs is the Wasserstein-1 distance
between the samples and the exact distribution: the area between their two cumulative
distribution functions on −4 to 4. Even samples drawn from the data themselves are not at
distance 0, because of sampling noise; each programme prints, or the lesson states, how large
that noise is for its number of samples.

## The eight clusters in the plane

`fm_2d.py` defines a distribution of points in the plane: one of eight equally likely
centres spaced evenly on a circle of radius 2.5, plus normal noise of standard deviation 0.25
in each direction. Rings of Gaussian clusters like this are a common test in the
flow-matching papers; this one is made for the lesson, not taken from them. The programme
trains on 20,000 points and compares samples with 2,000 fresh points by the Wasserstein-2
distance, computed with an exact assignment between the two sets; two sets of 2,000 points
drawn from the distribution itself are 0.20 to 0.35 apart, which the programme prints.

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI
Machine Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0
licence (doi 10.24432/C50P49).

Each image began as a 32 × 32 black-and-white scan of a digit written on a form. The scan was
cut into 4 × 4 blocks and each block replaced by its count of dark pixels, giving an 8 × 8
image whose 64 pixels take whole values from 0 to 16. The digits were written by 13 people.

`fm_digits.py` splits the images with seed 0 into 1,500 for training and 297 held out, the same
split as the score-based lesson. For training, each pixel's level v is spread over its bin by
adding a uniform number u in [0, 1) and scaling, (v + u) / 17 × 2 − 1, as in that lesson. The
samples are judged by a logistic-regression classifier trained on the training images and by
the distance to the nearest training image.

What these data can show: whether a small flow-matching model produces recognisable, varied
digits, how many Euler steps it needs, and what one round of reflow changes. What they cannot
show: anything about large images, the network architectures used in published work, or
published sample-quality numbers, which come from far larger models and datasets.
