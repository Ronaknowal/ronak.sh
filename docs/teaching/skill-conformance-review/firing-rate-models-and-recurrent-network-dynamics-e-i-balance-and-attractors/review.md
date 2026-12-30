# Firing-Rate Models and Recurrent Network Dynamics: E/I Balance and Attractors — record

## Author record

**Scope.** A new lesson (revision 1, full delivery), designed in research.md and changed by the design
review of round 28 (design-review.md; responses at the end of research.md). Page
`src/learn/data/topics/ratenet.jsx`; drawings, plots and labs in
`src/learn/components/lesson-labs/ratenet-reading-flow/` (RntShared, RntDrawings, RntFigures, RntLabs,
rnt-reader.css); the labs' arithmetic in `src/learn/data/ratenet-model.js`; the saved results the page
reads in `src/learn/data/ratenet-results.js` (made by make_results.py); programs, outputs, README and
data provenance in `public/learn-code/ratenet/`. Manifest entry added (one line).

**Shared program.** `public/learn-code/ratenet/ratemodel.py` was declared final before any final run
(sha256 f61194576708b0efa7b1f5cfe4ad0d902c56c4b53e5f2cd119247c098a1df5e9) and is unchanged since; row 27
copies it.

**Final runs and lines** (judge.stdout.txt): L1 failed, L2 failed, L3 failed, L4 passed, L5 passed, L6
failed, L7 passed; the line-attractor check passed. Every failed line is printed as failed in the opening
or the section that tests it, in the answer where it bears on it, and in the "Run it yourself" list.
922.9 processor seconds for the final runs and drawings, 63.8 for the practice checks; ask mark 17 minutes
never passed. Two cuts were written down before the runs they changed (research.md). Peak memory of the
×64 balance run was not measured before it was queued.

**Checks run by the author** (outputs in this folder):
- `test_ratemodel.py` (7 PASS; output shipped).
- `check_labs.mjs` → check_labs.stdout.txt: the JavaScript port equals the Python programs (rate curve
  within 1.4 × 10⁻⁷, fixed points within 1.5 × 10⁻⁹, loop gain, class at all 12 E-osc settings, the
  paradox planes, the noiseless ring).
- `check_claims.py`: every computed number of the opening, sections 1–8, the answer and the budget is
  recomputed from finals.json, rounded once as the page rounds, and found in rendered-page.txt; also the
  statements (the hand and weights-only checks, "too high everywhere", "approached and passed", the flip,
  L7's bound unrounded). It fails when a number or statement does not hold.
- `check_practice.py` → check_practice.stdout.txt: every practice solution's numbers.
- `check_leaks.py`: every practice answer searched in the body and the drawings' labels. Two coincidences
  of digits are listed in the script (1.02 and 4.41 occur in the body as other quantities). The practice
  settings lie outside every lab's range (ΔV_IE 0.7, μ_ext,E 21; noise 3.5 mV; the ring lab shows single
  draws, not the 20-seed medians asked).
- `check_page.mjs` (one size per call, browser queue): labels, lines and filled marks over labels, marks
  outside drawings, page overflow, equation scrolling, every lab control at both ends and in between
  (79 states), keyboard, console. Earlier runs found labels over marks, phase-lab marks off the plane at
  ΔV_EE 0.6 and wide equations at 390 px; all were repaired. On the final build all six sizes (390, 768 and 1280 px, each at 16 and 32 px
  default font) show no fault in the opening state or in any lab state and no console error (logs in
  page-checks/). Figures were also viewed as screenshots.
