# Pen trajectory data: source, extract and experiment

## Source and licence

E. Alpaydin and F. Alimoglu (1996), **Pen-Based Recognition of Handwritten Digits**, UCI Machine Learning Repository, DOI [10.24432/C5MG6K](https://doi.org/10.24432/C5MG6K), [dataset record](https://archive.ics.uci.edu/dataset/81/pen+based+recognition+of+handwritten+digits). UCI licenses this record under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). When republishing the extract, attribute the dataset authors and UCI, link the licence, and describe the selection and scaling below.

The dataset documentation (`pendigits.names`) reports 7,494 training and 3,498 test specimens, written by separate pools of 30 and 14 writers. Rows carry no writer identifiers, so the number of writers inside this extract cannot be checked.

## What a row contains

The source preprocesses each completed pen trace into eight ordered coordinate pairs in the range 0–100. The points are resampled by distance along the trace; they are not equally spaced timestamps, and the raw sampling times cannot be attached to them. Pen pressure is not included. Because normalization and resampling use the whole specimen, an intermediate readout is not a causally preprocessed live prefix.

## The extract

The extract scans the two source files in their stored order and keeps the first 60 unique coordinate vectors per digit from `pendigits.tra` and the first 30 per digit from `pendigits.tes`. No duplicates had to be skipped. A check of the full source files found all 7,494 training vectors unique, all 3,498 test vectors unique and no exact coordinate vector shared between the files. This detects exact duplicates only, not the same person writing twice or near-copies.

`pen-trajectories.csv` has 900 rows: a partition name, the source file and one-based source row, 16 coordinate columns and the digit label. The 300 specimens from the source test file are called **development** specimens because the lesson compares models and perturbations on them; they are not an untouched final test set. Selection is class-balanced and deterministic, not a random sample.

| File | SHA-256 |
| --- | --- |
| UCI ZIP archive | `1e02bea023613c2b11c9492f6f34caf975420455934f3527d270cee9a1f03b64` |
| `pendigits.tra` inside the archive | `e2b9eb9f0d0467e2b64a4816a3420edf2b8043447576f4b84337aba44a9f97d3` |
| `pendigits.tes` inside the archive | `8bd03229c5c5291fefe43e45465dd948d2645bf23328b9d993e0b777666b2015` |
| `pen-trajectories.csv` | `e9f7d82554a7704edd3d63b07f62b575572675bfa6927e8fea3c52ec879be82f` |

`data-extraction.json` lists the source row counts, the uniqueness checks and the selection counts. The archive URL and hashes above are enough to rebuild the extract from the public source.

## Experiment protocol

Coordinates are scaled with `coordinates / 50 - 1`; nothing is fitted on development data. The two logistic-regression baselines fit their StandardScaler and classifier on the 600 training specimens only.

`pen-sequence-learning.py` runs two declared baselines and nine recurrent fits. Each RNN, LSTM and GRU has one unidirectional layer, input width 2, hidden width 32, a ten-class linear output and a zero initial state for every specimen. The initialization seed is 1, 2 or 3. Recurrent biases start at zero, except that the LSTM's input-side forget slice is set to 1 (the hidden-side forget bias stays zero). The output layer uses PyTorch's default initialization. The three architectures cannot share identical initial weights because their parameter shapes differ.

Training uses 500 Adam updates, learning rate 0.005, batches of 64 drawn with replacement, cross-entropy, and global gradient-norm clipping at 1. For seed s, the batch generator uses seed 100 + s, so the three architectures see the same specimen indices. There is no augmentation, dropout, weight decay, early stopping or choice of a best run. Checkpoints at updates 0, 1, 100, 300 and 500 are descriptive. All three seeds and both baselines are reported.

The reversal and point-swap probes reverse all eight points, or swap points 3 and 4, with fixed weights and each specimen's true digit label. They are constructed transformations of real inputs, not independently collected test sets, and the models are not refitted on them. Seed-1 weights and two development specimens are saved so that the lesson's lab can recompute recurrent states and probabilities. Readouts after intermediate points were never trained or validated as live predictions.

## Environment and saved results

The saved results come from Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1 on a CPU with one PyTorch thread. A rerun with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2 reproduced every count and cross-entropy; only the version strings differed.

`calculated-inputs.json` stores the versions, the training and development identifiers and labels, both baselines, all nine runs and the seed-1 weights. `mechanics-results.json` stores the NumPy state, gate and probability traces, the changed-coordinate inputs, the scalar backpropagation-through-time example, fixed-gate decay, a full-state Jacobian, the reset-placement counterexample, clipping arithmetic and the native state and padding checks. Fitted-model probabilities are computed, never drawn by hand.

Single-layer parameter totals are 1,482 for the RNN, 4,938 for the LSTM and 3,786 for the GRU, each including the 330-parameter output layer. Native PyTorch and the independent NumPy traces agree within 3e-6; separate float64 cases with nonzero states and biases agree within 1e-12. Carrying a state across a chunk boundary reproduces the whole-sequence result exactly in this deterministic example, as does the forward pass after a detach.

None of these results is a latency benchmark, a general ranking of architectures, a measurement of live-prefix performance or a guarantee of long-range memory.
