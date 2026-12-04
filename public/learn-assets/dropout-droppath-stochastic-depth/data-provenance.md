# Dropout experiment: data and results

This folder holds the program, data and saved results behind the dropout lesson's digit experiment.

## Files

- `dropout-experiments.py` trains every model, runs the worked mask examples and writes `calculated-inputs.json`.
- `dropout-library-checks.py` checks PyTorch's `Dropout`, `Dropout2d` and `stochastic_depth` against the mask contract, and includes a locked-feature mask for `[N, T, D]` sequences. It prints a JSON report ending in `"passed": true`.
- `digits-400.csv` is the dataset.
- `calculated-inputs.json` is the saved output of `dropout-experiments.py` that the lesson's tables and plots read.

## Data

`digits-400.csv` contains 400 real 8 × 8 handwritten digit images: the first 40 examples of each digit 0–9 from scikit-learn's `load_digits`, concatenated by class. `source_id` is the one-based row number in `load_digits`; `pixel_0` to `pixel_63` are the row-major grayscale values, integers from 0 to 16; `digit` is the label. SHA-256 of the file: `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672`.

Dataset: E. Alpaydin and C. Kaynak, [Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), 1998, [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49), licensed CC BY 4.0. Keep this attribution if you reuse the file. This is not MNIST.

## Split and preprocessing

A stratified split with `random_state=22` puts 280 images in training and 120 in validation; both lists of source IDs are saved in `calculated-inputs.json`. Every pixel is divided by its known maximum, 16, so nothing is fitted on validation data. This small split is for teaching; it is not an official benchmark or a final test set.

## Models and training

- **MLP:** 64 → 64 → 64 → 10 with tanh hidden activations and element dropout after both hidden activations, at drop probability 0, 0.2, 0.5 or 0.8. It has 8,970 parameters.
- **Residual MLP:** a 64 → 64 tanh stem, four corrections `0.5 * tanh(Linear(64, 64))` and a 64 → 10 head, without normalization. It has 21,450 parameters. Its five conditions are no masking, and row or batch branch masking with zero-first schedules ending at 0.2 or 0.5.

Each model is trained with Adam at learning rate 0.003 for 400 full-batch updates, with no weight decay, augmentation, scheduler or early stopping. Seeds 1, 2 and 3 set the initial weights, and seeds 1001, 1002 and 1003 set the dropout masks; within a family and seed, every masking condition starts from the same weights. That gives 27 fits. At updates 0, 1, 25, 100, 200 and 400 the program measures training and validation data in evaluation mode without gradient tracking. Cross-entropy is the mean negative log probability of the true class, in nats; the Brier score is the mean over examples of the sum of squared class-probability errors.

## Monte Carlo dropout

After training, the seed-1 MLP with drop probability 0.5 makes 100 predictions per validation image with fresh masks (seed 7001), with only its `nn.Dropout` modules switched to training mode; the model has no BatchNorm. The saved results include the mean probabilities, their standard deviation, the predictive entropy and the disagreement for all 120 validation images, but the individual 100 passes only for the first three validation images (source IDs 251, 40 and 149). The model is returned to evaluation mode afterwards.

## Worked examples

`worked_examples()` computes the small calculations the lesson uses: the two-value update, every mask with its probability, the masked grids, the residual-branch placements, both depth schedules, BatchNorm statistics with and without gradient tracking, the LayerNorm contrast, the attention row, the p = 0 and p = 1 boundaries and the branch call counts. The shared-mask covariance and the practice examples are exact arithmetic, not estimates from data.

## Software versions

The saved results in `calculated-inputs.json` come from Python 3.12.14, PyTorch 2.14.0 (CPU, one thread), NumPy 2.3.5 and scikit-learn 1.9.1. `dropout-library-checks.py` passes with PyTorch 2.14.0 and Torchvision 0.29.0, and with PyTorch 2.6.0 and Torchvision 0.21.0.

Running `dropout-experiments.py` with PyTorch 2.6.0 reproduces the unmasked baselines exactly, but every masked fit differs, because PyTorch's stream of random dropout bits differs between versions. For example, seed 1's MLP with element dropout 0.2 reaches validation cross-entropy 0.078873 with PyTorch 2.6.0 against 0.090138 with PyTorch 2.14.0; both get 118 of 120 correct. Expect your masked numbers to match only when your PyTorch version matches.

## Limits

No pretrained model, large dataset, hardware timing, calibrated uncertainty, human-review deployment or active-learning trial is part of this experiment.
