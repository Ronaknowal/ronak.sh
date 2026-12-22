# Representation Autoencoders (RAE) for Diffusion Latents: review record

## Author record

New lesson, revision 1, full mode, written 22–23 December 2026 under the lesson-authoring skill. This
is the author's own record; it is not an independent review.

**Scope.** The catalogue blueprint was the minimum; additions are listed in
[research.md](research.md). Shared files touched: one entry in `src/learn/data/lesson-manifest.json`.
Linked rather than taught again: latent diffusion, the DiT block, multiply-adds, flow matching,
guidance, FID, DINO. MAE and contrastive learning are taught in place, because no published lesson
covers them.

**Route.** An opening with both first stages, eleven sections, six practice tasks (four core, two
deeper) and the shared ending.

1. `1-what-a-reconstruction-latent-keeps-and-what-it-lacks`: NeighbourLab, `encoders.py`.
2. `2-encoders-that-learn-without-labels`: DINOv2, MAE, SigLIP2, the lesson's own encoder.
3. `3-freeze-the-encoder-train-a-decoder`: sizes, rFID and its limits.
4. `4-more-numbers-survive-more-noise`: NoiseLab, `noise_and_width.py`, `shift_bridge.py`.
5. `5-a-network-narrower-than-its-tokens`: WidthLab, `width_floor.py`.
6. `6-three-ways-around-a-narrow-network`: HeadFigure, prediction of clean tokens.
7. `7-a-decoder-for-latents-that-are-not-quite-right`: `noisy_decoder.py`.
8. `8-three-latents-one-kind-of-network`: `pick_rate.py`, `train_runs.py`, `stage_two.py`, CompareLab.
9. `9-what-the-paper-measured-and-under-which-conditions`: PaperLab.
10. `10-repa-bring-the-features-to-the-network-instead`: AlignFigure.
11. `11-deeper-when-the-plain-vae-is-still-the-better-choice`.

**Conventions.** t = 0 is clean data and t = 1 is noise, as in the RAE paper and diffusers, the
reverse of the flow matching lesson; section 4 says so. n is the numbers per token, m the numbers of
the whole latent, d the network's width.

**Points a reviewer should check.**
- Section 8 goes against the paper: the narrow reconstruction latent has the lowest Fréchet distances
  in every seed. The lesson says so, names conditions that differ, and says that none was tested.
- All runs share one set of encoders, trained once each. Three seeds vary only stage two.
- One learning rate for all networks, the largest of three tried with one separate seed; the lesson
  states that larger rates were not tried.
- Width 32 against width 64 also changes the cost. The narrow latent under the same cut is the
  control. The wide-head network is compared at 8% more multiply-adds, not at equal cost.
- The features encoder was trained on the same 1,257 images as stage two. It is a contrastive
  encoder, not DINO; the text says both.
- The eight digits of NeighbourLab are selected for disagreement; the text gives the rule and the
  counts over all 271 test digits.
- Section 5's floor is worded as a lower bound. The 0.034 left by the capped division is computed as
  (0.05 / 3)(1 + mean x²) for the digit used.
- Paper numbers were read through a fetching tool, not from the PDF. Table 8 was asked for twice.
- `AutoencoderRAE` code is shown as not run.

**Checks run on 23 December 2026.**
- Rendered at 390, 768 and 1280 px, each with 16 and 32 px default text (Edge): no page overflow, no
  scrolling equation, no broken word, no console error; 93 formulas without a lost command.
- Every lab state swept at 390/16, 390/32, 768/32 and 1280/16: 960 states each, no issue. The
  sweep found label line boxes that touched in three drawings at 768/32; line spacing was
  increased, and the drawings were rechecked at all six sizes on the final build. The labs were not
  swept again, because their code did not change after the sweep.
- Largest distance from a control to its lab's drawing or readout, 390 px with 32 px text: 668 px
  (limit 844).
- Seven output blocks equal the saved outputs byte for byte. Cross-lesson anchors resolve.
- `check:repository` and `check:content` pass; `vite build` exits with 0.

