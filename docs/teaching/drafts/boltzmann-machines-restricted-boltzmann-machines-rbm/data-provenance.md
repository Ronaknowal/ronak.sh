# Digit images used in the RBM study

## Source

The images come from [Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits) by E. Alpaydin and C. Kaynak (1998), DOI 10.24432/C50P49. The licence is CC BY 4.0, so keep this credit if you share the data.

`digits-400.csv` holds the first 40 images of each digit, in the order that scikit-learn's `load_digits` returns them. Each row has a one-based source number, the digit, and 64 pixel values from 0 to 16, stored row by row.

## Preparation

1. A pixel is on when its value is at least 8. Every image becomes 64 zeros and ones.
2. Two images then match an earlier one: source 228 matches 12, and source 300 matches 274. The later copy is dropped, which leaves 398 images.
3. Images of each digit are shuffled with NumPy's `default_rng(91)`. The last 8 are for assessment, the 8 before them for development, and the rest for fitting. The totals are 80, 80 and 238.

The digit labels are used only to make this split. The models never see them. The dataset does not say who wrote each digit, so one writer may appear in more than one group.

## Models

- **Baseline:** 64 independent pixels. Each on-probability is (number on + 0.5) / (238 + 1).
- **RBM:** 64 visible and 8 hidden binary variables, 584 parameters. Interactions start as normal draws with standard deviation 0.01. Visible biases start at the baseline's log-odds and hidden biases start at 0.
- **Training:** exact gradient, CD-1 and PCD-1, each with seeds 11, 29 and 47. Every run uses 300 epochs, batches of 64 and step size 0.05, with no other settings. PCD-1 keeps 64 particles.

The programme was run on a CPU with Python 3.12.8, NumPy 2.4.4 and SciPy 1.16.2.

## Files

- `rbm-study.py` trains all nine models and writes every result.
- `calculated-inputs.json` is its output: the split, all weights, training history, scores, completions and sixteen generated images per model.
- `bernoulli_rbm_bridge.py` fits a tiny model with scikit-learn and checks it by enumeration.
- `assessment-images.json` and the `model-*.json` files are the parts of these results that the lesson's drawings load.
