# Data used by the model-merging programmes

## Handwritten digits (merge_study.py, lora_merge.py)

- Source: `sklearn.datasets.load_digits`, which ships inside scikit-learn (version 1.7.2 here).
  It is the test part of the UCI "Optical Recognition of Handwritten Digits" data:
  1,797 grey images of 8 × 8 pixels with values 0–16, labels 0–9.
- No two images in the set are identical.
- Split: the images are shuffled once with NumPy seed 0 and divided by image into
  60% training (1,078), 20% validation (359) and 20% test (360).
- Domains: each image appears in three versions, upright, rotated 90° anticlockwise
  and inverted (16 minus each pixel). All three versions of an image belong to the same
  split, so no test or validation image is ever trained on in any version.
  `check_disjoint` in `digits_tasks.py` asserts this, and also that no image repeats
  within a validation or test set.
- The base network is trained on all upright training images plus the first 32 rotated
  and the last 32 inverted training images. Fine-tune A uses the rotated training images,
  fine-tune B the inverted ones.

## AG News headlines (make_twins.py, gpt2_merge.py)

- Source: the `fancyzhx/ag_news` dataset on the Hugging Face Hub, read from the local
  cache as Parquet files. Each row is a news headline with its description and a topic
  label (0 World, 1 Sports, 2 Business, 3 Sci/Tech).
- `make_twins.py` fine-tunes on the first 480 sports rows of the training split.
- `gpt2_merge.py` uses, per topic, the first 960 distinct training rows for fine-tuning,
  the first 150 distinct test-split rows for choosing merge settings (validation), and
  the next 300 distinct test-split rows for the reported scores. It asserts that these
  three sets do not overlap.

## Pretrained weights

- `gpt2` (124 million parameters) from the Hugging Face cache, used by `make_twins.py`,
  `check_lineage.py` and `gpt2_merge.py`. `bert-base-uncased` from the cache appears as
  an example of an incompatible checkpoint.
