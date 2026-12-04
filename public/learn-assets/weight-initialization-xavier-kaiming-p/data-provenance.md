# Data and computation provenance

## The digit data

`digits-400.csv` contains 400 real optical handwritten digit records from UCI's [Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), E. Alpaydin and C. Kaynak (1998), DOI [10.24432/C50P49](https://doi.org/10.24432/C50P49), licensed CC BY 4.0. Keep this attribution when you share the file. This is not MNIST.

The rows come from scikit-learn's `load_digits()` copy of 1,797 records from the UCI test partition: the first 40 occurrences of each class 0–9, concatenated by class. `source_id` is the one-based row number in that copy, `pixel_0`–`pixel_63` are the row-major 8×8 integer values 0–16, and `digit` is the class. File SHA-256: `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672`.

Every fit uses `train_test_split` over the 400 row positions with test_size 0.3, stratified by class, random_state 22: 280 training and 120 validation rows. The program saves the source IDs of each part. Pixels are divided by the known feature-range maximum, 16; nothing else is fitted to the data before training. There is no held-out test set. These are teaching experiments, not the official UCI evaluation or an unseen-writer study.

## What the program computes

`initialization-experiments.py` writes every result to `calculated-inputs.json`. It runs on one CPU thread.

- **Propagation probe.** Float64, 128 Gaussian vectors × 64 dimensions, 20 linear layers each followed by ReLU, no biases; input and output cotangent generator seed 71. Six initializers × seeds 1, 2, 3. The weight generator restarts from the seed for each initializer, so the Gaussian initializers within a seed share one standard-normal draw, rescaled; the orthogonal construction draws differently. The scalar probe is `sum(output * cotangent)`. At every layer the program records the pooled mean, variance (correction 0), mean square and zero fraction, and the gradient RMS. This measures sensitivity to one cotangent direction, not the conditioning of the full Jacobian.
- **Digit fits.** Four 32-unit ReLU hidden layers and a ten-logit head, every bias zero. Six hidden initializers × seeds 1, 2, 3; within a seed the head starts from the same Xavier draw (generator 100 + seed). Adam with rate 0.003, 300 full-batch updates, metrics at updates 0, 1, 10, 100 and 300: 18 fits. Nothing is selected or retuned after looking at validation.
- **Width fits.** Bias-free 64 → n → n → 10 with ReLU hidden layers; base width 32, widths 32, 64 and 128; standard and μP conventions written out explicitly; Adam epsilon 1e−8, no weight decay; rates 0.001, 0.003 and 0.01; seeds 1, 2, 3; 150 full-batch updates: 54 fits. Mean absolute coordinates are measured on the first 32 training rows at updates 0, 1, 2, 5 and 150. At the base width the standard and μP fits are identical, as they should be.
- **Small exact calculations.** ReLU moments for the four-value examples, average squared gain and singular values, the singular values of one seed-19 Gaussian 64 × 64 matrix and the QR Gram identity, the local ReLU Jacobian, the symmetry network's gradients, 100,000 truncated-normal draws (seed 13), and float32 → BF16/float16 conversions.

`initialization_library_bridge.py` checks the orthogonal construction against `nn.init.orthogonal_` on rectangular matrices. With `--mup` it also compares the explicit μP model with Microsoft's `mup` package (`MuReadout`, `set_base_shapes`, `MuAdam`) at widths 32 and 96: outputs, every parameter gradient and two Adam updates.

## Environment of the results shown

The numbers on the lesson page come from one run with Python 3.12.14, PyTorch 2.14.0 (CPU), NumPy 2.3.5, scikit-learn 1.9.1 and, for the bridge's `--mup` comparison, mup 1.0.0. That comparison agreed at absolute and relative tolerance 1e−12.

A run with Python 3.12.8, PyTorch 2.6.0, NumPy 2.4.4 and scikit-learn 1.7.2 (without `mup`) reproduces every propagation-probe value, every Gaussian-initialized digit fit and every width fit. The orthogonal digit fits and the truncated-normal samples differ slightly, because the random matrices behind them come out slightly differently: seed 1's orthogonal fit ends with validation cross-entropy 0.125071 instead of 0.124550, with the same 117 of 120 correct. Without `mup` installed, the bridge prints `orthogonal rectangular Gram contracts passed` and skips the μP comparison.

## What is derived rather than measured

The layer recurrence, fan-in and fan-out factors, uniform bounds, repeated directional gains and the μP rate arithmetic are formulas, not benchmarks. LSUV and Fixup are described from their papers; the program does not implement either procedure. The short `nn.init` example in the lesson prints `torch.Size([2, 3])`. No GPU speed, memory or large-model claim is drawn from these CPU experiments. If you change the data, architecture, optimizer or library versions, keep your results beside these ones rather than replacing them.
