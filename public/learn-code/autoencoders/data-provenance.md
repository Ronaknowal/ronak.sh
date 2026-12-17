# About the data of the autoencoder lesson

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them
with the library, so nothing is downloaded. They are a copy of the test part of the
Optical Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to
the UCI Machine Learning Repository in 1998 and shared under the Creative Commons
Attribution 4.0 licence (doi 10.24432/C50P49).

Each image began as a 32 × 32 black-and-white scan of a digit written on a form. The scan was
cut into 4 × 4 blocks and each block replaced by its count of dark pixels, giving an 8 × 8
image with grey levels from 0 to 16. The programmes divide by 16. The 1,797 images were
written by 13 people, and no image appears twice. `ae_common.py` splits them once, with
seed 0, into 1,257 training, 269 validation and 271 test images.

What these images cannot show: the writers in the training and test images are the same 13
people, so a test score here says how well a model handles new digits from familiar hands,
not from strangers. At 8 × 8 pixels many fine differences are already gone, and ten classes
of one kind of image are a small world compared with photographs.

## The points near a circle

`denoising_field_2d.py` makes 400 points at random angles along three quarters of a circle of
radius 1, with radii jittered by a standard deviation of 0.02. They exist to make the arrows of
a denoising autoencoder visible in two dimensions and are not measurements of anything.

## The bars

`practice_bars.py` makes 400 images of 4 × 4 pixels for practice 7: each shows one full row or
one full column at a brightness between 0.5 and 1, plus Gaussian noise of standard deviation
0.05, clipped to [0, 1]. They are split, with seed 31, into 280 training, 60 validation and 60
test images. They are made for the exercise and are not measurements.
