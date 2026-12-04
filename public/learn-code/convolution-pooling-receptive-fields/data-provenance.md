# Convolution experiment: data and results

This file describes the digit data, the experiment program and the results it saves. The lesson page shows those saved results and computes the small toy mechanisms live in your browser; it does not train the digit networks in the browser. Running `convolution-experiments.py` yourself is the way to produce new model outputs.

## The digit data

`digits-400.csv` contains 400 actual records from scikit-learn's `load_digits`, whose 1,797-row copy comes from the historical UCI optical-digit test partition. Creators: E. Alpaydin and C. Kaynak, 1998. Dataset: [Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49), CC BY 4.0. This is not MNIST.

The subset is the first 40 occurrences of each label 0–9, concatenated by label, with values exactly as in the source. `source_id` is the one-based scikit-learn row; `pixel_0` through `pixel_63` are row-major 8×8 integer intensities from 0 to 16; `digit` is the label. CSV SHA-256 `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672`. If you reuse the file, keep the attribution and say that it is a subset.

The program divides pixels by the known upper bound 16, then makes a stratified train/development split with `random_state` 22, sizes 280/120, and saves both source-ID lists. No fitted transformation uses development rows. The split is not an official UCI score, an evaluation on unseen writers or an untouched final test.

## The experiment

`convolution-experiments.py` was run with Python 3.12.8, PyTorch 2.6.0 (the CUDA 12.4 build, run entirely on the CPU), NumPy 2.4.4 and scikit-learn 1.7.2 on one CPU thread, with no pretrained download. The saved `versions` entry in `calculated-inputs.json` records the same versions. Other library versions can change the last few digits of very small probabilities.

Twelve fits: seeds 1, 2 and 3 for each of four configurations.

- Dense 64 → 32 tanh → 10: 2,410 parameters.
- CNN: conv 1 → 8 (3×3, padding 1), ReLU, pool 2, then conv 8 → 16 (3×3, padding 1), ReLU, pool 2, then flatten 64 → 10: 1,898 parameters, with max or with average pooling.
- The max-pool CNN with its final 2×2 map averaged and a 16 → 10 head: 1,418 parameters.

Within a seed, the max and average variants start from identical weights. The global-average variant shares the initial convolution tensors but has a different-sized head. The dense baseline is a different architecture, so parameter counts are not matched.

Training: Adam, learning rate 0.003, 400 full-batch steps, no weight decay, dropout, augmentation or early stopping. Mean cross-entropy and the number correct on the training and development rows are measured in evaluation mode at steps 0, 1, 25, 100, 200 and 400. Every final model classifies all 280 training rows correctly. Seed-1 final development cross-entropy / correct: dense 0.079494476 / 117, max pool 0.083323374 / 118, average pool 0.103576228 / 116, global average 0.082494326 / 117. All three seeds and the full checkpoint traces are in `calculated-inputs.json`; values between checkpoints were not measured.

Stress views shift each development image one pixel right or down, fill the exposed edge with zeros, crop back to 8×8 and keep the label. They can remove strokes, so they do not isolate ideal translation behaviour. Only the aggregate scores of all twelve fits are saved. The stress views are never used for fitting, but once you look at them they are development evidence for any later decision.

For the three seed-1 CNNs, the file saves three development images (source IDs 251, 40 and 149; digits 4, 9 and 8): the scaled input, the ten class probabilities, the first-layer maps (8×8×8, after ReLU), the second-layer maps (16×4×4, after ReLU), the final pooled maps (16×2×2) and the signed input gradient of the predicted logit. All three images are predicted correctly. The first-layer weights are saved; first-layer biases, complete final parameters and pre-activation values are not. Maps for other seeds, edited inputs or shifted images cannot be derived from these files; rerun the program to get them.

## Exact mechanism checks

The program's `mechanism_checks()` function (saved under the `mechanism_checks` key in `calculated-inputs.json`) holds small exact checks in float64 NumPy and PyTorch: sliding patches and unfolding; overlap-count reconstruction; five ordinary, strided, dilated, grouped and depthwise-multiplier comparisons with PyTorch; one shared-filter update with its input gradients, plus four updates with changed targets, rates and zero cases; the matrix-adjoint inner product and a non-inverse example; pooling overlap, ties, negative padding, average denominators, adaptive bins and their gradients; circular versus zero boundaries; alternating-signal aliasing and low-pass filtering; the full receptive-coordinate trace; exact linear influence profiles; dilation holes; transposed-convolution overlap counts; evaluation-mode BatchNorm folding; even and asymmetric shape and centre cases; and zero filter, constant derivative, closed ReLU and permuted-mean null cases.

The largest NumPy-versus-PyTorch difference across the five comparison cases is 5.33 × 10⁻¹⁵, and the BatchNorm folding difference is 3.33 × 10⁻¹⁶. These are CPU floating-point differences, not a claim of exact agreement on every device, and not speed measurements.

The influence profiles are the exact coefficients of repeated averaging with a positive three-tap linear filter: at depth 20 the support is 41 positions and the 1%-of-peak width is 21. They are not measured receptive fields of a trained model; the saved signed gradients are a different, input- and model-specific quantity.

The channel examples, one-dimensional offset unions, parameter and multiply-accumulate counts, anti-aliasing filter constraints and the temperature stencil are small derived calculations. The diffusion connection computes only the stencil numerator −40 on a unit-spaced grid; no time integration, physical experiment or learned simulation was run. No GPU benchmarks, compiled kernels, FFT or Winograd experiments, decoder training, augmentation trials or uncertainty estimates were run.
