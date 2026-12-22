# VAE & ELBO: review record

## Author record

Topic `vae-elbo`, revision 1, full mode, new lesson. Author: the lesson-authoring agent of
18 December 2026. This section is the author's own record, not an independent review.

**Scope.** No catalogue blueprint existed; the author drafted one at the top of
[research.md](research.md) and did not edit shared curriculum files. The lesson picks up the
generative-modelling lesson's §5 at its last number (60-minute commute, prior Monte Carlo
log estimate −7.632 against −6.438) and the autoencoder lesson's §8 (plain code space is not a
sampler), and covers: importance sampling with a proposal (§1); the ELBO by Jensen and by the KL gap
(§2); reconstruction minus KL to the prior and the closed-form Gaussian KL (§3); score-function
versus reparameterised gradients (§4); the amortised encoder, the amortisation gap and the VAE's
anatomy (§5); a ring VAE from scratch in NumPy and in PyTorch, checked on one state (§6); the
digits VAE (§7); β and the decoder-noise equivalence (§8); posterior collapse (§9); IWAE estimates
of log p(x) (§10); prior samples, the aggregate posterior and holes (§11); a deeper section (§12);
eight practice tasks; shared endings. Section anchors are the H2 slugs `1-where-the-monte-carlo-
estimate-left-off` … `12-deeper-choices-in-real-vaes-and-where-the-module-goes`, kept stable for
the VQ-VAE, hierarchical/conditional VAE and latent-diffusion lessons.

**Files.** Topic `src/learn/data/topics/vae-elbo.jsx`; drawings and labs in
`src/learn/components/lesson-labs/vae-reading-flow/` (VaeShared, VaeModel, VaeFigures, VaeLabs,
vae-reader.css); browser models `src/learn/data/vae-models.js`; programmes, saved outputs, JSON
results, README and data-provenance in `public/learn-code/vae/`. Manifest entry added
(`"vae-elbo": "./topics/vae-elbo.jsx"`). No shared component, CSS, ledger, registry or handoff edited.

**Data.** The commute model (made up, from the prerequisite), a constructed ring (seeded), and
scikit-learn's bundled digits (UCI, CC BY 4.0), already on this machine. Nothing downloaded or
installed. All programmes run on CPU; the longest takes about six minutes.

**Computational checks (actually run).** Every programme was run here (Python 3.12.8, NumPy 2.4.4,
SciPy 1.16.2, PyTorch 2.6.0 CPU, scikit-learn 1.7.2) and its stdout saved verbatim as
`<name>.py.stdout.txt`, which the page loads. Independent checks: the prerequisite's prior rows
reproduced exactly from its seed; ELBO gap equals grid KL for six proposals; closed-form KL equals
draws and `torch.distributions.kl_divergence`; pathwise autograd equals the analytic slope;
NumPy/PyTorch ring losses equal to 10 decimals and gradients to 2.8e-14; NumPy gradient check
agrees to 7 figures; ring ELBO ≤ L10 ≤ L1000 ≤ exact grid log p(x); the exact gradient used by the
gradient lab is computed by quadrature (4.193 matches the grid finite difference). `vae_digits.py`
was rerun after a robustness edit and reproduced its earlier stdout byte for byte. Practice 7 and 8
reference numbers come from author runs kept out of the public folder; the scripts and their
verbatim output are in [practice-runs/](practice-runs/) (`practice7_iwae_ring.py`,
`practice8_wide_code.py` and their `.stdout.txt`).

**Browser checks (actually run, own build `dist-new-vae`, port 7253, Edge via Playwright).**
1280/16, 390/32 and 768/32 (persistent profile with default font 32): no console errors, no page
overflow, no literal undefined/NaN/Infinity/null in the main text, all 15 figures/labs load.
`labelcheck.cjs` (stroke/fill through label, overlap, outside, sweeps of every lab control end and
button): 0 issues at 390, 768 and 1280 after fixes. Other results are listed under "Checks" below
as they were run.

**Known limits and open items.**
- β-VAE is cited through Burgess et al. (2018); the Higgins et al. OpenReview PDF sat behind a
  browser check.
