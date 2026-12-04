# Capsule Networks: data, programs and results

This file describes the dataset, the programs and the result files that the Capsule Networks lesson uses.

## Dataset

The images come from **Optical Recognition of Handwritten Digits**, E. Alpaydin and C. Kaynak (1998), [UCI dataset record](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49), licensed under CC BY 4.0. Keep the attribution, the licence and this note on how the data were transformed.

`digits-400.csv` holds the first 40 images of every digit 0–9 from scikit-learn's 1,797-row `load_digits` copy of this dataset, grouped by digit. That copy derives from the dataset's test file, so the split used here is not the UCI benchmark split, and the images are not MNIST. `source_id` is the one-based row in `load_digits`; `pixel_0` to `pixel_63` are the row-major 8×8 intensities 0–16; `digit` is the label. SHA-256 `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672`, 61,444 bytes.

Before splitting, the program checks that all 400 source IDs and all 400 complete pixel vectors are distinct. Writer and session IDs are not available, so these checks do not show that the images come from independent writers. Pixels are divided by the published maximum 16; no statistics are fitted for scaling.

A stratified `train_test_split(test_size=.3, random_state=22)` gives 280 training and 120 development images, 28 and 12 per digit. `calculated-inputs.json` lists every ID in each part and every development label. Development images never enter fitting. The comparisons use the development images, so no untouched final-test score is claimed.

## The learning program

`capsule-learning.py` produced the results in `calculated-inputs.json` with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1 on one CPU thread.

It fits six models: seeds 1, 2 and 3, each with one or three routing steps. With the same seed, both routing counts start from identical weights, because the routing count changes no parameter and no initialization draw. The batch generator, seeded with 100 + seed, gives both models of a pair the same 600 batches of 64 training images drawn with replacement. Every fit uses Adam with learning rate .003 and the default remaining options: no weight decay, augmentation, early stopping or checkpoint search. The model has no dropout or batch normalization. After initialization the fits share no weights.

The model:

- Convolution 1→32, 3×3, padding 1, bias, ReLU.
- Primary convolution 32→16, 3×3, stride 2, padding 1, bias.
- Regroup to batch × type 4 × coordinate 4 × height 4 × width 4; permute to batch × height × width × type × coordinate; flatten to 64 children of 4 coordinates; squash.
- Vote transforms 64 × 10 × 8 × 4, initialized from a normal distribution with standard deviation .1. Other layers use PyTorch's default initialization.
- Routing: softmax over the parent axis, weighted sum over children, squash, dot-product agreement added to the logits. The logits start at zero on every call. Training differentiates through every routing step.
- Class score: the Euclidean length of each class vector. Ties go to the lowest class index.
- Decoder: masked 80 → 64 → 128 → 64 with ReLU, ReLU and sigmoid. Training masks with the true class; ordinary evaluation masks with the predicted class; the true-class-masked evaluation is reported separately as a diagnostic.
- Objective: the batch mean of the summed margin terms (.9, .1, .5) plus .0005 times the batch mean of the 64-pixel summed squared error.

Each model has 47,184 parameters. Metrics are stored at updates 0, 1, 100, 300 and 600. At update 600 every model classifies all 280 training images correctly. A training-mean image gives development pixel MSE .07295990735292435. Final development results:

| Seed | Routing steps | Correct of 120 | Margin loss | Predicted-mask MSE | True-label-masked MSE |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 117 | .04679877683520317 | .03125938028097153 | .030409611761569977 |
| 1 | 3 | 117 | .023643914610147476 | .03333989158272743 | .03293294832110405 |
| 2 | 1 | 117 | .04823140799999237 | .031032979488372803 | .030518144369125366 |
| 2 | 3 | 116 | .033108849078416824 | .03400780260562897 | .03358541429042816 |
| 3 | 1 | 117 | .046080294996500015 | .03324747085571289 | .03276568651199341 |
| 3 | 3 | 118 | .02497371844947338 | .03552311286330223 | .035221900790929794 |

