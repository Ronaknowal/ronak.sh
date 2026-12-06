# Where the movement data comes from

## Source

The lesson uses **Libras Movement**, a set of hand movements from Brazilian Sign Language. It was made by Daniel Baptista Dias, Sarajane Marques Peres and Helton Hideraldo Bíscaro.

Cite it as: Dias, D., Peres, S., & Bíscaro, H. (2009). Libras Movement. UCI Machine Learning Repository. [doi.org/10.24432/C5GC82](https://doi.org/10.24432/C5GC82)

The [dataset page](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement) gives the licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The two files here are exact copies:

| File | What it holds | SHA-256 |
|---|---|---|
| `movement_libras.data` | 360 movements | `97ebdaa6a9b28ab4a2cdd84b14f19a95a7456a46137c362b65a0669eca3c3c4d` |
| `movement_libras.names` | the authors' description | `1b0702f0b664c84e66a908f07a967e56f18aea2b8a85d40f44a0d1cc2fd18c35` |

Each row has 45 hand positions (x and y, between 0 and 1, with y measured from the top) and the number of one of 15 movements. A video of about seven seconds was reduced to these 45 positions. The rows do not say which of the four performers made the movement.

## How the rows are split

1. Thirty rows are exact copies of other rows. The program keeps the first copy of each, which leaves 330 movements.
2. Within each of the 15 classes the rows are shuffled with NumPy's generator, seed 73.
3. Two thirds go to training and the last four to testing. The rest are for validation: 220, 50 and 60 movements in total.

The test shows how a model does on new recordings. It cannot show how it does on a new person.

## What the models do with them

A model sees positions 0–43 and forecasts positions 1–44, one step ahead each time. It never sees a later position. Inputs and targets are scaled with `2x − 1`; the errors in the lesson are converted back.

`forecast-study.py` trains the three models and writes three files:

- `forecast-study-results.json`: the split, the baselines and the error after every update
- `forecast-models.json`: the three trained models with two worked examples
- `random-feature-results.json`: the 24 random-feature runs on the dense model's first head

The files offered here come from Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on one CPU thread. Other versions can change the last digits.

Row 77 of the data file is the example movement. When the lesson or a program mirrors one of its points, the changed path is made up: nobody recorded what followed it.

## Files without movement data

`mechanism-calculations.py` computes the small examples of the lesson and writes `mechanism-results.json`. Its inputs are chosen by hand or drawn from a fixed seed.
