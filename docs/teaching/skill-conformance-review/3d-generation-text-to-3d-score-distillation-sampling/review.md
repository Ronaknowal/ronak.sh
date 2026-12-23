# 3D Generation (Text-to-3D, Score Distillation Sampling): review record

## Author record

New lesson, revision 1, written 23 December 2026. This is the author's account, not an independent review.

**Scope.** Twelve sections: the loop and the data argument; forms of 3D output; volume rendering of one
pixel and its derivatives; the diffusion loss turned on the picture and the dropped factor; the KL
identity; where a run stops; SDS on digits; VSD; a voxel head from an exact 2D critic, Janus, painted
shape and camera conditioning; library practice; reconstruction and 3D diffusion; evaluation. Seven
practices, four labs. Blueprint, overlap table, coverage map and claim ledger: `research.md`.

**Numbers.** Every number in the text comes from a `.stdout.txt` file beside its program, from the saved
JSON files, from `gen-3d-models.js`, or from a cited paper. Main results:

- One-number scene: the mean residual equals the scaled KL slope at five noise levels to 0.001.
- Two kinds of lamp: SDS without a prompt stops at -0.45, between the groups; full gradient -0.89 and 1.14;
  guidance scale 3 stops at 2.15, which 1% of the prompted photos exceed.
- Digits (200 pictures per method): distance apart 0.572 held-out, 0.554 sampling, 0.022 SDS, 0.507 VSD at
  scale 1; SDS is 0.028 from the training average of its digit.
- Plane: SDS spread 0.02 over 256 runs, groups of 16 0.769, data 0.776. At scale 7.5 every distillation
  ends at height 3.97, the sampler at 2.48.
- Heads, three seeds: 5 of 16 front-like directions with correct view labels, 10 with 95% wrong back
  labels, 16 without labels. Eight runs are 0.023 apart; held-out heads 0.221.

**Known limits.**

- The 3D experiment has a 16-cubed grid, grey 16 x 16 pictures and a formula as critic. It shows
  mechanisms, not failure rates of real systems.
- The shares of front pictures (0.75) and wrong back labels (0.95) were chosen after trials; the page says
  so and shows both sweeps.
- The front judge only names the nearest known picture. It counts the smeared ball as a front and misses a
  faint second face; the page says both.
- Digits: one training seed and one distillation seed. An earlier separate run of the same settings gave
  the same SDS values to three decimals.
- VSD in 3D is not run; what it does with a single particle and a learned network is left open on the page.
- Painted shape is shown by construction, not produced by SDS.
- MVDream, Zero-1-to-3, LRM, Instant3D and TRELLIS are described from their papers. TRELLIS.2: the appendix
  with its limitations was not read. The tutorial slides from SIGGRAPH 2024 could not be reached and are
  not cited.

**Checks.** Built page (port 7271) at 390, 768 and 1280 px with 16 and 32 px default fonts: no page overflow,
console error, KaTeX error or scrolling equation. All 15 links to other lessons resolve to their headings. Label sweeps
at each width with a 32 px font (99 camera, 297 lamp, 24 plane and 27 head states) end with no overlap, crossing,
clipping or label under 12 px; the lamp lab first showed crossings and was redrawn. Words break only at their own
hyphens. Controls sit 28 to 211 px below their drawing. At 390 px with a 32 px font the span from a control to the
far end of what it changes reaches 1,005 px, more than one 844 px screen. Every drawing and lab was looked at.
`check:content` and `check:repository` pass.

## Closure (round 1)

23 December 2026, independent reviewer. Server 4795 (dist-review325, build started 10:55:32); all 40 listed files match
their SHA-256 hashes and are older than the build. **Verdict: not accepted. Four blocking items, all wording in
`src/learn/data/topics/gen-3d.jsx`.**

**Blocking**

1. Section 8 and "In brief": the lab question "Which of the two controls the spread, and which moves the centre?", the
   answer "Guidance moves the centre", and "restores the spread, not the centre" say that guidance leaves the spread alone.
   `plane_particles.py` and the lab show the opposite: groups of 64 go 0.777, 0.525, 0.387, 0.370 at scales 1, 2, 4, 7.5.
   Fix: say that the group brings the spread back, and that the scale moves the centre and also narrows the spread to
   about half; reword the question and the ending.
