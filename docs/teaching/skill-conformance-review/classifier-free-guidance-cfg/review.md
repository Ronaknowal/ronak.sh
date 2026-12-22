# Classifier-Free Guidance (CFG): review record

## Author record

New lesson, revision 1, full mode, written 18 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed. I drafted one at the top of [research.md](research.md)
using the plan fields of `cross-domain-expansion.js` (visual with an explicit type, sources as
URLs, prerequisites as exact catalogue titles); the shared curriculum files were not edited. The
lesson builds on the DDPM lesson (links #5, #6, #8, #10) and the DDIM lesson (#4, #8) instead of
re-teaching ε-prediction, the score view, x̂₀ or the scheduler. It teaches: the conditional model and
why it reproduces class overlap; Bayes' rule for scores; classifier guidance (noise-aware classifier,
tilt per noise level); the implicit classifier and the CFG rule, with the s / w / Imagen-w
conventions; the x̂₀ extrapolation at one point; exact equivalence of classifier and classifier-free
guidance and why it fails for trained networks; one network with label dropout and two-pass sampling;
the fidelity/diversity trade (exact and trained 2-D, ImageNet tables); saturation, train–test
mismatch, static/dynamic thresholding and guidance rescale on digits; the tilted-distribution test,
DDPM vs DDIM under guidance and where in the noise range guidance acts; the diffusers bridge.
Linked as planned without anchors: score-based SDEs (as instructed), latent diffusion, evaluation
metrics, flow matching, controllable generation, CFG for LLMs. Other links: foundation lesson (#6),
Bayes, logistic regression, decoding strategies. Coverage map, sources and claim ledger:
[research.md](research.md).

**Route.** Shared opening (summary, prerequisites, exploration, first-pass route), nine numbered
sections, practice and the shared ending. Section anchors:

1. `1-asking-a-diffusion-model-for-a-class` — DataFigure, conditional model, the overlap.
2. `2-bayes-rule-for-scores-and-classifier-guidance` — Bayes for scores, classifier guidance.
3. `3-guidance-without-a-classifier` — implicit classifier, CFG rule, conventions, GuessFigure,
   `guide_point.py`, check question.
4. `4-one-network-two-models` — label dropout, BatchFigure, `cfg_core.py`, p_uncond.
5. `5-what-guidance-does-to-the-samples` — `guide_2d.py` (exact and trained), PlaneLab, FID/IS.
6. `6-real-data-guided-digits` — `cfg_digits.py`, DigitsLab, thresholds and rescale.
7. `7-where-guided-samples-really-go` — `tilt_2d.py`, TiltLab, Bradley & Nakkiran, limited interval.
8. `8-the-same-guidance-in-a-library` — `cfg_bridge.py`, defaults, guidance only above 1, negative
   prompts.
9. `9-deeper-what-the-papers-measured-and-what-came-next` — D&N table 4, H&S table 2, GLIDE,
   Imagen, autoguidance, LLM guidance, limits.
10. `10-practice` — eight tasks with hints and solutions (six core, two deeper).

**Programmes.** `public/learn-code/cfg/`: README.md, data-provenance.md, `mixture_2d.py`,
`cfg_core.py`, `guide_point.py`, `guide_2d.py`, `tilt_2d.py`, `cfg_digits.py`, `cfg_bridge.py`,
byte-identical copies of the DDPM/DDIM lessons' `ddpm_core.py` and `ddim_core.py` (cmp checked), and
the saved results `cfg-digits.json` (digit lab) and `cfg-2d-model.json` (plane network, read by the
bridge). The DDPM/DDIM networks are unconditional, so none is reused; the digit network keeps DDPM's
design, split, seeds and settings with a label input, and the page does not claim it is the same
network. Every output on the page is verbatim stdout of a run here (Python 3.12.8, NumPy 2.4.4,
PyTorch 2.6.0+cu124 on the CPU, scikit-learn 1.7.2, diffusers 0.35.2). Nothing was installed;
nothing was downloaded except the papers and pages read for research (Ho & Salimans' PDF text
extracted in the session scratch folder, not kept in the repository).

**Wiring.** Manifest entry `classifier-free-guidance-cfg` → `./topics/cfg.jsx`, added after the
score-based entry (the only shared file touched, as the brief allows). No blueprint file (that would
edit the shared `blueprints/index.js`). Lab components in
`src/learn/components/lesson-labs/cfg-reading-flow/` (`CgShared.jsx` and `cfg-reader.css` are a copy
of the DDIM primitives under `cg-` names, with a class-hue array added; `CgFigures.jsx`, `CgLabs.jsx`);
browser model module `src/learn/data/cfg-models.js`, which imports `ddpm-models.js` and
`ddim-models.js` without changing them. Builds regenerated `src/learn/data/generated/*`; the
generated navigation lists no prerequisites for this topic because the catalogue has no blueprint.

### Checks run

On the final build (`dist-new-cfg`, port 7254), Edge with persistent profiles whose default font is
32 px and 16 px. Check scripts in the session scratch folder (`cfg/`: `sweep.cjs`, `textcheck.cjs`,
`states.cjs`, `shots.cjs`, `bodytext.cjs`, `rerun.sh`, `compare_outputs.py`, `lc/labelcheck.cjs`,
`x/practice.py`, `x/p7.py`); kept here: `lab-values.mjs` and `leak-check.py`.

- **Programmes.** All five shown programmes rerun from a scratch copy (`rerun.sh`): every output on
  the page equals the rerun's stdout byte for byte; both JSON files byte-identical; no stderr; no
  `__pycache__` in `public/`.
- **Browser models against Python.** `lab-values.mjs` prints every lab value over all reachable
  states (plane 3 × 13, tilt 11 × 2, digits 7 × 10). Lab numbers quoted in the prose come from it
  (91.8%, 60.3% / 0.422, 1.255; tilt 2.286 / 1.248). The browser's tilted-distribution means equal the
  Python grid's to three decimals (1.000, 1.076, 1.119, 1.170, 1.204).
- **Label sweep** (`sweep.cjs`: every combination of choice groups × every select option × every
  slider step): plane 42, digits 70, tilt 24 states; labels ≥ 12 px, inside the drawing, no overlaps,
  no stroke or fill through a label, no literal undefined/NaN/Infinity/null, no page overflow, no
  console error. 0 issues at 390/32, 768/32 and 1280/16 after fixes (boundary rays clipped to the
  frame geometrically, edge tick labels removed, guess-figure labels moved, batch cells unfilled and
  re-laid out, "one network" label spacing). Independent `labelcheck.cjs` (closure tool) at 390/32: 0 issues on 44 SVGs and the lab states it drives.
- **Text and layout** (`textcheck.cjs`, all `<details>` open) at 390/32, 768/32, 1280/16, 1280/32,
  390/16: page overflow 0, no scrolling equation (one equation split into two aligned lines), no
  mid-word break (a long pipeline class name replaced by words in prose), no bare monospace;
  raw-notation hits only programme file names (a key label's "^s" replaced by a superscript).
  Largest control-to-target gap 719 px (390/32, plane lab), 446 px (768/32), 147 px (1280/16), all
  under one viewport.
- **Looked at** every figure and lab at 1280/16 and 390/32, and states: plane s = 0.5, 2, 6, class
  left; digits s = 0, 1, 2, 8, 8 clipped, 8 dynamic, digit 3 and 5; tilt s = 1, 3, 6, DDPM. Prose
  corrected to match: dynamic thresholding gives grey, near-identical digits (not "heavy"), with the
  reason (one or two wild pixels set r).
- **Practice leaks** (`leak-check.py` on the rendered body with drawing labels, descriptions and
  programme listings and outputs, on `lab-values.mjs` output over all states, and on every file in
  `public/learn-code/cfg/` including JSON): 40 hits, all numeric or word coincidences of unrelated
  quantities (the plane lab at s = 2.5; precision 0.61; a pixel share 0.106; the top class's data
  confidence 0.855; an x̂₀ height 3.992; digit readouts 25.x%; "start"/"starting" for "star"; "halfway"
  in two unrelated sentences) plus JSON pixel values. No practice setup is reachable by a lab: labs use
  the three blobs with ordinary guidance; practices use other predictions, a 1-D two-class model, a
  four-point table, interval guidance and a negative class, which no lab offers. No programme computes
  a practice answer.
- **Process words**: none in learner text (three subject uses of "unchanged" rephrased).
- `node scripts/find-jsx-comma-text.mjs` on the JSX files: clean. `npm run check:content`: passed.

**Open.** Independent review not yet done; no real learner walkthrough. For the coordinator: copy the
drafted blueprint into the catalogue if wanted; update the score-based and latent-diffusion links
from "planned" when those lessons are accepted. Shared change needed: none.

- Coordinator edit (18 December 2026, before closure round 1): Score-Based Models & SDEs is now published, so "(planned)" was removed after its link; the hash was refreshed.

## Closure (round 1, 18–22 December 2026)

Independent closure reviewer. Server http://localhost:4795 (dist-review298, build start 09:08:52 on 18 December). All topic sources are older than the build start; `cfg.jsx` is the newest, at 09:08:50. Evidence and scripts are in the session scratch folder `closure/cfg/`: `check.cjs`, `shots.cjs`, `words.cjs`, `p78.py`, `cmpout.py`, `hist.mjs`, `run/`, `res-*/` and `shots-390-32/`.

**Verdict: not accepted. Five blocking defects.**

### Blocking

1. **§7 "when the push happens" and the practice 7 solution contradict their own numbers** (cfg.jsx §7, third paragraph, and the practice 7 solution).
   - My rerun of `p78.py` reproduces the practice 7 reference exactly. Guidance on only the nine lowest-noise steps (199–1) takes the share from 0.920 to 1.000 and the spread from 0.725 to 0.538. That is 76% of the narrowing of s = 4 everywhere, and it lifts the height to 1.23.
   - `tilt_2d.py`'s own table shows the s = 4 guess falling to 1.662 at step 200 and then rising to 1.942.
   - So these sentences are false on the plane: "at the lowest levels the classes are already separated, so the implicit classifier has little left to do", "the guidance term fades, too late to pull the samples back", and "Practice 7 measures the same on the plane" (meaning Kynkäänniemi's "largely unnecessary at low noise").
   - The noisy blobs still overlap at step 199 (signal share 0.66).
   - **Fix:** describe what the plane shows. High-noise steps do least for share and spread, the middle does most, and the last steps still narrow the samples. Describe the dip and rise of the guess. Report Kynkäänniemi's finding as theirs, on images, not as "the same".
2. **One symbol, two meanings in §9** (Dhariwal and Nichol's table 4).
   - On a conditional model, D&N's classifier scale counts from the conditional model (see the §3 check question). Their "scale 1" there is this lesson's s = 2, and their "scale 10" is s = 11.
   - The unconditional rows use the s of §2.
   - "from FID 10.94 without guidance to 4.59 with scale 1" therefore clashes with §2, where s = 1 is the conditional model.
   - **Fix:** state the convention and the equivalents.
3. **Practice leaks.**
   - **Practice 2:** §8 states its answer and setup value: "at 1 or below … one network evaluation per step, so a scale of 0.5 there is not the halfway mix".
   - **Practice 4:** §9 answers its last question, giving the equal-compute argument with 3.02 at w = 0.4 against ADM-G's 2.97.
   - **Fix:** reword the body, or change the practices.
4. **BatchFigure accents.** The combining hat and tilde in "ε̂" and "ε̃" render beside the letter and read as "ε^" and "ε~". Seen at 390/32 (zoom `zoom-ehat.png`) and at 1280/16.
   - **Fix:** position the accent as its own glyph or path, then look at the result.
5. **TiltLab histogram clipped.** The density scale tops out at 1.45, but DDIM bars reach 1.56 (s = 5), 1.58 (s = 5.5) and 1.66 (s = 6). The tallest bars are cut flat (`hist.mjs`).
   - **Fix:** scale the peak to at least 1.7, or to the data.

### Minor

- **§1.** "A perfect conditional model … puts about 8%": a perfect model gives the data's 10%. The 8% is the 50-step sampler.
- **§7.** "Bradley and Nakkiran prove this in general" overstates their result. Say they show that, in general, neither sampler gives the tilted distribution and that the two can differ.
- **§8 and the bridge programme.**
  - The "guidance only when guidance_scale > 1" claim is correct for diffusers 0.35.2. Checked in `pipeline_stable_diffusion.py`, the `do_classifier_free_guidance` property `_guidance_scale > 1 and unet.config.time_cond_proj_dim is None`, and in `pipeline_dit.py`, lines 173–212.
  - But `cfg_bridge.py` does not show this. Its scale-1.0 row runs the two-pass line, which the pipeline would skip.
  - Print the switch from the source, or say in the prose that it comes from reading the pipeline source.
- **Practice 4 solution.** "About what ADM-G's roughly 256 steps cost with a small classifier": at the task's own 0.4 classifier cost that is about 358 evaluations. Reword.
- **TiltLab.** In the DDIM states, the amber sample-mean line is hidden inside the amber bars.
- **Plane lab.** The faint pink and coral data dots are hard to tell apart (optional).
- **Code listings** scroll sideways at 1280/16. This is the known shared follow-up.
- **Drafted blueprint (research.md).** It follows the stored catalogue schema fields.
  - Outcome 6 promises "explain why DDPM and DDIM differ under guidance", but the lesson only measures this and cites the paper. Add one sentence of mechanism, or trim the outcome.
  - The prerequisites field mixes in planned and later topics. Latent diffusion, flow matching, controllable generation and CFG for LLMs belong in a separate links note.

### Checked and correct

- **Programmes.** All five programmes were rerun in a scratch copy with offline flags. Every stdout is byte-identical to the page, both JSON files are byte-identical, and there was no stderr.
- **Copied code.** `ddpm_core.py` and `ddim_core.py` are identical to the DDPM and DDIM lessons' copies.
- **Ledger.** All 21 raw-byte SHA-256 values in ledger-row-proposal.json match.
- **Lab values.** `lab-values.mjs` reproduces every lab number quoted in the prose: 91.8%, 60.3%, 1.255, 2.286 and 1.248; the DDPM bars at s = 6 have mean 1.619 and sd 0.429, so they are wider. The digit-lab states match the prose, including the grey dynamic-threshold 3s.
- **Practices 1, 3 and 5:** recomputed and correct. Practices 7 and 8 reproduced exactly, including the 21/20/9 step counts.
- **§§1–8 prose numbers** match the programme output tables. The s and w conversions in §§3 and 5, practice 2 and the Imagen convention are correct.
- **Conditions on equations.** Bayes' rule for scores and the "≈ when accurate" condition are stated. The DDPM/DDIM difference (1.934 against 1.515 at s = 4, 4,000 starts) is far above sampling noise.
- **Rendering.**
  - Label sweep over 131 lab states at each of 390/32, 768/32, 1280/16 and 1280/32: no small, outside or overlapping labels, and no marks through labels.
  - No page overflow on a direct load or with all details open, and no console errors.
  - No mid-word splits: only splits at hyphens.
  - The largest control gaps are 719, 446 and 147 px, all under one viewport.
- **Text and code checks.** No process words. The JSX comma scan is clean. CSS braces balance (36/36).
- **Not verified.** I could not check the paper table values independently, because downloads were not allowed.

## Corrections (after closure round 1, 22 December 2026)

The author's fixes, in the order of the closure above. No programme or JSON changed. The digit
programme was not rerun: its file is unchanged and the closure's rerun matched it byte for byte.

**Blocking**

1. **§7, when the push happens.** Rewritten in two paragraphs.
   - At high noise every sample is steered the same way, but the state carries almost no signal, so later steps can undo much of the push.
   - The guided guess then comes down (2.0 at step 300, 1.66 at step 200) and rises again to 1.94. Near the data the noisy classes still overlap (66% of the signal's variance at step 199), so samples near a boundary are still pushed away from the other classes.
   - The second paragraph states practice 7's pattern on the plane: high noise does least for share and spread, the middle does most, and the last nine steps alone still narrow the samples markedly.
   - Kynkäänniemi et al. is now reported as their finding on image models. A sentence adds that on the plane the low-noise steps are not unnecessary.
   - The false sentences are gone: "little left to do", "fades, too late" and "Practice 7 measures the same".
   - Practice 7 solution: high noise does least for share and spread. The middle 20 steps narrow the spread more than guidance everywhere (0.466 against 0.479). The last nine steps give share 1.000 and spread 0.538, 76% of the full narrowing, linked to the guess's rise from 1.66 to 1.94. Low noise is "not unnecessary on this data, unlike Kynkäänniemi's image models".
2. **§9, Dhariwal and Nichol.** The convention is now stated. On a conditional model their scale counts from the conditional model: their scale 1 is this lesson's s = 2 and their scale 10 is s = 11. On the unconditional model their scale is s. The text now says "with their scale 1" and "at their scale 10".
3. **Practice leaks.**
   - Practice 2's last part is replaced. It now converts Lin et al.'s 7.5 (s = 7.5, w = 6.5) and a paper's w = 2 (guidance_scale = 3), and notes that w = 0.3 passed as guidance_scale 0.3 switches guidance off.
   - Practice 4's last question is replaced. It now asks at what classifier cost classifier guidance at every step costs as much as classifier-free guidance at every step (k = 1, a whole network evaluation), with Ho and Salimans' remark on speed. This also removes the "~256 evaluations" minor.
   - `leak-check.py` needles were updated. The rerun found no hits for practices 2 and 4. The remaining hits are the same unrelated coincidences as before, plus "step 199" in §7's new text: that is the setup's range boundary, not a result, and §7's qualitative statement is the one the closure asked for.
4. **BatchFigure accents.** New `AccentCells` component: the hat and the tilde are drawn as their own strokes centred above the ε glyph, inside the cell. I looked at it at 3× zoom at 390/32 and 1280/16 (scratch `shots/zoom-batch-*.png`). The label sweep reports no stroke through the ε.
5. **TiltLab scale.** The density top is now 1.8; the tallest bar, 1.66 at DDIM s = 6, stays below it.

**Minor**

- **§1.** A perfect model puts 10% of its samples past a boundary, as the data do. The 50-step sampler of §5 gives 8% because it makes the class slightly too narrow.
- **§7, Bradley and Nakkiran.** Now reads "show that this is the general case: neither sampler generally produces the tilted distribution, and the two can produce different distributions".
- **Mechanism for the DDPM/DDIM difference.** One sentence added after the predictor-corrector description. DDPM's fresh noise lets it keep relaxing towards each level's sharpened distribution, while DDIM only follows the guided direction and carries the early push down. Blueprint outcome 6 now carries this mechanism.
- **§8 guidance switch.** The prose now says the condition comes from reading the pipelines' source (diffusers 0.35.2, not printed by the bridge). It notes the Stable Diffusion pipeline's extra condition (no guidance-step embedding), and that the bridge's scale-1.0 row runs the two-pass line, which the pipeline would skip.
- **TiltLab sample-mean line.** Now white and solid over the bars; the tilted mean stays white and dotted. The key reads "samples solid white, tilted dotted".
- **Plane colours.** The left class is now magenta (#d784dc), so it no longer sits close to the coral right class. This applies to every drawing and every aria label. The network box in the batch figure is now neutral grey, so it no longer shares a role colour.
- **Blueprint.** Planned and later topics (latent diffusion, evaluation metrics, flow matching, controllable generation, CFG for LLMs) moved into a separate "Links note". Score-based models stays as a soft prerequisite, linked as planned. Misconception (g) now points to §8 only.
- **Code listings scrolling at 1280/16.** This is the known shared follow-up; nothing was changed here.

**Checks rerun** on a fresh build (`dist-new-cfg`, port 7258, 3 GB RAM gate respected):

- Label sweep over every lab state (plane 42, digits 70, tilt 24) and all figures at 390/32 and 1280/16: 0 issues, no console errors.
- Page check at 390/32, 768/32 and 1280/16: overflow 0, no scrolling equation, no mid-word split, no raw notation outside programme file names, no bare monospace. Largest control gaps 719, 446 and 147 px.
- `lab-values.mjs` output is byte-identical to round 1.
- Leak check: as described above.
- `find-jsx-comma-text.mjs` clean; `npm run check:content` passed; no process words.
- Ledger proposal hashes refreshed.

## Closure recheck (round 2, 22 December 2026)

Same closure reviewer. Server http://localhost:4795, dist-review299, build start 13:03:09. All topic sources are older than the build start (the newest, the cfg-reading-flow components, at 12:48:27). The scope follows the recheck rules: the listed items plus regressions.

**Verdict: ACCEPT.**

### Blocking items from round 1

1. **§7 and practice 7: closed.**
   - The guess path (2.0 at step 300, 1.66 at step 200, then up to 1.94) matches `tilt_2d.py`.
   - The pattern sentence matches my practice 7 rerun (`p78.py`). Its numbers are unchanged and still reproduce.
   - The new solution claims check out: the middle range gives spread 0.466 against 0.479 for guidance everywhere, and the last nine steps give 76% of the full narrowing ((0.725 − 0.538) / (0.725 − 0.479) = 0.760).
   - The Kynkäänniemi finding is now reported as theirs, on image models.
2. **§9, Dhariwal and Nichol convention: closed.** Their scale 1 on a conditional model is s = 2, and their scale 10 is s = 11. This agrees with the §3 check question.
3. **Practices 2 and 4: closed.**
   - Practice 2: Lin et al.'s rule x_neg + w(x_pos − x_neg) with the empty prompt gives s = 7.5, which is w = 6.5. A paper's w = 2 is s = 3, so guidance_scale = 3. "w = 0.3 passed as guidance_scale 0.3 switches guidance off" is correct, since the switch is > 1.
   - Practice 4: 25(1 + k) = 50 gives k = 1. Parts (a)–(d) are unchanged and correct.
   - Leak grep of the body before the practice section: no hits for 6.5, guidance_scale = 3, w = 2, k = 1, "speed" or "whole network". The programmes and documents have none either.
   - The borderline §7 sentence ("Practice 7 separates the noise ranges…") states the qualitative pattern that round 1 asked the body to state, but no measured value. The practice's table and its link to `tilt_2d.py` stay with the learner. I judge it acceptable (see minor 2).
4. **BatchFigure accents: closed.** Looked at 2× zoom at 390/32 and 3–6× zoom at 1280/16 (`shots-390-32/batch2x.png`, `zoom2-hat.png`, `zoom2-tilde.png`). The hat and tilde are now centred over the ε and read as ε̂ and ε̃.
5. **TiltLab scale: closed.** The peak is now 1.8 and the largest reachable bar is 1.66 (DDIM, s = 6). The bars are not clipped in the s = 6 screenshot.

### Minors from round 1

All verified.
- §1 now gives 10% for a perfect model, and 8% for the 50-step sampler.
- The Bradley and Nakkiran wording is fixed.
- The new mechanism sentence agrees with their predictor-corrector account: in the SDE limit, a conditional predictor plus a Langevin corrector towards the powered distribution.
- §8 attributes the switch to the pipeline source, with the guidance-step-embedding condition (matches `pipeline_stable_diffusion.py`) and the note on the bridge's scale-1.0 row.
- The TiltLab sample-mean line is white and solid and visible over the bars, and the key is updated.
- The left class is magenta (#d784dc). It is distinct from coral and blue in the data figure and the plane lab, and it is not green.
- The network box is neutral grey.
- The blueprint now has a separate Links note, outcome 6 carries the mechanism, and misconception (g) points to §8.

### Regressions

None found.
- **Label sweep** at 390/32 and at 1280/16, with all three labs driven through every state (131 states per width): 0 issues, page overflow 0, no console errors. Largest control gaps: 719 px at 390, 147 px at 1280.
- **Programme outputs** on the page are still byte-identical to my round-1 reruns.
- **Ledger:** all 21 SHA-256 hashes match.
- **Text checks:** the JSX comma scan is clean, and there are no process words.

### Minor (non-blocking)

1. At 1280/16 the drawn hat and tilde sit within about 1 px of the top border of their cells. They are readable, but a little more headroom would help.
2. Optionally, word the §7 practice 7 sentence as a question ("which range does most?") rather than stating the pattern.
3. Code listings still scroll sideways at 1280/16. This is the known shared follow-up.
