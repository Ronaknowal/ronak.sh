# About the data of the DDIM lesson

The lesson uses the three datasets of the DDPM lesson and, where it can, the networks that lesson
trained on them. Nothing is downloaded.

## The two bumps

`mixture_1d.py` defines a distribution of one number: with probability 0.35 a normal value with
mean −1 and standard deviation 0.12, otherwise a normal value with mean 0.8 and standard
deviation 0.2. It is made for the lessons, not measured. Every noisy version of it is again a
mixture of two normals, so its density, the best possible noise prediction and the exact quantile
map can be computed, and a sampler can be compared with the right answer. `ddim_1d.py` reads the
network the DDPM lesson trained on 4,000 of these points (`../ddpm/ddpm-1d-model.json`) and
compares it with that best possible prediction. `forward_family.py` draws 200,000 points with seed 0.

## The spiral

The spiral comes from scikit-learn's `make_swiss_roll` with noise 0.5, keeping the first and third
coordinates divided by 10. The network is the one the DDPM lesson trained on 3,000 such points
(`../ddpm/ddpm-2d-model.json`); `ddim_2d.py` and `ddim_bridge.py` compare samples with the same
2,000 held-out points, drawn with seed 2. The spiral makes the method visible in two dimensions
and is not a measurement of anything.

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with the
library. They are a copy of the test part of the Optical Recognition of Handwritten Digits dataset
by E. Alpaydin and C. Kaynak, donated to the UCI Machine Learning Repository in 1998 and shared
under the Creative Commons Attribution 4.0 licence (doi 10.24432/C50P49). Each image is 8 × 8 grey
levels from 0 to 16, scaled to lie between −1 and 1.

The DDPM lesson did not save its digit network, so `ddim_digits.py` trains it again with the same
split (1,500 training and 297 test images, shuffled with seed 0), the same seeds and the same
settings; the training losses it prints are the DDPM lesson's, which shows it is the same network.

What these images cannot show: they were written by 13 people, and the same writers appear in
the training and test images. At 8 × 8 pixels many fine differences are already gone, and a
classifier's confidence is only a rough stand-in for whether a sample looks like a digit.
