# Two questions about handwritten digits: where the data come from

## Source and licence

The images come from *Optical Recognition of Handwritten Digits* by E. Alpaydin and C. Kaynak, 1998. The [UCI page](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits) offers them under the [CC BY 4.0 licence](https://creativecommons.org/licenses/by/4.0/). This is not MNIST.

Each image is an 8×8 grid. Every number counts the dark pixels in one small block of the scan, from 0 to 16.

## The 400 images in this lesson

`digits-400.csv` holds the first 40 images of every digit in scikit-learn's `load_digits`. Each row gives the image's row number in that dataset (`source_id`, counting from 1), its 64 counts and its digit. All 400 images are different.

| Use | Images | Question rows |
| --- | --- | --- |
| training (`fit`) | 240 | 480 |
| checking during training (`development`) | 80 | 160 |
| testing (`assessment`) | 80 | 160 |

The images are split first, with the same number of every digit in each group. Only then does each image get its two questions: "which digit?" and "even or odd?". Both questions about an image therefore stay in one group. The files do not say who wrote which image, so the same person may appear in several groups. Other lessons on this site use the same 400 images.

## The study

`cross-attention-study.py` trains three kinds of small classifier from scratch, each with the seeds 11, 29 and 47. The lesson shows all nine results.

- **flat**: a plain network that receives all 64 pixels and the question (4,908 parameters).
- **cross**: the question reads sixteen image patches with three attention heads (5,676 parameters).
- **gated**: the same, with a learned gate on the read that starts closed (5,677 parameters).

Each runs for 160 epochs with batches of 64 and AdamW (learning rate 0.003, weight decay 0.01). Nothing was chosen by looking at the test images.

The stored results were made with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0 on one CPU thread. With other versions, some cross and gated counts come out a few answers higher or lower.

## Files

- `calculated-inputs.json`: every measurement of the nine models.
- `observed-reads.json`: attention weights and answers of the six cross and gated models for the first test image of every digit, whether or not the models answered correctly. It also holds the attention weights for three further zeros.
- `cross-11-state.json`: all weights of the cross model with seed 11. `saved_cross_image.py` and the lesson's labs use it.