**Evidence.** Scratch folder `rae/`: `v-*.log`, `shots/`, `dev/` (trained networks, outputs), `dev2/`
(second run of `encoders.py`). It is temporary and not part of the repository.

## Closure (round 1, 23 December 2026)

Independent reviewer. Build started 02:49:42; every topic source is older. **Verdict: not accepted. Six
blocking defects, all in the text of `rae.jsx`. No drawing, lab, programme or layout defect blocks.**

### Blocking

1. **Section 8, "The decoders are not to blame for the gaps, since decoding the real latents gives only
   0.00 to 0.07."** The inference is invalid and contradicts section 7: the error on real latents does not
   show how a decoder treats imperfect drawn ones. Decoding the held-out latents plus noise of size 0.3
   gave reader distances of 0.51 (narrow), 0.09 (wide) and 0.65 (features), against 0.07, 0.00 and 0.02
   without noise. The decoders differ strongly in how much they magnify an error. Fix: say only that
   decoding real latents costs little, that a decoder may still magnify a drawn latent's errors, by a
   different amount for each latent, and that this was not separated.
2. **Section 8, encoder variation is not stated.** "In every seed", "no seeds overlap" and "training the
   encoder to recognise did not make its latent better" stand without saying that each latent comes from
   one trained encoder and one decoder. Section 1 and the data file say so; the place of the conclusion
   does not. Fix: say there that the seeds vary only the diffusion networks, so the ranking of the three
   latents holds for these three encoders, and word the features-against-wide conclusion to match.
3. **Section 4, "how strongly the numbers are related matters too"** is given as the reason why features
   stay easier to read than wide. It was not tested. The reader names digits, and the share of the
   latent's variance that lies between digits is 0.58 for features and 0.36 for wide, a more direct
   candidate. Fix: give no cause, or report that measurement and say the digits lie further apart.
4. **Section 9, "Speed of training".** 47 times and 16 times follow the wide-head results as if they were
   its speed-ups. The paper (end of section 4) states them for the plain DiT-XL on the RAE latent, "with
   same model size". Fix: attach them to that model.
5. **Sections 3 and 11, RAEv2.** 27.0 dB belongs to the sum of 23 layers and the guided FID of 1.06 to
   the sum of 7, whose PSNR is 22.6. At 23 layers unguided FID is 3.02 against 1.65 at 7. The lesson gives
   27.0 and 1.06 for one "improved version" and hides the trade-off. Fix: name both settings.
6. **Practice 3 is answered on the page.** The section 9 check uses almost the same claim (9.62 to 1.13)
   and its solution lists epochs, size, head, guidance method and label drawing. The practice solution
   itself leaves out label drawing, which its hint asks for: 8.61 was scored with random labels (8.54
   balanced, table 14) and 1.13 with balanced ones. Fix: give the practice a different comparison, or cut
   the list from the check, and complete the solution.

### Minor

- Section 9 says rivals were re-evaluated with balanced labels; the SiT row shown (8.61, 2.06) is still
  the random-label score. Balanced: 8.54, 1.95.
- `AutoencoderRAE` is in diffusers from 0.37.0, so "needs diffusers 0.39" is wrong. The calls, shapes,
  value range and checkpoint name match the current documentation.
- Section 1: wide minus narrow at five labels is 0.030, against spreads of 0.029 and 0.025, so "no larger
  than the spread" should be "about the size of the spread".
- Section 8: the learning rate was checked for four networks. Say that the head, clean-target, aligned and
  narrow width-32 networks took it over. Say also that the digit classifier was trained on the same
  1,257 images.
- Section 6: the 8.62 and 96.53 of Li and He are guided scores; say so.
- Section 11: Scale-RAE tested 0.5, 2.4 and 3.1 billion weights; "below about a billion" is one point.
- The vertical axes of the noise, reading and width drawings have no visible name.
- HeadFigure leaves out the noise level and class that enter the body (only the alternative text has them).
- Section 8 calls its result "the opposite of the paper's headline" before section 9 gives that headline.
- Practice 5 (a) and (c) lie close to section 11's cases.
- Practice 6: `stage_two.py` stops if any run is missing; say that all runs must exist first.
- The blueprint asks for training curves and a loss curve. The lesson has only the paper's scores at
  several epochs. Add one, or record the reason in research.md.