- rendered-page.txt and rendered-labels.txt: the text and drawing labels of the final build at 1280/16.
- `npm run check:content` passed. `npm run check:repository` stops on another lesson's
  public/learn-code/propagation/__pycache__ (not this lesson's files).

**Known limits.** The page's claims are about our simulated network; nothing is claimed about tissue,
devices or patients. One ISN paper refused our request (bot check) and is named nowhere. Gerstner et al.'s
chapter 15.3 was read in fragments; its sentences are paraphrased, not quoted. Links from the published
pages that should point here (firing.jsx, simflow.jsx, spike-trains.jsx) were not added: those pages are
not this lesson's files.

## Closure (round 1, 27 Dec 2026)

**Verdict: NOT ACCEPTED: 9 blocking defects, 7 minors.** Reviewer: independent closure reviewer, round 1.
Server http://localhost:7742 (dist-review-ratenet, build start 16:32:59). Every topic source is older than
the build (newest RntDrawings.jsx, 15:46:43).

### What holds (verified)
- The 25 ledger hashes are recomputed from raw bytes and all match. ratemodel.py sha256 f6119457…e5e9 is
  unchanged and byte-equal in public/learn-code/oscillations/.
- Reruns from a scratch copy, one thread: test_ratemodel.py and judge.py (on finals.json split back into its
  files) give stdout byte-identical to the shipped outputs. finals_ring (37.9 s), demos (22.0), finals_bal
  (11.8), finals_step 2.5 (21.2) and 5.0 (25.4), and finals_osc 0.45 (47.2) reproduce finals.json exactly
  (0 differences at 1e-9). check_labs.mjs: 8 PASS, stdout identical.
- Every printed number checked against judge/finals agrees, including 2.6–19.9 % (19.948), the transient
  8.05 / 8.75 / 7.78 Hz, the balance sums and "at most 4.15 %". All 16 intervals exclude 0.
- After-the-finals changes (research.md) are display only. No result changes.
- L4 is stated honestly ("at that first unstable setting", 32.1 against 13 Hz). The page does not teach
  Γ_E = 1 as the network's threshold: section 6 and the engineer's rule say the network flips earlier.
- L2 is carried into the opening, answer, closing table and Readiness.
- No clinical claims. The simulation is labelled. No process words. find-jsx-comma-text is clean. No JSX
  run-ons. CSS braces balance (47/47). No console errors. No page overflow on direct load at 390/32 or
  1280/16.

### Blocking
1. **Self-consistency drawing and section 4 text are wrong.** demos.py uses μ_ext,E 15 and σ 4, so
   R∞(15) = 5.9 Hz > 0 at R = 0. Each curve then crosses the diagonal exactly once: 0.2 mV at 186 Hz,
   0.5 mV at 374 Hz, 0.8 mV at 420 Hz. The text says 0.2 gives "one low crossing" and stronger loops give
   three. Fix: choose settings that show what the text says, and recompute (demos.py), or rewrite the text
   to match what is drawn.
2. **The "≥ 0.86" statement is false unrounded.** The setting at Γ_E 0.86109 (0.45/0.9/19) rose; the
   0.86155 setting fell. "Every setting with … at least 0.86 fell" (answer) and "every setting with
   Γ_E ≥ 0.86 fell" (closing table) are therefore wrong. Fix: use "above 0.861", or "at least 0.862" as
   section 6 already does.
3. **One of the two L1 misses is misattributed.** At 0.45/0.6/19 (Γ_E 1.15) the own-noise model's linear
   response is −0.27 Hz per mV, the same sign as the network (−0.274). Its 1 mV fixed-point difference is
   +0.004, because 1 mV is not a small push there (reviewer check: per-mV change −0.24, −0.20, −0.13 and
   +0.004 at 0.1, 0.25, 0.5 and 1 mV). The opening, section 6 and the closing table give "the network flips
   earlier" as the reason. The phase lab shows the same: at ΔV_EE 0.35 with +1 mV, Γ_E is 1.015 and R_I
   rises (+0.16). Fix: say that a finite push can reverse the model's first-order sign near the flip, mark
   it as seen after the finals, and correct the closing-table cell.
4. **L3 is not carried where it bears on a conclusion.** The answer says the replacement "holds for
   steady, asynchronous firing". The decision drawing (D-last) lists "steady rates" as something the rate
   model is good for. The opening and Readiness say nothing about the steady-rate failure. The results:
   own-noise model I rate 36.9 % off; outside-noise model E rate 21.5 % off; L3 failed. Fix: qualify the
   opening, the answer, the drawing box and Readiness.
5. **The reasons for the L4 frequency gap are given untested.** Section 5 says "a full rhythm is large and
   nonlinear, and the rate model has no 1.5 ms delay either", unmarked. Reviewer check, with the 1.5 ms
   delay added to the linearisation at 14 ms: 32.1 → 24.8 Hz (3 ms delay: 20.5 Hz). The delay explains part
   of the gap, not all of it. Fix: mark both reasons as untested, or test them in the author's own check
   and print the partial result.
6. **The outside-noise mark is clamped in F-par.** Panel 0.6/22, ΔV_EE 0.45: −1.81 is drawn at the frame
   (lo = −1.5) as an ordinary hollow circle. Fix: set lo ≤ −2, or give the mark an off-frame style.
7. **The phase lab clamps trajectories at 40 Hz.** The phase-plane path uses Math.min(…, 40), and the time
   plot caps peak at 40 with clampY. Seven tested states exceed 40 Hz: for example 0.5/30/0 reaches 254 Hz,
   0.5/14/0 reaches 103 Hz and 0.45/20/0 reaches 49 Hz. Each is drawn flat along the frame. Fix: scale the
   time axis to the true peak and stop the path at the frame with a marker, or say it leaves the plane.
8. **"800 cells" and "200 cells" cross the circle outlines at 390/32** (D7 and the light version D-par
   wiring, RntDrawings.jsx lines 89 and 92). Fix: a larger radius or two lines of text.
9. **Raw underscores in learner text.** Section 6 prose: "ΔV_EE 0.35, ΔV_IE 0.9, μ_ext,E 22 mV" (twice).
   Phase-lab slider labels: "ΔV_EE (mV)" and "τ_syn,I". Fix: use subscripts.
10. **(Leak, counted with 9 for fixing.)** Practice 1's answer, 1.02 Hz, is printed in section 2 for the
    same quantity (the fitted τ predicting the step back). check_leaks lists it as a coincidence, but a
    learner can copy it. Fix: change practice 1's settings and rerun check_practice.py.
11. **Source rule (coordinator to rule).** research.md §13 records "PubMed page refused: cookies" for
    Tsodyks et al. 1997. Its abstract was then read on Europe PMC, and the page names and paraphrases it.
    Under the round-28 rule a refused document is named nowhere, and no other copy is used. Unless the
    coordinator rules that a cookie wall is not a refusal (and records the order of access), remove
    Tsodyks 1997 from the opening, section 6 and the references. The condition is already derived on the
    page.

### Minor
- The "hush" bar end touches the "h" of its label at 390/32 (HallFigure).
- Subscripts in drawings split as "μ_ext ,E" and "τ_syn ,I": the ",E" or ",I" stays on the baseline.
- Phase-lab aria label says "the network …" for the model's class.
- Section 6: "Below that the network was ahead…" refers to 0.862 itself. Rewrite as "below 1".
- The practice intro points to "check_practice.py of this lesson's record", a file the learner cannot see.
- The ring drawing (D-ring) appears squashed into an ellipse at 390.
- Balance: the ×64 net input is −22.8 mV, larger than the 20 mV to threshold. "Largely cancel" holds only
  loosely there. Consider printing the net value.

### Coverage limits
- Browser: 390/32 and 1280/16 statics were run, with all 24 figures looked at at 390/32 and the wiring,
  hall and tables at 1280/16.
- Phase lab: 76 states at 390/32 (no layout faults; control gap 501 px < 844). All 162 states in the
  9 × 6 × 3 grid of ΔV_EE × τ_syn,I × drive were computed with the page's model module.
- Not run within the 90-minute budget: 768/32, 1280/32, step-lab and ring-lab browser sweeps. The step
  lab's arithmetic is a direct read of saved traces, and the ring lab's noiseless case passes check_labs.
  Recheck these after the fixes.
- Evidence: scratchpad/closure/ratenet-review/ (run/, o390/, o1280/, out/, labmath.out, s1–s11.png).

### Author response to closure round 1 (27 Dec 2026)
Built on port 7754 (dist-ratenet2), not the review copy.
1. Self-consistency: demos.py now uses outside drive 12 mV and ΔV_EE 0.1, 0.2, 0.3 mV, with the crossings found
   by bisection and stored (0.1: one crossing at 0.99 Hz; 0.2: 1.18, 26.19, 169.12; 0.3: 1.57, 7.21, 287.03).
   Rerun (21.3 s), recorded in research.md and data-provenance.md, results regenerated. The figure has a full
   panel and a 0–40 Hz enlargement with the crossings ringed; curves stop at the frame. Section 4 prints the
   crossings from the data.
2. "at least 0.862" in the answer and the closing table (3 decimals everywhere); the closing-table cell for the
   test now reads "below 1 the network had already flipped (at 0.862), and still rose once at 0.861".
3. after_check.py (shipped) shows that at 0.45/0.6/19 the model's first-order response is −0.270 Hz per mV
   (network's sign) and the 1 mV push gives +0.004; at 0.35/0.9/22 the first-order response is +0.125 (a real
   early flip). Section 6, the opening, the answer and the closing-table cell say so, marked "seen after the
   final runs".
4. L3 (36.9 % inhibitory rate, own noise; 21.5 % excitatory, outside noise) now qualifies the opening, the
   answer, the decision drawing (left box: sign, onset, the E rate; right box adds the I rate) and Readiness.
5. after_check.py: 32.1 Hz without delay, 24.8 Hz with 1.5 ms, 20.5 Hz with 3 ms; printed [ours; seen after the
   final runs]; "part of the gap, not all"; the large-and-nonlinear reason marked untested.
6. F-par range −2 to 2 Hz; the −1.81 outside-noise mark is inside the frame.
7. Phase lab: the time plot is scaled to the true peak; the phase-plane path stops where it leaves 0–40 Hz with
   a cross, and the readout and label give the exit time and the peak.
8. "800" / "cells" and "200" / "cells" on two lines inside the discs.
9. Section 6 settings rendered with subscripts; slider names use subscripts; the drawing subscript rule now
   keeps ",E" / ",I" in the subscript.
10. Practice 1 now uses noise 3.0 mV and steps 14 ↔ 18 mV (τ 11.0 ms; 1.436 against 1.406 Hz for no lag);
    check_practice task 1 rerun (10.5 s), check_leaks updated; no hit of its answer.
11. Tsodyks et al. 1997 removed from the opening, section 6 and the references; section 6 now says the condition
    is derived here. Only the refusal remains in research.md's source log.
Minors: hush label moved; ",E"/",I" subscripts fixed; phase-lab label says "the model"; "Below 1"; the
practice intro no longer names check_practice.py; ring radius enlarged at narrow widths; balance prints the
×64 net input (−22.8 mV) and says the cancellation is loose there.
Processor time: about 17.4 minutes in all, past the ask mark of 17 (the delay check and practice rerun were
asked for in the repair message).
Checks on the repaired build (port 7754): check_claims.py 0 failures (new checks for every repair), check_labs.mjs
8 PASS, check_leaks.py 0 unexplained hits (two digit coincidences listed). check_page.mjs at 390/32, 768/32,
1280/16 and 1280/32: 0 faults in the opening state and in all 79 lab states, 0 console errors; page-checks/ now
holds these four logs (the earlier six-size logs were from the build before the repairs). Ledger proposal
regenerated (27 files). npm run check:content passed. ratemodel.py unchanged.

## Closure recheck (round 2, 27 Dec 2026)

**Verdict: ACCEPT.** Server http://localhost:7742 (dist-review-ratenet, build start 18:18:34). Every topic
source is older than the build; the newest is RntFigures.jsx at 17:58:22.

**Ledger.** All 27 hashes in ledger-row-proposal.json recomputed from raw bytes: all match. ratemodel.py
f6119457…e5e9 is unchanged and byte-equal to the oscillations copy.

**Reruns from a scratch copy.**
- after_check.py: 5.0 processor s; stdout identical apart from line endings; after-check.json equals
  finals.json["after-check"].
- demos.py: 20.5 s; demos.json equals finals.json["demos"] with 0 differences.
- test_ratemodel.py: identical.
- check_practice.py task 1: identical apart from line endings.
- check_labs.mjs: 8 PASS.

**Round-1 items**
1. Closed. The self-consistency figure matches demos.json at μ_ext,E 12 mV:
   - 0.1 mV crosses once, at 0.99 Hz;
   - 0.2 mV crosses at 1.18, 26.19 and 169.12 Hz;
   - 0.3 mV crosses at 1.57, 7.21 and 287.03 Hz.

   Every crossing is ringed in the full and the 0–40 Hz panels. The curve slopes at the crossings agree
   with the stability sentence: 0.30, 1.36, 0.70 at 0.2 mV and 0.58, 1.44, 0.44 at 0.3 mV. That is, the
   low and high crossings are below 1 and the middle one is above 1.
2. Closed. The answer and the closing table now say "at least 0.862".
3. Closed. Section 6, the opening, the answer and the table cell separate the two misses and are marked
   "seen after the final runs". The numbers match after_check.py.
4. Closed. L3 is now in the opening, the answer, the decision drawing (I rate moved to "try it") and
   Readiness.
5. Closed. The delay result (32.1 → 24.8 Hz, 20.5 Hz at 3 ms) is printed as ours and post hoc. "Part of
   the gap, not all" is stated, and the nonlinearity reason is marked untested.
6. Closed. F-par now spans −2 to 2; the −1.81 mark sits inside the frame; hollow triangles mark only the
   off-frame weights-only values.
7. Closed. The phase lab's time axis follows the true peak: 254 Hz at 0.5/30/0 and 103 Hz at 0.5/14/0,
   which agrees with my JS computation. The path stops at the frame with a cross, and the readout gives the
   exit time.
8. Closed. "800 / cells" and "200 / cells" sit inside the discs at 390, 768 and 1280.
9. Closed. No raw underscores remain in the prose or the slider names. Drawing subscripts keep ",E" and
   ",I" inside the subscript.
10. Closed. Practice 1's new answer (τ 11.0 ms; 1.436 against 1.406 Hz for no lag; 2.478 for τ_m;
    −5.12 Hz) reproduces. None of these numbers appears in the body or the labels. Three step-lab readouts
    coincide in two decimals (1.41, 1.82, 2.48), but they belong to other steps at arbitrary τ: not a leak.
