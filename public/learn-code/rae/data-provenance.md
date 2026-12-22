# About the data of the RAE lesson

## The handwritten digits

Every program uses the 1,797 images returned by scikit-learn's `load_digits`, which ships them
with the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI
Machine Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16, scaled to [−1, 1] for the networks. The
split is that of the latent diffusion lesson: 1,257 training, 269 validation and 271 test images.
Encoders, decoders and diffusion networks train on the training images only. The validation images
choose the learning rate. Drawn digits are compared with the 540 validation and test images
together, the "held-out" set.

## The encoders

The `features` encoder is trained without labels on the 1,257 training images. It stands in for a
large pretrained encoder such as DINOv2, but unlike DINOv2 it has seen no other images: it was
trained on the very set on which the diffusion networks are trained.

## The scores

The reader Fréchet distance is computed the way FID is, but from 64 features of a small digit
classifier (`ldm_core.Judge`) instead of an Inception network. The pixel Fréchet distance uses the
64 pixels themselves. Neither can be compared with FID values in papers. The share of right digits
comes from a second classifier.

## What these results cannot show

The images are tiny and show ten classes, and the networks have a few hundred thousand weights at
most. Three training seeds give a rough idea of the spread between runs, not a precise one, and all
runs share one set of encoders. A ranking found here says nothing certain about photographs at the
size of the published models; for those the lesson quotes the papers.

## Published models

No published weights are used. Sizes and scores of published models are quoted from their papers,
listed in the lesson's technical references.
