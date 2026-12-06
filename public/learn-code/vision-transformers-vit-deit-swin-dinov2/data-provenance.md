# The digit images and how the models were trained

## The images

The images come from **Optical Recognition of Handwritten Digits** by E. Alpaydin and C. Kaynak (1998), UCI Machine Learning Repository, [DOI 10.24432/C50P49](https://doi.org/10.24432/C50P49), licence CC BY 4.0. The files `optdigits.tra`, `optdigits.tes` and `optdigits.names` are unmodified copies.

Each digit was scanned as a 32×32 black-and-white image. Every cell of the 8×8 version counts the marked pixels in one 4×4 block, so it is a whole number from 0 to 16. The programs divide it by 16.

- `optdigits.tra`: 3,823 images from 30 writers.
- `optdigits.tes`: 1,797 images from 13 other writers.
- No image appears twice, within a file or across the two.
- The files do not say who wrote which image.

## How the images were used

For each digit, 120 images from `optdigits.tra` train the models and 30 others decide when to stop. They are chosen by NumPy's `default_rng(173)`. The other 2,323 images are not used. All of `optdigits.tes` is used once, for the final scores.

## The three models

| Model | Parts | Parameters |
| --- | --- | ---: |
| Small CNN | two 3×3 convolutions with 12 and 24 channels, pooling, a 32-wide layer, a classifier | 15,386 |
| Plain ViT | 2×2 patches, width 32, two blocks, four heads, feed-forward width 64, a CLS classifier | 18,218 |
| ViT with DIST | the plain ViT plus a DIST token and a second classifier | 18,612 |

Each is trained for 600 updates of AdamW: learning rate 0.002, weight decay 0.01, 128 images per update, drawn with seed 301. There is no augmentation and no learning-rate schedule. Every 50 updates the 300 validation images are scored, and the weights with the lowest cross-entropy are kept.

The CNN starts from seed 211 and the plain ViT from seed 223. The ViT with DIST starts from the same weights as the plain ViT. Half of its loss compares CLS with the true label. The other half compares DIST with the class chosen by the trained CNN. At prediction time the two score vectors are averaged.

## Results

| Model | Kept update | Test, correct of 1,797 | Test cross-entropy |
| --- | ---: | ---: | ---: |
| Small CNN | 550 | 1,723 | 0.13587 |
| Plain ViT | 350 | 1,630 | 0.38152 |
| ViT with DIST | 600 | 1,658 | 0.30758 |

These come from one run with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0 (CPU), scikit-learn 1.9.1 and one CPU thread. `study-results.json` and `vision-models.json` hold that run's scores and trained weights.

Other versions can give other numbers. A run with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2 gave the same CNN and plain ViT, but the ViT with DIST stopped at update 300 with 1,651 correct and a cross-entropy of 0.28955.

Running `vision-study.py` replaces both result files. Keep a copy if you want to compare.

## Programs

| File | What it does |
| --- | --- |
| `vision-mechanisms.py` | patches, shifted windows, merging, position resizing, DINO loss; writes `mechanism-results.json` |
| `vision_library_bridge.py` | the same Swin operations in torchvision |
| `vision-objectives.py` | DINO, Gram, KoLeo and balancing losses, checked against PyTorch |
| `vision-study.py` | trains the three models |
| `check-saved-model.py` | reloads the trained models and repeats the pixel and patch edits |
| `dense-feature-head.py` | one linear head applied to every patch feature |
| `inspect-pretrained-features.py` | DINOv2 features from your own images; needs a local checkpoint |
