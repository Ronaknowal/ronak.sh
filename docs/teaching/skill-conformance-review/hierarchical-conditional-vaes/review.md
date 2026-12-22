# Hierarchical & Conditional VAEs: review record

## Author record

Topic `hierarchical-conditional-vaes` ("Hierarchical & Conditional VAEs"), revision 1, full mode,
new lesson. Author: the lesson-authoring agent, 18–22 December 2026 (the work was interrupted by an
API error on 18 December and resumed on 22 December; the program runs had completed before the
interruption and were not repeated). This section is the author's own record, not an independent
review.

**Scope.** No catalogue blueprint existed; the author drafted one at the top of
[research.md](research.md) and did not edit shared curriculum files. The lesson continues the VAE
lesson's digits β = 1 model (test ELBO 9.09, prior-sample digit counts, 13.6% holes, aggregate
KL 0.504) and covers: what the VAE left open (§1); the conditional model with the label in prior,
decoder and encoder, the conditional bound, the bound on log p(x) by adding log p(y), and the KL
between two Gaussians (§2); VAE and two CVAEs trained from three seeds each with an explicit noise
floor (§3); what the code holds (code planes, one code decoded as every digit, a lab) (§4); asking
for each digit, per-label holes, Sohn et al.'s train/generate mismatch, importance-sampled log p(x)
and Bayes' rule (§5); the two-layer model, its marginal prior and bound, with the z1/z2 numbering
stated against LVAE/NVAE/VDVAE/Zhao (§6); bottom-up versus top-down inference, the precision-weighted
merge (lab), NVAE's residual KL, a NumPy re-implementation checked against PyTorch (§7); two-layer
models trained four ways from three seeds (§8); published results of LVAE, IAF, NVAE, VDVAE and the
Zhao et al. caveat, and diffusion as a hierarchical VAE (§9); semi-supervised M2 and other
conditions (§10); seven practice tasks; shared endings.

**Files.** Topic `src/learn/data/topics/hierarchical-vae.jsx`; drawings and labs in
`src/learn/components/lesson-labs/hvae-reading-flow/` (HvaeShared — a copy of the VAE lesson's
primitives with its own CSS scope and an added `Hit` pointer area —, HvaeModel, HvaeFigures,
HvaeLabs, hvae-reader.css); browser models `src/learn/data/hvae-models.js`; programs, saved outputs,
JSON results, README and data-provenance in `public/learn-code/hierarchical-vae/`. Manifest entry
added (`"hierarchical-conditional-vaes": "./topics/hierarchical-vae.jsx"`); the build regenerated
`src/learn/data/generated/*` from the manifest as for other topics. No shared component, CSS,
ledger, registry or handoff edited.

**Data.** scikit-learn's bundled digits (UCI, CC BY 4.0), already on this machine, with the VAE
lesson's split; made-up Gaussians for the worked arithmetic. Nothing downloaded or installed
(papers were read as PDFs into the session scratchpad).

**Computational checks (actually run).** Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 CPU (one thread),
scikit-learn 1.7.2. Every program was run and its stdout saved verbatim as `<name>.py.stdout.txt`:
`two_gaussians.py`, `cvae_digits.py` (9 models), `cvae_audit.py`, `hvae_digits.py` (12 models),
`hvae_numpy.py`. Independent checks inside the programs: closed-form KL against 10⁶ draws and
`torch.distributions.kl_divergence`; the precision merge against the normalised product of the two
densities on a grid; NVAE's residual KL against the general two-Gaussian KL; the NumPy two-layer bound
against PyTorch (4.8e-14) and one gradient through the merge against a finite difference (agree to
all printed digits). Seed 0 of the plain VAE in `cvae_digits.py` reproduces the VAE lesson's saved
model exactly (9.09 / 14.50 / 5.41 / 0.0358). Every number in prose, captions and solutions was
recomputed from these outputs (claim ledger in research.md). Practice 1–4 numbers recomputed by
script; practice 7 reference numbers come from an author run kept out of `public/`:
`practice-runs/practice_half_digit.py` and `.stdout.txt`. One prose number (prior spreads across the
top plane) comes from `checks/prior_spread_grid.py` and its stdout.