2. Terms used before they are explained. (a) Section 7 "The label judge": never introduced; it is a logistic-regression
   classifier trained on the 1,500 real digits. (b) Section 5 "the KL divergence": the central result rests on it, with
   no meaning or link. (c) Section 8 "FID": no meaning or link at first use. Fix: one sentence each, with links to the
   KL lesson (`entropy-cross-entropy-kl-divergence`) and to section 3 of the metrics lesson.
3. Section 9 claims more than its runs. "No share gives a head with one face" rests on five shares at scale 1 with steps
   20-980. And "with no direction 16" does not hold in reachable lab states: told nothing, scale 7.5 or 30 with steps
   20-500 gives 0 of 16 in all seeds (a ball of hair), which the text never explains. Fix: limit the claim to the shares
   and settings run, and add a sentence on the 0 state.
4. Section 8, ProlificDreamer FID: 90.1 is SDS at scale 100 and 66.7 is VSD at 7.5 (its table of 2D results). The page
   gives them as "the same direction" as our equal-scale comparison without saying so. Fix: state both scales and that
   method and scale change together.

**Minor**

- "Three routes side by side": the first heading is empty, so cards at 390 (16 and 32 px) and 768 (32 px) start with a
  stray ":". Name the heading (for example "Question").
- Section 3 "With a fully opaque ball the front picture never changes": it never changes at any opacity (all 99 states).
- Section 9 "slightly blurred" pictures: the critic adds noise of 0.1 per pixel; section 7 uses "blurred" for averaging
  neighbours. Say "with a little noise on each pixel".
- "real heads", "a real head has 5": these are drawn heads. Say "unseen heads".
- Section 7 "beyond the range of real ink": the count uses 1.1, not 1.
- LoRA has no link or gloss beyond "small add-on".

**Checked.** Derivations redone: the three-factor gradient, the KL gradient and its weight, the exact normal guess, VSD and
its group-of-one case, compositing and its derivatives. All seven practices recomputed and leak-checked; no lab state
reproduces one. Rerun with identical output: `one_ray`, `sds_step`, `lamp_landscape`, `annealed_lamp`, `judge_checks`,
`library_loss`, `painted_board` (and its JSON), `plane_particles` (and its JSON), `front_share`; six of the 27 head
settings at seed 0 give byte-identical pictures. Labs: all 711 states at 390, 768 and 1280 px with 32 px, and at 390 and
1280 px with 16 px: no overlap, crossing, clipping, overflow, scrolling equation or console error. The label tool flags the
loop figure's arrow, which passes behind a filled label box; seen clear. Control gaps: at most 669 px at 390, 476 at 768,
384 at 1280 (32 px font), all under one screen. The 1,005 px span is a far-edge measure, which the rule does not use: it
passes. Link targets compared with the headings of the linked lessons.
Papers read as web copies: DreamFusion, ProlificDreamer, Hong et al., MVDream, LRM, Instant3D, TRELLIS, TRELLIS.2, T3Bench;
the numbers on the page match.

**Not checked.** `digit_distillation.py` was read, not rerun; the other 21 head settings, seeds 1 and 2, the wrong-label
sweep and the eight-run variety were not rerun. Not opened: Zero-1-to-3, Fantasia3D, SJC, DMD, McAllister et al., NeRF, 3DGS,
LAION-5B, Objaverse-XL, the survey, threestudio's code. No real learner was observed.

Evidence: scratchpad `closure/gen-3d/` (`page.cjs`, `shots/`, `s1.png` to `s5.png`, `heads.png`, `lamp.mjs`, `run/`).

## Corrections (round 1)

23 December 2026, author. Every finding was checked against the program outputs before the page was changed; all of them
were right and all were applied.

**Blocking**

1. Section 8 and the ending. The text now says that the group brings the spread back, and that the scale narrows it
   (groups of 64: 0.78 at scale 1, 0.37 at 7.5; ordinary sampler 0.79 to 0.47) and moves the centre. The lab question
   asks what method and scale each do to centre and spread. "In brief" says the same.
