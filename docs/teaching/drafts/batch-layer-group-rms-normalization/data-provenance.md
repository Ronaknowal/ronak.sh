# Where the data comes from and what the outputs show

`digits-400.csv` contains real samples from the UCI Optical Recognition of Handwritten Digits dataset: E. Alpaydin and C. Kaynak (1998), DOI [10.24432/C50P49](https://doi.org/10.24432/C50P49), [UCI source](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), licensed CC BY 4.0. Keep this attribution when you redistribute rows. This is not MNIST.

The rows come from scikit-learn's `load_digits`, the 1,797-row copy of UCI's historical test partition: the first 40 rows of each digit 0–9, grouped by digit. `source_id` is the one-based row number in that copy; `pixel_0` to `pixel_63` are the 8 × 8 pixel intensities, row by row, as integers from 0 to 16; `digit` is the class. The Perceptrons lesson uses the same file (SHA-256 a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672).

`normalization-experiments.py` splits these 400 specimens into 280 training and 120 validation rows, stratified by digit with seed 22, and divides the pixels by 16. The file it writes beside itself, `calculated-inputs.json`, lists every source ID in each split together with the full training histories. This is neither UCI's official test protocol nor a writer-independent benchmark, and no untouched final test set is used.

The twelve training runs combine seeds 1, 2 and 3 with no normalization, BatchNorm, LayerNorm and RMSNorm in a 64 → 32 → normalization → tanh → 10 network: epsilon 1e-5, identity initial scale and shift, PyTorch's default Linear initialization, plain SGD with learning rate 0.1, 50 epochs, batches of 28, and shuffle seed 1000 + model seed. Within each seed the four variants share their initial weights and example order. No variant was tuned separately.

The output shown in the lesson, `normalization-experiments-output.txt`, is the program's complete printed output from one run with Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2 and PyTorch 2.6.0 (CUDA 12.4 build, run on the CPU with one thread). Losses and correct counts at epochs 0, 1, 5, 20 and 50 are measured in evaluation mode. Another PyTorch version or CPU can change the last digits of these losses. The run does not record individual predictions or timings, and it does not rank architectures in general.

The mechanism checks at the top of the output use small constructed arrays, not handwriting activations: the 2 × 4 × 1 × 2 tensor holding 1 to 16, five two-feature tokens, BatchNorm's running-statistics update, comparisons with PyTorch's modules in float64, and one learned scale-and-shift update.
