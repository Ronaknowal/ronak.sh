# Where pictures and numbers come from

- **Pictures.** Every scene is drawn by `scenes.py` from fixed random seeds: three colored shapes in three of four corners of a grey square. No photograph is used in this lesson, and no person is shown.
- **What the generator builds in.** Three objects per scene, so a system that knows which colors are there but not whose is right in one of three color questions; the same holds for places. Six shapes and six colors, so guessing gives one in six. "Is there a ...?" is yes in half of the cases. Every pair of color and shape occurs in training; only the arrangements are new.
- **Splits.** 8,000 training, 1,000 validation and 2,000 test scenes. No arrangement (corners, shapes, colors) occurs in two of them.
- **Models.** `openai/clip-vit-base-patch32` and `gpt2`, both unchanged, from a local copy. No SigLIP, BLIP-2 or Flamingo model was run; numbers about them come from their papers.
- **Captions in `score_words.py`.** The references were written by our program. The comparison of wordings follows from them.
- **Published numbers** were read in the papers linked in the lesson, on 24 December 2026.

## Conditions of the main run

- **Trainings.** Three inputs (pooled, patches, averaged patches), 2,000 steps of 64 examples: 16 color, 16 place, 16 presence, 16 captions. Final weights only.
- **Learning rate.** Two values were tried for each input, 0.001 and 0.003, on random start 0 only. The better mean of the three kinds on the 1,000 validation scenes won. So every choice is an end of its list: 0.001 for patches (88 against 85) and averaged patches (58 against 54), 0.003 for pooled (66 against 63). For averaged patches this difference is smaller than that between its starts at one rate (52 to 58). A longer list could help any of the three.
- **Schedule.** 100 steps of warm-up, then the rate falls to zero at step 2,000. A flat loss at the end therefore does not show that nothing more could be learned.
- **Loss at the end** (mean of the last 100 steps, starts 0, 1, 2): averaged 1.02, 1.00, 0.99; pooled 0.63, 0.65, 0.60; patches 0.25, 0.18, 0.20.
- **Memory.** The first pilot, with all 64 examples at once, ran out of graphics memory. All inputs then used two halves of 32 per step, whose gradients are added.
- **Test.** 2,000 scenes, scored once for each chosen bridge. Two things were added after these scores were known: the split of the place questions by a neighbouring shape (`summarise.py`, last part), and the outline rule (`giveaways.py`, last part), which a review asked for. Its measurements and its penalty were chosen on validation; the chosen penalty, C = 10,000, is the end of its list of three.
- **Intervals** are resamples of the test scenes with the three trainings held fixed. They do not cover other trainings; the numbers for each start are printed beside them.
- **Probe.** One set of weights per wording, about 4,000 training answers each for color, 6,000 for place, 8,000 for presence. The bridge saw about 5,300, 8,000 and 5,300, with repeats, and had one map for everything.

## What was run in the published form

The programs were renamed, reformatted and made to work without a graphics card after the main run; the calculations were not changed. In the published form these ran completely: `pair_loss.py`, `score_words.py`, `small_bridge.py`, `giveaways.py`, `summarise.py`. `train_bridge.py` and `evaluate_bridge.py` ran on a cut-down copy, `reader.py` on 150 scenes without the solved examples, with the same answers as before. `clip_features.py` and `probe.py` were only compiled in this form.
