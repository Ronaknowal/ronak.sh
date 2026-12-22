# Latent Diffusion & Stable Diffusion: review record

## Author record

New lesson, revision 1, full mode, written 18–22 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed. I drafted one at the top of [research.md](research.md)
with the plan fields of `cross-domain-expansion.js`; no shared curriculum file was edited. Taught
here: why a diffusion model's cost follows the grid of its network (§1), the two stages and
L_LDM (§2), the KL-regularised first stage, f and c, the reconstruction ceiling and the noise
floor (§3), the scale factor and the SNR it fixes (§4), diffusion on latents and what latent noise
decodes to (§5), an equal-compute comparison of pixel, f = 4 and f = 8 models (§6),
cross-attention conditioning with a hand example and a trained stand-in (§7), Stable Diffusion v1
at scale and the diffusers mapping (§8), and limits and later systems (§9). Linked, not re-taught:
VAE §3, §7, §8 (encoder, digits model, β); DDPM §2, §6, §10; DDIM §4; score-SDE §4; autoencoder §1;
self-attention §2; cross-attention architectures §1; GAN fundamentals; vision–language models;
flow matching. Classifier-free guidance is linked by id without an anchor (in review). VQ-VAE,
hierarchical/conditional VAEs, DiT, RAE, controllable generation and evaluation metrics are
linked as planned, without anchors.

**Route.** Shared opening (summary, prerequisites, exploration, first-pass route), nine numbered
sections, practice (7 tasks: 5 core, 2 deeper) and the shared ending.

1. `1-what-one-network-call-costs` — CostFigure (four grids, multiply-adds per call).
2. `2-two-stages-compress-once-then-diffuse` — PipelineFigure (training and sampling paths with a
   real digit and its latent), L_LDM.
3. `3-stage-one-an-autoencoder-that-keeps-what-you-see` — KL-reg loss, `autoencoders.py` + output,
   AutoencoderLab (f × test digit).
4. `4-rescale-the-latents-before-adding-noise` — SNR equation, ScaleLab (live), `scale_factor.py`
   + output, diffusers' `scaling_factor`, a check question.
5. `5-diffusion-in-the-latent-space` — `ldm_core.py`, NoiseLab (live decoder in the browser).
6. `6-pixels-against-latents-at-equal-compute` — `latent_vs_pixel.py` + output, CompareLab (saved).
7. `7-conditioning-by-cross-attention` — equation, hand example, AttentionFigure (trained weights),
   `cross_attention.py` + output, AttentionLab (prompt form × digit × step).
8. `8-stable-diffusion-the-same-recipe-at-scale` — SdFigure (to scale), `diffusers_bridge.py` +
   output, a Stable Diffusion pipeline snippet labelled as not run (no weights here).
9. `9-deeper-what-limits-latent-diffusion-and-where-it-went`.

