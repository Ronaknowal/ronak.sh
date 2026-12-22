# About the data of the consistency-models lesson

The lesson uses the three datasets of the DDPM lesson and, where it can, the networks that lesson
trained on them. Nothing is downloaded.

## The two bumps

`two_bumps.py` defines a distribution of one number: with probability 0.35 a normal value with
mean −1 and standard deviation 0.12, otherwise a normal value with mean 0.8 and standard
deviation 0.2. It is made for the lessons, not measured. Every noisy version of it is again a
mixture of two normals, so its best denoiser and the exact path of the probability-flow ODE can
be computed, and every student can be compared with the right answer. The students of
`cd_1d.py` and `distill_1d.py` are trained on fresh draws from this distribution at every step,
so they never run short of data; the teachers there are exact, which a real diffusion model never
is. Results on these data show how the methods behave, not how well they do on any real task.

## The spiral

The spiral comes from scikit-learn's `make_swiss_roll` with noise 0.5, keeping the first and third
coordinates divided by 10. The teacher is the network the DDPM lesson trained on 3,000 such points
(`../ddpm/ddpm-2d-model.json`), used as saved. The students of `cd_2d.py` see the same 3,000
training points; samples are compared with 2,000 held-out points drawn with seed 2, and the
re-noising levels for two- and four-step sampling are chosen on a separate set of 2,000 points
drawn with seed 3 and separate starting noise. The spiral makes the method visible in two
dimensions and is not a measurement of anything.

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with the
library. They are a copy of the test part of the Optical Recognition of Handwritten Digits dataset
by E. Alpaydin and C. Kaynak, donated to the UCI Machine Learning Repository in 1998 and shared
under the Creative Commons Attribution 4.0 licence (doi 10.24432/C50P49). Each image is 8 × 8 grey
levels from 0 to 16, scaled to lie between −1 and 1. As in the DDPM lesson, 1,500 images chosen
with seed 0 are used for training and the other 297 are held out. The teacher network is trained
again with the DDPM lesson's settings and seeds, and prints the same training losses as that
lesson. The classifier that judges samples is a logistic regression trained on the 1,500
training images. Being sure about a sample does not
make the sample a good digit, and it can be sure about smudges that resemble one digit more than
the others. The re-noising levels for two- and four-step sampling are chosen with that classifier
on separate starting noise, not on the 500 starts whose results are shown.

## What the saved files hold

`cd-1d-students.json` holds the weights of the twelve one-dimensional students and the
re-noising levels chosen for each. `cd-2d-samples.json` holds 600 of the held-out spiral points
and the first 600 samples of each sampler. `cd-digits.json` holds the first 24 samples of each
digit sampler, with the classifier's label and its confidence for each.
