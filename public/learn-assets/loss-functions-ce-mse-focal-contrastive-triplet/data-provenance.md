# Handwriting data and experiment run

Source: UCI **Optical Recognition of Handwritten Digits**, E. Alpaydin and C. Kaynak (1998), DOI [10.24432/C50P49](https://doi.org/10.24432/C50P49), [dataset page](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits). UCI distributes it under CC BY 4.0; attribution must accompany redistributed rows. This is not MNIST.

`digits-400.csv` is an extract of scikit-learn's `load_digits`, which is a 1,797-row copy of the UCI test partition. It keeps the first 40 occurrences of each digit 0–9, ordered by digit, giving 400 rows. `source_id` is the one-based row in that 1,797-row copy; `pixel_0` through `pixel_63` are the row-major 8 × 8 pixel values, integers from 0 to 16; `digit` is the label. No pixels are synthesized and no examples come from elsewhere. The program reads the file locally and downloads nothing at run time.

CSV SHA-256: a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672.

`loss-experiments.py` defines the binary target `digit == 9` and splits the rows 70/30, stratified on digit with seed 22, into 280 training and 120 validation rows; it stores both lists of source IDs. These UCI test rows are re-split for a small development experiment, so the results are not an official UCI test score or a writer-independent estimate, and there is no untouched final test.

The run in `loss-experiments-output.txt` used Python 3.12.14, NumPy 2.3.5, scikit-learn 1.9.1 and torch 2.14.0+cpu with one torch thread: nine 400-update CPU fits (seeds 1, 2 and 3 for each of three objectives, the same `nn.Linear(64, 1)` starting weights for every objective within a seed, Adam at learning rate .03). A rerun with Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2 and torch 2.6.0 printed the same nine lines. The program writes validation probabilities and metrics to `calculated-inputs.json`. Raw training objectives have different formulas and do not rank the models. No model was selected from these runs, and no timing claim is made.

The `mechanisms` section of `calculated-inputs.json` holds constructed mathematical examples, separate from the digit rows: focal values and derivatives, triplet distances and mining, candidate probabilities and losses, the collapsed squared-triplet derivative and closed-form regression minima.