**Programmes and evidence.** `public/learn-code/latent-diffusion/`: `ldm_core.py`,
`ddpm_core.py` (byte copy of the DDPM lesson's), `autoencoders.py`, `scale_factor.py`,
`latent_vs_pixel.py`, `cross_attention.py`, `diffusers_bridge.py`; every shown output is the
verbatim stdout saved beside each programme as `*.py.stdout.txt` (Python 3.12.8, NumPy 2.4.4,
SciPy 1.16.2, PyTorch 2.6.0 CPU, scikit-learn 1.7.2, diffusers 0.35.2; `HF_HUB_OFFLINE=1`). No
download: diffusers models are built from configurations with random weights. `autoencoders.py`
was run twice with identical output. Saved results: `autoencoders.json` (+ `.pt`),
`compare.json`, `denoiser_f4.pt`, `conditional.json`. Nothing reused from earlier lessons' saved
models: none fits a convolutional latent experiment; the VAE lesson's split and the DDPM
lesson's `ddpm_core.py` are reused.

**Honesty points a reviewer should check.**
- §4: raw latents (sd 4.68) and unit latents tie (0.86 vs 0.87, overlapping sampling ranges);
  only the too-small version is worse (1.29). The page says so and explains it with the lab
  (a large scale moves the band later; a small one shrinks it), and attributes the general claim
  to the paper.
- §6: the f = 4 win at equal compute is far outside the measured noise (sampling ranges ≤ 0.32,
  second training seed 30.02 → 24.67 at the pixel model's 1,000 steps, 0.78 → 0.76 for f = 4).
  The 8,000 vs 16,000-step f = 4 results overlap and are reported as no measurable gain. At equal
  steps the pixel model can be ahead (2,000 steps: 4.02 vs 9.44); the page says so. The f = 8
  ceiling problem the paper saw does not appear at 8 × 8 and the page says that too. Wall-clock
  times are reported as varying and smaller than the count's ratio, with the reason.
- §7: attention weights at step 1000 favour filler words; the page explains why that is harmless
  and that weights are not influence.

**Checks run (scratchpad `ldm/`, build `dist-new-ldm` on port 7254).**
- `check-decode.mjs`: the browser decoder reproduces the saved reconstructions to 0.0006; the JS
  multiply-add count equals `ldm_core.multiply_adds` for all four grids.
- `sweep.cjs` at 390/32, 768/32 and 1280/16 (label size ≥ 12 px, labels inside drawings, no label
  overlaps, no stroke through a label, literal undefined/NaN/Infinity/null, page overflow) over
  every lab state as a grid: results below.
- `textcheck.cjs` at 390/32, 768/32, 1280/16 and 390/16: page overflow, scrolling displays,
  mid-word breaks, raw TeX, bare monospace, control-to-drawing gaps: results below.
- `leak.py`: practice answers against body, programmes, outputs and every lab value (see
  research.md).
- `node scripts/find-jsx-comma-text.mjs` on every new .jsx file: no findings.
- `npm run check:content`: result below.

**Results (final build, 22 December 2026).**
- Sweeps (`sweep-390-32.json`, `sweep-768-32.json`, `sweep-1280-16.json` in scratchpad `ldm/`):
  866 lab states per width (autoencoder 18, scale 30, noise 612, compare 6, attention 200); no
  label under 12 px, outside its drawing, overlapping another label or crossed by a stroke; no
  literal undefined/NaN/Infinity/null; no page overflow; no console error. Every drawing
  passes except the 19 weight cells of the attention figure (and the matching cells of the
  attention lab), whose numbers sit inside their own shaded cells by design.
- Text checks at 390/32, 768/32, 1280/32, 1280/16 and 390/16: page overflow 0, no scrolling
  display, no mid-word break (a long class name in prose was replaced by plain words where it
  could not fit a 390/32 column), no bare monospace. Largest control-to-target gap: 763 px
  (CompareLab, 390/32), under one 844 px screen; 522 px at 768/32; 138 px at 1280/16.
- Raw-TeX scan: the only hits are underscores in programme file names inside code headers.
- `check-decode.mjs`: decoder gap 0.0006; multiply-add counts equal.
- `leak.py`: no practice answer in body, source, programmes or outputs (see research.md).
- `npm run check:content`: passed. `find-jsx-comma-text.mjs`: no findings.
- Looked at every drawing and lab at 1280/16, 768/32 and 390/32 (scratchpad `ldm/shots/`),
  including CompareLab at 500, 2,000 and 8,000 steps and NoiseLab at steps 100, 300, 600 and 1000;
  prose about those states was corrected to what they show (latent samples at 500 steps are
  saturated blobs, not smooth; the step-1000 decoded latent is blotchy, not smooth; at step 500
  some block-3 rows split their attention).

**Known limits.** The attention figure and lab print each weight inside its own shaded cell; the
fill-under-label check flags those cells by design (the text sits on its own cell, with a dark
halo), and nothing else in any drawing was flagged. Learner observation was not available; the
learning-experience review is an author's heuristic reading.

## Closure (round 1, 22 December 2026)

Independent closure reviewer. Server http://localhost:4796, dist-review305, build start 14:52:55; every topic source is older than that. Scripts, screenshots and reruns: scratchpad `closure/ldm/`.

**Verdict: NOT ACCEPTED. Twelve blocking items.** The structure, most hand-worked numbers, the Stable Diffusion v1 facts and most drawings hold. The main experiment (section 6) measures something other than what the page says, and nine formulas are broken.

### Blocking

1. **Nine formulas render as broken words.** Single backslashes in JavaScript strings are lost, so the page shows "kappa", "mathcalN(0,I)", "64cdot9cdot32", "3imes128imes968,192" and "6imes10−6". Places: section 4, paragraph after the output (κ); section 8, the scheduler sentence (6 × 10⁻⁶); practice 6, hint and solution; practice 7, solution (a), (b) and both products in (d). Fix: double the backslashes, and scan rendered KaTeX text, which the raw-TeX check skips.
2. **Section 6: the early checkpoints measure the weight average's memory of its random start, not the space trained in.** `train_denoiser` starts the average (decay 0.999) at the initial weights with no correction, so the sampled network is 61% initial weights at step 500, 37% at 1,000 and 14% at 2,000. I repeated the training and sampled the average, the trained weights, and the average with its start removed (Fréchet, mean of three samplings; `ema.py`):

   | Model, steps | Average, as in the lesson | Trained weights | Average, start removed |
   | --- | --- | --- | --- |
   | pixels 500 | 61.41 | 4.17 | 5.13 |
   | pixels 1,000 | 38.80 | 3.93 | 3.37 |
   | pixels 2,000 | 3.66 | 2.69 | 2.77 |
   | pixels 4,000 | 2.13 | 3.06 | 2.13 |
   | f = 4 500 | 37.57 | 7.76 | 17.76 |
   | f = 4 1,000 | 33.80 | 3.95 | 7.05 |
   | f = 4 2,000 | 10.43 | 2.19 | 2.65 |
   | f = 4 4,000 | 1.39 | 2.01 | 1.17 |
   | f = 8 2,000 | 55.66 | 12.00 | 29.38 |
   | f = 8 4,000 | 10.65 | 5.10 | 8.01 |

   So 30.02 for pixels at 1,000 steps, the headline equal-compute number, is mostly an artefact; the fair value is about 3 to 4. The latent model still wins at equal compute (0.75 to 0.78), but by a factor of about 4 to 5, not 40. "At equal steps pixels can be ahead" (4.02 against 9.44) reverses or ties once the start is removed. Fix: correct or warm up the average, rerun section 6, and rewrite the text, output, lab data, the practice 7 comparison and section 5's sentence on why the average is used. Check section 4 and 7 runs if the shared function changes.
3. **Three programmes are not seeded, so their shown outputs cannot be reproduced.** `scale_factor.py`, `latent_vs_pixel.py` and `cross_attention.py` never seed the networks' initial weights, and PyTorch's initial seed differs in every process here. The README says "Every programme is seeded", and section 6 says the seed is the same for all three models. My reruns differ: raw / unit / fifth gave 0.91 / 0.86 / 1.36 (page 0.86 / 0.87 / 1.29); the empty prompt gave 1.42 (page 1.62); the attention figure's "seven" weights gave 0.54 to 0.70 (page 0.73 to 0.86). Fix: call `torch.manual_seed` before building each network, rerun, confirm two identical runs, and refresh every number that follows. The second training seed must also change the initial weights.
4. **Section 6 never answers its own question for f = 4 against f = 8, and contradicts itself.** In the page's own numbers f = 8 is ahead at nearly equal compute in three of four pairs: 11.15 (0.099 T) against 29.82 (0.090 T); 1.80 (0.198 T) against 9.44 (0.180 T); 1.04 (0.396 T) against 1.28 (0.361 T). The text only compares them at equal steps. It then says the loss from too much compression "does not show here", and two paragraphs later that "the same three regimes appear". Fix: state the equal-compute comparison from the corrected run and drop the three-regimes claim unless the run shows it.
5. **Noise floor.** "No generator can be measured more finely than that" is wrong. The 0.44 is mainly an upward bias of the estimator at 540 images: two disjoint random sets of real digits score 3.21, 1.39, 0.74 and 0.34 at 100, 200, 400 and 800 images each. It is an offset shared by the scores, not the resolution; the resolution is the spread between draws (0.38 to 0.54 on the page, 0.38 to 0.65 over twelve draws). The page itself ranks scores that differ by less than 0.44. Fix: say this. Also, "training longer bought nothing measurable" (8,000 against 16,000 steps) ignores the printed share above 0.9, which rises from 0.503 to 0.583 (real digits: 0.72). Limit the claim to the Fréchet distance and explain that column.
6. **PipelineFigure, training path: the scale factor is in the wrong place.** The drawing reads E → z₀ → "× 0.216" → noise, so z₀ is multiplied again. The text and equation say z₀ = κE(x), and the cells drawn are already scaled. Fix: put "× 0.216" between E and z₀.
7. **SdFigure at 390 px with a 32 px font: the arrow from the tokens to the U-Net points backwards.** Its end x falls left of its start. Fix: keep a real shaft and a rightward head at every width.
8. **ScaleLab: the curve is cut off by a fixed scale.** At 0.2, the value the text tells the reader to try, the violet curve runs flat along the bottom axis for the last 95 steps, and for 262 steps at the slider's low end; the top is cut for the first 3 steps at the high end. It looks like a constant SNR of 10⁻⁵. Fix: extend the axis to about 10⁻⁷ and 10⁷.
9. **Section 7 text disagrees with lab states.** The text gives the name 0.88 to 0.99 at steps 100 and 10, and 0.05 to 0.11 at step 1000. Those are averages over the ten digits, which the page does not say. The lab's readout ranges over 0.86 to 0.98 and 0.04 to 0.13. Fix: quote the ranges the reader can see, after the rerun of item 3.
10. **Section 9, SDXL.** The refinement model does not "improve the decoded images"; it is a second diffusion model that works on the base model's latents before decoding (SDXL, section 2.5). Fix the sentence.
11. **One symbol for two things.** `w` is the network width in section 1 (w = 32) and the latent grid's width in section 2 (h × w, f = W/w). Rename one.
12. **Section 5: "the decoder turns every latent it gets into something shaped like a digit" is false in the lesson's own pictures.** Section 6 shows latents decoded to saturated blobs, and the noise lab at step 1000 for digit 3 (a 9) shows no digit shape. Fix: limit the claim to latents near the training cloud, and soften "moves between digit-like images".

### Judgements asked for

- **Equal compute.** The multiply-add count is right. The page says autoencoder training and the decoder call are left out and practice 7 adds them. It does not mention encoding the data (about 0.26 billion, negligible). The latent model still wins with the autoencoder included. Two seeds are enough for the size of that win, not for the f = 4 / f = 8 ranking.
- **Fréchet distance.** It uses the 64 hidden units of a small digit classifier trained on the training images, 540 against 540; the page says so. Bias: item 5.
- **Scale-factor tie.** It holds: a second training seed gave raw 0.90, unit 0.84, fifth 1.42. The explanation is acceptable.
- **Stable Diffusion v1 facts.** Factor 8, 4 channels, 0.18215, 77 tokens, 860M and guidance 7.5 agree with the claim ledger. I rechecked 860M, 123M, factor 8, 7.5, PLMS 50 steps and the training steps against the repository README.
- **Attention weights at step 1000.** The explanation is correct. On the rerun's network, changing the prompt moves the prediction by 0.016 (root mean square) at step 1000 and 0.183 at step 500, and a wrong prompt leaves the error at 0.0012 against 0.0011.
- **Author's exception (numbers inside shaded cells): accepted.** The numbers are readable at 390/32, 768/32 and 1280/16, and the fill is the value being labelled. Nothing else was flagged.
- **Drafted blueprint.** Sound against the skill: scope, prerequisites, outcomes, misconceptions and routes are complete. Outcome 5 ("equal compute, with a stated noise floor") is not met until items 2 to 5 are fixed. Update its links: VQ-VAE and hierarchical VAEs are no longer planned.

### Checked and clean

- **Practice:** all seven answers recomputed, and practice 6 rerun with every printed value matching. No answer appears in the body, drawing labels, programmes or lab states; the few matching digits are coincidences. Practice 7 (c) must follow item 2.
- **Labs:** 1,091 states each at 390/32, 768/32 and 1280/16. No small, overlapping, crossed or outside labels, no literal undefined/NaN, no console errors. Largest control gap 763 px at 390.
- **Page:** direct load at 390/32, 768/32, 1280/32 and 1280/16 has no overflow, scrolling drawing or mid-word split. All 11 section anchors resolve. CSS braces balance. All 25 ledger hashes match.
- **Programmes:** `autoencoders.py` and `diffusers_bridge.py` (using the published `denoiser_f4.pt`) reproduce their output byte for byte. `scale_factor.py` and `cross_attention.py` do not (item 3). `latent_vs_pixel.py` was started and stopped before it finished, so it is not rerun; its initial weights are unseeded, so it could not match byte for byte. Item 2 repeats its training up to 4,000 steps with other initial weights. The f = 4 and f = 8 runs at 8,000 and 16,000 steps are not repeated.

### Minor

1. VQ-VAE and hierarchical VAEs are marked "(planned)" in sections 3 and 9 and the ending, but both lessons are in this build. The vision–language lesson is only a stub and is not marked planned.
2. Section 6: at 500 steps the pixel samples are black-and-white speckle, not blobs.
3. Section 7: "“a” very little" is loose; one block 2 row gives it 0.25.
4. Section 4: say each version was trained once. The paper's finding on latent scale (4.3.2) concerns convolutional sampling at larger sizes; say so.
5. The check question and practice 5 call the wrongly scaled outputs "averages of many images"; they are faint, nearly identical blotches.
6. Practice 5's title says "A sign", but the error is multiplying instead of dividing.
7. PipelineFigure: the sampling path shows no prompt input. SdFigure's token arrow has almost no shaft at 768 and 1280. The CompareLab key shows one violet line for two ceilings drawn in two colours.
8. The check question in section 4 already gives the "about a fifth" half of practice 5.

## Corrections (after closure round 1)

Programmes first, then text. All shown outputs are the new runs' verbatim stdout
(`*.py.stdout.txt`); a byte comparison of every Output block against its stdout file passes
(scratchpad `ldm/outputs.py`).

1. **Broken formulas.** Every single-backslash TeX string in the topic file was doubled (κ in
   section 4, the bridge sentence, practice 6 hint and solution, practice 7 (a), (b), (d)). New
   check `ldm/katexscan.cjs` reads the rendered KaTeX text with every disclosure open and looks
   for command names that lost their backslash (kappa, cdot, imes, mathcal, frac, …) and KaTeX
   errors: 185 formulas, no hits, no errors.
2. **Weight average.** `ldm_core.train_denoiser` now starts the average at zero and divides by
   1 − 0.999^k (Adam's correction), with the reason in its docstring; section 5 explains it on the
   page (0.999^500 = 61%). Sections 4, 6 and 7 were rerun with it.
3. **Seeds.** `scale_factor.py`, `latent_vs_pixel.py` and `cross_attention.py` call
   `torch.manual_seed` before building each network; `latent_vs_pixel.py`'s second seed sets
   other initial weights, batches and noise. Short versions of all three were run twice: identical
   output except the wall-clock lines. The README says so. `latent_vs_pixel.py` now also saves
   every checkpoint (`checkpoints.pt`, 6.4 MB) and repeats six checkpoints with seed 2, including
   8,000 and 16,000 steps for f = 4 and f = 8. `diffusers_bridge.py` was rerun on the new
   `denoiser_f4.pt` (largest difference 4.5e-06). `autoencoders.py` is unchanged (it was
   already seeded and reproduces).
4. **Section 6 rewritten from the new run.** Equal compute: f = 4 0.80 at 1.444 T against pixels
   3.76 at 1.375 T (4.7 times), and pixels' best 2.00 at 5.5 T behind f = 4's 1.08 at 0.36 T. Equal
   steps: pixels ahead at 500 and 1,000, tie at 2,000 (2.56 / 2.55), latent ahead from 4,000. f = 4
   against f = 8 at equal compute: a tie within samplings and seeds (7.92/7.17, 2.15/2.55,
   1.12/1.08); f = 8 not trained further, said so. "Same three regimes" removed; the paper
   paragraph now says only part of its picture shows here.
5. **Noise floor.** Section 3 now says the 0.44 is an upward bias shared by every 540-image score
   and that the resolution is the spread between draws; `latent_vs_pixel.py` prints the real-vs-real
   distance at 100 to 800 images (2.10–3.02 down to 0.26–0.32) and the held-out "sure" share
   (0.722). Section 6 explains the "sure > 0.9" column and limits "longer training bought nothing"
   to the Fréchet distance (sure 0.514 → 0.590). The CompareLab readout now lists the three
   samplings instead of a mean of rounded values, so it never disagrees with the printed means.
6. **PipelineFigure.** "× 0.216" now sits on the arrow between E and z₀.
7. **SdFigure.** The chip count adapts to the width and the arrow runs from after "…" to the
   U-Net with a shaft of at least 23 units and a rightward head at every width (screenshot
   `ldm/shots/sd390.png`).
8. **ScaleLab.** Axis now 10⁻⁷ to 10⁷ (ticks 10⁻⁶ … 10⁶); no curve reaches the frame over the
   slider's range (SNR from 1e-7 at s = 0.05, step 1000, to 4e6 at s = 20, step 1).
9. **Section 7 ranges.** Rewritten from the rerun and from what the lab can show: block-1 weights
   0.47–0.81 / 0.11–0.29 / 0.08–0.25; readout ranges over the 40 multi-word prompts 0.04–0.14
   (step 1000), 0.43–0.70 (500), 0.86–0.98 (100), 0.78–0.94 (10); default 0.66 with the block-3 row
   that gives "a" 0.45 named.
10. **SDXL.** The refiner is described as a second latent diffusion model that noises and denoises
    the base model's latents before decoding (SDXL section 2.5, read on ar5iv).
11. **Symbol.** The network width in section 1 is now m (m = 32); w stays the latent grid's width.
12. **Section 5.** The decoder claim is limited to latents near the training cloud; far from it
    the output need not look like anything. "Moves between digit-like images" became "changes
    the decoded shape gradually".

Minors: VQ-VAE linked without "(planned)" (hierarchical VAEs left to the coordinator), the
vision–language link marked planned (2); the 500-step samples are no longer called blobs (2); "a"
weights stated with the 0.45 row (3); section 4 says each version was trained once and that the
paper's finding concerns convolutional sampling at larger sizes (4); "faint, nearly identical
blotches" in practice 5 (5); practice 5 retitled "Multiplying instead of dividing" (6); the
sampling path draws a prompt input, the CompareLab key has one line per ceiling colour (7); the
section 4 check question now asks whether one batch is enough for κ (0.2159 vs 0.2135, crossing
260 vs 262), so it no longer gives half of practice 5 (8). Blueprint links updated in research.md;
research.md also has a claim-ledger update for every rerun number.

**Checks on the final build (port 7254, 22 December 2026).** Sweeps at 390/32, 768/32 and
1280/16: 866 lab states each, no issue other than the accepted numbers-in-cells; no console errors.
Text checks at 390/32, 768/32, 1280/32, 1280/16 and 390/16: no overflow, scrolling display,
mid-word break or bare monospace; largest control gap 823 px (CompareLab at 390/32, its readout
now lists three values per model), under the 844 px screen. KaTeX scan: 185 formulas, no
lost-backslash words, no errors. Output blocks equal their stdout files byte for byte.
`leak.py`: no practice answer in the body, programmes or lab states except two digit coincidences
(1.22, a channel sd in practice 6, also appears as an f = 8 sampling bound; practice 1's 1.05 was
given a third decimal, 1.054, to avoid matching the f = 4 seed-2 score). `find-jsx-comma-text.mjs`
clean; `npm run check:content` passed; `ddpm_core.py` still byte-identical to the DDPM lesson's.

- Coordinator edit (22 December 2026, before closure round 2): checkpoints.pt (6.4 MB) was moved out of public/learn-code/latent-diffusion because no page or programme reads it. The README says running latent_vs_pixel.py creates it. It is kept for review in the session scratchpad (ldm/keep/checkpoints.pt).

## Closure recheck (round 2, 22 December 2026)

**ACCEPT.** All 12 round-1 blockers are closed, the minors are done and no regression was found.
Build dist-review310 on port 4796 (start 16:45:14; newest topic source 16:45:06). All 25 hashes in
`ledger-row-proposal.json` match the files.

**Programmes.**
- `scale_factor.py`, `cross_attention.py` (with `conditional.json`) and `diffusers_bridge.py` were
  rerun in full in a scratch copy: stdout byte for byte the same.
- `latent_vs_pixel.py` was **not** retrained. All 24 saved networks (`checkpoints.pt`, both seeds,
  including 8,000 and 16,000 steps) were loaded and sampled again with seeds 10, 11 and 12: every
  printed mean and range agrees, and so does every seed-1 "sure" share. The real-against-real table
  was also recomputed and agrees. `denoiser_f4.pt` equals the f = 4, 16,000-step network. That the
  training itself yields these weights rests on the author's run; my shorter round-1 training
  without the start in the average gave similar values up to 4,000 steps.
- `autoencoders.py` was not rerun this round (unchanged; reproduced in round 1). The wall-clock
  lines were not checked.
- `train_denoiser`: starts at zero, updates 0.999 / 0.001, divides by 1 − 0.999^k; after one step
  the average equals the weights. It matches section 5. Every network is built after a
  `torch.manual_seed`, and seed 2 gives other initial weights.

**Items.** 1: no broken command in the rendered formulas. 2, 3: above. 4, 5: section 6, section 3
and practice 7(c) agree with the output (4.7 times; tie at 2,000 steps; f = 4 and f = 8 tied at equal
compute; bias; "sure"). 6, 7, 8: seen on screen, fixed. 9: the ranges recomputed from
`conditional.json` are 0.04–0.14, 0.43–0.70, 0.86–0.98 and 0.78–0.94, as on the page. 10, 12: text
correct. 11: m is used for nothing else as a variable (only the exponent in f = 2^m, see minors).
The five shown outputs equal their stdout files. The check question in section 4 and practice 5 no
longer leak.

**Browser.** Sweeps at 390/32, 768/32 and 1280/16, 1,091 states each: only the accepted numbers in
shaded cells are flagged; no console errors. Largest control gaps 823, 522 and 138 px. Page checks at
390/32, 768/32, 1280/32 and 1280/16: no overflow, scrolling display or mid-word break.

**Minors (not blocking).**
1. `research.md`, claim-ledger rows at lines 168 and 170 still give the old numbers (30.02, 0.78,
   1.62 …); the update at the end of the file replaces them. Mark the old rows as superseded.
2. The README says two runs of every programme printed the same output. For `latent_vs_pixel.py`
   only a short version was run twice; say so.
3. Section 1 uses m for the network width; Technical references quotes the paper's f = 2^m. Drop the exponent
   letter ("a power of two") or use another.
4. CompareLab's 823 px gap at 390/32 is close to the 844 limit; do not lengthen its key.
