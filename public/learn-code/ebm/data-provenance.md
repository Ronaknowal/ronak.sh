# About the data of the energy-based models lesson

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical Recognition
of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine Learning
Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16, rescaled to the range from −1 to 1.
The split uses seed 0: 1,257 training, 269 validation and 271 test images, with no image in two
splits. The validation images are not used. Normal noise of size 0.15 is added to every pixel.

## Made data

The strips, the bars and stripes, the two crescents and the bell curves are drawn by the programs
from formulas, so their true probabilities are known.

## What these data cannot show

The crescents have two dimensions and the bars 9 pixels, which is what makes the exact checks
possible. They show that a training rule can fail, not how often it fails on photographs. The digits
come from 13 writers, and all splits contain the same writers.
