# Architecture investigation: data, versions and limits

This file describes the data behind the lesson's small architecture comparison, how the program uses it, which software versions produced the numbers on the page, and what those numbers do and do not show.

## Dataset and transformation

The source dataset is **Optical Recognition of Handwritten Digits**, E. Alpaydin and C. Kaynak, 1998, [UCI record](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49). The UCI record distributes it under **CC BY 4.0**. Keep the attribution and this transformation notice when redistributing the subset.

`digits-400.csv` holds the first 40 occurrences of each digit 0–9 in scikit-learn's `load_digits`, concatenated by label. Scikit-learn's 1,797-row copy comes from the historical UCI optical-digit test partition; it is not MNIST.

Columns: `source_id` is the one-based row in that scikit-learn copy; `pixel_0` … `pixel_63` are row-major 8 × 8 integer intensities from 0 to 16; `digit` is the label 0–9. The CSV is 61,444 bytes with SHA-256 `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672`.

The 400 rows have 400 distinct source IDs and 400 distinct pixel vectors, so no exact duplicate image crosses the split. The rows carry no writer identities: distinct images do not prove distinct writers or rule out related handwriting. The question the experiment can answer is recognition of held-out images from this corpus, not reliability for new writers or a deployment.

Pixels are divided by the known intensity bound 16. A stratified `train_test_split` on row indices with `test_size=0.3` and `random_state=22` gives 280 training and 120 development rows; the full source-ID lists are in `calculated-inputs.json`. No learned transform uses development rows. This is a teaching split inside a historical benchmark subset, not the benchmark's own train/test protocol, and there is no untouched final test.

## Training protocol

`architecture-experiments.py` runs 12 CPU fits: seeds 1, 2 and 3 for each of the bodies plain, residual, parallel and inverted-with-gate. The numbers on the page come from Python 3.12.8, PyTorch 2.6.0 (the 2.6.0+cu124 build, run on the CPU), NumPy 2.4.4 and scikit-learn 1.7.2 with one PyTorch thread. The program needs no GPU, no pretrained download and no image folder.

Every model has the same frame: a stem (3 × 3 convolution 1 → 12, padding 1, ReLU, 2 × 2 max pool), a body that maps 12 × 4 × 4 to 12 × 4 × 4, a tail (3 × 3 convolution 12 → 16, padding 1, ReLU, 2 × 2 max pool), a spatial mean and a linear layer 16 → 10. Within a seed the stem, tail and head start from identical tensors in all four models, and plain and residual also share their initial branch weights, so the skip addition is their only forward-rule difference. The other bodies change topology, nonlinearity, parameter count and operators together.

- Plain and residual: two 12 → 12 3 × 3 convolutions with padding 1 and a ReLU between them; the final ReLU acts on the branch alone (plain) or on branch + input (residual).
- Parallel: four branches with 3 output channels each (1 × 1; 1 × 1 → ReLU → 3 × 3; 1 × 1 → ReLU → 5 × 5; 3 × 3 max pool with stride 1 → 1 × 1), concatenated, then ReLU.
- Inverted with gate: 1 × 1 expansion 12 → 36 with SiLU, 3 × 3 depthwise with SiLU, a gate (mean of each channel → linear 36 → 9 → ReLU → linear 9 → 36 → sigmoid) that multiplies the maps, a linear 1 × 1 projection 36 → 12, and addition of the input.

These bodies have no BatchNorm; they are small teaching constructions, not reproductions of the named benchmark architectures.

Training uses Adam with learning rate 0.003 for 400 full-batch updates, with no weight decay, dropout, augmentation, early stopping or checkpoint selection. Training and development cross-entropy and correct counts are measured in evaluation mode without gradients at updates 0, 1, 25, 100, 200 and 400. All 12 final models classify all 280 training images correctly. The page reports every seed rather than a favourable one.

## Results

Parameters: plain and residual 4,650; parallel 2,502; inverted with gate 3,999. Counted convolution/linear multiply-accumulates per image: 76,192, 76,192, 41,920 and 54,376. The count multiplies each Conv2d or Linear output element by the number of terms in one weight row or filter. It leaves out activations, bias additions, pooling, the residual addition and the gate's map multiplication, so it is not a runtime ranking.

Final development correct (of 120) and cross-entropy:

| Seed | Plain | Residual | Parallel | Inverted with gate |
|---|---|---|---|---|
| 1 | 116 / 0.1180 | 112 / 0.2065 | 119 / 0.0367 | 116 / 0.1971 |
| 2 | 115 / 0.2325 | 115 / 0.2074 | 117 / 0.1056 | 112 / 0.3331 |
| 3 | 112 / 0.3061 | 114 / 0.3737 | 115 / 0.2091 | 117 / 0.0928 |

Rerunning the program with other library versions can change low-order digits.

## Saved feature maps

The saved-observation file that §9 of the lesson loads keeps, for each seed-1 model, two development images: source 251 (a 4, classified correctly by all four models) and that model's first misclassified development image (plain: source 97, an 8 predicted as 5; residual: 104, a 3 predicted as 7; parallel: 379, an 8 predicted as 5; inverted with gate: 310, an 8 predicted as 0). The second image was chosen to show a failure; it is not a representative sample.

For each of these images the file holds the scaled 8 × 8 input, the 16 final 2 × 2 feature maps, the 10 logits, the 10 probabilities and all 10 class activation maps, plus each model's 10 × 16 head weights and 10 biases. In float32, mean(class map) + bias and the head applied to the averaged features differ by at most 5.72 × 10⁻⁶ across these cases: rounding in two evaluation orders of one algebraic identity.

The trained backbones are not saved. The file supports the head, feature and class-map calculations on the page; it cannot run an edited image, give other seeds' feature maps, or show that a filter picture explains every activation. To obtain new fitted outputs, run the program.

## Named-family builders

`landmark_builders.py` builds LeNet (a modern variant), AlexNet, VGG-16, ResNet-18 and EfficientNet-B0 from ordinary PyTorch layers. With PyTorch 2.14.0+cpu and Torchvision 0.29.0+cpu, `--compare` for ResNet-18, EfficientNet-B0, VGG-16 and AlexNet, each run separately on the CPU, matched the Torchvision model at maximum absolute logit difference 0 after copying all component state. With PyTorch 2.6 and Torchvision 0.21, ResNet-18 and EfficientNet-B0 also match at difference 0, and `--family vgg16` prints `vgg16 138357544 (1, 1000)`. These comparisons use matched random weights; they check the computation, not training quality. LeNet has no Torchvision counterpart. The VGG and AlexNet comparisons allocate two full models, so run them one at a time.

The reusable mobile block rejects drop probabilities outside 0–1 and handles probability 1 without dividing by zero. The default EfficientNet-B0 drop schedule stays below 1.

## Limits

The pretrained ResNet-18 photograph example needs a local photograph and downloads weights, so the page shows no output for it. Nothing here measures hardware speed, reproduces full ImageNet training, or ranks architecture families in general. The browser performs only small arithmetic and reads the saved observations; it does not train these networks.
