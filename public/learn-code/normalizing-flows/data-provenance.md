# About the data of the normalizing flows lesson

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical Recognition
of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine Learning
Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16. The split is the one of the autoencoder
and VAE lessons: seed 0, 1,257 training, 269 validation and 271 test images, with no image in two
splits. The programmes add uniform noise to every pixel and divide by 17.

## Made data

The two crescents, the two round clouds and the one-dimensional peaks are drawn by the programmes
from formulas, so their true densities are known. The random networks, matrices and the 4 × 4
images of the other programmes are random numbers with fixed seeds. None of them measures anything.

## What these data cannot show

All splits contain digits by the same 13 writers. A cost in bits per pixel depends on the number of
grey levels and on the image size, so the lesson's numbers can be compared with one another but not
with published numbers for photographs with 256 levels.
