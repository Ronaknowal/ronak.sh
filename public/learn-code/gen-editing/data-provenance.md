# About the data of the image and video editing lesson

## The handwritten digits

Every scene is built from the 1,797 images returned by scikit-learn's `load_digits`, which ships
them with the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine
Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49). No photographs and no pictures of people are used.

Each image is 8 × 8 pixels with grey levels from 0 to 16, scaled to [−1, 1]. The split is the one of
the VAE lesson: seed 0, 1,257 images for training and 540 held out.

## The scenes and the editing tasks

A scene is a strip of 8 × 20 pixels with two digits, each in its own half and moved right by 0, 1 or
2 columns. The networks see scenes of training digits only. The 200 editing tasks use held-out
digits: one digit has to become another one, named at random, and the other half has to stay. The
prompts ("three and nine") and instructions ("make right four") are made by a rule. Nobody wrote
them as captions.

Because the two halves do not overlap, the change of the half that should stay can be measured
exactly. In a photograph the border between "edited" and "kept" is a judgement.

The clips are scenes in which one digit is moved by whole columns. Their motion is therefore known
exactly; in real footage it has to be estimated, with errors.

The rough paste in `sdedit.py` uses ten printed digits of 4 × 7 pixels drawn for this lesson.

## The reader

`Reader` is a small neural network trained on halves of training scenes. It decides which digit a
half shows, and its 64 hidden activations are the features of the Fréchet distance. It always
answers with one of the ten digits, also for a half that shows none, so a digit read as asked is
not proof of a good drawing. Look at the pictures as well. It learned digits
moved by 0, 1 or 2 columns and misreads most real digits that are moved by 3, as `video.py` shows.

## What these results cannot show

Every network was trained once, from one seed, and nearly all scores come from one set of tasks, so small
differences between two rows mean little: with 200 tasks, a share near one half has a standard
error of about 0.035. The order of the methods on 8 × 20 digits need not hold on photographs; the
lesson quotes the papers for those. Fréchet distances with these features compare only with each
other.

No Stable Diffusion or InstructPix2Pix weights are used or downloaded.
