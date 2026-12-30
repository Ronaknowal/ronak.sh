# Neural Population Dynamics & Latent-State Models: review record

## Author record

**Scope.** New lesson, revision 1 (module row 25): `src/learn/data/topics/neuro-popdyn.jsx`; drawings and labs in
`src/learn/components/lesson-labs/neuro-popdyn-reading-flow/` (PdShared, PdFigures, PdLabs, pd-reader.css); the
lab model `src/learn/data/neuro-popdyn-model.js`; the results module `src/learn/data/neuro-popdyn-results.js`
(written by judge.py); programs, the shared `lds.py` (byte-equal to the published state-estimation file, sha256
3bd4e4a1…63cc) and all runs in one file (`runs.json`) in `public/learn-code/neuro-popdyn/`. One manifest line added.
Design, design review round 30 and the response, and the stage-2 findings: research.md.

**What the page teaches.** A population's next state from its present one; the rocking chair on the creaking
porch (hidden tilt and speed, 40 Poisson floorboards, a push, nudges); the state-space model with an input, its
eigenvalues read as shrink and turn per bin, half-life and period; co-smoothing against forecasting, and which tests
dynamics; the trial average as rival and partner (average + residual model); why condition averages and a model
fitted without inputs cannot say who moves a population (free chair against a walked chair built to have the same
average path); residual dynamics with an instrument and its strength diagnostic, and why plain regression is
flattened; the kick test; deep rocking with one linear model, a switching model and a flow network; fixed points
by minimising the speed objective; which readings survive a change of coordinates. Simple rivals (flat mean, last
value, trial average, smoothing + factors, factors with fitted steps, plain regression, one linear model) are named
in the opening, each comparing section, the answer, the closing table and readiness.

