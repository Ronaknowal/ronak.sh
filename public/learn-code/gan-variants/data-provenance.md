# Where the data come from

## Museum visit durations (`visits.json`)

256 visit durations in hours, 128 for training and 128 held out, the same file as in the GAN
fundamentals lesson. They were drawn for these lessons from a known process: 60% quick visits
(normal, mean 0.75 h, spread 0.15 h) and 40% full tours (normal, mean 2.0 h, spread 0.3 h).
Because the process is known, its exact density and cumulative distribution can be compared with
every model; `variants_common.py` contains both. The visits are invented, not records of a real
museum.

## Ring of eight spots (`wgan_critics.py`)

Points made by the programme: eight spots at radius 2 around the origin, each a normal with
spread 0.02, and a fixed "generator" that adds a standard normal step to points of the ring. This
is the small test of Gulrajani et al. (2017), section 3.1. Nothing is stored except the critics'
scores in `critics.json`.

## Handwritten digits (scikit-learn)

The 1,797 images of `sklearn.datasets.load_digits`, which ship inside scikit-learn: 8×8 images
of the digits 0 to 9, each pixel a whole number from 0 to 16. scikit-learn's documentation
describes them (in `load_digits().DESCR`) as a copy of the test set of the UCI "Optical
Recognition of Handwritten Digits" data (E. Alpaydin, 1998): digits written on forms by 13
people (43 took part in the whole collection), scanned as 32×32 bitmaps and divided into 4×4
blocks whose inked pixels were counted, which gives the 0 to 16 range. The programmes rescale pixels to the range −1 to 1 and split the
images once, with a fixed random permutation (seed 0), into 1,500 training and 297 held-out
images (`load_digits_split` in `variants_common.py`).

The "digit reader" is a logistic regression fitted to the 1,500 training images; it reads 98.0%
of the held-out images correctly. For the thicker-stroke domain of `cyclegan_digits.py` a second
reader is fitted to thickened training images (95.3% on thickened held-out images).

Changed versions used by the programmes:

- `pix2pix_digits.py`: inputs are digits with rows 4 to 8 set to blank paper; targets are the
  whole digits. Every training input is paired with its own digit.
- `cyclegan_digits.py`: domain X is the first 750 training digits as written; domain Y is the
  other 750 after a change, either a quarter turn (`numpy.rot90`) or thicker strokes (a 2×2
  grey-scale dilation, `scipy.ndimage.grey_dilation`). No digit is in both domains. Held-out
  digits are turned or thickened only to measure the error against the true translation.
