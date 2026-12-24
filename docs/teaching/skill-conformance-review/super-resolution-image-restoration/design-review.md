# Super-Resolution & Image Restoration: design review record

## Design review (23 December 2026)

Independent review of `research.md`, revision 1. **Verdict: CHANGES REQUIRED** (10 items). The question, the ladder up to section 7 and the honest framing are strong. The main fault is the projection result: it belongs to one update rule, not to projection as such.

**Opened.** Blau & Michaeli (arXiv 1711.06077), theorem 3 and its proof, as the canonical treatment; Wang, Yu & Zhang (DDNM, 2212.00490), algorithm 1, equations 12-14 and 17-18, through a page reader, about the first 100,000 of 137,000 characters; the update lines of the authors' released `svd_ddnm.py`; the NTIRE 2026 and 2603.05010 records; the SRGAN, SSIM and NTIRE texts in the author's folder at the cited places.
**Run** (scripts in the scratchpad, `nlpcv-rev/sr/`): the exact digit world, 20,000 cases per noise level; projection under three update rules on all 90 pictures; tables B (q = 2) and E again; the grid cost with the kernel held fixed; the inverted square at 25 places on coffee and 3 places on each photograph.
**Not checked.** Table A beyond the cubic and grid rows, q = 4 in table B, tables D (noisy cases), F and G, the lab timings, and every source marked "summary" except those named above. The photographs were not inspected for people; their licence notes were read.

### The author's four questions

