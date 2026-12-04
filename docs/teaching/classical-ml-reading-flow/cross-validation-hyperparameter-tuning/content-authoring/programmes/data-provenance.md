# The Penguins data

`penguins.csv` is the Palmer Penguins dataset from the [palmerpenguins project](https://allisonhorst.github.io/palmerpenguins/) by Allison Horst, Alison Hill and Kristen Gorman, released under CC0. The measurements were collected at Palmer Station, Antarctica, by Dr Kristen Gorman and colleagues. The file was downloaded from <https://raw.githubusercontent.com/allisonhorst/palmerpenguins/main/inst/extdata/penguins.csv> and has all 344 rows in their original order.

The researchers collected these measurements to study the birds, not to build a species classifier; the classification task is our teaching use of their data.

## How the lesson uses it

- **Inputs:** bill length and depth (mm), flipper length (mm), body mass (g) and recorded sex.
- **Target:** species (Adelie, Chinstrap or Gentoo).
- **Not used as inputs:** island, year and the row's position in the file.
- **Missing values:** each numeric measurement is missing in two rows and sex in eleven. These rows stay in the data; each training fold fills its own gaps.

The experiment uses three outer stratified folds (shuffled, seed 41) of 115, 115 and 114 rows, and three inner stratified folds (shuffled, seed 73) inside each outer training set. The six candidates cross k = 3, 5, 11 with StandardScaler and RobustScaler; equal scores go to the first candidate in that order. The outer folds choose 11/Standard, 3/Standard and 3/Robust and score 114/115, 114/115 and 112/114, so 340/344 = 0.9883720930 pooled and 0.9883549453 as an equal-fold mean. Training-majority baselines score 51, 51 and 50. Selection on all 344 rows chooses 3/Standard with inner score 0.9913043478.

Shuffled row folds assess species prediction for birds like those in this file. They say nothing about a new island or a later season.