11. Closed. Tsodyks et al. 1997 is named nowhere on the page or in public files; it remains only in
    research.md's source log.

Minors: the hush label, subscripts, the aria label, "Below 1" and the practice intro are all fixed.

**Round-1 coverage gaps, now run.** Each size was checked statically (labels, lines, marks, overflow,
console) with the opening state plus all lab sweeps. Lab sweeps:
- phase lab: 76 states (ΔV_EE at quarter points × τ_syn,I 3/10/14/20/30 × drive 0/1/2);
- step lab: every τ step at both noise levels, 163 states;
- ring lab: 4 draws × 5 × 5, 101 states.

Results by size:

| size | layout faults | drawing faults | console errors | control gaps (px) |
|---|---|---|---|---|
| 390/32 | 0 | 0 | 0 | 539 / 219 / 207 (< 844) |
| 768/32 | 0 | 1 (minor below) | 0 | 809 / 235 / 247 (< 1024) |
| 1280/32 | 0 | 1 (same) | 0 | 809 / 235 / 192 (< 900) |

The direct load does not overflow at any size. A probe confirms that the step readout is not clipped.

**Regressions.** None found.

**Minor (non-blocking, recheck scope)**
- The ring drawing is still elliptical at 390 and 768, although the author's response says the radius
  was enlarged.
