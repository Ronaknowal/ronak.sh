# About the data of the diffusion alignment lesson

## The two bumps

Numbers drawn from a mixture of two normal distributions: 35% with mean -1 and standard deviation 0.12, 65% with
mean 0.8 and standard deviation 0.2. The generator is the network the DDPM lesson trained on 4,000 such numbers.

## The handwritten digits

The 1,797 images of scikit-learn's `load_digits`, a copy of the test part of the Optical Recognition of
Handwritten Digits dataset by E. Alpaydin and C. Kaynak (UCI Machine Learning Repository, 1998, Creative
Commons Attribution 4.0, doi 10.24432/C50P49). Each image is 8 × 8 pixels with grey levels 0 to 16. The split is
the one of the evaluation metrics lesson: 1,257 training images; the other 540 are used only for coverage and as
a yardstick.

## The judgments

No people took part. The judgments come from a formula in `digits_core.py`: 30 times the average brightness minus
60 times the distance to the nearest training digit. Each choice between two images is random, with the probability
that the difference of the two values gives. The training pairs, the test pairs and the pairs of the second reward
model are drawn with different seeds, all from images the untouched generator made.

## What these results cannot show

- The person is one formula with one taste. Real people disagree with each other and with themselves.
- The images have 64 pixels and there are no prompts, so nothing here measures agreement with a request.
- The reward model is a very small network. A larger one trained on more varied images can be harder to exploit;
  the papers cited in the lesson show that large ones are still exploited.
- The settings were chosen so that both the gain and the decline fit into a short run. They are not a benchmark
  of the four methods, which use different numbers of images and updates.
- Each setting has three seeds, all with the same generator, pairs and reward model.
