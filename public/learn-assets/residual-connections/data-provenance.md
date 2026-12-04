# Residual experiment: data and protocol

## Data

`digits-400.csv` holds 400 real examples from the UCI [Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits) dataset, E. Alpaydin and C. Kaynak (1998), [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49), licensed CC BY 4.0. Keep this attribution when you reuse the file. These are not MNIST images.

The rows come from scikit-learn's `load_digits()` (1,797 rows, the historical UCI test partition): the first 40 examples of each class, concatenated by class. Source IDs are one-based row numbers in that collection; columns `pixel0` to `pixel63` are the 8 × 8 pixel values (0–16) in row-major order, and the last column is the digit class 0–9. SHA-256 of the file: a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672.

`residual-experiments.py` makes a stratified 280 training / 120 validation split with `random_state=22` and saves both lists of source IDs. Pixels are divided by their known maximum, 16. All models share the split. There is no fitted preprocessing, no download, no held-out test set and no claim about unseen writers or the official UCI benchmark.

## Models and training

The program fits 39 networks: seeds 1, 2 and 3; for each seed one stem-only baseline, and block depths 2, 6 and 12 for four connections (plain, additive residual, residual with the branch scaled by 1/√depth, and residual with a trainable gate that starts at zero). The stem (Linear 64 → 32, then tanh) and the head (Linear 32 → 10) are initialized from their own generators, seeded with seed + 100 and seed + 200, so they match across depths and connections. Each block is LayerNorm over 32 features (epsilon 1e−5, with scale and offset), Linear 32 → 32, tanh, Linear 32 → 32. Both block matrices use Xavier-normal initialization seeded with seed × 1000 + block index, and every linear bias starts at 0. A plain and a residual model of the same seed and depth therefore start from identical parameters; the scaled model changes only the forward scaling, and the gated model adds one scalar per block.

Training uses Adam at learning rate 0.003 for 250 full-batch updates, with no dropout, weight decay or schedule. Cross-entropy and the number correct are measured at updates 0, 1, 25, 100 and 250. Diagnostics use the first 32 training rows and their labels: the gradient norm of the stem weights, the mean square of each layer's activations, and the RMS of the loss gradient with respect to each layer's activations. These are not full Jacobian singular-value measurements.

At the end, the program stores how far each parameter moved from its initialization (Frobenius norm), so a trained branch can be told apart from one that stayed at its starting values. Every branch matrix of the gated models moved; the smallest such movement across runs is about 2.76. At update 0 the gated models match the stem-only baseline exactly, because every gate is zero. Learned gate values can be negative.

For each fitted residual, scaled and gated model, the program also scores the validation set with one block omitted at a time, without retraining. These deletions explain a fitted model; they are not a pruning method or a test result.

The function `mechanisms` checks the lesson's small worked examples with float64 autograd: one correction and its gradient step, a one-entry weight edit, scalar depth derivatives, ReLU and LayerNorm after the join, a zero last layer with and without a final ReLU, zero and nonzero scalar gates, the nonlinear path expansion, the projection gradients, the Euler multipliers, and a saved-tensor hook showing that a pure addition stores nothing for its backward pass.

## Runs and measurements

`calculated-inputs.json` and `browser-measurements.json` hold the measurements of a run with Python 3.12.14, PyTorch 2.14.0+cpu, NumPy 2.3.5 and scikit-learn 1.9.1, using one CPU thread. The lesson's plots replay `browser-measurements.json`, which keeps the fits and three example images.

The output printed on the lesson page comes from a run with Python 3.12.8, PyTorch 2.6.0, NumPy 2.4.4 and scikit-learn 1.7.2. Its printed lines match the measurement files to six decimals except for the 12-block plain fits of all three seeds and one last-digit difference (seed 2, six blocks, scaled). Deep plain stacks are the fits most sensitive to small arithmetic differences between library versions, so expect small changes in those lines on your own machine.

## What is calculated and what is illustrated

The matrix and gradient identities and the simple counting and storage expressions in the lesson are derived calculations. The denoising values are hypothetical arithmetic, not trained outputs. The LayerScale, convolutional and Transformer families, checkpointing and neural-ODE discussions explain published work; they are not implemented or benchmarked here. In particular, the gated digit model keeps LayerNorm, so it is a ReZero-style gate, not a reproduction of the ReZero paper's full recipe.