- The (0, 0) fixed-point dot of the sigmoid inset touches the "0" / "0.0" tick labels at 768/32 and
  1280/32. This is old content.
- The phase-lab readout at ΔV_EE 0.35 with +1 mV shows Γ_E 1.01–1.02 and "up" with no note. Section 6
  now explains finite pushes, so this is not wrong. Its "(… the network does not sit there)" also still
  says "network" for the model.

Evidence: scratchpad/closure/ratenet-review/ (run2/, r2-390/, r2-768/, r2-1280/, r2/, t1–t7.png). Browser
profiles deleted.

### Author response to the round-2 leftovers (27 Dec 2026)
1. Ring: every drawing's SVG now scales with height: auto, so no drawing can be letterboxed or stretched.
   check_page.mjs now fails any drawing whose rendered aspect differs from its viewBox by more than 1 %, and
   prints the 32 ring units' width/height: 1.000 at 390/32, 768/32 and 1280/32.
2. Sigmoid inset: the axes now start at −0.08 (E) and −0.1 (I), so the (0, 0) fixed point sits clear of the
   "0" and "0.0" tick labels.
3. Phase-lab readout: "the model does not sit there".
Checks on port 7754: check_claims 0 failures, check_labs 8 PASS, check_leaks 0 unexplained hits; check_page at
390/32, 768/32 and 1280/32: 0 faults in the opening state and the 79 lab states, 0 console errors (logs in
page-checks/). rendered-page.txt and rendered-labels.txt refreshed from 1280/32. Ledger proposal regenerated.

