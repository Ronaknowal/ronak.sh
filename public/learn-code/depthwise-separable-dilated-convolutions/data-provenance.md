# Data, programs and results

## The data and its split

Source: **Optical Recognition of Handwritten Digits**, E. Alpaydin and C. Kaynak (1998), [UCI dataset record](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49). The UCI record distributes it under **CC BY 4.0**; keep this attribution, licence and transformation notice with any copy. These are optical digits, not MNIST.

`digits-400.csv` is the same subset used by the Landmark Architectures and Convolution lessons: the first 40 occurrences of each label 0–9 in scikit-learn's 1,797-row `load_digits` copy, concatenated by label. `source_id` is the one-based source row; `pixel_0` … `pixel_63` are the row-major 8 × 8 integer values 0–16, and `digit` is the label. scikit-learn's copy comes from the UCI test file, but this subset and split are a separate teaching investigation, not that benchmark's train/test protocol.

CSV SHA-256 `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672`, 61,444 bytes. The images are small enough to inspect every pixel, train small CPU models and store complete model weights for interactive inference in the page.

Before fitting, `convolution-factorization.py` checks that the 400 source IDs are unique and that the 400 pixel vectors are distinct, so no exact duplicate image crosses the split. Writer IDs are unavailable: distinct vectors do not guarantee independent writers, and no independent-writer claim is made.

Pixels are divided by the fixed intensity limit 16; nothing is fitted in preprocessing. The split is stratified `train_test_split(test_size=.3, random_state=22)`: 280 training and 120 development images, 28 and 12 per class. The full ID arrays are in `calculated-inputs.json`. The development images guide the comparisons on the page, so there is no untouched final test, no post-selection deployment estimate and no comparison with the original benchmark.

## The six fits and the 24 factorizations

`convolution-factorization.py` was run with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1 on one PyTorch CPU thread, with no downloads, pretrained weights, CUDA or timing benchmark.

Model: Conv 1→8, kernel 3, padding 1, ReLU; Conv 8→12, kernel 3 with dilation 1 and padding 1 or dilation 2 and padding 2, ReLU; 2 × 2 average pooling with stride 2; flatten 192 → linear 10. Shapes: input N×1×8×8, then N×8×8×8 and N×12×8×8, pooled N×12×4×4. Every layer has a bias. Within each seed 1, 2 and 3 the two dilation models start from identical tensors, because the module construction and seed are identical; only the spacing and padding differ. Each is trained separately with Adam, learning rate 0.003, for 400 full-batch steps, with no augmentation, normalization, weight decay, dropout, early stopping or checkpoint selection.

At steps 0, 1, 25, 100, 200 and 400 the program scores training and development data in evaluation mode without gradients, recording counts correct, cross-entropy, predictions and per-class counts; scoring does not update parameters. All six final models classify 280 of 280 training images correctly. The multipliers 1, 2, 4 and 9 are built from the fixed trained second-layer weights: there are six fits, not 30, and development data is never used to compute factors.

For each input channel the program reshapes its filters to a 12 × 9 matrix and computes a reduced SVD. The first m rows of Vh become m depthwise 3 × 3 filters; the matching columns of U, multiplied by their singular values, become a pointwise 12 × (8m) kernel. The dense layer's bias becomes the pointwise bias; the depthwise stage has no bias. There is no activation between the factors, and the same ReLU follows the pair. SVD gives the best rank-m approximation of each input-channel matrix under Frobenius weight error, not the best task loss. Flipping the sign of a singular vector together with its partner leaves the reconstructed weights unchanged.

Whole-model parameters and MACs: dense 2,886 / 61,824; m = 1: 2,190 / 17,280; m = 2: 2,358 / 28,032; m = 4: 2,694 / 49,536; m = 9: 3,534 / 103,296. MACs count convolution and linear products accumulated per image, excluding bias, activation, pooling, memory traffic and other operations. Both dilations cost the same because padding keeps the output shape.

Development images correct out of 120, in the order dense, m = 1, 2, 4, 9:

| Seed / dilation | Counts | Dense cross-entropy |
| --- | --- | --- |
| 1 / 1 | 117, 112, 115, 117, 117 | 0.1286953092 |
| 1 / 2 | 115, 95, 110, 113, 115 | 0.1459311545 |
| 2 / 1 | 116, 90, 112, 116, 116 | 0.1829237044 |
| 2 / 2 | 116, 56, 96, 112, 116 | 0.1279900670 |
| 3 / 1 | 115, 107, 114, 115, 115 | 0.1697738022 |
| 3 / 2 | 115, 98, 106, 114, 115 | 0.1379346102 |