### Checked

- **RAE paper** (arXiv HTML v1, the only version): tables 1 to 6, 8, 10, 11 and 14 to 17, Theorem 1 with
  its proof, sections 4.2, 4.3 and 5.1, appendices C to G and I. Numbers agree except as listed.
- **Other papers** (arXiv HTML): the quoted REPA, VA-VAE, JiT, Scale-RAE, RAEv2 and FlatDINO numbers were
  found in their texts. Also read: the RAE repository's configuration (4,096 and 196,608; widths; depths).
- **Derivations**: the shift is exact in the one-bit case; the floor (n - d)/n; the 0.034 left by the
  capped division (0.0336). Practice 1 to 4 recomputed; practice 6 agrees with the author's saved scores.
- **Cost**: 772,096 / 716,800 = 1.077, so 8% is right; 715,776 / 1,081,344 is two thirds.
- **The score**: the reader is a classifier trained on the training digits. The order narrow, wide,
  features is the same on pixels, so it does not rest on that reader.
- **Reruns** with the author's saved weights: `stage_two.py`, `noise_and_width.py`, `noisy_decoder.py`
  and `shift_bridge.py` give the shown output, apart from line endings. `width_floor.py` was stopped by my
  time limit; the 20 lines it had printed agree. All seven output blocks equal the saved outputs.
- **Hashes**: all 30 in the ledger proposal agree.
- **Links**: the 12 distinct links to sections of other lessons land on existing anchors. The vision
  transformer lesson's section 6 teaches the student, the teacher, the collapse guards and the hidden patches.
- **Browser** (Edge): 390, 768 and 1280 px with 32 px text, 390 and 1280 px with 16 px. No page
  overflow, console error, failed request or KaTeX error; only programme code scrolls. Largest gap from a
  control to its drawing 575 px. 960 lab states each at 390/32, 768/32 and 1280/16: no label issue.
  Drawings and labs looked at in 390/32, 768/32 and 1280/16.

### Not covered

- Training was not repeated: `encoders.py`, `pick_rate.py`, `train_runs.py`. The last four lines of
  `width_floor.py` were not reproduced.
- Papers were read as HTML, not PDF: the PDFs of the RAE and REPA papers exceeded the fetch tool's limit.
  The DINOv2, MAE and Esser papers were not opened.
- The diffusers snippet was not run. Pictures at 1280/32 and 390/16 were taken but not looked at.

Evidence: scratch folder `closure/rae320/` (`look-*.txt`, `sweep-*.txt`, `shots/`, `pages/`, `*.out`,
`run/dec.py`, `run/zz.py`). It is temporary.

## Corrections (after closure round 1, 23 December 2026)

By the author; not an independent review. No finding is contested. Headings and anchors are unchanged. No
network was trained again.

### Blocking

1. **Decoders.** The sentence is gone. Section 8 says that decoding real latents costs little and that the
   decoders' share of the gaps was not separated. New program `decoder_test.py`, shown with its output: noise
   of 0, 0.1, 0.2 and 0.3 on held-out latents, three noise draws. At 0.3 the reader distance is 0.57 narrow,
   0.09 wide, 0.64 features. The text adds that this noise is not a diffusion network's error, whose size was
   not measured.
2. **One encoder each.** Section 8 says that each latent rests on one encoder and one decoder, that the seeds
   vary only the diffusion networks, and that the ranking is of these three encoders with their decoders.
3. **Section 4.** The cause is removed; the text says that what else decides readability was not tested.
4. **47 and 16 times** now belong to the plain DiT-XL on the RAE latent, without the wide head.
5. **RAEv2.** Section 11 names both settings (7 layers: guided 1.06, 22.6 decibels; 23 layers: 27.0 decibels,
   guided 1.25, unguided 3.02 against 1.65). Section 3 names the 23 layers and points to section 11. The
   numbers were read again in the paper's HTML, appendix included.
6. **Practice 3** is a new comparison (2.16 against 7.90 at 80 epochs, both unguided) and asks for the closest
   control. Its solution covers the weights, the head, label drawing and what FID ratios mean.

