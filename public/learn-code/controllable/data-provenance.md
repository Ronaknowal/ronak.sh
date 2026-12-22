# About the data of the controllable generation lesson

## The handwritten digits

Every programme uses the 1,797 images returned by scikit-learn's `load_digits`, which ships them
with the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI
Machine Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49).

Each image is 8 × 8 pixels with grey levels from 0 to 16, scaled to [−1, 1] for the networks. The
split is the one of the latent diffusion lesson: seed 0, 1,257 training, 269 validation and 271
test images. The networks train on training images only; everything is judged on the 540
validation and test images together, called "held-out".

## The conditions

A stroke map is computed from the image itself: 1 where a pixel is at least half ink, 0 elsewhere.
It plays the part of the edge, depth or pose maps of real systems, which a detector computes from
photographs. Because the rule is exact, the overlap measured here has no detector error in it;
real measurements do.

The prompts are made from the labels with three fixed forms ("seven", "a seven", "the digit
seven"). Nobody wrote them as captions.

`compare.py` gives the networks only 200 pairs, of the digits 0 to 4, on purpose: the base model
has seen all ten digits, so the digits 5 to 9 show what a network keeps or loses outside its pairs.

## The two readers

`ldm_core.Judge` trains two classifiers on the training images: a logistic regression, which says
which digit an image looks like and how sure it is, and a small neural network with 64 hidden
units, whose activations are the features of the Fréchet distance. `image_prompt.py` also uses
those 64 features as its frozen image encoder and as its measure of likeness to a reference, so
that likeness is scored by the same reader the network was given: read it beside the stroke
overlap and the digit read, not alone.

## What these results cannot show

The images are tiny, the condition is close to the image itself, and three seeds show a spread,
not a law. The order of the methods here need not hold on photographs; the lesson quotes the
papers for that. Fréchet distances with these features compare only with each other, not with the
FID values in papers, and they are biased upwards for small sets.

No Stable Diffusion, ControlNet, T2I-Adapter or IP-Adapter weights are used or downloaded.
`diffusers_bridge.py` builds small diffusers models with random weights, and counts the
parameters of the large shapes without storing them.