2. Terms. Section 7 introduces the label judge (logistic regression on the 1,500 training digits). Section 5 gives the
   meaning of the KL divergence with a link to its lesson. Section 8 explains FID with a link to section 3 of the metrics
   lesson.
3. Section 9. The front-share claim is limited to its 15 runs (five shares, three seeds, scale 1, steps 20-980). The count
   of 16 is limited to scales 1 and 7.5 with all noise steps, and the 0 of 16 state is described: a ball with no face on
   any side. Pictures of that state were looked at. No cause is claimed, because none was tested.
4. ProlificDreamer. Both scales are stated (SDS 100, VSD 7.5; its appendix K was read again), and that method and scale
   change together, so the gap does not measure VSD alone.

**Minor**: table heading "Property"; section 3 holds for any opacity; "a little noise on every pixel" (also in the
docstring of `head_critic.py`, no code changed); "unseen heads" in the text and "a correct head has 5" in the lab, where
the unseen heads have not been introduced; the ink range and the ±1.1 limit are stated; LoRA has a gloss and a link.

**Found in the reread**: "all 256 runs on one point" is now "almost" (spread 0.017); "just as far" is "about as often"
(64.9% and 62.5%); "identical pictures" is "nearly identical"; "from 90% every run has two faces" is "at 90% and 95% all
three seeds"; "the best compromise" is "the result"; the section 9 description names the opening scale and noise steps;
the ending no longer says that every critic that sees one picture at a time gives too many faces; the reasons for leaving
out the network's derivative are given to DreamFusion rather than to all large models.

**Checks after the corrections.** Build passed. Three labs (stop, particles, head) swept at 390, 768 and 1280 px with 32
and 16 px fonts, 348 states each time, 2,088 in all: no overlap, crossing or clipping, no console error. No page overflow,
scrolling equation or KaTeX error in those six views; the only words split across lines split at a hyphen. "Three routes" was looked
at as cards at 390 and 768 px (32 px font): each card starts with "Property". All 18 lesson links open and their anchors
exist. The comma scan, `check:content` and `check:repository` passed. The cameras lab was not swept again (unchanged), and
no program was rerun except spot runs of `head_critic.py` and `lamp_landscape.py`, whose results match the page.

## Closure recheck (round 2)

23 December 2026, the round 1 reviewer. Server 4796 (dist-review326, build started 11:42:06); all 40 listed files match
their hashes and are older than the build. **Verdict: ACCEPT.** The four blocking items and all six minor items are closed.

- The rendered text of rounds 1 and 2 was compared line by line, so every changed sentence was read. The changes agree
  with the program outputs: spread 0.777 to 0.370 (groups of 64) and 0.787 to 0.472 (sampler), 64.9% and 62.5% beyond 1.1,
  the wrong-label rows, and the 15 front-share runs. The practice tasks and solutions are unchanged, and the new wording
  gives none of them away.
- 0 of 16: told nothing, scale 7.5, steps 20-500 gives 0 for all three seeds, and the picture shows a ball without a face.
  Pictures at front shares 0.31 and 0.5 (seed 0) were made again: no face either.
- "Three routes" was looked at as cards at 390 px (16 and 32 px fonts) and 768 px (32 px): each card starts "Property:".
- All 18 lesson links were opened and their targets exist. LoRA opens section 4 of the transfer lesson, which derives
  low-rank updates; FID opens section 3 of the metrics lesson.
- `head_critic.py` differs from the version run in round 1 only in one docstring word; the other programs are unchanged.
- All 711 lab states at 390, 768 and 1280 px (32 px font) and at 390 and 1280 px (16 px): no overlap, clipping, page
  overflow, scrolling equation or console error. Largest control gaps 669, 476 and 384 px, under one screen.

No minor items remain. Not checked: the same programs, settings and papers as listed in round 1. ProlificDreamer's scales
rest on the round 1 reading.

Evidence: scratchpad `closure/gen-3d/r2/` (`page.cjs`, `links.cjs`, `text.txt`, `shots/`, `sheet.png`, `share.png`).