### Minor

- Section 9: SiT's 8.61 and 2.06 are named as random-label scores, with 8.54 and 1.95 beside them. Added from
  the same table: with random labels REPA-E leads the RAE when guided, 1.26 against 1.28.
- diffusers 0.37.0 (the import was found in that version's source). Section 1: "about the size of the
  spread". Section 6: both scores "with guidance". Section 11: Scale-RAE's three sizes.
- Section 8: which networks took the learning rate over; the reader's training images; the reference to the
  paper's headline before section 9 is gone.
- The noise, reading and width drawings name their vertical axes. HeadFigure shows the noise level and class.
- Practice 5 (a) and (c) are new cases. Practice 6 says that all runs must exist, or `RUNS` be cut to three.
- Training curves: no loss history was saved; the reason is in research.md.
- Also softened, found while checking: "fit easily" as a cause for the narrow latent at width 32, and two
  uses of "clearer" that only meant "read more often by the classifier".

### Checked after the edits

Build exit 0. All eight shown outputs equal the saved files. 960 lab states and all drawings without a label
issue at 390/16, 390/32, 768/32 and 1280/16; text check at six sizes: no page overflow, no errors. Largest
control distance at 390/32: 668 px. The four changed drawings were looked at in 390/32, 768/32 and 1280/16.
Practice answers searched for in the lesson, the programs and their outputs. `check:content` and
`check:repository` pass, and every linked section anchor is still in its lesson.

## Closure recheck (round 2, 23 December 2026)

Independent reviewer. Build started 03:45:34; the latest topic source is from 03:23:31. **Verdict: ACCEPT.**

**Listed items, all closed.**
1. Decoders: `decoder_test.py` rerun with the author's saved weights gives the shown output exactly. The
   text claims only that the decoders react differently, that this noise is not a diffusion network's error,
   and that their share of the gaps is unknown. That is what the test supports.
2. One encoder each: section 8 limits the ranking to these three encoders with their decoders.
3. Section 4 names no cause.
4. The 47 and 16 times belong to the plain DiT-XL, with 2.39 after 720 epochs, as in the paper.
5. RAEv2 (arXiv HTML, tables 4, 13 and 16): 7 layers 22.57 dB, 1.06 guided, 1.65 unguided; 23 layers
   27.03 dB, 1.25 and 3.02 (3.01 in tables 4 and 16). The lesson agrees.
6. Practice 3 has a new comparison. Its numbers are right (7.90 / 2.16 = 3.7; 7.90 - 4.28 = 3.62), the
   solution is complete, and the reasoning is not given elsewhere in the lesson.

**Minors closed.** SiT's two label settings; 1.26 against 1.28 with random labels (RAE table 14); diffusers
0.37.0; the spread; the networks that took the learning rate over; the reader's training images; "with
guidance" for Li and He; the Scale-RAE sizes; the axis names; HeadFigure; practice 5 and 6.

**Training curves.** The reason in research.md is acceptable. No loss history was saved, and velocity losses
of different latents have different targets and cannot be compared. The final losses against the floor and
the paper's FID at several epochs serve the learning goal.

**Regressions: none found.** All 32 hashes agree and all eight output blocks equal the saved files. Edge at
390, 768 and 1280 px with 32 px text, 390 and 1280 px with 16 px: no page overflow, console error, failed
request or KaTeX error. 960 lab states each at 390/32, 768/32 and 1280/16 without a label issue. Largest gap
from a control to its drawing 575 px. The 12 links to sections of other lessons land. The four changed
drawings were looked at in 390/32, 768/32 and 1280/16.

**Remaining minor, does not block.** HeadFigure shows the noise level entering only the body. In the paper
the head is given it too: v = H(x_t | z_t, t).

**Not covered.** No training was repeated, the diffusers snippet was not run, and pictures at 1280/32 and
390/16 were not looked at.

## Corrections after round 2 (coordinator)

- Section 6, HeadFigure: a sentence under the drawing, and its alt text, now say that the noise level also reaches the head directly (as in the paper and in `rae_core.py`).
