# Training plan, fixed 23 December 2026 before any training

**Data.** `scenes.py` as published, 128 × 128. Tuning set: seed 3, 1,000 scenes. Final training sets: seeds 11, 12, 13, 1,000 scenes each. Validation: seed 2, 200 scenes. Test: seed 7, 500 scenes, drawn by the program in advance, not looked at, and scored once after the learning rates are fixed. Large pictures for the tile example: seed 9, 40 scenes of 384 × 384 with 18 to 30 objects, scored once with one finished network. Visible pieces under 30 pixels are ignored (class 255).

**Network and training.** `label_pixels.py` as published: five widths 16, 32, 48, 64, 96, total shrink 16, batch 16, 1,500 steps, AdamW, one-cycle schedule, quarter turns and mirror images. All runs on the same graphics card.

**Arms** (same network, same number of parameters):

1. `skips`: skips, cross-entropy
2. `zeros`: zeros in place of the skips, cross-entropy
3. `mix`: skips, cross-entropy + Dice (sum of p below the line, sums over the batch, smoothing 1)

**Learning rate.** 0.003 and 0.01, one run each per arm on the tuning set with starting seed 0. The higher mean mask IoU on validation wins. Six trainings. The first one is also the pilot: if it takes over 5 minutes, or its validation mean mask IoU is below 0.5, the settings may be changed once, for all arms, and the page will say so.

**Final runs.** Run k = 1, 2, 3 uses training set 10 + k and starting seed k, shared by all arms. Nine trainings, 15 in all.

**Main outcomes on the test set.** `skips` against `zeros`: mean boundary IoU, band 2 pixels. `skips` against `mix`: spoon mask IoU. Everything else is described only: mask IoU per class, mean over the three things, boundary IoU per class.

**Scores.** Pixels are added per class over the whole test set, divided, then averaged over the classes. The picture's own border is not an outline. Ignored pixels count nowhere.

**Interval.** The difference between two arms is averaged over the three pairs of runs; test scenes are resampled 2,000 times, the same scenes for both arms. The three differences are listed separately. If the interval includes zero, or the three runs disagree in sign, the page says that no difference was found.

**Baselines on the same test set.** Always "table"; tree classifiers fitted on the tuning set that see position, colour and position, a 7 × 7 patch, and colour relative to the picture's middle and border plus position.

**Also computed, without training.** Objects read as connected pieces of the true and of the predicted class maps, at three rates of placing objects beside each other (none, half, all).