## Full pass (29 Dec 2026): drawings, text and sources

- Added drawings: TissueFigure (cortex slab: pyramidal and basket cells, their four connection kinds, the
  recording pipette, an optical fibre lighting the basket cells), NoisyCellFigure (the integrator as a
  circuit with noisy input, and one simulated trace), EyeHoldFigure (the eye held by the brainstem
  integrator, and held angle against time for three loop gains), FlyRigFigure (the fly on its ball under
  the objective in a cylinder of lights). HallFigure redrawn with human figures. New kit component
  `anatomy/OpticFibre.jsx` (OpticFibre, opticFibrePoint).
- Text: the opening walks through the slab; §1 walks through the circuit and trace; §3 ties the discs to
  the slab and the somatic boutons to the basket axons; §8 split: Seung's integrator with the eye before
  the line attractor, the fly preparation and Kim et al. before the ring.
- Sources: Tsodyks et al. 1997 restored (read in full by the unread-sources pass): the paradox in the
  opening and its condition βJ_ee > 1 beside our derivation in §6. The earlier record called it a refusal
  named nowhere; that rule is withdrawn and the source is now cited and listed. Gerstner et al. §15.3 read
  in full; its stability warning added in §10. Every [source] now names its source and links to the
  references (9 tags replaced, including the legend's bare "[source]"). van Vreeswijk & Sompolinsky 1998
  stays unread and is named under the references with what it would have checked.
- No number, program or result changed. check_claims.py: the line requiring "Tsodyks" to be absent now
  requires the citation and its condition; new checks for the cone half-angle (asin(0.39/1.36) → 17°),
  the eye curves' τ_eff, the new drawings' prose numbers, and the absence of bare or fragmentary source
  tags. Against a page text taken from the dev server (tags stripped) it reports 0 failures; the saved
  rendered-page.txt still has to be refreshed from the final build.
- Author self-review only; screenshots of the new drawings at 1280/16 and at a 358 px column with 32 px
  text are in the scratch folder fullpass/p5/rnt (headless Edge on the dev server, not check_page).

## Full pass completed (30 December 2026, second author of batch p5)

- Sources: the Tsodyks et al. 1997 finding (paradox; βJ_ee > 1) matches the page's §1 and §6 text and its reference entry. Wang & Buzsáki 1996 is not cited on this page (its finding belongs to the Hodgkin–Huxley lesson); nothing to change here.
- TissueFigure: the pyramidal and basket cells are clipped to the slab outline with a `<path>` clipPath (id from useId); before, the apical tufts rose above the pia. The pipette and fibre stay unclipped.
- check_page at 390/32 and 1280/16 found three opening-state faults in the new drawings, now fixed: the fibre label sat outside the drawing (moved to just above the pia, both widths); the noisy-cell circuit's wire ran through "μ + noise" (label now "source: μ + noise", under the circuit on the right; the §1 walk-through says where it is); a cylinder column ran through "holder" (the holder is labelled on the top row with a leader line, and "objective" moved to the left of the objective).
- check_page.mjs: the per-state lab re-check now tests only that lab's own drawings for label faults (the opening state still checks every drawing on the page); with the new anatomy drawings, re-testing every drawing at each of hundreds of lab states took over 15 minutes per width. No test was removed or loosened.
- Final build dist-fp5 (port 7828): see the results below.
- Results on the final build: check_page 390/32 and 1280/16 opening state [] at both, 79 lab states with 0 new faults, keyboard ok, 0 console errors (page-checks/browser-checks-fullpass.txt). rendered-page.txt and rendered-labels.txt refreshed from the 1280/16 run. check_claims.py: 0 failures; check_leaks.py: 0 unexplained hits.