**Drawings.** Fifteen, each where its object is first explained and walked through by its labels: tissue to
matrix to latent plane; three answers; the chair and its boards; the model block drawing; the free chair's phase
plane; the two scores; free and walked average paths (computed); residuals; the instrument (three panels);
the kick (computed from the runs); feet push and coasting; three model families; the fitted flow's fixed point
(from one run's weights); coordinates; the pipeline. Three labs: hidden state, forecasting, who moves the chair.

**Finals.** 160 saved runs, seeds 2501–2520. 9 of 13 lines held; A4, A5, B1 (check by construction) and B5 failed
and are printed as failed where judged, in the answer and in the closing material. Post-hoc observations are
labelled as seen after the final runs. The four pre-final setting changes are stated on the page. C's verdict on
the flow network rests on a margin clear of its interval, with the cut search stated as a weakening of that rival.

**Processor time: the cap was passed.** About 113 minutes against an agreed cap of 68 (saved runs report 62.6):
a stopped wrapper left two loops running; they re-queued runs, 94 runs were computed twice (deterministic by seed
and code; not compared, since no earlier output of a duplicated run survived; the 11 single runs an earlier
partial runs.json held compare exactly equal), and seeds 2504–2510 of the 40-trial world ran after the guard had
marked them "not run, budget". Stated on the page's methods note and in data-provenance.md. All 160 runs used,
as ruled. After the stop, the process list showed no python or bash process of this lesson alive.

**Checks run.**
- `test_popdyn.py`: 6 of 6 (lds.py hash; equal average paths, gap 5.6e-17; walked step from true residuals;
  instrument 0.901 against plain 0.614 and the flattening formula 0.595; rotation score of a pure turn; half-life
  and period). Output: `public/learn-code/neuro-popdyn/test_popdyn.stdout.txt`.
- `check_claims.py`: 70 of 70 hold (evidence/check_claims.stdout.txt); `--break` (one digit of the results module
  changed in memory) exits 1. It reruns judge.py into a temporary file and compares byte for byte, recomputes the
  headline medians from runs.json, checks each line's verdict and the key sentences in the rendered text
  (evidence/page.txt, from check_page.mjs at 390 px and 32 px), and checks every hand-typed number.
- `check_page.mjs` at 390 px/32 px, 768 px/32 px and 1280 px/16 px: see browser-checks.txt.
- `node scripts/find-jsx-comma-text.mjs`: nothing found for this lesson. `npm run check:content`: passed.

**Open for the closure review.** Why the walked chair's instrument reads high (.87–.95 against .85) was not
studied. The switching model's stickiness hit the top of its list in 17 of 20 runs. The page links planned
lessons (decoding, closed-loop decoding, memory models) that are not published yet.

## Closure (round 1, 2026-12-27)

**Verdict: NOT ACCEPTED.** Five blocking defects (B1–B5 below); minors follow. Independent reviewer; server
http://localhost:7743 (dist-review-popdyn, build start 16:15:11). Every topic source and every ledger file is older
than the build start (latest PdFigures.jsx 16:09:20). Scratch and screenshots:
`scratchpad/closure/popdyn/` (s390, z390 = 390/32 at 2x, s768, s1280 = 1280/16; logs in each `log.txt`).

**Verified.**
- Ledger: all 19 raw-byte SHA-256 values in ledger-row-proposal.json recompute equal.
- `lds.py`: sha256 3bd4e4a15e55bb56133bd9f86257027c8d0469e5ab6b6d8df8034e305e9163cc, `cmp` byte-equal to
  `public/learn-code/state-estimation/lds.py`.
- `test_popdyn.py` rerun from a scratch copy (with `../state-estimation/lds.py` beside it): stdout byte-identical to
  the shipped `test_popdyn.stdout.txt` and to the page's output block. `check_claims.py`: 70 of 70, repository
  unchanged afterwards. Practice 4 rerun (seed 777) reproduces 0.995/0.106/25.7, 0.993/0.103/25.3, plain 0.623.
- Practices 1, 2, 6, 7 recomputed and correct; no practice answer appears in the body, captions, drawing labels or
  any of the 70 lab states swept (4 + 60 + 6). Practice 8: see B1.
- Results: C1 −0.0288 [−0.0369, −0.0207] → page −.029 (−.037 to −.021); switching stickiness .995 (top of
  0.9/0.95/0.98/0.995) in 17 of 20 runs, two regimes 17 times; regimes–feet agreement median .537; B1 rotation score
  below .85 in 3 of 20 runs in each chair; kick medians .772/.113 (truth .850/.033), 200 kick trials (100 kicked).
- Kalman filter not re-taught: section 3 says the state-space model, filter, smoother and EM are taught in State
  Estimation and links it; the prerequisites and section 9 link it too; the Poisson branch only notes the filter is
  no longer exact.
- Budget disclosure (methods note "The processor budget was passed" and data-provenance.md): 113 against 68, 62.6
  saved, 94 runs computed twice and not compared, the stopped wrapper's two loops, seeds 2504–2510 run after the
  guard's "not run, budget", all 160 runs used. Plain and complete.
- Refused source (the bot-checked GPFA paper) named nowhere; the two 503 sources appear only in Further learning as
  "not read by us" with no claim. Labels: [source]/[choice]/[ours]; simulation stated as simulation; no clinical claim.
- Page checks on this build: 390/32, 768/32 and 1280/16, direct load, no page overflow, no table/drawing/lab
  sideways scroll, no equation scroll, no console errors; smallest drawing label 14.8 px at 390/32, 26.9 at
  768/32, 14.4 at 1280/16; every lab state (all 70) re-checked at 390 and 768 with no new faults; control gaps
  ≤ 293 px (390), ≤ 396 (768), ≤ 172 (1280). Code blocks scroll sideways (shared follow-up, not blocking).
  CSS braces balanced (49/49); find-jsx-comma-text clean; no run-ons, raw TeX or undefined/NaN in rendered text.

**Blocking.**
- **B1. Practice 8 solution is wrong about (ii).** With 𝐓 = [[1, 1], [0, 2]], 𝐓𝐀𝐓⁻¹ = [[0.9, −0.2], [0, 0.5]] is
  upper triangular, so the eigenvector of 0.9 is still (1, 0): the first axis *is* still the slow direction. The
  solution says "the slow direction is no longer an axis of the starting kind". Fix: choose a 𝐓 that moves the slow
  direction (e.g. 𝐓 = [[1, 0], [1, 2]], then recompute everything), or keep 𝐓 and say (ii) happens to survive this
  𝐓 but not a general one (e.g. swapping the axes), with only (iii) failing here.
- **B2. Failed lines and the switching rival's freedom not carried into the conclusions.** B5 (kick bounds .8/.1
  missed: .772, .113) is absent from the opening, answer item 4, the closing table's kick row and Readiness, all of
  which rest on the kick. A4 (the combination was not ahead of the state-space model at nudges .03) is absent from
  the opening, the closing table's forecast row and Readiness, all of which quote only the .01 combination (.047).
  The switching model's "did worse" (opening, answer item 5, closing table) needs "as searched: its stickiness was at
  the top of its list in 17 of 20 runs" (said only beside the table). Fix: wording only, no new runs; name the
  failed lines A4, A5, B1, B5 in the opening's last sentence.