**Honest results stated as such.** The CVAE gain (+9.96 to +12.44 nats per seed, 8–13 standard
errors) is claimed; learned versus fixed conditional prior (+1.12, −0.82, −0.28) is reported as
indistinguishable; no two-layer variant is claimed to win (per-seed differences change sign); the
two-layer ELBOs sit inside the one-layer VAE's seed range; holes in the hierarchy's bottom code are
reported up to 75% with the caveat that off-data rates stay 8–15%.

## Checks

All on the builds of 22 December 2026 (`dist-new-hvae`, port 7257); the last rebuild changed only one aria-label number format and the load, label and overflow checks were rerun on it, Edge through Playwright,
persistent profiles with default font 16 and 32; scripts in the session scratchpad `hvae/tools/`.

| Check | Widths / font | Result |
| --- | --- | --- |
| Load, console errors, page overflow, literal undefined/NaN/Infinity/null, all saved JSON loaded | 1280/16, 390/32 | 0 errors, 0 overflow, none found, all 12 figures and labs rendered |
| Label checker (stroke/fill/arrowhead through label, overlap, outside, small) on 49 page SVGs, each lab at defaults, slider ends, combined extremes and every button | 390/32, 768/32, 1280/32 | 0 issues after fixes (first pass: seed-figure and layer-KL grid lines through row labels, an over-long axis label, a corner tick overlap in the top-code planes, image captions overlapping the bottom-plane axis name; all fixed) |
| Grid sweeps (`sweep.cjs`): CVAE lab 2 models × 10 labels × 25 probe points; merge lab m̂ every 0.25 × ŝ every 0.1; hierarchy lab 4 models × z1 every 0.5 on both axes (1,596 states) | 390/32, 768/32, 1280/16 | 0 issues and 0 console errors at each width (1,596 states per width) |
| Smallest drawing label | 390/32, 768/32 | 14.8 px and 28.8 px; nothing below 12 px |
| Display maths scrolling (inner `.lesson-math-display`), raw TeX, bare monospace, broken inline code | 390/32, 768/32, 390/16, 1280/16 | none after the two-Gaussian KL display was split into aligned lines |
| Clipped text (textclip) | 390, 768, 1280 at 32 | 0 |
| Word breaks across lab states (wordbreak) | 390, 768, 1280 at 32 | only at hyphens or en dashes in compounds; lab buttons now use non-breaking hyphens so "warm-up" no longer splits |
| Drawing-to-controls gap | 390/32, 1280/32 | 28 px for the two plane labs; 366 px (390) and 211 px (1280) for the merge lab, whose key sits between drawing and sliders; all under one screen |
| Same-site links and section anchors | 1280/16 | 15 links, 8 anchors: all resolve |
| `node scripts/find-jsx-comma-text.mjs` on all changed JSX | — | no findings |
| Practice leak scan (answers and setup phrases against body, drawing labels, lab code, programme files and outputs; merge-lab readouts over all 3,939 slider states, role-matched) | — | no setup is reachable (the merge lab's prior is fixed at N(0.8, 0.6²); practice 2 uses N(−1.5, 0.45²)); the practice-2 weight 0.292 and spread 0.379 are not reachable as weight or spread. Some 3-decimal values recur by coincidence in unrelated roles (e.g. a merge-lab KL of 0.871 at a different prior and estimate; s_x 0.174 of one two-layer run); judged not leaks |
| Process-word scan | — | "unchanged" (twice, subject use) rephrased; none remain in learner text |
| `npm run check:content` | — | passed |

Screenshots were looked at for every figure and lab at 1280/16 and 390/32; they are working files
in the scratchpad and not retained in the repository. One prose paragraph about the hierarchy lab
was rewritten after looking: the top-down prior p(z2 | z1) is a thin horizontal band, and draws
along it can be different digits.

**Known limits and open items.**
- The drafted blueprint had no independent design review before implementation.
- VQ-VAE and latent diffusion are linked as "planned", as briefed; both now have manifest entries
  from parallel work, so "(planned)" should be dropped once they close.
- Holes in the hierarchical models are measured with the aggregate of 4 encoder draws per image
  against a 4,000-draw estimate of the marginal prior; this is stated in the program's comments, not
  in the prose.
- The lesson's readTime (~110 min) is an estimate.

## Closure (round 1, 22 December 2026)

**Verdict: not accepted. Ten blocking defects.** Independent reviewer; build `dist-review302` on port 4797, build start 13:56:05. All 23 ledger files are older than the build (newest 13:48:14).

### Blocking

1. **§8, "Holes … range from 0.3% to 75%": the 71–75% figure is an estimator error.** `hvae_digits.py` estimates p(z₂) from 4,000 and q(z₂) from 4 × 1,257 narrow Gaussians. In the top-down + warm-up seed-0 model the second prior spread has a median of 0.00033 (5th–95th percentile 0.0002–0.002), so such an average says nothing about the density at a point. With the program's method and only more draws, the seed-0 share moved between 0.745, 0.903 and 0.546. Integrating over z₁ directly gives **0.213**, unchanged under grid refinement (150 samples, so ± about 0.03). The same kind of integration gives 0.11–0.15 for plain top-down seed 0, in line with the printed 0.150. The top-down seed-1 value (0.736) looks like the same failure; its weights are not saved, so it was not checked. Fix: compute both densities by integration over z₁ (or drop the hole figures), rerun the program and its output, and rewrite the paragraph, including "a learned prior can be broad where the decoder happens to be smooth" and "a hole is a warning, not a verdict", which explain an artefact.
2. **Repeatability is claimed for top-down inference in general, but holds only without warm-up.** With warm-up the ranges are 2.72 against 3.77 (L₁₀₀₀) and 2.78 against 3.04 (ELBO); the one-layer VAE's ELBO range is 2.83. Three seeds do not support a general statement about spread. Places: §8 "Their ELBOs are steadier too"; "a second layer buys repeatability with top-down inference"; the last §8 check ("made runs far more alike"); the closing summary ("made runs repeatable"). Fix: give both pairs, call 0.48 against 7.25 an observation from three seeds without warm-up, and remove the general claim. The steadier top-code KL (2.15–3.02 against 0.57–2.68) holds in all six runs and may stay.
3. **§8, "What does not stand out is a win" mixes two quantities and omits the contrary comparison.** It names the lead in L₁₀₀₀ (15.62) and then gives ELBO differences (+2.82, +2.73, −0.06) unlabelled. The L₁₀₀₀ differences are +3.17, +1.72 and +0.31, all positive, so "two seeds favour the warm-up, one does not" is true of the ELBO only. It also leaves out top-down against bottom-up with warm-up, +2.51, +0.82, +2.43 (se 1.00, 0.90, 1.30), which has one sign in all seeds. The author record's "per-seed differences change sign" is false for that pair. Fix: label the quantity, report both, and explain why they still fall short (seed 1 is within one standard error; the mean lead of 1.92 is smaller than the seed ranges).
4. **§8, two-layer ELBOs "average 8.12 to 11.35: inside the VAE's own spread" is false.** The VAE seeds run from 9.09 to 11.92, and 8.12 is below all of them. Fix: say three of the four means lie inside and bottom-up without warm-up lies below.
5. **§6–8: the two-layer bound is given only for top-down inference, then used for bottom-up models.** The displayed split needs q(z₁|x) q(z₂|z₁,x). Bottom-up inference uses q(z₂|x) q(z₁|z₂), for which the terms are E[KL(q(z₁|z₂) ‖ p(z₁))] and E[log q(z₂|x) − log p(z₂|z₁)]. The second is not a KL between two normals for a given z₁. The program does this correctly; the page never says so, yet the table, bar figure and lab compare "KL bottom" across both kinds. Fix: state the condition at the equation, give the bottom-up split in §7, and say in §8 what "KL bottom" means for bottom-up runs.
6. **MergeLab: clipped curves, and prose that disagrees with the lab.** The fixed top of 2.2 cuts the peaks at ŝ = 0.10 and 0.15 (heights up to 4.0) into flat-topped blocks. The text says that beyond ŝ = 0.6 "the merge settles on the dashed prior, whatever the estimate's mean"; at ŝ = 0.65, m̂ = −2.5 the merge is at −0.718, and at ŝ = 2 it is still at 0.528, not 0.8. Fix: raise the scale or the slider minimum, and say the merge moves towards the prior gradually, with the numbers at ŝ = 2.
7. **HierarchyLab, top-down + warm-up: marks drawn at wrong positions and a spread shown as 0.** At z₁ = (0.9, 2.5) the mean of p(z₂|z₁) is at 15.87 but the ellipses and draws are pinned to the frame at 13; the mean is outside the plane for 24% of the z₁ grid. The readout says "spreads 3.23 and 0" for a spread near 0.0003 (SKILL failure mode 18). Fix: size the plane to the model, or clip and say so; print small spreads with significant digits.
8. **CodePlanesFigure: the numeral 1 is not on the ones.** It is placed at the median (1.27, 0.45), and none of the 20 nearest dots is a 1 (for the other digits 18–20 of 20 are their own). The ones form three separate groups, so "the ten digits form ten clouds" is also wrong. Fix: put the numeral on the largest group of ones and correct the sentence and the aria-label.
9. **Practice 2 solution: "it is two nats of surprise wide of a confident prior" is wrong.** The means are 2 units apart, which is 4.4 prior standard deviations, and the cost is 10.14 nats. Fix the phrase.
10. **Practice 5 solution and §9 misstate Zhao et al.** Their proposition 1 says that if the ELBO is globally maximised, the bottom-layer Gibbs chain converges to the data distribution *if it is ergodic*. It does not say "a perfectly optimised ELBO can be reached with the bottom layer alone". Fix the solution, and add the ergodicity condition and "converges to" in §9.

### Minor

1. §2: "so the first is larger" holds on average over images, not for each image.
2. §3: "The label has taken the digit out of the code" is too strong for the learned prior (14–23% against 10% guessing).
3. §5: "Fidelity barely moves" for 14.1% against 10.0% off the data, on 1,000 samples (standard error about 1 point) and one seed.
4. §9: the ladder VAE paper says its Table 1 comparisons are "not directly comparable" because training differed; add that.
5. Code dots outside the drawn planes are dropped without a note (70 of 1,257 for the learned-prior CVAE; 5.6% for top-down + warm-up).
6. HierarchyLab: say that only top number 2 is active in the default model, so moving number 1 does almost nothing.
7. VQ-VAE and latent diffusion still say "(planned)" although both pages load.
8. At 390/32 the button "CVAE, learned p(z | y)" breaks inside p(z | y).
9. Rezende and colleagues (2014) is cited in §7 but is not in the references.

### Drafted blueprint

The scope, prerequisites, outcomes, sequence, misconceptions and practice fit the skill and the title, and no prerequisite is missing. Gaps: outcome 4 should name both factorisations of the bound (defect 5); there is no hurdle map with visual decisions, and no list of what the canonical reference treats that the plan omits (topic-design sections 1–2). No independent design review came before implementation; this review covers it.

### What was checked and holds

- **Programmes:** `two_gaussians.py`, `cvae_audit.py`, `hvae_numpy.py` and `cvae_digits.py` (25 minutes) were rerun in a scratch copy; stdout matches byte for byte (line endings normalised), and `cvae-audit.json` and `cvae-models.json` are identical. `hvae_digits.py` (12 models, 45 minutes) was also rerun: stdout matches byte for byte. So all five programmes were rerun.
- **Practice:** 1–4 recomputed; all numbers are correct apart from the phrase in defect 9. Practice 7 was compared with the saved run, not rerun. No leak found by reading; the merge lab's prior is fixed, so practice 2 cannot be set up there.
- **Numbering:** z₁ on top is consistent in prose, equations, drawings, labs, programmes and practice. The step from the conditional bound to log p(x) by adding log p(y) is correct, as is the merge formula.
- **Label sweep:** 1,995 lab states at each of 390/32, 768/32 and 1280/16: 0 label issues, 0 console errors. It cannot see defects 6–8, which were found by looking and by calculation.
- **Layout:** all 12 drawings and labs photographed and looked at at 1280/16, 390/32, 768/32 and 1280/32. No page overflow, sideways scrolling or clipped text. Largest control gap 703 px at 390 (limit 844).
- **Other:** 15 same-site links resolve; 23 of 23 hashes match; CSS braces balance; comma and run-on scans are clean; no process words.
- **Not completed:** the word-break script did not run, so breaks were judged from the screenshots only.

Evidence: `scratchpad/closure/hvae1/` (`holes2.py`, `holes3.py`, `facts.py`, `more.py`, `states.cjs`, `sweep.cjs`, `shots/`, `m-states.png`).

## Corrections (after closure round 1)

All edits are in this topic's own files. No shared component, CSS, ledger or registry file was touched. The "(planned)" tags are left for the coordinator, as asked.

### Blocking

1. **Hole shares in §8.** The hole count is removed from `hvae_digits.py`. Its Monte Carlo average of narrow Gaussians cannot estimate the marginal prior's density on the thin ridge the top-down priors form. The program was rerun once (seeded, one thread, about 45 minutes).
   - Every other printed number reproduced byte for byte; the diff against the earlier stdout shows only the removed hole column and the added lines.
   - The run now also writes `hvae-weights.json` with the weights of all twelve models, so later density checks can run on their own.
   - I chose to drop the hole figures rather than integrate. The integral is beyond the lesson's scope, and the off-data count needs no density.
   - The §8 paragraph is rewritten. It now explains why holes are not counted for these models (a ridge with prior spreads often below 0.001) and reports only the off-data rates (8–15%).
   - The "broad where the decoder happens to be smooth" and "a warning, not a verdict" sentences are gone. The research.md claim ledger is updated.
2. **Repeatability.** §8 now gives both pairs: without warm-up 1.35 / 0.48 against 6.39 / 7.25; with warm-up 2.78 / 2.72 against 3.04 / 3.77, the same as the VAE's 2.83. It calls them an observation from three seeds per kind, not a property of top-down inference.
   - The last §8 check and the closing summary now claim only the steadier top-layer KL (2.15–3.02 nats in all six top-down runs).
3. **"What does not stand out is a win".** The program now prints per-seed ELBO and L₁₀₀₀ differences for every pair, and the paragraph labels and reports both:
   - top-down + warm-up minus top-down: ELBO +2.82, +2.73, −0.06; L₁₀₀₀ +3.17, +1.72, +0.31;
   - top-down + warm-up minus bottom-up + warm-up: ELBO +2.51, +0.82, +2.43; L₁₀₀₀ +3.31, +0.93, +2.95.

   It says why the second pair still falls short: seed 1 is within 1.5 standard errors, and the mean lead (1.92 ELBO, 2.40 L₁₀₀₀) is smaller than either kind's seed spread (2.72–3.77). The FlowCheck is rewritten to match.
4. **VAE spread.** The paragraph now says three of the four two-layer means (9.43, 9.52, 11.35) lie inside the VAE's 9.09–11.92, and bottom-up without warm-up (8.12) lies below.
5. **Bound for both inference orders.**
   - §6 states that its split needs top-down ordering.
   - §7 gives the bottom-up split as a displayed equation. Its bottom term, E[log q(z₂|x) − log p(z₂|z₁)], is not a closed-form KL and is estimated with one draw.
   - §8 (prose under the layer-KL figure) and the hierarchy-lab readout say what "KL bottom" means for bottom-up runs; the program's output header says so too.
   - Blueprint outcome 4 now names both factorisations.
6. **MergeLab.** The spread slider now starts at 0.2: the tallest peak is 2.1 against a scale top of 2.2, so no curve is cut. The prose now says the merge moves towards the prior gradually, and quotes the lab's values for an estimate mean of −2.5:
   - at spread 0.65 the merge is at −0.718;
   - at spread 2 it is at 0.528, with a KL of 0.105.
7. **HierarchyLab plane.** The bottom plane is now sized to the selected model. It holds every training code and, for every top code the sliders can reach (steps of 0.05), the two-standard-deviation ellipse and the four draws. So nothing is clamped: top-down + warm-up at z₁ = (0.9, 2.5) now shows the ellipse at about 15.9.
   - Spreads print with two significant digits below 0.1 (0.0034 at that state), so none prints as 0.
   - The §6 figure's plane likewise holds its whole sample and ellipses.
8. **CodePlanesFigure.** Numerals are now placed on each digit's densest group (`digitModes`); the 1 sits on the largest group of ones. The §4 sentence and the aria-label now say that most digits form one cloud each and the ones split into separate groups.
9. **Practice 2.** The phrase now reads: its mean lies 2 units from the prior's, 4.4 of the prior's standard deviations, costing 10.14 nats.
10. **Zhao et al.** §9 and the practice 5 solution now say the bottom-layer Gibbs chain converges to the data distribution when the ELBO is globally maximised, provided the chain is ergodic.

### Minors

1. §2: "on average over images the first is larger".
2. §3: the fixed-prior codes name the digit 7–14% of the time and the learned-prior codes 14–23%. The sentence now says "most of the digit", and that a little remains with the learned prior.
3. §5: the fixed-prior CVAE matches the VAE (10.6% against 10.0%). The learned-prior gap (14.1%) is now stated with its sampling error, about one point per share, and as one seed only.
4. §9: added the ladder paper's note that its Table 1 comparisons are not directly comparable because training differed.
5. Codes outside the drawn squares are now counted:
   - in the code-plane figure's key and aria-label (0 for the VAE, 3 for the conditional VAE);
   - in the CVAE lab's readout (the number for the chosen model);
   - the hierarchy planes now hold every code, so none is left out there.
6. Hierarchy lab prose: only the second top number is active in the default model, so dragging along number 1 changes almost nothing.
7. Left to the coordinator, as asked.
8. The CVAE lab buttons use no-break spaces and word joiners around "|", so "p(z | y)" no longer breaks. Checked at 390/32 (screenshot in the scratchpad).
9. Rezende, Mohamed and Wierstra (2014) is added to the technical references. The §7 sentence is corrected: their recognition model factorises across layers, each conditioned on the data, not a bottom-up chain.

**Blueprint gaps.** research.md gains a hurdle map with the visual chosen for each hurdle, and a list of what the canonical treatments cover that the plan leaves to the sources.

### Checks on the final build (`dist-new-hvae`, port 7257)

- **Program outputs:**
  - `hvae_digits.py`: reran with identical numbers.
  - `two_gaussians.py`, `hvae_numpy.py`, `cvae_audit.py`: rerun after the hvae rerun, and stdout is byte-identical to the shown files.
  - `cvae_digits.py`: unchanged; the reviewer reran it byte for byte.
  - Every file in `public/learn-code/hierarchical-vae/` is byte-identical to its served copy in `dist-new-hvae`.
- **Leak check** (`hvae/tools/leak.py`):
  - No practice answer or setup phrase appears in the body, lab sources, program code or stdout.
  - The JSON files match some 3-decimal answers only as substrings of long weight or code floats.
  - Practice 2's weight and spread are not reachable in their own roles in any of the 3,737 merge-lab states.
- **Other:** `find-jsx-comma-text.mjs` found nothing, and `npm run check:content` passed.
- **Browser checks** (port 7257; Edge, persistent profiles with default font 16 and 32):
  - Label checker on 50 page SVGs plus every lab state it drives: 0 issues at 390/32, 768/32 and 1280/32.
  - Grid sweeps (`hvae/tools/sweep.cjs`; 1,596 states per width): 0 label issues and 0 console errors at 390/32, 768/32 and 1280/16. Each width covers:
    - CVAE lab: 2 models × 10 labels × 25 probe points;
    - merge lab: m̂ every 0.25 × ŝ every 0.1;
    - hierarchy lab: 4 models × z₁ every 0.5 on both axes.
  - Display maths: on the first final build the bottom-up equation scrolled at 390. It was split onto three lines and rebuilt. After that, no display scrolls at 390/32, 768/32, 390/16 or 1280/16, with no raw TeX and no bare monospace.
  - Text: textclip found 0 clipped words at 390, 768 and 1280 (32 px). The word-break script (`wordbreak.cjs`, every lab button state, 390/768/1280 at 32) ran this time: 38 broken tokens, all at hyphens or en dashes in compounds, none mid-word.
  - Layout: the smallest label is 14.8 px at 390/32 and 28.8 px at 768/32. The largest control gap is 366 px at 390 (merge lab).
  - Links: 15 same-site links and 8 anchors resolve.
  - Looked at by eye: the 1280/16 screenshots of the code planes (the 1 sits on its largest group) and of the hierarchy figure and lab. At 390/32, the hierarchy lab with top-down + warm-up at z₁ = (0.9, 2.5): the ellipse is inside the plane at about 15.9, and the spreads print as 1.54 and 0.0034. Also at 390/32: the merge lab at its narrowest spread (no flat-topped peaks), and the CVAE lab buttons ("p(z | y)" kept on one line).
- **Build note.** One rebuild failed because another topic's file (`latent-diffusion.jsx`) was mid-edit and did not parse. I waited until it parsed, then rebuilt; I did not touch that file.

## Closure recheck (round 2, 22 December 2026)

**Verdict: not accepted. Two one-sentence errors remain, both in text written for round 1.** Items 2–7, 9 and 10 are closed. Build `dist-review309` on port 4797, build start 16:30:37; all lesson sources are older (newest 16:12) and all 24 hashes match.

### Blocking

1. **Item 1, §8 sample-audit paragraph: false statement about the VAE lesson.** It says "averaging a few thousand Gaussians drawn at random, as the VAE lesson's hole count does". That lesson's `prior_audit.py` averages the encoder's Gaussians of all the training images, with none drawn at random, and compares them with the exact N(0, I) density. The sentence wrongly casts doubt on the 13.6% that §1 quotes. Fix: remove the comparison, or say that the VAE lesson could count holes because its prior density is known exactly and its aggregate is a finite average over the training images. The rest of the paragraph is correct.
2. **Item 8, CodePlanesFigure: the 1 is not on the largest group of ones.** The ones form groups of 60 (around (1.4, 2.1)), 40 (around (−0.25, 0.18)) and 20 (around (3.0, −2.2)). `digitModes` picks the densest spot, so the numeral sits on the group of 40. The §4 sentence and the aria-label both say "largest group". Fix: write "densest group" in both places, and in the comment of `digitModes`, or move the numeral to the group of 60.

### Items checked and closed

- **Item 1, old figures:** gone from the prose, table, readouts, practice, JSON, program, stdout and blueprint. The hole figures that remain belong to the CVAEs and the VAE lesson and are correct. All six top-down models were checked: the smaller prior spread has a median of 0.075, 0.0004 and 0.22 without warm-up, and 0.0003, 0.0006 and 0.0013 with it, which supports "often below 0.001". It also explains the old seed-1 value of 0.736.
- **Items 2–4:** every range, mean, difference and standard error matches the stdout. The reason for falling short holds: seed 1 is 0.9 (ELBO) and 1.4 (L₁₀₀₀) standard errors, and the leads of 1.92 and 2.40 are below the spans of 2.72–3.77.
- **Item 5:** both splits are correct. The §7 equation fits at 390/32 on three lines without scrolling (looked at). §8, the program header and the lab readout say what "KL bottom" means for bottom-up runs.
- **Item 6:** the tallest possible peak is 2.10 under a scale top of 2.2. The values −0.718, 0.528 and 0.105 match the lab.
- **Item 7:** at z₁ = (0.9, 2.5) with top-down + warm-up, the ellipse and draws are inside the plane at about 15.9 and the spreads read 1.54 and 0.0034. In 900 states over the four models no mark left the frame and no spread printed as 0.
- **Items 9 and 10:** practice 2, practice 5 and §9 are correct.
- **Minors 1–6, 8 and 9:** closed, except that the closing summary still says the label "took the digit out of the code" (minor below). Rezende et al. (2014) was checked in the paper: section 4, equation 12, a Gaussian that factorises across layers, with each layer's mean and covariance a function of the data.
- **Blueprint:** outcome 4, the hurdle map and the list of omitted ideas are in place.

### Programme evidence

- `hvae_digits.py` was **not retrained** this round. Its stdout was compared with the round-1 rerun: every number printed in both is identical; the only differences are the removed hole column and the added lines. `hvae-models.json` is identical apart from the removed hole field.
- All twelve models in `hvae-weights.json` were re-evaluated with separate NumPy code and new draws (1,000 per image). ELBO agrees within 0.05, each KL within 0.03 and L₁₀₀₀ within 0.15. The new L₁₀₀₀ differences come out as +3.15, +1.70, +0.20 (printed +3.17, +1.72, +0.31) and +3.25, +0.80, +2.82 (printed +3.31, +0.93, +2.95), which is within sampling error.
- The other four programs and their stdout files are unchanged since the round-1 reruns and were not rerun.

### Regressions

None found. Label sweep: 1,953 lab states at each of 390/32, 768/32 and 1280/16, 0 issues and 0 console errors. No page overflow, sideways scrolling or clipped text; largest control gap 703 px at 390 (limit 844); all same-site links resolve.

### Minor

1. Closing summary: "took the digit out of the code" should be "took most of the digit out of the code", as in §3.
2. §7: "also with nothing shared with the generative model. Its networks share nothing with the generative model" repeats itself, and "Its" now seems to refer to Rezende's model.
3. §8: "no different from the one-layer VAE's 2.83" compares an ELBO range with L₁₀₀₀ ranges as well (up to 3.77); "similar to" would be safer.

Evidence: `scratchpad/closure/hvae1/` (`r2.py`, `eq.cjs`, `states.cjs`, `sweep.cjs`, `r2a.png`, `r2b.png`, `shots/eq-390.png`).

## Corrections (after closure recheck round 2, 22 December 2026)

- Section 8: removed the false comparison with the VAE lesson hole count; the text now says that lesson could count holes because its prior density is exact and its aggregate is a finite average over the training images.
- "Largest group" is now "densest group" in section 4, the CodePlanesFigure aria-label and the digitModes comment.
- Minors: the summary says "most of the digit"; section 7 says once that neither encoder shares anything with the generative model and ties the one-draw remark to the bottom-up order; section 8 says "similar to the one-layer VAE ELBO span of 2.83".
- VQ-VAE is published, so its link no longer says "(planned)".
- Coordinator edits; hashes refreshed.

## Closure recheck (round 3, 22 December 2026)

**Verdict: ACCEPT.** Checked on http://localhost:4797 (dist-review311, build start 16:52:27; newest lesson source 16:52:02).

- Both round 2 blockers are closed. Section 8 now gives the correct reason the VAE lesson could count holes (exact prior density, finite average over the training images). Section 4, the CodePlanesFigure aria-label and the digitModes comment say "densest group", which matches the group of 40 ones the numeral sits on.
- All three minors are closed. Section 7 describes Burda (bottom-up) and Rezende (each layer's code proposed directly from the image) correctly, and ties the one-draw cost to the bottom-up order only.
- Compared with the round 2 page text, only these sentences and the VQ-VAE "(planned)" tag changed.
- Rebuilt page at 390/32 and 1280/16: 1,953 lab states at each size, 0 label issues, 0 console errors, no overflow or sideways scrolling. All 19 same-site links in the lesson body resolve.
- 24 of 24 hashes match.
- Not rerun: the five programmes (their files are unchanged since round 2), and the 768/32 sweep.
- Non-blocking: "Latent diffusion" in section 10's closing paragraph is still tagged "(planned)", but that link opens a lesson page in this build. Remove the tag when that lesson counts as published.
