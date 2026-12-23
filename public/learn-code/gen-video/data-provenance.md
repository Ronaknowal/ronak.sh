# About the data of the video generation lesson

## The handwritten digits

Every clip is built from the 1,797 images returned by scikit-learn's `load_digits`, which ships
them with the library, so nothing is downloaded. They are a copy of the test part of the Optical
Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak, donated to the UCI Machine
Learning Repository in 1998 and shared under the Creative Commons Attribution 4.0 licence
(doi 10.24432/C50P49). No film, no photographs and no pictures of people are used.

Each image is 8 × 8 pixels with grey levels from 0 to 16. The split is the one of the VAE lesson:
seed 0, 1,257 images for training and 540 held out.

## The clips

A clip has 8 frames of 8 × 12 pixels on black. One digit starts at a random place out of five and slides
left or right by one pixel per frame. At an edge it turns round. The motion is made by a
rule, so the true continuation of a clip is known exactly. In real footage it is not: many futures
are possible, and the motion itself has to be estimated.

The networks train on clips of training digits only. Real clips used for comparison and the first
four frames of the long clips come from held-out digits.

## The measures

`follow` slides a frame by up to four pixels either way and keeps the one that matches the next frame
best. It finds the true motion of the real clips. On a blurred or broken drawing the best shift can be a chance match,
so read the distance together with the flicker, and look at the clips.

The frame reader names the digit in 98.3% of the frames of real held-out clips. It always answers with one of
ten digits, also for a frame that shows none. Fréchet distances in the features of these two readers
compare only with each other: they are not FID or FVD values.

## What these results cannot show

Three training seeds per network give a rough idea of the spread, not a precise one. Digits that slide
over black are far simpler than film: there is no camera, no depth, no light and only one object. The order
of the methods here need not hold for large models; the lesson quotes the papers for those.

No Wan, HunyuanVideo or other published weights are used or downloaded.
