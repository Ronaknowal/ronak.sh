# About the handwritten digit data

## Source and licence

The images come from the dataset *Optical Recognition of Handwritten Digits* by E. Alpaydin and C. Kaynak, Bogazici University, 1998.

- Dataset page: https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits
- Licence: Creative Commons Attribution 4.0, https://creativecommons.org/licenses/by/4.0/

You may share and change the data if you credit the authors. The three data files here are exact copies:

| File | Content | SHA-256 |
| --- | --- | --- |
| `optdigits.tra` | 3,823 training images from 30 writers | `e1b683cc211604fe8fd8c4417e6a69f31380e0c61d4af22e93cc21e9257ffedd` |
| `optdigits.tes` | 1,797 test images from 13 other writers | `6ebb3d2fee246a4e99363262ddf8a00a3c41bee6014c373ed9d9216ba7f651b8` |
| `optdigits.names` | The authors' description of the data | `3e82f7202d72a2b7dbdbc324c8c90fe8853164f5d6ab978a071357ad3de89f02` |

## What one row means

Each row has 64 counts and then the digit, 0 to 9. A scanned digit had 32 × 32 black or white pixels. It was cut into blocks of 4 × 4 pixels, and each count says how many pixels of one block were on. So every count lies between 0 and 16. The first eight counts are the top row of the image.

The files do not say who wrote which image.

## How the lesson uses the images

`digit_memory.py` picks images for each digit separately, with the random seed 113:

| Role | Images | Use |
| --- | --- | --- |
| Memory | 200 | Stored with their labels. Every read looks only at these. |
| Fitting | 800 | Their labels train the matrix. |
| Validation | 300 | Their labels choose β and the number of training steps. |
| Test | 1,797 | Their labels are used only to count errors. |

The other 2,523 training images are not used. All 5,620 images are different from each other. An image is named by its line number in its own file, starting at 1. `digit-results.json` lists the images of every role.

## The models

Counts are divided by 16 before use.

- **Raw pixels.** Images are scaled to length 1 and compared with a dot product. The candidates for β were 4, 16, 64 and 256. The validation images chose 64.
- **Learned matrix.** A 16 × 64 matrix is trained with Adam for 100 steps, with learning rate 0.005 and β = 16. There are two runs, with seeds 17 and 41. The validation images chose step 100 for the first run and step 25 for the second.

For the occluded images, columns 4 and 5 are set to 0. No model was trained on such images. The errors are our own measurements, not results published by the authors of the data.

## Files

- `digit_memory.py` trains and tests the models. It writes `digit-results.json` and `digit-memory-fits.npz`.
- `associative_memory.py` computes the small examples. It writes `mechanism-results.json`.
- `digit-bank.json` and the three `model-….json` files hold the images and matrices that the page shows.
