# digits-400.csv: source and transformations

This file holds the 400 handwritten-digit images used by teaching-autodiff.py. It is the same file the Perceptrons lesson uses. SHA-256 `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672`, 61,444 bytes.

## Source and licence

E. Alpaydin and C. Kaynak, 1998, [Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+), UCI Machine Learning Repository, DOI [10.24432/C50P49](https://doi.org/10.24432/C50P49), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep this attribution with the file if you share it.

The images come through scikit-learn's [`load_digits()`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html), which returns 1,797 images from the historical UCI **test** partition.

## Selection

For each digit 0 to 9, the file takes the first 40 images with that label in `load_digits()` order and concatenates the ten groups: 400 rows, no missing values. These are real observed images, not synthetic digits. The selection is balanced by label, so it is not a random sample of the original collection.

## Columns

- `source_id`: the image's zero-based row position in `load_digits()` plus 1. It identifies the image and is never used as an input feature.
- `pixel_0` to `pixel_63`: unmodified integer counts from 0 to 16 in row-major 8 × 8 order. Each count is the number of set pixels in a 4 × 4 block of the original 32 × 32 binary bitmap.
- `digit`: the label, 0 to 9.

## Transformations

Subset selection, the added `source_id`, descriptive column names and integer CSV serialisation. Pixel values are not changed. The programme divides them by the known bound 16; nothing is fitted to the data before training, and nothing is downloaded at run time.

The programme splits the 400 rows into 280 training and 120 validation images with `stratify=labels` and `random_state=22`, giving 28 training and 12 validation images per digit.

## Limitations

This is a repartitioned subset of the historical UCI test partition. It is not the original writer-separated benchmark and not a new independent test set. The file has no writer IDs, so results on it say nothing about generalisation to unseen writers.

The XOR rows, gradient-check inputs and finite-difference examples in the lesson are constructed mathematical examples, not observations from this dataset.