- **B3. Line through labels in the sitter's-rule drawing (pd-feet), every size.** The dashed band rect
  (0.6–1.1) runs through "feet push: rocking grows" and "coasting: rocking fades" (z390/f14.png, s768/f14.png). Fix:
  move both labels out of the band's height, or shorten the band.
- **B4. Line through labels in the block drawing (pd-model), every size.** The dashed "hidden" box's top edge runs
  through "u: input" and its bottom edge through "w: nudge" (z390/f04.png, s1280/f04.png); at 390 the "× C, + b"
  and "exp" boxes touch and hide the arrowhead between them. Fix: put both labels clear of the box edges; leave a gap
  and visible arrow between the readout boxes at narrow widths.
- **B5. Links to unwritten lessons not shown as planned.** Multi-Dimensional Output Prediction & Closed-Loop
  Decoding (Deeper branch, Readiness), Movement, Speech & Sensory-State Decoding (Readiness) and Computational Models
  of Memory (Deeper branch, Readiness) have no lesson file and render as plain links. Fix: add "(planned)" after each,
  as other lessons do. State Estimation, Firing-Rate Models and Spectral (rows 23, 24, 26, in review) also need
  "(planned)" unless they publish with this lesson.

**Minor.**
1. Left/right wording for stacked panels: section 2 lab prose and the HiddenLab canvas label say left/right, and
   section 6 says "on the left … in the middle … on the right" for the instrument panels; both stack at 390/32,
   768/32 and 1280/32 (side by side only when the drawing is wide). Use wording that holds in both layouts.
2. C1 wording: "which weakens that rival" calls the flow network, the page's own method in the closing table, a
   rival, and "a margin clear of (its) interval" (section 7, opening, answer) is unclear. Say: the smaller search can
   only handicap the flow network, so its lead is if anything understated; the 95% interval (−.037 to −.021)
   excludes 0.
3. Kick reading: "keeps only about .87 after 2 s" sits right after "truth .850"; say .87 is the noise-free decay
   (e^(−2/15)) and .850 the sampled hidden effect.
4. Forecast lab: with the axis to 1.2 the compared arms (.046–.140) share the bottom ~30 px; a zoomed axis (0–0.3)
   with the off-scale last value noted would show the comparison the lab asks about.
5. Keys that do not match the marks: instrument drawing's key "fitted slope" is amber, the plain and weak fits are
   salmon; residual drawing's key "residual at two bins" is white, the arrows amber/blue.
6. Chair drawing: the runner is a bowl spanning the drawing and the legs pass through it and end below it; the push
   arrow ends short of the backrest. Hidden lab plane has no tilt/speed axis names. Fixed-point ring is unlabelled.
   "+ present state" touches the top tanh unit (pd-families); the switching panel has no in/out arrows; "1.4" in
   pd-feet reaches the right edge; pd-tissue's two top labels read as one phrase.
7. Section 6 prose: "four halves of the same points" → "four random halves"; section 6 lab prose "four readings"
   while three readings and the truth ring are drawn.

**Not covered.** 1280/32 screenshots were not inspected (time limit); 1280/16 and 768/32 cover the wide and the
stacked layouts.

## Author repairs after closure round 1 (2026-12-27)

No new runs. Build on port 7753 (dist-neuro-popdyn).

- **B1.** Practice 8 now uses 𝐓 = [[1, 0], [1, 2]] (hint 𝐓⁻¹ = [[1, 0], [−0.5, 0.5]]); 𝐓𝐀𝐓⁻¹ = [[0.9, 0], [0.4, 0.5]];
  the slow eigenvector is (1, 1), off the axes, so (ii) and (iii) fail and (i), (iv) survive. check_claims checks
  the hint, the matrix and the eigenvectors.
