# Notes about the data and the programs

## Where the digits come from

`digits-400.csv` holds 400 handwritten digits: the first 40 examples of each digit from 0 to 9 in the copy that comes with scikit-learn. Each row has the row number in that copy, 64 pixel values from 0 to 16, and the digit.

The images come from [Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits) by E. Alpaydin and C. Kaynak (1998), UCI Machine Learning Repository, DOI 10.24432/C50P49, licence CC BY 4.0. The [scikit-learn page](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html) describes the 8 × 8 images. This is a small part of the whole dataset, so the results here are not benchmark results.

## From an image to two numbers

Each half of an image has 32 pixels, and the largest possible sum is 32 × 16 = 512. The two numbers are the ink of the left half and the ink of the right half, each divided by 512. Neither the training nor the split uses the digit itself.

Some images give the same two numbers. There are 394 different pairs. The program shuffles these pairs with the fixed seed 91 and divides them 60 / 20 / 20, so equal images always stay together. This gives 241 images for fitting, 79 for development and 80 for assessment. The file does not say who wrote a digit, so one writer can occur in more than one part.

## How the models were trained

`critic-regularization-study.py` trains nine pairs of networks: three methods with three seeds each.

- Generator: widths 2, 24, 24, 2; ReLU, then a sigmoid at the end; 722 numbers to learn.
- Critic: widths 2, 24, 24, 1; leaky ReLU with slope 0.2; 697 numbers to learn.
- Methods: clipping all critic weights at 0.1; a gradient penalty with strength 10; spectral normalization with one power round per read of the weight.
- Training: 600 generator updates with three critic updates each, 64 examples per update, Adam with rate 0.001 and betas 0 and 0.9.

For one seed, all three methods start from the same random numbers and see the same examples. No setting was chosen with the assessment images, and all nine results are reported.

The published numbers come from Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1 and PyTorch 2.14.0 on one processor thread. Other versions give different scores. With PyTorch 2.6.0, for example, the gradient penalty with seed 47 ends at 0.149657 instead of 0.318414. The order of the conclusions is the same: spectral normalization is the best of the three methods, and resampling the recorded pairs is better still.

## How closeness is measured

Every generator receives the same 256 random inputs. Its outputs and the recorded pairs are projected onto 64 directions, and the Wasserstein distance along each direction is averaged. This is not the exact distance in two dimensions, and it is not the FID score. For comparison, 256 recorded fitting pairs drawn at random reach 0.006794 on the fitting images, 0.009954 on the development images and 0.010039 on the assessment images.

## Files

- `digits-400.csv`: the images.
- `critic-regularization-study.py`: the training program. It writes `calculated-inputs.json`.
- `calculated-inputs.json`: all results and the final weights of the nine pairs. It does not contain the state of the optimizer, so training cannot continue from it.
- `sensitivity-calculations.py`: the small examples of the lesson. It also runs the saved networks again with NumPy; the largest difference from the PyTorch outputs is about 0.0000001. It does not train anything. It writes `sensitivity-results.json`.