1. **Word.** Use **consistent with the input** (short: consistent): put through the assumed damage, the restored picture lands within the noise of the input. **True to the scene** is the other claim. Do not use "faithful" for pictures; it keeps its Text Summarization meaning. Section 7 becomes "Real-looking or closest". Recorded in `nlpcv-terms.md`.
2. **Classical priors.** Teach the minimum, once, in section 10, where the lesson already uses a smoothness penalty: "a prior is what you assume before seeing the input; this one prefers small changes between neighbours". One sentence names sparse and total-variation priors. Link Regularization (L1, L2, Elastic Net, Dropout) for the idea of a penalty. No new topic is needed for this lesson.
3. **DDPM recall.** One sentence is not enough. Give three (a picture mixed with noise at a known level; a network's guess of the clean picture; a step to a lower level) and one small drawn row at four levels. Name DDPM as required for section 11, which stays a deeper branch.
4. **Section 13.** Short enough at one paragraph and the checklist. It may cite only papers read at the cited lines (item 8).

### Points settled

- **Twice the least error is exact, under conditions:** squared error; the draw comes from the true chances given the input; it is independent of the truth once the input is known; averaged over cases. Recomputed ratios at noise 0.10, 0.15, 0.20, 0.30: 2.01, 2.01, 2.00, 2.00. At 0.05 I got 1.77 and the author 2.01: wrong answers are so rare there that a simulation cannot show the ratio. Twice is the *most* that perfect realism need cost, not the price of every realistic method.
- **97%** reproduces as 98.0% of 3,460 or so wrong draws. It is nearly built in: the draws are made to fit the input, and the true picture itself passes 99%. A wrong digit picked at random passes only 9.6% at the same noise. Both numbers are needed.
- **90 pictures do not mislead** if the page says that the chances are exact because the world is closed, and carries no rate to photographs. The design already says this; keep it beside the first result.
- **+1.05 dB** (q = 2) reproduces. Per photograph it runs from +0.42 (temple) to +1.74 (tissue); standard deviation 0.43; 95% interval +0.77 to +1.34, resampling photographs.
- **Rocket (corrected after the first issue of this review):** do not show it. The scikit-image note says public domain, but its Flickr source page now states CC BY-NC 2.0. Numbers only, with that note; `nlpcv-terms.md` already lists it as not to ship.
- **Licences** otherwise match the docstrings. The flower's two credits really do conflict in scikit-learn's README, so numbers only is right.
- **The clock:** keep it, as one still with two sentences, in section 10. It is the only real damage on the page and shows a wrong assumed A without a score.
- **Adversarial part:** cut the training run; keep the idea and the published table.

### REQUIRED

1. **Correct the projection result (section 5 D, section 11, lab 4).** The trial follows the paper's printed algorithm 1 (equation 14) at 100 spaced steps. It is not the method as the authors ran it: their code keeps the network's own noise estimate and uses eta 0.85. With the same exact denoiser and the same projection, on all 90 noise-free inputs:

   | Update after projecting | Steps | Right digit | Exactly the right picture |
   | --- | --- | --- | --- |
   | printed equation 14 (author's) | 100 | 35% | 7% |
   | printed equation 14 | 1,000 | 33% | 7% |
   | released code's rule, eta 0.85 | 100 | 82% | 31% |
   | released code's rule, stretches walked five times | 100 | 87% | 41% |
   | ordinary DDIM step, eta 0.85 | 100 | 96% | 71% |

   The residual is 0 in every row. So the 26% may not be offered as a fault of DDNM or of projection. The lesson becomes better: *the check reads 0 for a method that is right 35% of the time and for one that is right 96% of the time.* Print this comparison from the published programme, name each rule, use noise-free inputs, and say that a world of 90 separate pictures is harsh. Do not test noisy inputs with the noise-free method. Drop "projection ... is often wrong; a model that sees J is not".
2. **State the conditions of the factor two** as above wherever it is used, and mark the 0.05 row as too rare to simulate, or give the exact value.
3. **Print the random-wrong-digit rate beside the 97%**, and say why the first is high.
4. **Grid cost: hold the kernel fixed.** The reference is Pillow's cubic (a = -0.5), but torch's `align_corners=True` uses a = -0.75. Against torch's own edge-grid result the cost is **0.93 dB** at q = 2 (0.27 to 2.64 by photograph) and **0.94 dB** at q = 4, not 0.69 and 0.82. It agrees with Digital Images in kind: that lesson names this third grid and gives no dB figure.
5. **SSIM: do not generalise the inverted square.** At 25 places on coffee it scored 0.937 to 0.996, so it does not always beat "+10" (0.979); on cat it scored 0.92 to 0.97 against 0.995. The cause is averaging: inside the square the local score is near 0 or negative, but the square covers little of the picture. Show the local map beside the mean, say the place was chosen, and claim only "a mean score can hide a small serious fault". State the version each time: 11 x 11 Gaussian window, sigma 1.5, K1 = 0.01, K2 = 0.03, range 255, luma, mean of the map. Say that the four-pixel example uses one plain window.
6. **One scoring rule, printed under every table:** luma V-code 0 to 255, results clipped, q pixels cut from each border, dB averaged over photographs, and the interval resampling photographs. Report the per-photograph range beside each mean gain.
7. **Runs.** Needed: R5; R3 rewritten as item 1; and R1 reduced to q = 2, clean damage, five folds, 3 seeds, compared with the one-layer upscaler photograph by photograph. Fix steps and settings in a dated file first and time one slice. Add the mixed-damage R1 only if time allows; without it, drop the sentence that a linear layer "cannot treat noise and edges differently" as a measured claim and give it as reasoning. R4 stays as a seconds-long check. **Cut R2.** The page must stand if R1 fails.
8. **Sources.** Open the cited lines of every "summary" row or drop the claim. In particular OSEDiff, ODTSR, 2512.07037, the fastMRI challenge, the court ruling and the scanner report. Efrat et al. was seen only through a search: open it or remove it. State the paper version for each dated claim.
9. **Core path and cuts.** Core: opening, 1-7, 9, 10, and a one-paragraph 13. Deeper: 8 and 11. Fold 12 into 5 as one paragraph with its drawing. Drawings: merge 1 with 2 and drop 9 (state the feature-loss idea in words with the published table): ten remain. Labs: 1, 2 and 3. Lab 4 becomes a still of draws with the table of item 1: its question has one fixed answer, and the simulation is costly in a page. Programmes: drop `small_network.py`'s tile and loss modes, and merge `scores.py` into `fair_baseline.py`: seven.
10. **People.** Invented detail is shown only on the drawn digits or a generated label. No face, number plate or scan, including in published figures. Describe the face and court cases in words, without names of the people pictured.

### Overlap

Digital Images keeps grids and averaging; GAN Variants keeps the grey mean and patch losses; Image & Video Editing keeps filling holes; Metrics for Generative Models keeps set measures. PSNR and SSIM are owned here. Text-to-Image owns products; Medical Imaging owns clinical use.

### Checked and sound

Hand numbers (3,600; 7,200; 3,024 for 70/30; 1.32 dB; SSIM 0.993, 0.061, 0.622); 14,400 when the wrong one is chosen; blends cost 1 + b squared; folds keep each photograph whole; every shrink averages; `I[::q]` appears only as a mistake; SRGAN's BSD100 row; NTIRE's 31 teams, 33.73 and 25.61 dB, and the same team first in both tracks; no prediction gates; practice does not repeat the body.

### Suggestions

- Let lab 1 and lab 2 share one picture, so that the average, the draw and their costs are seen on the same input.
- In section 3, use the 16-to-235 row (+1.32 dB with nothing changed) as the opening surprise.