`calculated-inputs.json` also evaluates every fitted model with 1, 2, 3 and 5 inference routing steps, with all lengths, labels, predictions and reconstruction metrics. These rows are the same six models evaluated differently, not extra fits. Equal correct counts do not mean identical predictions: the seed-3 one-step model changes one prediction at two inference steps and still scores 117.

Shifts by (row, column) = (0, 1), (1, 0) and (0, 0) move every development image with zero fill and crop the opposite edge. They probe a change of input distribution, and a crop can remove part of the digit; they are not equivariance tests or robustness certificates. The zero shift reproduces the unshifted counts.

The file also contains both seed-1 models, the first two development images (source 251, digit 4; source 40, digit 9), their class vectors and every routing state. They are the first two development images, chosen by position rather than by whether the model classifies them correctly. The browser investigations use the seed-1 three-step model: `frozen-model.f32` holds its 47,184 float32 weights (188,736 bytes) and `frozen-model.json` gives the tensor offsets, the two images and the SHA-256 of the weights. The browser computes in double precision.

## The mechanics program

`capsule-mechanics.py` writes `mechanics-results.json`. Its examples are constructed arithmetic, not measurements:

- Three children, two parents and two-coordinate votes: the full eight-step routing trace, an opposing vote edit, all-zero votes, identical parents and a reordering of the children.
- Squash values and Jacobians at (.3, .4), (0, 0) and (3, 4): radial and tangential eigenvalues compared with central differences.
- A three-step objective, half the squared distance to the target [[.2, −.1], [.5, .3]]: the full gradient agrees with central differences to 1.15464 × 10⁻¹⁰. Stopping the gradient through earlier routing steps gives the same loss .5170857167403664 but a gradient that differs by up to .03751796471.
- Rotation commuting with squash, a scaling counterexample, an unconstrained linear map that fails to commute with rotation, and an explicit homogeneous pose relation. These are stated coordinate systems, not learned poses.
- Three rounds of diagonal EM with first-coordinate votes A (0, .2, 2) and B (0, 3, 3.2), second coordinates 0, activations (1, 1, .5), β_u = β_a = 0, variance floor .01, inverse temperatures .5, .75 and 1, and a mass guard of 10⁻¹². Responsibilities are normalized per child, and the weights a·R are recomputed every round. With the third child inactive, editing its votes leaves the means unchanged. This illustrates the stated equations; it is not a trained EM capsule network.
- The classic vector CapsNet's shapes, 8,215,568 parameters and arithmetic counts; its vote tensor at batch 32 takes 23,592,960 bytes in float32. Optimizer, backward, softmax and squash costs are excluded where stated, and no timing is inferred.

`capsule_learning_import.py` imports the hyphenated learning program without running its training, so the other two programs never refit a model.

## The NumPy reconstruction check

`numpy-reconstruction-check.py` reads the saved seed-1 models and writes `numpy-reconstruction-results.json`. It recomputes the two convolutions with explicit loops, maps every primary location, type and coordinate, forms each vote by matrix multiplication, routes with the NumPy routing function and decodes with explicit matrix products and a sigmoid: two models × two saved images.

Run with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0, the largest difference from the saved PyTorch float32 capsule coordinates is 6.385632755900872 × 10⁻⁸ and the largest reconstruction difference is 2.977743263077315 × 10⁻⁷. These differences come from float32 versus float64 arithmetic.

For each comparison it also flips pixel (row 3, column 3) to one minus its value and stores the new lengths, winner and largest capsule change, and decodes coordinate-0 edits of the predicted class by −.1, 0 and +.1. Editing an unselected class by .1 leaves the reconstruction exactly unchanged.

## Limits

Full MNIST, affNIST, MultiMNIST, EM capsule networks, variational routing, STAR-Caps and learned geometric poses are not reproduced. Results quoted from papers are those papers' findings, not results of these programs. The short routing function shown in the lesson is the default path of the complete program with its optional tracing and stop-gradient branches removed.