- **B2.** The opening ends "9 of 13 … held; A4, A5, B1 and B5 failed" (generated from the lines). B5 is carried into
  every kick claim (opening, answer item 4, closing table's kick row, Readiness), A4 into every forecast claim that
  quotes the combination (opening, answer item 2, closing table's forecast row, Readiness). The switching model's
  "did worse" reads "as searched (its stickiness was at the top of its list in 17 of 20 runs)" in the opening,
  answer item 5 and the closing table. check_claims counts these sentences on the rendered page.
- **B3.** pd-feet: the band now spans only between the two arrows; both labels sit above and below it.
- **B4.** pd-model: the hidden box moved so "u: input" is above it and "w: nudge" below it (left of its arrow,
  clear of the readout arrow); the readout row is laid out from the right with equal gaps, so every arrowhead shows.
- **B5.** "(planned)" after Closed-Loop Decoding, Sensory-State Decoding and Computational Models of Memory, every
  place they are linked; rows 23, 24 and 26 left plain (they publish with this lesson). Checked by check_claims.
- **Check fixed.** check_page.mjs no longer needs rectangle faults filtered: a shape on a label is a fault unless
  the label lies wholly inside the shape (its own box), so a box, band or circle edge crossing a label is reported.
  No faults are filtered from the reported lists.
- **Minors.** (1) Left/right wording replaced by panel names or "first/then" in sections 2, 4 and 6, the hidden lab's
  and coordinates drawing's labels. (2) C1: "the smaller search can only handicap the flow network, so its lead is if
  anything understated; the 95% interval excludes 0" (section 7), and the interval is given in the opening and
  answer. (3) Kick: .87 is named as the noise-free decay e^(−2/15) and .850 as the hidden effect in the sampled
  trials. (4) Forecast lab axis zoomed to the compared arms (top = the largest compared median rounded up to 0.1),
  flat mean and last value drawn along the top edge and said so. (5) Keys match the marks (instrument: amber
  instrument, salmon plain and weak; residual: amber free, blue walked). (6) Chair: a short rocker under the legs,
  legs ending on it, push arrow reaching the back; hidden lab axes named tilt and speed; fixed-point drawing has a
  key (ring = fixed point, dashed descent, arrows); "+ state" moved clear of the tanh units; switching panel has
  in and out arrows and the other switch position dashed; pd-feet's 1.4 inside the edge; pd-tissue headings
  numbered 1–3 on separate lines; the who-lab's "turn .105" label, crossed by the shrink-1 arc at 1280/32, became a
  footnote under the plane ("dotted: true turn .105; angles ×4"). (7) "four different halves of the same points (first and second, odd and even)"
  (they are not random halves) in prose and caption; the who-lab prose names the three readings and the truth ring.

Checks after the repairs: check_claims 79 of 79 (evidence/check_claims.stdout.txt), `--break` exits 1; page checks
at 390/32, 768/32, 1280/16 and 1280/32 in browser-checks.txt.

## Closure recheck (round 2, 2026-12-27)

**Verdict: ACCEPT.** Server http://localhost:7743 (dist-review-popdyn, build start 17:54:27). All topic sources
are older than the build (latest PdLabs.jsx 17:35:20). The 19 ledger hashes recompute equal. `lds.py` is still
byte-equal to the State Estimation file. `test_popdyn.py`, rerun from a fresh scratch copy, prints output
byte-identical to the shipped file. `check_claims.py` holds 79 of 79 and leaves the repository unchanged.
Evidence: `scratchpad/closure/popdyn/r390`, `r768`, `r1280`.

- **B1 closed.** Practice 8 with 𝐓 = [[1, 0], [1, 2]]: 𝐓⁻¹ = [[1, 0], [−0.5, 0.5]], 𝐓𝐀 = [[0.9, 0], [0.9, 1]],
  𝐓𝐀𝐓⁻¹ = [[0.9, 0], [0.4, 0.5]], eigenvalues 0.9 and 0.5. The eigenvector of 0.9 is (1, 1) and that of 0.5 is
  (0, 1). So (i) and (iv) survive and (ii) and (iii) fail. All correct.
- **B2 closed.** On the rendered page, the opening ends "9 of 13 … held; A4, A5, B1 and B5 failed". The A4 note
  appears in the opening, answer item 2, the closing table's forecast row and Readiness. The B5 note appears in the
  opening, answer item 4, the closing table's kick row and Readiness. "As searched (stickiness at the top of its list
  in 17 of 20 runs)" appears in the opening, answer item 5 and the closing table. The C1 interval is stated in the
  opening and the answer.
- **B3 and B4 closed.** Looked at 390/32, 768/32 and 1280/16: no line crosses a label in pd-feet or pd-model, and
  every readout arrowhead is visible.
- **B5 closed.** "(planned)" follows every link to Closed-Loop Decoding, Sensory-State Decoding and Memory.
- **check_page.mjs.** A shape is now exempt only when the label lies wholly inside it, and the reported lists
  (opening state and lab states) are no longer filtered.
- **Minors 1–7.** Fixed as described.
  - The forecast lab zooms to the compared arms. Its canvas label says the flat mean and the last value lie above
    the axis and are drawn along the top edge.
  - The "four different halves (first and second, odd and even)" wording matches the code: slices 0–35 and 35–70,
    then odd and even indices, of 70 points.
  - No left/right wording remains for stacked panels.
- **Regression sweep.** At 390/32 and 768/32: no page overflow, no table or drawing scrolling sideways, no console
  errors, and all 70 lab states fault-free. Smallest drawing label: 14.8 px at 390/32, 26.9 px at 768/32 and
  14.4 px at 1280/16. Control gaps are at most 293 px at 390 and 396 px at 768.

**Minor (not blocking).**
1. Forecast lab, nudges .03, horizons 14–20: the trial-average curve (.29) runs within about a pixel of the
   top-edge lines for the flat mean and the last value. Leave headroom above the largest compared median.
2. Answer item 4 reads "…with conditions. with 600 trials…": the inserted sentence starts in lower case. This was
   already there in round 1.

After the round-2 recheck: the forecast lab's axis top is now at least 15% above the largest compared median
(rounded up to 0.1; .4 at nudges .03), and answer item 4's inserted sentence starts with a capital.

## Full pass (29 December 2026): drawings, text and sources under the updated skill

Author's record, not an independent review. Drawing plan in research.md ("Drawing plan (full pass, Dec 2026)").

**Drawings added.** ReachFigure (a macaque reaching to a lit target with an array in motor cortex; six
condition-averaged trajectories turning the same way from their preparatory states, drawn as a shape, not data);
SequenceFigure (five invented rate curves peaking in a fixed order in two conditions, and their projection on two
cosine/sine combinations, which turns).
**Drawings changed.** TissueFigure: the dark mask over the rear needles (which left a faint rectangle) replaced by
a clipPath to the slab and the array's base; cells drawn after the array, inset. ChairFigure and FreeWalkedFigure:
the stick chairs are now real rocking chairs (runners, legs, seat, arms, spindled back) that roll on their runners,
the carer's hand is the kit's Hand with a forearm on the top rail, and the creak counter is a contact sensor under
board 23. PipelineFigure: text boxes replaced by a small picture of the data at each step.
**Text.** Section 2 names the chair's parts and the sensor; section 4 walks through the pipeline pictures; section 5
now opens with the reaching experiment and Churchland et al.'s finding, and adds Lebedev et al.'s caveat with the
sequence drawing, closing on "the averages alone cannot say"; the walked chair's hand rests on the top rail.
**Sources.** ADDS: Churchland et al. 2012 and Lebedev et al. 2019 read (PMC) and cited at their claims; the
"not read by us" line removed. Sussillo & Barak 2013 stays a "Not read" note. The coordinator's note about
Kafashan et al. does not apply here: this page does not cite it (the 4651 rad⁻² and 48,000 figures belong to
Neural Population Coding & Tuning Curves). 13 bare "[source]" tags replaced by named, linked sources.
**Claim checker.** New checks: no bare tag, every source links to a reference, Churchland and Lebedev carry their
claims, the Sussillo & Barak note, the new drawings, the sequence weights at 72° steps, the clipPath instead of
the mask. The rendered page text (evidence/page.txt) refreshed from the final build.

**Completion check (29 December 2026, later the same day).** TissueFigure's clipPath confirmed in zoomed shots at both sizes: no rectangle above the pia, apical shafts drawn over the array. SequenceFigure: the second condition was dashed blue, the colour this page keeps for outside input; it is now dashed grey, and the caption names both conditions. Kafashan et al. is not cited on this page; the coordinator's note about its 2020 preprint and 2021 published version belongs to Neural Population Coding & Tuning Curves. The page text was saved at 1280/16 for check_claims.
