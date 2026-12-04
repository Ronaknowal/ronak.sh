# Banknote Authentication teaching subset

Source: Volker Lohweg (2012), Banknote Authentication, UCI Machine Learning Repository. DOI [10.24432/C55P57](https://doi.org/10.24432/C55P57). Dataset information and license: [UCI](https://archive.ics.uci.edu/dataset/267/banknote+authentication), as of 2026-09-12.

License: [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), as specified by UCI. Credit Volker Lohweg and UCI, keep the source, DOI and license link, and state that this file is a reordered subset with source-row and split annotations. No endorsement is implied.

Downloaded archive: https://archive.ics.uci.edu/static/public/267/banknote+authentication.zip

- Archive SHA-256: 1e2acd9a2085fadf3d8145c12d3d22af853320d52294a6590c2eaf75fdc05227.
- Member: data_banknote_authentication.txt.
- Member SHA-256: d0539aaed2139ba7a587b3e34fb345ce503ff7d5d33dbf9912d8e195ce425cb9.
- Retrieval date: 2026-09-12.
- Source rows: 1,372, with four numerical features and a binary class code. The source reports no missing values.

The source describes measurements extracted from wavelet-transformed images of banknote-like specimens. The features are variance, skewness, curtosis (source spelling) and entropy, with their values exactly as published. They are derived image features; the dataset description gives no physical unit. This file contains numerical measurements, not specimen images.

## How the subset was formed

Form NumPy `default_rng(23).permutation(1372)`, take its first 480 positions and keep those source rows in that order. The column `source_row` is the one-based row number in the source text file. Rows 0–319 of this file are the training pool, rows 320–399 the development set and rows 400–479 the test set, so the CSV has 480 data rows plus its header. Keep this order when you run the lesson's programs.

The six observed labels are the first three rows of each class in the 320-row pool: zero-based pool indices 0, 1, 2, 4, 6 and 7. Choosing them by class uses the true labels to guarantee that both classes appear. That is an oracle choice, not a claim that a random six-label sample would be representative.

## What each step may read

- Fitting reads all 320 pool inputs and only the six observed pool labels.
- The 80 development labels choose among candidates fixed in advance.
- The 80 test labels evaluate only the chosen candidate, once.
- Standardization is fitted on the 320 pool inputs only and shared by every candidate.
- Development labels are not added to the final fit.

The CSV keeps every target so that the experiment can be reproduced and audited. Code must pass only the six-label mask to fitting and must pass no hidden target to promotion decisions. The wrong-pseudo-label counts printed after training are a retrospective audit: they are not available on genuinely unlabeled data and must never become part of a fitting or stopping rule.

The source class semantics are kept as codes 0 and 1. This file does not infer which code corresponds to genuine or forged specimens.