`calculated-inputs.json` holds every factorization's cross-entropy, relative weight error and largest absolute logit difference over all development images. For example, seed 1, dilation 1 at m = 4 has cross-entropy 0.137114 against the dense model's 0.128695, with 117 correct for both. The largest rank-9 logit change across the six runs is 1.71661376953125 × 10⁻⁵ in this environment; other library versions give slightly different last digits (for example 1.91 × 10⁻⁵ with PyTorch 2.6). The largest rank-1 damage is seed 2, dilation 2: 56 correct, cross-entropy 2.253332. The seeds show training variability on one split, not independent replications of the dataset.

## Model states and selected inputs

Both seed-1 dense models are stored with their full `state_dict`, together with the full weights and bias of each of their four factorized spatial layers. The other seeds keep metrics and predictions only. The complete seed-1 states let the page run small forward computations on edited 8 × 8 inputs; the browser does no SVD or fitting.

Selected real inputs: the first development image, source 251 (digit 4), for each dilation, and the first image on which the dense and m = 1 models disagree: source 299 (digit 1) for dilation 1 and source 32 (digit 9) for dilation 2. These are deliberately chosen failure and contrast examples, not random samples or evidence about how often failures occur.

## Direct-loop reference

`direct-loop-reference.py` rebuilds the stem, the spatial convolution and its factors, ReLU, average pooling and the head with NumPy and explicit scalar loops. Across the four stored real inputs, its dense logits differ from the stored PyTorch float32 logits by at most 1.1512556547188524 × 10⁻⁵, and all 16 factorization predictions match the stored development predictions. It writes its results to `direct-loop-reference-results.json`. The published copy of that file was written with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on the CPU; every value in it is identical to the one written by the run with PyTorch 2.14.0.

Its pixel edit replaces the normalized cell [0, 0], 0, with 1. Changes in the labelled-class logit: source 251, dilation 1: −0.8635377838; source 299, dilation 1: −1.4089149643; source 251, dilation 2: −1.4188996912; source 32, dilation 2: +1.1825324818. This is a corruption experiment on real images, not a new labelled dataset; an edited image need not still show its labelled digit.

Its direct-loop `cross_correlation` handles groups, zero padding, integer stride and dilation, and keeps the input dtype. Compared with PyTorch float64 for groups 1, 2 and 4 and (dilation, stride) = (1, 1), (2, 1) and (2, 2) on a seeded 4 × 5 × 6 input with 8 output kernels, the nine comparisons have largest error 5.329070518200751 × 10⁻¹⁵. These small cases support the stated outputs; they do not certify every device or input.

The same program also computes:

- the two-channel, two-tap forward pass and chain-rule gradients: a step of 0.01 moves the output from −3 to −1.9824 and the loss from 8 to 4.44735488;
- the rank-two identity against an explicit rank-one projection, on patch [2, 3] and on [2, 0];
- the nine-cell stencil at dilations 1, 2 and 8 with edits to read and unread cells, the exact serial reachable sets for several schedules, and the valid-tap counts on an 8 × 8 map;
- the dense and separable weights and MACs, the one-output counterexample, and where the stride-two inverted residual changes area;
- the parallel-context vector [centre, dilation-1 sum, dilation-2 sum, dilation-4 sum, mean] with projection [0, 0.1, 0.2, 0.3, 1]: 14 for the base strip, 18.5222222222 when index 8 becomes 20, and 14.3 when indices 0 and 1 swap, although the global mean stays 5.

## Other programs

The inline PyTorch program in section 4 prints shapes (1, 6, 7, 7) and (1, 5, 7, 7) and `True` for `allclose` at 10⁻¹²: it builds the exact effective kernel and does no SVD compression.

`context-blocks.py` defines a compact inverted residual block and an ASPP-style context module and passes real images (source IDs 1 and 11) through randomly initialized layers. The mobile output is (2, 8, 8, 8) and the context output (2, 4, 8, 8); differentiating a squared-output probe gives finite, nonzero stem gradients. `block-check-results.json` stores those shapes and checks. This is a building-block and gradient example, not fitted segmentation or a prediction-quality experiment.
