# About the handwritten digits

## Where they come from

The images belong to the collection *Optical Recognition of Handwritten Digits*, given to the UCI Machine Learning Repository in July 1998 by E. Alpaydin and C. Kaynak, Department of Computer Engineering, Bogazici University. The [dataset page](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits) offers it under the [Creative Commons Attribution 4.0 licence](https://creativecommons.org/licenses/by/4.0/). Please credit the collectors if you use it.

| File | Contents |
| --- | --- |
| `optdigits.tra` | 3,823 images written by 30 people |
| `optdigits.tes` | 1,797 images written by 13 other people |
| `optdigits.names` | The collectors' own description |

These three files are exact copies of the published ones.

Each line holds 64 counts from 0 to 16 and then the digit, 0 to 9. Every count is the number of dark pixels in one 4 × 4 block of a 32 × 32 image, which gives 8 rows of 8 counts. Nothing is missing, and no two images have the same 64 counts. The files do not say who wrote which image.

## How the lesson uses them

- **Reading by rows.** The models read each image as eight rows, from top to bottom. This order is the lesson's choice. The rows were not recorded one after another.
- **Scaling.** Every count is divided by 16.
- **Fitting images.** For each digit, 100 images from `optdigits.tra` fit the weights: 1,000 in all.
- **Validation images.** For each digit, 30 other images choose the best epoch: 300 in all. One person may have written both fitting and validation images. The other 2,523 images are not used.
- **Test images.** All 1,797 images of `optdigits.tes` measure the result.

## How the models were trained

Six small readers were trained: an LSTM, an sLSTM and an mLSTM, each from the random seeds 19 and 43. Each made 150 updates on all fitting images with Adam, learning rate 0.003, and gradients clipped at norm 1. The saved model is the one with the lowest validation loss. All six are reported. The models were also tested with the rows of each image in reverse order. They never saw reversed images while training.

The fitting loss of an epoch is measured before that epoch's update, and the validation loss after it. Only the scores after row 8 were trained. The scores after earlier rows show what the memory holds.

## Files you can download

| File | Contents |
| --- | --- |
| `row_sequence_models.py` | The three models and their training |
| `row-sequence-results.json` | Loss curves, error counts and the line numbers of the images used |
| `row-sequence-fits.npz` | The weights of the six saved models |
| `digit_edits.py` | Edits two validation images and rereads them |
| `memory_mechanisms.py` | The memory operations with small numbers |
| `matrix_read_gradients.py` | Gradients of one matrix read |

The saved models were trained with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0 on a CPU. Training again with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 gave the same chosen epochs and error counts.
