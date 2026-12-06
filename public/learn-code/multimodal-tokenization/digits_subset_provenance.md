# Optical-digits subset: source and selection

Source: E. Alpaydin and C. Kaynak, **Optical Recognition of Handwritten Digits**,
UCI Machine Learning Repository, dataset 80 (1998),
https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits
DOI: https://doi.org/10.24432/C50P49 . License: Creative Commons Attribution 4.0
International, https://creativecommons.org/licenses/by/4.0/ (as stated on UCI's
dataset page on 6 October 2026).

The data collectors studied handwritten-digit recognition. Each processed
example is an 8×8 grid of block counts, each an integer from 0 to 16, derived
from a handwritten digit bitmap. Here these small grayscale grids let us look at
reconstruction and discrete code usage. The experiment does not evaluate digit
classification or reproduce a published codec result.

`digits_subset.csv` was extracted from `sklearn.datasets.load_digits()` in
scikit-learn 1.9.1, so the programs can run without downloading anything.
Scikit-learn's bundled 1,797-row set corresponds to UCI's test set, as
documented at
https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html .

The lesson makes its own split inside that set: for each digit 0 to 9, take the
first 40 examples in source order; the first 32 are `train` and the last 8 are
`heldout`. That gives 320 train and 80 held-out images with no `source_index`
in common. Labels are kept as metadata only; the VQ-VAE never uses them as
inputs or reconstruction targets.

The CSV keeps the original integer pixel values and source row indices.
`vector_quantization.py` divides the pixels by 16 to get values in [0, 1]; there
is no learned preprocessing. Only the 320 train images update parameters. The
held-out images are evaluated before and after training without gradients, and
they are not used to choose epochs or settings. Because this is a small,
deterministic selection rather than a random benchmark split, the reported
errors and code usage describe this experiment only.

Download the CSV into the same folder as `vector_quantization.py`; `--data`
selects another file with the same columns. Keep this attribution with any
copy you share.
