# About the data of the generative metrics lesson

## The handwritten digits

The 1,797 images of scikit-learn's `load_digits`, a copy of the test part of the Optical Recognition of
Handwritten Digits dataset by E. Alpaydin and C. Kaynak (UCI Machine Learning Repository, 1998, Creative
Commons Attribution 4.0, doi 10.24432/C50P49). Each image is 8 × 8 pixels with grey levels 0 to 16, divided by
16 here. The split is the one of the VAE and latent diffusion lessons: seed 0, 1,257 training images; the
other 540, validation and test together, are the held-out reference.

## The generated sets

- **latent diffusion**: 6,000 images from the f = 4 network and autoencoder of the latent diffusion lesson, 100 DDIM steps.
- **VAE**: 6,000 mean images from the decoder of the VAE lesson's model with beta = 1 and two latent numbers.
- **copier, drops 8 and 9, blurs, ten images, noise in 10%**: 540 images each, made from real training images as `make_samples.py` shows.

Both trained models saw only the 1,257 training images. `agreement.py` also scores 120 images per guidance
scale from the classifier-free guidance lesson. That network was trained on 1,500 digits, some of which are in
this lesson's held-out set, so those images are compared only with the 297 digits neither network saw.
`sample_count.py` scores 24 images each from four other lessons, whose models may have been trained on some of the
540 reference digits; the program only uses them to show how little 24 images can say.

## The feature extractor

A network with one hidden layer of 64 units, trained on the 1,257 training digits, takes the place of the
Inception-v3 network, whose weights are not included or downloaded. The formulas are those of the published
scores, the numbers are not comparable with them.

It has seen the training digits. The copier's images and the range of real data in `report.py` (400 draws of
540 training digits) are therefore images it was trained on, and it is a little surer about them than about
new ones: the 540 held-out digits have an Inception Score of 9.38, below that whole range.

## The CLIP images

The cat is the sample photo `chelsea` of scikit-image, by Stéfan van der Walt, released under CC0; it is cropped,
and in one version a white label is drawn on it. The other images are drawn by `clip_score.py`. The scores come from
the published weights `openai/clip-vit-base-patch32`.

## What these results cannot show

The images are tiny and come from ten classes. The faults are large and one at a time; real generators have
several small ones. Each trained generator is one training run. The CLIP examples are single images, chosen to show failures the
cited papers measured on large sets. No people were asked to judge images for this lesson.
