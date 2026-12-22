## Author record

Author's own checks, 22 December 2026. Not an independent review.

**What was built.** `src/learn/data/topics/gen-metrics.jsx` (11 numbered sections, 7 labs, 4
drawings, a score table, 7 practice problems); `src/learn/components/lesson-labs/gen-metrics-reading-flow/`
(GmShared.jsx and the CSS are adapted copies of the latent diffusion lesson's primitives);
`src/learn/data/gen-metrics-models.js` (live lab models); `public/learn-code/gen-metrics/` (12
Python files, outputs, saved results, README, data notes); one manifest entry. No shared component,
CSS, catalogue or ledger file was edited.

**Programs.** Run here on the CPU with Hugging Face offline flags: Python 3.12.8, NumPy 2.4.4,
SciPy 1.16.2, scikit-learn 1.7.2, PyTorch 2.6.0. Nothing was installed or downloaded. Every program
ran twice; the text outputs and every JSON and NPZ file were the same both times. Later edits, each followed by a rerun:
a heading in `sample_count.py`; the images `report.py` shows; the histogram bins `copies.py` saves,
now 0 to 0.48 so no distance is clipped; and one-decimal scores in `clip-scores.json`, because
the lab had shown 22.9 where the output prints 23.0. The printed numbers did not change. One rerun of
`clip_score.py` died without an error message while the machine was out of memory; the next one
finished with the same text. The ten outputs on the page equal their
`*.py.stdout.txt` files. `library_check.py` reproduces KID, the Fréchet distance and coverage with
scikit-learn and NumPy to six decimals. The torchmetrics program on the page was not run, and says so.

**Practice.** Problem 6 was run in a scratch copy. The other answers were checked with Python.
Every numeric answer was searched for in the rendered text, drawings and outputs outside
the practice section, and problem 5's in every state of the votes lab: no leak.

**Known limits.** Inception weights are absent, so a digit classifier stands in for them, and no
number on the page is an FID. CLIP is run on single images only. The Radford 2021 figure (400 million
pairs) was not reopened. The Heusel paper was read only in its first 100,000 characters.

**Browser.** The final build was checked in Edge at 390, 768 and 1280 px, each with a 16 px and a
32 px default font. Seven labs, 329 states in all, were swept at each of the six settings: no overlapping,
crossed, clipped or missing labels, no page overflow, no scrolling or broken math, no console errors.
The largest distance from a control to a changed part is 616 px (gm-balls, 390/32), under one
screen. The sweep also lists the four boxes in the CLIP drawing that sit behind their own labels; these are
intended. Every drawing and lab was looked at in screenshots at 390/32, 768/32 and 1280/16, plus twelve
or more changed lab states at 390/32 and 1280/16. `npm run check:content` passed; it covers articles, not lessons.

## Closure

22 December 2026, independent reviewer, round 1. Verdict: **not accepted; six blocking defects**, all in wording or in the section 10 range. Build checked: dist-review312, started 21:41:48; every topic source is older. All 41 SHA-256 hashes in the ledger proposal match.

### Blocking

1. **Section 10, `report.py`, `ReportTable`: the bold rule flags real data.** The text says a set inside the range of 20 real draws cannot be told from real data, and bold marks values outside it. The copier is itself a random draw of 540 real training digits, yet its Inception Score (9.53) and precision (0.974) are bold. That contradicts section 6 ("a perfect thief gets a perfect mark"), and nothing on the page explains it. In 400 further real training draws, 49% fell outside a 20-draw range on at least one of the five bolded range scores (IS alone: 30%). The range is also not neutral for IS: the reader was trained on these digits, and the held-out digits score 9.38, below the "real" 9.56 to 9.68. Fix: use many more draws (a few hundred) with a stated range; update the table, caption, bullets and the report's ranges; say that a value just outside is weak evidence when several scores are read; say that the reader has seen the digits in the range. research.md says the last point is in `data-provenance.md`; it is not.
2. **Sections 6 and 10: the VAE's result in the wider copy search is left out.** `copies.py` prints 0.115 for the VAE in the last column, against 0.050 for held-out digits and 0.061 for latent diffusion. By the section's own rule ("more than that means...") this needs comment. The prose skips it, and the model report gives only 5.9% and 4.8% and then says moved and blurred copies "were searched for as well". Splitting the search shows that the excess comes only from the blurred bank (0.115; moved only: 0.048). Fix: state 6.1% and 11.5% in the report, and explain in section 6 that smooth VAE images lie close to blurred digits, so this count alone does not show copying.
3. **Section 7, "It ignores small words": the numbers shown say the opposite.** "A photo of a cat" scores 28.6 and "a photo with no cat" 23.1, below even "a photo of a dog" (23.3). Beating the coffee caption does not show that "no" was ignored. A matched pair, run here with the same code, gives "a photo with a cat" 24.2, "a photo with no cat" 23.1, "a photo without a cat" 23.8. Fix: add a matched caption to the program and lab, rerun, and say that "no" lowers the score only slightly; or drop the bullet and change "four different ways".
4. **Section 4, KID: "no KID starts high at 50 images and falls" is false in the output shown.** "Drops 8 and 9" goes 108, 84, 79, 71, 73. Fix: say there is no common drift, and that this fall is within the noise of ten draws (sd 80 per draw, about 25 for the mean).
5. **Section 4, "first rule: compare scores only at the same number of images": the cited paper says this is not enough.** Chong and Forsyth state in the abstract that the effect cannot be fixed by evaluating at a fixed number of samples, because the bias depends on the generator. The page gives that dependence but not the consequence. Fix: say that equal numbers are necessary but not sufficient, and that close generators need the extrapolation. Adjust the section 4 check answer to match.
6. **Opening and section 1: "Published scores use the Inception-v3 network" is too general.** It holds for IS, FID and KID. The precision and recall paper uses VGG-16 features (second fully connected layer). Fix: limit the sentence to IS, FID and KID, and name VGG-16 in section 5.

### Minor

- Section 3 or 4: Heusel et al. compute the real statistics from the training images. The page defines the reference as images the generator was not trained on; say that published FIDs often use the training set, which favours a copier even more.
- Practice 4, Y: "as with strong guidance" does not fit the lesson's own run, where scale 8 gives precision 0.217 and recall 0.963. Say moderate guidance, or truncation.
- Section 7: "agreement and similarity pull against each other" holds from scale 1 to 3 only; from 0 to 1 both improve, and at 8 both are worse. Put the range in the bold sentence.
- CLIP drawing: nothing connects the encoders to the two arrows, and "two arrows of length 1" is missing in the wide layout.
- No drawing shows image, reader, then probabilities or features, the path every score but CLIP and the copy check uses.
- Section 7: Hessel et al. put "A photo depicts" before each caption; the program does not. One clause would do.

### The two source questions

- **400 million pairs: confirmed** in the abstract of Radford et al. (2021).
- **Rest of Heusel et al.: read** for every mention of FID (experiments and appendix A1). It agrees with the lesson: last pooling layer, 50,000 generated images, FID rising with noise, blur, swirl and contamination. It adds the training-set reference above. The authors' repository does say that small samples underestimate the FID, as the references note.

### Checked and clean

- Formulas for IS, FID, KID, precision, recall, density, coverage and CLIP score; expected coverage 1 - 1/2^k (Naeem, Lemma 2). Figures from Barratt, Hessel, Carlini, Yuksekgonul, Ghosh (counting: 22 points), Parmar (4.34 and 4.36), Kynkäänniemi 2023, Jayasumana, Stein and Otani match the papers.
- Ten programs rerun, `clip_score.py` included and offline: text output identical to the files and to the page; `report.json` and `sample-count.json` agree to 1e-7. `make_samples.py` was not rerun.
- All numeric practice answers recomputed, including problem 6. A search for the main answers in the rendered text, and a check of the votes lab's reach, found no leak.
- Seven labs, 261 single-control states at each of 390/32, 768/32, 1280/32 and 1280/16: no overlapping, clipped or small labels, no page overflow, no console errors. Largest control gap 616 px. Drawings were looked at in the three sizes 390/32, 768/32 and 1280/16, with 19 extreme states at 390/32 and 1280/16. Only code blocks scroll sideways (shared issue).
- Internal links and their section anchors resolve. No wording assumes a position in a module. CSS braces balance.

### Not covered

390 and 768 px with a 16 px font; the full grid of control combinations; line-over-label crossings by script (judged by eye); external links. The KID and the precision and recall papers were checked through page summaries, Stein et al. through a summary of its first half. torchmetrics is not installed, so that listing was not run.

Evidence: scratchpad `closure/gm1/` (`chk.py`, `rng.py`, `neg.py`, `sweep.cjs`, `ext.cjs`, `links.cjs`, `sw-*.json`, `s-*.png`, `me-*.png`).

## Corrections

22 December 2026, author, after round 1. All six blocking findings were checked and are right. No heading
or anchor changed.

1. **Section 10 range.** `report.py` now uses 400 draws and prints the lowest and highest value. The
   copier lies inside the range on every score. The table, caption, bullets, model report, README and
   `data-provenance.md` use the new range. The text says that a real draw lands outside about once in
   200 for any one score, that reading several scores makes this likelier, and that the reader was trained
   on the digits in the range (held-out digits: Inception Score 9.38, below all 400 draws). Consequence:
   the latent diffusion model's precision (0.950) and Fréchet distance (0.81) are now inside the range;
   its recall (0.931) and Inception Score (8.62) are not. The closing paragraph was changed to match.
2. **VAE in the wider copy search.** Section 6 and the model report now give all three figures from
   `copies.py`: VAE 11.5%, latent diffusion 6.1%, held-out digits 5.0%. The program prints the search in
   three steps, so the excess can be seen to come from the blurred images. It also prints a control:
   5.6% of VAE images lie below the line from 540 blurred held-out digits, which the VAE never saw, and 4.9%
   (mean of 50 draws) from 540 blurred training digits. So the excess is smoothness, not copying.
3. **"No" in captions.** "a photo with a cat" was added to the program and to the lab for both cat
   images: 24.2 against 23.1 for "a photo with no cat". The bullet now says that the true caption is ahead
   and that "no" costs only 1.1 points.
4. **KID.** The false sentence is replaced: no shared drift, and the fall of "drops 8 and 9" from 108 to 73 is
   within the noise of ten draws (about 25 for the mean at 50 images).
5. **Equal image counts.** Stated as necessary but not sufficient, with extrapolation for close scores;
   the check answer says the same.
6. **Inception-v3.** Limited to the Inception Score, FID and KID in the opening and section 1; VGG-16 is
   named in section 5.

**Minor points, all done.** Training images as the FID reference (section 3); practice 4, Y (moderate guidance or
truncation); the guidance range in the bold sentence of section 7; the CLIP drawing shows each
encoder's coloured arrow and "two arrows of length 1" at every width; a drawing in section 1 shows image,
reader, then probabilities or features; the "A photo depicts" prefix.

**Checks after the edits.** `report.py`, `copies.py` and `clip_score.py` were rerun; the scores that were
printed before are unchanged. All ten outputs on the page equal their files. New build, checked at 390,
768 and 1280 px with 16 and 32 px fonts: seven labs swept at all six settings, no overlapping, crossed or
clipped labels, no page overflow, no console errors; largest control gap 616 px. The sweep lists only the
boxes behind their own labels in the CLIP and reader drawings. The changed drawings, the CLIP lab and the
score table were looked at. The leak search was repeated with every program loaded: the same two unrelated
values (0.125, 1.32) and nothing else.

## Closure recheck (round 2)

22 December 2026, independent reviewer. Verdict: **ACCEPT**. Build checked: dist-review314, started 22:58:41; no topic source is newer. All 41 ledger hashes match.

**The six blocking items are closed.**

1. Section 10 range: `report.py` rerun, same text; `report.json` agrees to 1e-9. The copier is inside the 400-draw range on every score. Latent diffusion is inside on Fréchet distance and precision, outside on Inception Score and recall, as the page says. "About once in 200" is right: a further draw is a new lowest or highest value with chance 2/401. The bullets agree with the bold cells, and both cautions are on the page.
2. VAE copy search: 6.1%, 11.5% and 5.0% are in section 6 and in the model report. The control holds up: over 200 other draws of 540 blurred training digits the share is 4.8% (sd 0.9 points), and the held-out 5.6% is within one sd. The VAE is no closer to blurred digits it was trained on, so "smoothness, not copying" is a fair reading.
3. "No" in captions: the matched pair 24.2 and 23.1 is in the program, output and lab; 1.1 and 5.3 points are right. `clip_score.py` rerun, same text and same saved scores.
4. KID drift: the new sentences match the output.
5. Equal image counts: necessary but not sufficient, in the text and in the check answer, as in Chong and Forsyth.
6. Inception-v3 is limited to Inception Score, FID and KID; VGG-16 is named for precision and recall.

**Paper facts.** VGG-16 features, Heusel et al. using all training images for the real statistics, and 400 million pairs are worded as the sources have them. "A photo depicts" is correct as the prefix Hessel et al. put before captions (they call it their standard).

**Round 1 minors** are all done. The reader drawing and the CLIP drawing are clear at 390/32, 768/32 and 1280/16, with no label on a line.

**Regressions: none found.** 261 single-control lab states at each of those three settings: no overlapping, clipped or small labels, no page overflow, no console errors; largest control gap 616 px. All ten outputs on the page equal their files. `copies.py` rerun, same text and same JSON.

**Minor, not blocking**

- Section 1: "every score below first passes each image through a trained classifier" is not true of the copy check (pixels) or the CLIP score. "Most scores below" would do.
- Section 10: latent diffusion's Inception Score (8.62) is also below the real range, but the model report and its closing paragraph mention only recall. One clause would complete it.

**Not covered:** 1280/32 and the 16 px font at 390 and 768 px on this build; programs whose files did not change since round 1 were not rerun.

Evidence: scratchpad `closure/gm1/r2/`, `closure/gm1/r2m-*.png`, `closure/gm1/lc2/gen-metrics/v.py`.

## Corrections after round 2 (coordinator)

- Section 1: "every score below" is now "most scores below", since the copy check uses pixels and the CLIP score its own encoders.
- Section 10: the closing paragraph now also says that latent diffusion's Inception Score (8.62) is below the range for real data.
