# ConvNeXt lesson: data and calculation provenance

This file describes where the lesson's digit data come from, how the training/development split is made, what the masked-reconstruction programme does, and which software versions produced the saved results. The lesson includes no pretrained download, GPU benchmark or ImageNet reproduction.

## Dataset, licence and split

**Optical Recognition of Handwritten Digits**, E. Alpaydin and C. Kaynak (1998), [UCI dataset page](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49), distributed under CC BY 4.0. Keep this attribution, the licence and the transformation notice below when you reuse the file.

`digits-400.csv` is the same subset used by the Landmark Architectures and Depthwise Convolution lessons. It takes the first 40 occurrences of each class 0–9 from scikit-learn's 1,797-row `load_digits` source and concatenates them by class. `source_id` is the one-based row in that source; `digit` is the label; `pixel_0` … `pixel_63` are row-major 8 × 8 intensities from 0 to 16. The scikit-learn source derives from the UCI optical-digits test file; this teaching subset is not the original benchmark protocol and is not MNIST. CSV SHA-256: `a5b50ff0418e2b470140153a399c9200b2bba68468232507fd393ba89c4fc672` (61,444 bytes).

Before fitting, `masked-reconstruction.py` checks for 400 unique IDs and 400 distinct complete pixel vectors. Writer and session identifiers are not available. This rules out exact duplicate images but does not establish independent writers, independence of related images or representativeness for any deployment.

Pixels are scaled by the fixed bound, pixel/16, with no fitted statistic. A stratified `train_test_split(test_size=0.3, random_state=22)` gives 280 training and 120 development images, 28 and 12 per class. The full source IDs and development labels are listed in `calculated-inputs.json`. No development image enters unlabeled pretraining or the probe's preprocessing or fitting. The development comparisons are exploratory; there is no untouched final test and no benchmark-score claim.

## The masked-reconstruction programme

The saved results came from `masked-reconstruction.py` run with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1 on one CPU thread. It trains six fits: seeds 1, 2 and 3, each with GRN absent and present, each for 600 full-batch AdamW updates with learning rate 0.002 and weight decay 0.01 on all parameters (other optimizer settings at their defaults). Within a seed, the two fits start from identical shared tensors and see the same mask sequence (mask generator seed 100 + seed). GRN's additional parameters start at zero without random draws.

Input shape N × 1 × 8 × 8. A binary visibility map of shape N × 1 × 4 × 4 selects 6 of 16 patches using `rand`/`argsort`; each cell is repeated into a 2 × 2 pixel patch. Stem: convolution 1 → 12 channels, kernel 2, stride 2, then channel LayerNorm (ε = 10⁻⁶) and masking. Two encoder blocks each apply: masked input, depthwise 3 × 3 convolution (padding 1, bias), mask, channel LayerNorm, linear 12 → 48, GELU, mask, optional dense per-image GRN over 48 channels, linear 48 → 12, residual addition, mask. A learned mask token fills inactive positions before one unmasked decoder block of the same small shape without GRN, followed by a 1 × 1 head 12 → 4 and PixelShuffle(2). Without GRN the model has 4,216 parameters; with GRN, 4,408. Neither uses LayerScale, BatchNorm, DropPath or augmentation.

This small dense-masked, single-stage model is not a reproduction of ConvNeXt V1, V2 or FCMAE. It uses 8 × 8 inputs, 2 × 2 mask patches, 62.5% hidden, 3 × 3 depthwise filters, width 12, two encoder blocks, raw scaled-pixel masked MSE, 600 updates, weight decay on all parameters and a frozen linear probe. The paper uses 32 × 32 input patches, 60% masking, a full hierarchy, a sparse encoder or a carefully masked dense alternative, patch-normalized targets and large-scale end-to-end fine-tuning. No large-scale result is inferred from this experiment.

Masked MSE averages the 40 hidden pixels of each image. For fixed comparisons the programme draws 4 evaluation masks for all 400 images with generator seed 999 before fitting, then splits those masks with the images. It evaluates at updates 0, 1, 100, 300 and 600 in evaluation mode without gradients; evaluation makes no updates, and there is no early stopping or checkpoint selection. All-visible masks are used only for feature extraction, where masked MSE is not computed.

Baseline: the training mean image, repeated for every development image and scored on the same 4 masks per image, has masked MSE 0.07191353291273117. A raw-pixel `StandardScaler` + `LogisticRegression(C=1, max_iter=2000)`, fitted only on training data, gets 280/280 training and 118/120 development images correct, with development cross-entropy 0.11575614885911213.

