# Plan for the test pictures

Written by the lesson's author. Each part was fixed before the pictures it describes were drawn.
Seeds given to `make_set` decide every object, pose and surface patch, and test pictures use the third part of each surface photograph.

## Part 1: surface and stamp (fixed 23 December 2026, 21:02)

- **Augmentation:** chosen on 800 validation pictures with training set A, five seeds: "mirror, mild crop, colour" (0.887). It has the highest mean. "Upside down" and "severe crop" are not clearly different from it (intervals include zero) and are not simpler.
- **Surface test.** Mugs and tumblers. Training: 40 objects of each kind, 4 pictures each, 100 passes. *Tied:* 38 of 40 mugs on brick, 38 of 40 tumblers on gravel. *Mixed:* half and half. Same objects, poses and noise in both. Set A uses seed 111, set B seed 112.
- **Test pictures:** 60 objects of each kind, 3 pictures each, seed 311: on their usual surface, on the other one, and the usual surface with no object.
- **Measure:** share correct, mean of the two kinds. For empty surfaces: share answered with the kind that usually stood there.
- **Stamp:** a light label in the top left corner of the pictures of 38 of 40 training bottles, 30 passes. Test: 20 objects of each of five kinds, 2 pictures each, seed 321, all plain and all stamped. Measure: share correct, and share of the other four kinds called "bottle".
- **Runs:** training seeds 0, 1, 2 with set A and with set B. All six values are reported, whatever they are.
- **Colour histogram** with logistic regression on the same surface pictures, as a check whether a weak model notices the tie.

## Part 2: the main test (fixed 23 December 2026, 23:29)

- **Test pictures:** `make_set("test", 60, 4, 301)`: 60 objects of each of five kinds, 4 pictures each, 1,200 in all. No earlier run has drawn them. Pilots during the design used an older drawing program and other test pictures, and none of their numbers is used.
- **Training:** sets A (seed 101) and B (seed 102), 40 objects of each kind, 8 pictures each. Five training seeds, 0 to 4, on both. All runs of a comparison on one graphics card.
- **Models and settings**
  - always the commonest kind; colour histogram and 16 x 16 pixels, each with logistic regression (C = 0.01) and nearest neighbour (1 neighbour), settings fixed beforehand and not tuned; all four are reported
  - small network: 30 passes, 750 steps of 64 pictures, AdamW, highest rate 0.003; with "no change" and with "mirror, mild crop, colour"
  - probe on CLIP ViT-B/32 features: C = 0.001, the smallest C within one picture of the best on validation (0.914)
  - fine-tuned last two blocks: new last layer, rate 0.001, 5 passes. It had the highest validation mean over seeds 0 to 2 (0.921). It is also the largest rate tried, so a better one may lie beyond it.
- **Main measure:** share of pictures named correctly, mean over seeds.
- **Comparisons,** each on the same pictures: chosen changes minus no change; probe minus small network with chosen changes; fine-tuned minus probe. The last one also on blur 1, noise 1 and dark 1.
- **Interval:** 95%, 4,000 draws. Objects are drawn again within each kind, with all their pictures, and training seeds are drawn again too. Sets A and B are reported side by side, not pooled.
- **Tie rule:** if the interval includes zero in either set, the page says that no clear difference was found, and names the simpler model.
- **Changed pictures:** blur 1.2 and 2.4 pixels; noise 0.12 and 0.25; brightness times 0.35 and 0.18.
- **Confidence:** largest softmax share after one temperature, fitted on clean validation pictures, for each network.
- **Handle groups** for mugs: under 1, 1 to 3, 3 to 5, over 5 pixels beyond the body; tumblers beside them. Reported: share called "mug".
- **Number of objects:** probe with 2, 5, 10, 20 and 40 objects of each kind, and 400 pictures from 10 or from 40 objects of each kind; five draws.
- **Error pictures shown:** the ten wrong answers of the probe (set A) with the highest confidence, whatever they show.
- Everything is reported as it comes out, including a choice that loses. Every score of every picture is kept in `final.npz`.
- First 40 or so characters of the SHA-256 of the programs:
  - `shelf.py` 272513ba231cf6a257b4b38efb33f36ce83e7c59945f9
  - `network.py` 47396385d1f8ffe22f99ae62b6a2ba84c57b226bd2d
  - `features.py` 491ea7d066437dd3c9a86423a6deef6223cea07632
  - `probe.py` 9224496211bcfc47a021b18c6cc148877641241354ac6
  - `finetune.py` 3b57e4ad0185f6838088944f48ab40cabef985ec6d
  - `final_test.py` 72afb30256c8f676c73266a2c862a8f0026c725f
  - `choices.py` e09e0635e7db191d3b5738c311c30f92ab547e160d7
  - `split.py` cb17217ca4ba3ecbc2c74750e47bb1c5a21d090e3140b

Part 2 is complete.