- The digits β = 1 model overfits (train ELBO 16.70 vs test 9.09) and β = 4 has the higher test
  ELBO; the lesson says so rather than retuning.
- IWAE on digits has not converged at K = 5000 (stated on the page).
- Links to the VQ-VAE, hierarchical/conditional VAE, latent-diffusion and normalizing-flows lessons
  point at planned topics and are labelled planned.

## Checks

All on the final build of 18 December 2026 (`dist-new-vae`, port 7253), Edge through Playwright,
persistent profiles with default font 16 and 32; scripts kept in the session scratchpad.

| Check | Widths / font | Result |
| --- | --- | --- |
| Load, console errors, page overflow, literal undefined/NaN/Infinity/null, all saved JSON loaded | 1280/16, 768/32, 390/32 | 0 errors, 0 overflow, none found, all 15 figures and labs rendered |
| Label checker (stroke, fill, arrowhead through label; overlap; outside drawing) at default and at every lab control's ends, combined extremes and every button | 390/32, 768/32, 1280/32 | 0 issues after fixes (first run found 19 page issues and lab-state collisions; fixed by relayout, collision-aware label placement in the ELBO lab, ring labels clamped inside the frame, numerals moved off the prior circles and de-duplicated in collapsed states) |
| Smallest drawing label | 390/32, 768/32 | 14.8 px and 28.8 px; nothing below 12 px |
| Display maths scrolling (inner `.lesson-math-display`) | 390/32, 768/32, 390/16 | none after three displays were broken into aligned lines |
| Raw TeX in rendered text, bare `monospace` code, broken inline code | same | none |
| Clipped text (textclip) | 390/32, 768/32 | 0 |
| Word breaks inside words (wordbreak) across lab states | 1280, 390, 768 at 32 | only breaks at hyphens of compounds; no mid-word splits |
| Drawing-to-controls gap | 390/32, 1280/32 | 28 px for every lab |
| `node scripts/find-jsx-comma-text.mjs` on changed JSX | — | no findings |
| Practice leak scan (answers and setup phrases against body, drawing labels, lab code and all programme files and outputs; lab ranges) | — | practice 1 and 5 renumbered because a lab state (m = 1.5, s = 0.5) or a body number matched; no remaining matches |
| Process-word scan | — | "earlier", "unchanged", "original" replaced in learner text |
| `npm run check:content` | — | passed |

Screenshots were looked at for every figure and lab at 1280/16 and 390/32; they are working
files in the scratchpad and not retained in the repository.

## Closure (round 1, 18 December 2026)

Independent closure reviewer. Build `dist-review289` on port 4796 (build start 04:52:31); every topic
source is older (newest: VaeFigures.jsx and VaeLabs.jsx 04:43, topic 04:38), and every
`public/learn-code/vae/` file is byte-identical to its `dist-review289` copy. Evidence and scripts:
session scratchpad `closure/vae/` (`vcheck.cjs`, `shots.cjs`, `anchors.cjs`, `out-*`, `shots-c390/`,
`rerun/`, `p7.out`, `p8.out`).

**Verdict: not accepted. One material defect.**

### Material

1. **[E] ELBO lab: the amber q(z) curve runs through the "posterior", "q(z)" and "prior" labels in
   reachable states** (`VaeLabs.jsx` `ElboLab`, label placement lines 39–47). Every-step sweep
   (m every 0.01 at s = 0.02, 0.05, 0.1, 0.5, 0.75, 1, 1.5; s every 0.01 at five means):
   at 390/32, s ≤ 0.1 with m 0.38–0.66 puts the q spike through "posterior" (26 steps per s), s ≤ 0.1
   with m 2.83–3.16 through "q(z)" (31 steps), s 0.5–0.75 with m −1 to −0.75 through "prior"
   (23–26 steps); the same at 768/32; at 1280/16 the "q(z)" and "prior" cases remain. Screenshots
   `shots-c390/elbo-m0.45-s0.02.png`, `elbo-m2.9-s0.02.png`, `elbo-m-1-s0.75.png`. Cause: `hit()`
   tests q only over a fixed z stretch that is narrower than the rendered label at large text, and
   the last fallback for "prior" reuses the colliding slot. **Fix:** test each candidate slot over the
   label's measured extent (in z, at the current font) against all three curves, include the q(z)
   label, and fall back to a slot outside the plot area (or a key) instead of a colliding one; rerun the
   every-step sweep at 390/32, 768/32 and 1280/16 with zero stroke-through-label hits.

