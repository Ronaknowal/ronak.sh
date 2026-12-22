# About the data of the latent diffusion lesson

## The handwritten digits

Every programme uses the 1,797 images returned by scikit-learn's `load_digits`, which ships them
with the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI
Machine Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16. The programmes divide by 16, and the
networks see the result scaled to [−1, 1]. The split is the one of the autoencoder and VAE
lessons: seed 0, 1,257 training, 269 validation and 271 test images, with no image in two splits.
The autoencoders and the noise predictors train on the training images only. Comparisons of
generated images use the 540 validation and test images together as the "held-out" set.

## The prompts

The prompts of `cross_attention.py` are made up from each training image's label: one of five
fixed forms ("seven", "a seven", "the digit seven", "a handwritten seven", "the number seven"),
chosen at random. They are not captions anyone wrote; the vocabulary has 15 words plus a marker for
the empty prompt. They exist
to show what cross-attention does with a list of word vectors, not to model language.

## The two readers

`ldm_core.Judge` trains two classifiers on the training images: a logistic regression, which says
which digit an image looks like and how sure it is, and a small neural network with 64 hidden
units, whose hidden activations are the features of the Fréchet distance. The Fréchet distance is
computed the way FID is, but with these 64 features instead of an Inception network's, so its
values are only comparable with each other, not with FID values in papers.

## What these results cannot show

The images are tiny, ten classes of the same few writers, and 540 held-out images give every
Fréchet distance a noise floor, which the programmes measure by repeating draws. A latent model
that wins here at 8 × 8 has not been shown to win on photographs; the lesson quotes the latent
diffusion paper for that. Wall-clock times depend on the machine and on what else it runs, so the
lesson counts multiply-adds instead.

## Stable Diffusion

No Stable Diffusion weights are used or downloaded. Its sizes, shapes and settings are quoted from
its paper, its model card, its repository and the configuration files of its published model, as
listed in the lesson's technical references. `diffusers_bridge.py` builds small diffusers models
with random weights from configurations, which needs no download.
