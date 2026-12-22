# About the data of the classifier-free guidance lesson

The lesson uses two datasets. Nothing is downloaded.

## Three labelled blobs in the plane

`mixture_2d.py` defines a distribution of points in the plane with a label. The label is one of
three classes, top, left and right, each with probability one third; given the label, the point is
a round normal blob with standard deviation 0.55 around one corner of a triangle: (0, 1),
(−0.866, −0.5) or (0.866, −0.5). It is made for the lesson, not measured. Every noisy version of
these data is again a mixture of round normals, so the class posterior at any noise level, the best
possible noise predictions with and without the label, and the tilted density p(x) p(c given x)^s
can be computed exactly. That is what lets the lesson test guidance itself, apart from any
network error. `guide_2d.py` also trains a network on 3,000 points drawn with seed 1.

What these data cannot show: real classes are not round blobs of equal size, and a real network's
conditional and unconditional predictions both have errors, which guidance multiplies.

## The handwritten digits

The digits are the 1,797 images returned by scikit-learn's `load_digits`, which ships them with the
library, together with their labels 0 to 9. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine
Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49). Each image is 8 × 8 grey levels from 0 to 16, scaled to lie between −1 and 1.
`cfg_digits.py` uses the same split as the DDPM and DDIM lessons: 1,500 training and 297 test
images, shuffled with seed 0. The network is trained on the training images only, and so is the
logistic-regression classifier that judges the samples.

What these images cannot show: they were written by 13 people, and the same writers appear in the
training and test images. At 8 × 8 pixels many fine differences are already gone, and a classifier's
confidence is only a rough stand-in for whether a sample looks like the digit asked for.
