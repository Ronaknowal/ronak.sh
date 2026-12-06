# Handwritten digits: where the data come from

## Source and licence

The images come from *Optical Recognition of Handwritten Digits* by E. Alpaydin and C. Kaynak, Boğaziçi University, 1998. The [UCI page](https://archive.ics.uci.edu/dataset/80/optical%2Brecognition%2Bof%2Bhandwritten%2Bdigits) offers them under the [CC BY 4.0 licence](https://creativecommons.org/licenses/by/4.0/).

Each digit was a 32×32 black-and-white picture. It was cut into 4×4 blocks, and the dark pixels in each block were counted. The result is an 8×8 grid of numbers from 0 to 16.

The original training file (`optdigits.tra`) has 3,823 images by 30 writers. The original test file (`optdigits.tes`) has 1,797 images by 13 other writers. The files do not say who wrote which image.

## The 950 images in this lesson

`optical-digits.csv` holds a random selection with equal numbers of every digit.

| Use | Images | Taken from |
| --- | --- | --- |
| training (`fit`) | 500 | original training file |
| validation | 150 | original training file |
| testing (`assessment`) | 300 | original test file |

Each row gives its use, the original file, the row number in that file (counting from 1), the 64 counts and the digit. All 950 images are different. The same people may have written training and validation images, but nobody who wrote a test image wrote a training image.

The selection uses NumPy's `default_rng(427)`. For each digit from 0 to 9 it shuffles the matching rows of the training file and takes the first 50 for training and the next 15 for validation. It then shuffles the matching rows of the test file and takes the first 30.

## The study

`moe_study.py` divides the counts by 16 and cuts each image into sixteen 2×2 patches. It trains a small Transformer in four settings: with one dense network, and with four experts and balance weights 0, 0.01 and 0.1. Each setting runs with the seeds 17, 41 and 73, so there are twelve runs. The lesson shows all of them.

- The dense model has 3,162 parameters; the models with experts have 4,762.
- For one seed, the three models with experts start from the same weights and see the same batches.
- The validation images decide which weights are kept. The test images decide nothing.
- The stress test sets the lower four rows of every test image to 0 and keeps the label.

The lesson's labs use the model with balance weight 0.01 and seed 17. It was chosen as an example, not because it scored best.

## Files

- `study-results.json`: every measurement of the twelve runs.
- `fitted-models.json`: the kept weights of the twelve runs.
- `calculated-inputs.json`: small worked calculations, written by `moe_calculations.py`.
- `moe-routing-dispatch.py`: a faster way to group the work by expert. It needs no data.

The study ran with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0 on a CPU.
