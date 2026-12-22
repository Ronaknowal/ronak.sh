# About the data of the DiT lesson

## The handwritten digits

Every program uses the 1,797 images returned by scikit-learn's `load_digits`, which ships them
with the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI
Machine Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16, scaled to [−1, 1] for the networks. The
split is that of the latent diffusion lesson: 1,257 training, 269 validation and 271 test images.
Networks train on the training images only. The validation images choose the learning rates. The
noise error is measured on the test images. Samples are compared with the 540 validation and test
images together, the "held-out" set.

## The scores

The Fréchet distance is computed the way FID is, but from 64 features of a small digit classifier
instead of an Inception network, so its values can be compared with each other and not with FID
values in papers. The share of right digits comes from a second classifier. Both classifiers are
trained on the training images (`ldm_core.Judge`).

## What these results cannot show

The images are tiny, show ten classes, and the largest network has 0.3 million weights. Three
training seeds give a rough idea of the spread between runs, not a precise one. A ranking found
here says nothing certain about photographs at the size of the published models; for those the
lesson quotes the papers.

## Published models

No published weights are used. Sizes, costs and FID values of DiT and Stable Diffusion 3 are
quoted from their papers, listed in the lesson's technical references. `diffusers_bridge.py`
builds a DiT without values and a tiny MMDiT with random weights.