### Minor

1. Ring lab, collapsed models (`RingPlot`): at β = 4 the whole decoder curve is one dot labelled only
   "z = −2", which reads as if only that code maps there; label it as all codes (e.g. "every z from −3
   to 3"). In the "sₓ starts at 1" model the "z = 2", "z = 0" and "z = −2" labels sit on training
   points and density cells (readable through the halo).
2. Trade-off figure: "β = 0.25" is placed between the β = 1 and β = 0.25 dots, starting right above
   β = 1 at 390; put it beside its own dot.
3. KL-cost figure labels use μ and σ ("μ = 2.2: 2.42", "σ = 0.25: 0.918") while §3's formula and the
   paragraph under the figure use m and s.
4. Code plane (CodeMeansFigure, CodePlaneLab): numerals 8 and 9 sit on dense dots of their own hue
   and are hard to read at 390; digit 5's hue `#6fd3c7` reads as mint, close to the green the site
   avoids. No "code 2" axis label (only "code 1 →").
5. Practice 7 and 8 evidence: acceptable (see (d) below), but the scripts exist only in the session
   scratchpad (`vae/practice/p7.py`, `p8.py`). Copy them with their outputs into this record folder
   (not `public/`) and cite the path in the author record.
6. Process: the drafted blueprint had no independent design review before implementation (SKILL.md,
   "Coordinate and close"); recorded, not blocking, since this review covers it.

### Judgements asked for

- (a) β = 1 overfits and β = 4 has the higher test ELBO, stated openly: acceptable and well handled
  (§7 warning, §8 "the safe conclusion is that these two models are close on new data").
- (b) IWAE not converged at K = 5000 on digits, stated on the page with ESS median 56, min 1:
  acceptable; it teaches the high-dimensional weakness rather than hiding it.
- (c) β-VAE through Burgess et al. 2018: acceptable. The body names Higgins et al. (2017) and the
  technical reference says the objective is stated in Burgess eq. 5; no claim beyond the objective
  is attributed to Higgins.
- (d) Practice 7/8 reference numbers from runs not in the public folder: acceptable under the
  evidence rules. Shipping them in `public/` would leak the answers; the rule is that a claimed
  number has an artifact behind it. I reran both scripts here: output byte-identical (ELBO −5.492,
  L1000 −1.657, exact −1.655; 8-dim β = 1: 28.02, 8 active, holes 0.986; β = 4: 20.14, 5 active,
  three KL 0.00, holes 0.148), which matches every number in both solutions. Retention is minor 5.

### Blueprint against the skill

The drafted blueprint in research.md has every field of a catalogue `plan(...)` entry. It has
outcomes the lesson teaches in order (1→§2, 2→§3, 3→§4, 4→§5–6, 5→§8–9, 6→§10, 7→§11), the exact
catalogue prerequisite titles, a visual question with labs, practice with changed contexts and two
programming extensions, misconceptions mapped to sections, and two canonical treatments
(Kingma & Welling 2019, Torralba et al. ch. 33) plus the primary papers. Foundational visuals are
drawn: the VAE anatomy on one digit and the two computation graphs before the behaviour plots.
Conforms.

### Verified clean

- Numbers: every prose, caption and FlowCheck number checked against the saved stdout and recomputed
  where possible (Python -B, SciPy quadrature): log p(60) −6.438; ELBO parts at (2.2, 0.25),
  (2.276, 0.112), (2.28, 0.02) = −1.665/6.011, prior −115.6; KL costs 2.42, 0.918, 1.70; dELBO/dm
  4.193 and 0.32 at m = 2.25; anatomy KL 6.43 and z = (1.96, −1.84); 39%/86% prior discs; σ median
  0.079; AE comparisons (0.0356, 0.0381, −10 to 22, 5.6%, 488 of 944, 0.0740) match autoencoders.jsx.
- Programmes rerun in a scratch copy (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, scikit-learn 1.7.2),
  stdout byte-identical: importance_traffic, elbo_two_ways, gaussian_kl, gradient_estimators,
  amortised_encoder, vae_numpy, vae_torch, iwae_estimate, prior_audit. vae_digits not rerun by me
  (the p8 rerun reuses its training code and reproduced).
- Practice: all eight solutions recomputed (P1 0.932/3.621/4.553; P2 −3 and −2.691; P3 −2, −6, −4.5,
  −54.5; P5 0.3, 184.32, 9.6). Leak scan of answers and setups (weather maps, parcels, reviews, birds,
  1,024 pixels, 0.18, L5 ring, 8-number code) against body, labels, programmes, outputs and JSON: no
  leak. Lab reach: ElboLab m ∈ [−1, 3.5], s ∈ [0.02, 1.5] cannot set either code number of P1;
  no lab reaches P3, P7 or P8.
- Rendering at 390/32, 768/32, 1280/32 and 1280/16 (direct load): no page overflow, no figure or
  table scrolling sideways (only code `pre` blocks scroll), no clipped words, no mid-word breaks
  (hyphen compounds and `<wbr>` file-name breaks only), no literal undefined/NaN/Infinity/null, no raw
  TeX outside code, no console errors. Smallest drawing label 14.8 px at 390/32 (14.4 at 1280/16).
  Static figures: no label overlap, outside or stroke-through. CSS braces balanced (36/36).
  `find-jsx-comma-text.mjs`: no findings.
- Lab sweeps (every slider step of the label-moving sliders; gradient lab every m step × 1/10/100;
  ring lab all four models; code plane five β × 17 × 9 probe positions): GradientLab and
  CodePlaneLab clean apart from the minors; readouts finite in all 4,199 states per width.
- Control gaps at 390/32 (to every svg and readout of the lab): largest 567 px < 844.
- Links: every same-site lesson link (13 target pages) loads, and all ten section anchors resolve.
- Process words: none in learner-facing text.
- `ledger-row-proposal.json`: all 35 raw-byte SHA-256 hashes recomputed and matching.

## Corrections (after closure round 1)

Each closure finding and what changed. All edits are in the lesson's own files; no shared component,
CSS, ledger or registry file was touched.

1. **ElboLab label collisions (blocking).** The fixed-stretch `hit()` test is gone. A new
   `ElboLabels` component in `VaeLabs.jsx` places the three curve labels (posterior, q(z), prior) in
   turn. Each label tries a short list of slots beside its own curve. A slot is free only when the
   label's box, measured in drawing units at the current font (10 units tall, about 6.4 units per
   character), is crossed by none of the three curves (prior, posterior, q, each traced every half
   unit across the label's full width) and by no label already placed. A label with no free slot moves
   to a new 14-unit row above the plot, at the left, centre or right for prior, posterior and q(z), so
   it is never dropped. The nats scale moved down 14 units and the canvas grew from 224 to 238.
   Sweep (reviewer's `vcheck.cjs`, adapted to port 7253 and widened): m every 0.01 from −1 to 3.5 at
   s = 0.02, 0.05, 0.1, 0.11, 0.25, 0.5, 0.75, 1, 1.5; s every 0.01 from 0.02 to 1.5 at m = −1, 0, 1,
   2.28, 3.5; plus the three preset buttons. That is 4,808 states per width. Results at 390/32, 768/32
   and 1280/16 are given under item 7.
2. **Ring lab, collapsed models.** When the five decoded tick points (z = −2 … 2) lie within 90
   drawing units of each other, the per-dot "z = …" labels are replaced by one caption below the frame:
   "dots for z = −2 … 2 coincide" (β = 4, spread 0.06 data units), or "dots for z = −2 … 2 run
   <direction>" with the direction computed from the decoded ends (sₓ-starts-at-1 run, spread 1.23).
   All five dots are drawn. In the working models, z labels now also avoid the training points and
   the denser cells of the model density (relative density > 0.2) when choosing a slot.
3. **Trade-off figure.** The β = 0.25 label is centred 9 units above its own dot.
4. **KL-cost figure.** μ and σ became m and s in the point labels, the axis labels, the two curve
   titles ("location cost m²/2", "spread cost (s² − 1 − log s²)/2") and the aria label, matching §3.
5. **Code plane (static figure and lab).**
   - The digit numerals carry a 5 px dark halo (inline stroke width), so 8 and 9 read on top of their
     dots at 390.
   - `digitHue[5]` changed from `#6fd3c7` (green-teal) to `#e0393e` (a deep red, darker and redder than the salmon of digit 3 and the pink of digit 0).
   - Both plots have a "code 2 ↑" label above the top-left corner and a "code 1 →" label under the
     bottom-right. The static figure gained the "code 1" label too.
   - The plots moved down 14 units to make room, and the lab's probe hit-area was re-measured to match.
   - The sweep still lists "numeral over training-dot circles" for every state. That is by design:
     each numeral sits at its own class median among its own dots, and the halo keeps it legible.
6. **Practice 7 and 8 runs.** The scripts and their verbatim stdout were copied to
   `docs/teaching/skill-conformance-review/vae-elbo/practice-runs/`:
   - `practice7_iwae_ring.py` and `practice7_iwae_ring.stdout.txt`
   - `practice8_wide_code.py` and `practice8_wide_code.stdout.txt`

   They are cited in the Author record.
7. **Checks on the final build** (`dist-new-vae`, port 7253): see the table below.

| Check (final build, port 7253) | Result |
| --- | --- |
| Every-step lab sweep (`vcheck.cjs labs`), 390/32 | ElboLab 4,808 states: 0 label issues. GradientLab 424: 0. RingLab 5: 0. Code plane 766: only numeral-over-own-dots (by design, haloed). 0 console errors. |
| Same, 768/32 | Same: 0 / 0 / 0, numeral-over-own-dots only, 0 errors. |
| Same, 1280/16 | Same: 0 / 0 / 0, numeral-over-own-dots only, 0 errors. |
| `labelcheck.cjs` (page SVGs plus labs), 390, 768, 1280 | 0 issues at each width (33 page SVGs, 191 labels). The first pass found the moved β = 0.25 label crossing a grid line and then overlapping β = 1. The trade-off labels were re-placed (β = 0.25 below its dot, β = 1 above, β = 4 above-left) and the check rerun clean. |
| `textclip.cjs`, 390, 768, 1280 | 0 clipped words. |
| `wordbreak.cjs` (root `.vae-lesson`) | Breaks only at hyphens or the en dash in "1–3" (for example generative-modelling, log-likelihood, β-VAE, scikit-learn); no mid-word breaks. |
| `minfont.cjs`, 390/32 | Smallest drawing label 14.8 px, prose 23.0 px; nothing below 12 px. |
| `mathcheck.cjs`, 390/32, 768/32, 1280/16 | No scrolling display maths, no raw TeX, no bare-monospace code, no overflow. |
| Screenshots at 390 | ElboLab at (2.28, 0.02), (−0.6, 0.5) and (0, 1); ring sₓ-starts-at-1 run; code plane; trade-off figure. All checked by eye. |
| `scripts/find-jsx-comma-text.mjs` (topic plus four lab/figure files) | No findings. |
| `npm run check:content` | Passed. |

The sweeps ran on the build before the last two changes. Those changes were the trade-off label offsets
(a static figure that no lab draws) and the digit-5 hue (colour only). Label check and screenshots
were repeated on the final build.

## Closure recheck (round 2, 18 December 2026)

Build `dist-review294`, port 4795, build start 07:35:25. Every topic source and record file is older
(newest VaeShared.jsx 07:30:00, VaeFigures.jsx 07:24:39). `public/learn-code/vae/` is byte-identical
to its dist copy. All 35 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed: all match.
Evidence: session scratchpad `closure/vae/` (`vcheck2.cjs`, `r2l*.log`, `r2p.log`,
`shots-r2s390/`, `shots-r2s768/`, `shots-r2s1280/`, `probe3.cjs`).

**Verdict: not accepted. One blocking regression.**

### Blocking

1. **Regression: ring figure and ring lab (β = 1 model), the "z = 1" label is placed inside the ring,
   away from its dot, at 390/32 and 768/32.** The dot for z = 1 is on the ring at the lower left; the label
   sits in the empty centre about 70 drawing units away, and "z = 2" moves to the bottom-left corner.
   Round 1 had both beside their dots, and 1280/16 still does. Cause: the new slot search avoids training
   points and dense density cells and falls through to an interior slot.
   Screenshots: `shots-r2s390/fig06.png` and `ring-0.png`; `shots-r2s768/ring-0.png`.
   **Fix:** keep each z label adjacent to its own dot, within about one label height, on the outward side.
   If every adjacent slot is busy, accept the haloed label over sparse points, or draw a short leader line.
   Never move it to a slot nearer another dot or the interior. Recheck all four ring models at 390/32,
   768/32 and 1280/16.

### Round-1 items

- **ElboLab (round-1 blocker): closed.** The every-step sweep now covers 4,808 states per width:
  - m every 0.01 at s = 0.02, 0.05, 0.1, 0.11, 0.25, 0.5, 0.75, 1, 1.5;
  - s every 0.01 at five means;
  - plus the presets.

  It gives 0 stroke, overlap or outside hits at 390/32, 768/32 and 1280/16, with no console errors. The
  header row never overlaps the nats scale or clips, checked in screenshots at (0.45, 0.02), (2.9, 0.02),
  (3.1, 0.05) and (−1, 0.75).
- **Ring collapsed models: closed.** At β = 4 the caption reads "dots for z = −2 … 2 coincide". The
  sₓ-starts-at-1 run reads "… run right to left", which matches the drawn dots. No collapsed-model label
  sits on points.
- **Trade-off labels: closed.** β = 0.25 sits below its own dot, β = 1 above, β = 4 above-left. All are
  unambiguous at 390 and 1280.
- **KL-cost figure: closed.** It uses m and s throughout.
- **Code plane: closed.**
  - The 5 px halo makes 8 and 9 legible at 390.
  - The "code 2 ↑" and "code 1 →" labels are present on both plots.
  - Probe hit-area: clicks at the screen points of codes (−3, 3), (0, 0), (3, −3), (−2, 1.5) and
    (1, −2.5) set the sliders to exactly those values at 390/32, 768/32 and 1280/16.
- **Digit 5 `#e0393e`: acceptable.**
  - Its nearest digit hue is digit 3 `#ef7d62`, at ΔE76 26.4; the others are 52–102.
  - It is ΔE76 33.6 from the lesson's rose `#f08a7a` for holes and off-data images. The holes are drawn
    as low-opacity cells, not dots, so the two do not read alike.
  - Contrast on `#0a0a0a` is 4.55:1.
  - The site reserves no saturated error red: lesson error text uses pale tints such as `#efb1c0` and
    `#edb195`.
  - It replaces the mint that was close to green.
- **Practice runs: closed.** The four `practice-runs/` files are byte-identical to the scripts I ran in
  round 1 and to my rerun outputs. They match every number the solutions quote.

### Regressions checked

- Page checks at 390/32, 768/32 and 1280/16, loaded directly:
  - no page overflow, no clipped words, no console errors;
  - no mid-word breaks (hyphens and `<wbr>` file names only);
  - no raw TeX outside code;
  - only code `pre` blocks scroll sideways;
  - static figures have no label overlap, outside or stroke issues;
  - smallest label 14.8 px at 390/32.
- Lab sweeps: GradientLab 424 and code plane 766 states per width are clean, apart from the haloed
  numerals over their own dots, which is by design. The largest control gap is 567 px, under 844.

### Minor (new, not blocking)

- The ring lab's β = 0.2 model has no "z = −1" label: its dot sits close to the z = −2 dot. This was
  already so in round 1 and I missed it then. Fix it together with the blocker.

## Corrections (after closure recheck round 2)

1. **Ring labels pulled into the interior (blocking regression).** The round-1 slot search tried to
   avoid training points and dense cells, and fell through to the empty centre. It is replaced by
   `placeTickLabels` in `VaeFigures.jsx`, which is used by both the §6 ring figure and the ring lab.
   - Each "z = …" label is tried just outside its own dot: a 5-unit gap, with the label box beside the
     dot. The first direction is straight outward from the plot centre; the next ones turn up to 90°
     either way. Inward directions are never tried.
   - A candidate is rejected if it leaves the frame, touches the decoder curve, another tick dot or a
     label already placed, or is nearer another dot than its own.
   - If no candidate at a 5-unit gap works, the same directions are tried at 16, 28 and 40 units, with a
     short leader line from the dot.
   - Training points and density cells may lie under a label; the text halo keeps it legible.
   - The frame clamp that moved labels away from their dots is gone.
2. **β = 0.2 model missing "z = −1" (minor).** The rule that skipped a label within 26 units of the
   previous one is removed. All five labels are always drawn, in every non-collapsed model, with a
   leader line where needed.

The collapsed-model caption (β = 4, and the sₓ-starts-at-1 run) is unchanged.

| Check (build `dist-new-vae`, port 7253) | Result |
| --- | --- |
| By eye: §6 figure and all four ring-lab models, at 390/32, 768/32 and 1280/16 (15 screenshots) | Every label sits beside its own dot on the outward side. None is in the interior or nearer another dot. All five labels are present for β = 1 and β = 0.2. In the β = 0.2 model the z = 0 dot lies on the chord inside the ring, and its label sits beside that dot. |
| `labelcheck.cjs`, 390, 768, 1280 (page SVGs plus every lab state it drives) | 0 issues at each width. |
| `vcheck.cjs` ring-lab sweep (all four models plus page checks), 390/32, 768/32, 1280/16 | No stroke, overlap or outside hits and no console errors. The only flags are labels lying over density cells or training points, which the recheck allows (haloed). |
| `scripts/find-jsx-comma-text.mjs` | No findings. |
| `npm run check:content` | Passed. |

## Closure recheck (round 3, 18 December 2026)

Build `dist-review297`, port 4795, build start 08:36:07.
- Every topic source and record file is older (newest VaeFigures.jsx 08:27:26, record 08:35:16).
- `public/learn-code/vae/` is byte-identical to its dist copy.
- All 35 SHA-256 hashes in `ledger-row-proposal.json` recomputed and matching.

Evidence: session scratchpad `closure/vae/`:
- `ringgeo.cjs`, which measures each label's distance to its own dot and to the nearest other dot;
- screenshots in `ring-r3-390/`, `ring-r3-768/` and `ring-r3-1280/`;
- `vcheck3.cjs` with outputs `out-r3p*` and `out-r3p*L`.

**Verdict: ACCEPT.**

### Round-2 items

- **Ring-label regression: closed.** I checked the §6 figure and all four ring-lab models at 390/32,
  768/32 and 1280/16, by eye and by measurement.
  - In the β = 1 model, every "z = …" label sits just outside its own dot, on the outward side. The
    label box is 10–17 px from its own dot and 30–228 px from any other dot.
  - No label is in the interior, no label is dropped, and no stroke, overlap or outside hit occurs.
  - The only checker flags are labels over density cells or training points, which is allowed because
    the labels are haloed.
- **β = 0.2 "z = −1": closed.** All five labels are drawn at every width.
- **β = 0.2 z = 0, judged as asked: acceptable.** Its dot lies on the chord inside the ring, and the
  label sits just to its lower left.
  - At 390/32 the label box is 12 px from its own dot and 13 px from the z = 1 dot. At 1280/16 the
    distances are 12 and 29 px.
  - The z = 1 dot already has its own label beside it, so the reading is unambiguous on screen.
  - Optional polish: place this label on the right of the chord dot, in the empty interior, to widen the
    margin at 390.
- **Collapsed models:** captions unchanged and correct.

### Regressions

None. At all three widths, compared with round 2:
- there are no new page-level issues outside the ring drawings;
- no overflow, clipped text, console errors or raw TeX;
- the smallest label is still 14.8 px at 390/32;
- the largest control gap is still 567 px.

The lesson is accepted for closure.
