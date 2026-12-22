# About the data of the DDPM lesson

## The two bumps

`mixture_1d.py` defines a distribution of one number: with probability 0.35 a normal value with
mean −1 and standard deviation 0.12, otherwise a normal value with mean 0.8 and standard
deviation 0.2. It is made for the lesson, not measured. It was chosen because every noisy
version of it is again a mixture of two normals, so its density, its score, the best possible
noise prediction and the true reverse step can all be computed exactly, and a trained model or
a sampler can be compared with the right answer. `ddpm_1d.py` draws 4,000 training and 4,000
held-out points from it with seed 1.

## The spiral

`ddpm_2d.py` uses scikit-learn's `make_swiss_roll` with noise 0.5, keeps its first and third
coordinates and divides them by 10, which gives a spiral arm in the plane between about −1.2
and 1.5. Training (3,000 points), held-out (2,000) and reference (2,000) sets are drawn with
seeds 1, 2 and 3. They exist to make the method visible in two dimensions and are not
measurements of anything.

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI
Machine Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0
licence (doi 10.24432/C50P49).

Each image began as a 32 × 32 black-and-white scan of a digit written on a form. The scan was
cut into 4 × 4 blocks and each block replaced by its count of dark pixels, giving an 8 × 8
image with grey levels from 0 to 16. The programmes divide by 8 and subtract 1, so every pixel
lies between −1 and 1. No image appears twice. `ddpm_digits.py` shuffles them once with seed 0
and keeps 1,500 for training and 297 for testing; `schedules.py` noises one test image of a 3.

What these images cannot show: the 1,797 images were written by 13 people, and the same
writers appear in the training and test images, so a test image is a new digit from a familiar
hand. At 8 × 8 pixels many fine differences are already gone, and a classifier's confidence is
a rough stand-in for whether a sample "looks like" a digit, not a measure people would agree
with.