After pretraining, the clean (all-visible) encoder features flatten to 12 × 4 × 4 = 192 values. With the encoder frozen, the same scaler and logistic regression are fitted on training labels. All six probes get 280/280 training images correct. Final development results:

| Seed | GRN | Masked MSE | Probe correct / 120 | Probe CE | Mean channel cosine distance |
|---|---|---|---|---|---|
| 1 | absent | 0.05218800529837608 | 115 | 0.12741687893867493 | 0.4602116346359253 |
| 1 | present | 0.052313175052404404 | 116 | 0.12661418318748474 | 0.462142676115036 |
| 2 | absent | 0.05233616381883621 | 115 | 0.10647080838680267 | 0.49012789130210876 |
| 2 | present | 0.05190592259168625 | 116 | 0.10867030173540115 | 0.4849971830844879 |
| 3 | absent | 0.05167049169540405 | 115 | 0.11663336306810379 | 0.4854612350463867 |
| 3 | present | 0.051488105207681656 | 116 | 0.11455272138118744 | 0.48374950885772705 |

The feature diagnostic reads the clean-image final encoder expansion before GRN. Within each image it compares the spatial vectors of the channels, counts channels with norm below 10⁻⁸ separately as near-zero, and averages (1 − cos)/2 over the remaining distinct pairs. Every near-zero fraction is 0. This is neither the paper's visualized dead-channel count nor a supervised quality measure, and GRN does not raise the measured diversity in every seed.

`saved-models.json` holds the metrics, predictions and training traces, the training mean image, both complete seed-1 models, and the first two development examples (source 251, digit 4; source 40, digit 9) with their inputs, masks, reconstructions and individual MSE. These are simply the first two development rows; they were not chosen for their errors. The browser display clips colour to [0, 1]; clipping does not change the reconstruction loss.

## Scalar-loop checks

`scalar-loop-checks.py` imports the small model without training it and recomputes its predictions with NumPy: explicit cross-correlation loops in HWC layout, LayerNorm, exact-erf GELU from SciPy, GRN, masks, linear projections and PixelShuffle. All four saved examples agree with PyTorch float32 and with the stored reconstructions within 3.20736 × 10⁻⁷. The published `scalar-loop-check-results.json` was written by running it with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and PyTorch 2.6.0+cu124. Other versions can differ in the last floating-point digits (around 10⁻¹⁶).

It also performs three interventions on every saved example: setting the first hidden pixel (0, 0) from 0 to 1 leaves every prediction exactly the same but changes the hidden-pixel loss; setting the first visible pixel (0, 2) to 1 − its value changes the prediction; swapping the first hidden patch with the first visible patch (row-major order) keeps 6 visible patches and changes the prediction. Hidden-pixel invariance shows which information is available to the model; it says nothing about accuracy.

The same programme checks the lesson's constructed examples (these are calculations, not measurements):

- GRN maps A = [3, 4] and B = [0, 12] with γ = [0.5, −0.5] and β = 0: lengths 5 and 12, mean 8.5. Zero γ and β give the identity, and an all-zero input gives zero.
- At γ = β = 0 with loss ½ΣY²: γ gradients [14.70588062284, 203.2940937301], β gradients [7, 12], input gradient equal to the input. The largest central-difference error is 6.29207 × 10⁻¹⁰.
- Normalization axes: [1, 3] and [101, 103] compare channel LayerNorm with one group over the whole specimen; a three-channel case [1, 3, 7] / [101, 103, 107] adds an edit 101 → 105 and a +10 shift of one location (maximum change 0).
- A 3 × 3 convolution, a 1 × 1 convolution and an identity branch with fixed BatchNorm statistics fold into the stored kernel and bias with maximum error 2.84217 × 10⁻¹⁴. Applying ReLU inside the branches (with the second branch's input negated) instead changes the output by up to 23.44987925.

## Architecture programme

`convnext-blocks.py` contains the complete V1/V2 block and hierarchy code with ChannelNorm, DropPath, GRN, initialization, stage outputs and a classification head. It checks shapes and parameter counts for five V1 configurations and the corresponding V2 constructions using meta tensors, and runs a real 2 × 96 × 3 × 3 forward and backward pass for both block versions with finite input gradients. Its V2 "Small" and "XLarge" are generic constructed topologies, not claims about officially named variants. Block at C = 96: V1 has 79,296 parameters and V2 has 79,968. Tiny's expected number of kept residual contributions is 17.10000038 in float32, while every branch is still computed.

Meta tensors do not allocate real weights or run large inference, so no accuracy or timing is inferred from them. Convolution/linear MAC counts exclude normalization, activation, bias, residual and memory costs; equal V1 and V2 MAC counts do not mean equal runtimes.
