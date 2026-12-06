# Data and calculation provenance: Advanced Optimizers

This file describes where the lesson's data come from, how the digit study was run and what each downloadable file contains. The study compares optimizer update rules on a small real problem; it is not a large-model or hardware benchmark.

## The data and its attribution

`digits-400.csv` is a 400-image extract of the UCI Optical Recognition of Handwritten Digits data, the same extract used in the [Cross-Attention lesson](../interleaved-cross-attention-architectures/data-provenance.md), copied without change. SHA-256: `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672`. Each row holds a one-based source identifier, 64 integer block-count features from 0 to 16 and a digit label. There are forty rows per class, 400 distinct feature vectors and 400 distinct source identifiers.

Origin: E. Alpaydin and C. Kaynak, *Optical Recognition of Handwritten Digits* (1998), [UCI dataset](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The scikit-learn `load_digits` distribution uses the historical 1,797-row test portion; this extract takes the first forty rows of each class and keeps their source identifiers. It is not MNIST, not an official train/test evaluation, and not split by writer, because writer identifiers are not included. Images from this extract appear in other lessons too. Keep this attribution with any copy you share.

## Preprocessing and data roles

Each pixel value is divided by 16 (its known maximum) and a constant bias feature 1 is appended, giving 65 features. No statistic is fitted on validation or assessment data. A NumPy generator seeded with 925 permutes each class's forty rows into 24 fitting, 8 validation and 8 assessment rows, giving 240 / 80 / 80 images. Feature vectors and source identifiers never cross roles. The exact role of every source identifier is saved in `study-results.json`. This partition differs from the one used in other lessons' experiments.

## The study design

The model is a 65 × 10 linear softmax classifier (650 parameters) trained on mean cross-entropy with batches of 64 rows sampled with replacement, for 400 updates, with no weight decay, augmentation or early stopping. Initial weights are normal with standard deviation 0.01, drawn with seed 11 or 29. At a given seed every method shares the initial weights and the batch generator (seed 700 + seed). Sophia's sampled labels use a separate generator (seed 1700 + seed), so they cannot change the shared batch sequence.

There are six methods, two candidate scales and two seeds: 24 fits and 9,600 optimizer updates in total. The candidate scales are 0.01 and 0.03 for constant AdamW, cosine AdamW, Sophia and Schedule-Free; 0.003 and 0.01 for Lion; and multipliers 0.3 and 1 for Prodigy. The scales, seeds and the 400-update endpoint were fixed before any fit was run. Each method's scale is chosen by its mean final validation loss across both seeds; assessment results play no part in the choice, and no run was repeated or dropped. All 24 candidate histories are kept, including poor validation results and choices at the edge of a grid. Two candidate scales are not comprehensive tuning.

## The update rules

All rules are written out in `optimizer_rules.py`:

- AdamW: β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸ and the usual bias correction. The cosine variant warms up over 20 updates and then decays to zero at update 400.
- Lion: direction blend 0.9 and memory blend 0.99.
- Sophia-G: momentum 0.965, curvature average 0.99, ρ = 0.04, denominator floor 10⁻¹², curvature refreshes at updates 1, 11, …, 391 using 64 times the squared mean gradient of independently sampled labels. Each Sophia fit makes 40 extra gradient evaluations, 160 across the four Sophia fits. No Hessian matrix is formed.
- Prodigy: paper Algorithm 4 with scaled moments, initial d = 10⁻⁶, no optional bias correction and no weight decay. The current package's defaults are not claimed to be identical.
- Schedule-Free: the paper's base AdamW-like rule with β = 0.9, second-moment coefficient 0.999, ε = 10⁻⁸, a 20-update warmup and then a constant rate, squared-rate averaging, gradients read at y and evaluation at x. The readable code stores its arrays differently from the optimized package.

Everything runs in NumPy float64. Recorded environment: Python 3.12.14 and NumPy 2.3.5, with PyTorch 2.14.0+cpu on one thread for the native AdamW comparison. There are no GPU measurements and no timing comparisons. The fits show update behavior on a small real problem; they cannot establish large-model superiority, formal convergence or equal tuning effort.

## Files and how to reproduce them

- [optimizer_rules.py](optimizer_rules.py): the update rules, stable softmax, gradient and metric functions.
- [optimizer_study.py](optimizer_study.py): loads the data, assigns roles, runs all 24 fits, selects scales on validation, assesses the selected runs and saves their states. Run it with Python and NumPy; it writes the next two files.
- [study-results.json](study-results.json): all 24 candidate curves, the seeds and scales, the source identifiers of each role, the twelve selected assessments and the selection results. Curves are recorded at update 1, update 10 and every 20th update; they are measurement points, not elapsed-time traces.
- [fitted-optimizer-states.json](fitted-optimizer-states.json): the full final parameters and optimizer state of all twelve selected runs, including Prodigy's initial parameters and displacement history and all Schedule-Free iterates. These make the lesson's diagnostic updates possible without retraining.
- [optimizer_calculations.py](optimizer_calculations.py): checks the lesson's worked and lab calculations and the digit edits; it needs the two files above and PyTorch. It does not refit the 24 models.
- [calculated-inputs.json](calculated-inputs.json): the output of that program: worked and lab traces, null cases, reference checks and the edited-image updates. The copy here was produced with NumPy 2.4.4 and PyTorch 2.6.0; its values agree with the earlier run (NumPy 2.3.5, PyTorch 2.14.0) to within 10⁻¹² relative difference.
- [optimizer-curvature-instruments.py](optimizer-curvature-instruments.py): Hessian-vector products, finite-difference checks and the Gauss–Newton decomposition; independent of the digit fits.
- [optimizer_library_bridge.py](optimizer_library_bridge.py), [lion_pytorch.py](lion_pytorch.py), [sophia.py](sophia.py): the eight-update library comparison and the pinned upstream Lion and Sophia sources, with [LICENSE-lion.txt](LICENSE-lion.txt) and [LICENSE-sophia.txt](LICENSE-sophia.txt).

## What the study found

The selected scales are 0.03 for constant AdamW, 0.03 for cosine AdamW, 0.003 for Lion, 0.01 for Sophia, 1 for Prodigy and 0.03 for Schedule-Free. Constant AdamW classifies all 80 assessment images correctly at both seeds; Sophia gets 79 of 80 with a lower average assessment loss. Prodigy's final validation losses, 0.414698 and 0.494412, are high despite favorable assessment losses. For Schedule-Free at seed 29 the validation loss is lower at y (0.186605) than at x (0.192204); the reported model is still x. Several chosen scales lie on the edge of their two-value grid. These observations describe this study only.

## Calculated examples and measured fits

The one-dimensional bowls, gradient perturbation sequences, 2 × 2 Hessians and the 70-billion-parameter memory example are mathematical or hypothetical inputs, not training measurements. The from-scratch AdamW matches native PyTorch AdamW on four unequal gradients with nonzero decay, with maximum difference 0 in the recorded environment. The late-impulse ratio 2.5145667 shows that Adam's normalized direction has no general bound of one. The Sophia batch expectation is checked by enumerating every label pair against the analytic curvature, and the Hutchinson expectation by averaging all four sign probes. Prodigy's moments are checked against expanded weighted sums. The traces keep their overshoots and their stationary null cases. The ideal polar example is checked with an independent SVD; no Muon optimizer is run.

The pixel examples use the selected seed-11 states with validation sources 312 and 277. Pixel 28 is changed from raw 0 to 16, and every score, probability, gradient and update uses that modified image. A diagnostic target changes the gradient but not the probabilities computed before the update. The Sophia diagnostic uses the exact expected-label diagonal of the linear model, which differs from the sampled estimator used during fitting. Cosine AdamW's update 401 has rate zero, so its parameters and probabilities do not change, although its moments can. These edits work on temporary copies and never change the saved fit or assessment records; one update's probability change says nothing about generalization.

## The library bridge run

The calculation program and all four eight-update library routes were run with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu, Prodigy 1.1.2 and Schedule-Free 1.4.1, on CPU with at most two threads. Lion and Sophia use the pinned licensed source files listed above. For every route, a checkpoint of model mode, random state and optimizer state at update four resumed to the same update-eight logits, with maximum difference zero. The bridge outputs are separate from the 24-fit digit study.

All twelve saved digit states reproduce their recorded validation and assessment losses and correct counts, and all 24 candidates were checked against the validation-only selection rule. The saved states were checked as stored; none was refitted for this check, and no hardware-throughput claim is made.
