# About the data of the 3D generation lesson

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with
the library, so nothing is downloaded. They are a copy of the test part of the Optical Recognition
of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine Learning
Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49). Grey levels from 0 to 16 are rescaled to the range from -1 to 1.
The split uses seed 0: 1,500 training images and 297 held-out images.

## Made data

The lamps, the three blobs in the plane, and the heads and pots are drawn by the programs from
formulas. The 40 heads and 40 pots differ in size, position of the features and grey levels. A
critic knows them from 16 directions each; 40 more heads are held out.

## What these data cannot show

The heads are 16 x 16 x 16 grids seen in 16 x 16 grey pixels, and their critic is a formula over
1,280 pictures. They show how score distillation behaves with a perfect critic. They do not say how
often a system trained on photographs produces a given failure. The digits come from 13 writers, and
the training and held-out images share writers.
