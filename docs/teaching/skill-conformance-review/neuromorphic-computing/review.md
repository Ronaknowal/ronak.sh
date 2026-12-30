# Neuromorphic Computing: review record

## Author record

**Scope.** New lesson, topic id `neuromorphic-computing`, row 34 of the Neural Engineering &
Computational Neuroscience module, full delivery. Page `src/learn/data/topics/neuromorph.jsx`; drawings
and labs `src/learn/components/lesson-labs/neuromorph-reading-flow/`; lab model
`src/learn/data/neuromorph-model.js`; data `src/learn/data/neuromorph-results.js` (written by
`make_results.py` from `runs/`); programs `public/learn-code/neuromorph/`. Manifest line added after
the page existed. Design, the response to design review round 39 and the finals: `research.md`.
Design review: `design-review.md`.

**What the page teaches.** What neuromorphic hardware borrows from the brain; a digital core (ODIN)
traced event by event with its memory accesses; analog against digital cells and device spread; the
three bills of a chip's energy with ODIN's measured power model (Lab A); when sparse activity saves
work, under a stated per-operation table with the equal-traffic assumption and a per-event routing
control (Lab B); fixed-point weights and rounding modes; integer voltages and the frozen leak; the
clipped scale and rounding-aware fine-tuning; the experiment on ten worlds (Lab C, world by world);
learning the readout on the chip with nearest and stochastic rounding against off-chip training
(Lab D); reading efficiency claims by boundary (Blouw et al. 2019 under three boundaries); the
engineer's table of ways; limits; the answer. Seven practice tasks with hints and solutions.

**Finals.** All twelve lines passed (L0–L11 and L5′; `judge.stdout.txt`). L11 passed by its mean
rule but is settled negative (−0.008), which the page states. The simple rival wins at every width:
the coincidence table, rounded the same way, beats the best chip arm from 8 bits to 2 (0.936 at
2 bits). Fine-tuning at 2 bits not run (budget), printed as such. Every printed number is computed
from `neuromorph-results.js` or `energy.py`'s output; `check_claims.py` recomputes them from the saved
runs and finds each one in the rendered page text.

**Budget.** Limit 45 processor minutes, ask at 36. Used between about 31 and 37.4: re-added after
every job in the author's log; one stopped final training run (a time limit outside the slot
script counted queue time) is counted at its maximum, 373 s. Asked at the projection past 36; allowed
about 39 with fine-tuning at 2 bits dropped. Disclosed in `data-provenance.md` and the page.

**Checks run by the author.**
- `check_claims.py evidence/page-text.txt` → `check_claims.stdout.txt`: 0 failures. It can fail: it
  compares the copied programs with the SNN lesson's byte for byte; finds every printed mean, paired
  difference with its interval, line verdict and energy figure in the rendered text; checks ODIN's
  model against the paper's two measured points and Table 1's dynamic energies; runs the page's
  JavaScript model with node against `energy.py`'s output; checks the unrounded line bounds; checks
  practice answers are absent from the body and practice 4's solution against `practice/spread.json`.
- Browser checks with `check_page.mjs` (one size per call, a persistent profile with the browser's
  default font size set; every figure; 187 lab states: every choice × listed slider values, Lab B on
  a 5 × 5 × 5 grid) at 390, 768 and 1280 px, each with 16 and 32 px default fonts. Results under
  "Browser checks".
- `npm run check:content`: passed.

Author self-review is not independent review.

**Practice 4.** Its solution comes from `practice/spread.py`, run once (24 s), output
`practice/spread.stdout.txt` and `practice/spread.json`; not shipped with the lesson.

**Open.** The 3-bit fine-tuning rate, the float on-chip step size and the off-chip C sit at list ends
(said on the page). No Lava model was installed or run. Independent closure review is next.

## Closure (27 December 2026, round 1, independent closure reviewer)

**Verdict: NOT ACCEPTED: 6 blocking defects, minors listed below.** Server http://localhost:7748
(dist-review-nm, build started 20:22:42). Every topic source is older than the build start (page
20:18:10, labs 20:06:18, results 19:31:52).

**What I checked, and what held.**
- Ledger hashes: all 21 raw-byte SHA-256 values in `ledger-row-proposal.json` recompute.
- `snnlib.py` and `rivals.py` are byte-identical to `public/learn-code/snn/` (cmp and SHA-256).
- Reruns from a scratch copy (OMP_NUM_THREADS=1): `energy.py`, `judge.py`, `choose.py`, `finals.py table`,
  `finals.py onchip` and `practice/spread.py` reproduce their saved stdout byte for byte, and the JSON they
  write equals the saved JSON (ignoring `cpu_s`).
- `check_claims.py` on page text I took from the server myself: 0 failures; it did not rewrite record files.
- Recomputed by hand: ODIN's points (476.9 µW, 12.72 pJ; 35.09 µW, 53.99 pJ; 255.8 pJ), Table 1's three
  boundaries and ratios (23.1, 42.3, 313.0; 5.3, 5.8, 6.3), the crossover 0.4385, the bills (760, 589, 32.0,
  0.16, 78.5 nJ), the frozen leak (3354/4096, bound 2.76, trace 6-5-4-3-2-2 and 6-4-3-2-1-0), L7's 9 of 10,
  the budget (2218 + 24 s ≈ 37.4 min; 31.2 without the stopped run). All match the page.
- Practices 1, 2, 3, 5 and 6 recomputed and correct; practice 4 matches `practice/spread.stdout.txt`, which I
  reran. Leak check: no practice answer in the body text, the drawing labels or screen-reader labels, and
  none reachable in a lab (Lab B's crossover can only fall below 43.9 % with routing, so practice 2's 50.4 %
  is unreachable; Lab A cannot reach practice 1's 50 million per second).
- L5′ (table ahead of the best chip arm at every width 8 to 2, each settled): true in `judge.stdout.txt`, and
  stated in the opening, section 7, the answer, the closing table and Readiness.
- L11: settled negative (−0.0078, −0.0110 to −0.0046) and stated with its interval in section 8.
- Design review round 39: changes 1, 4, 5, 6, 7 (refused source not named) and 8 applied. Changes 2 and 3
  are not fully applied (defects 3 and 4).
- Browser: `check_page.mjs` rerun by me at 390/32 and 768/32 (187 lab states each, no console errors, no page
  overflow), every figure and lab screenshot looked at, plus my own label-size and tick-gap measure at
  390/32 (smallest drawing label 14.8 px). Control gaps are all under one viewport.
- Coverage limit: the shared browser queue was full (4 slots busy, 13 waiting), so I did not run 1280/32 or
  1280/16 myself. At 1280/16 I relied on the author's screenshots, which look right. The author's checker
  passed every size but missed defects 5 and 6, so its 1280/32 result does not count as evidence.

**Blocking defects.**
1. *Practice 4 rests on a program that is not shipped.* Its numbers (0.913, 0.004, 1 of 50, 0.015, 11 of 50,
   0.049, 47 of 50, 0.144) come from `practice/spread.py`, and `data-provenance.md` says it is "not shipped".
   The module rule is that every number on the page comes from a shipped program. Fix: ship it as
   `public/learn-code/neuromorph/practice_spread.py` (reading `NM_RUNS`) with its stdout. Link it only from
   practice 4's solution, not from "Run it yourself", so the solution is not leaked. Add both files to the
   README, the provenance and the ledger, and change the README line "Every number on the page is printed
   by one of these programs" if anything stays unshipped. Or remove the numbers from the solution.
2. *A list-end setting that is neither flagged nor qualified.* The on-chip arms' largest weight (WMAXES 0.5,
   1, 2) was chosen at an end of its list in 6 of 9 cases (float 0.5; stochastic 8 bits 0.5, 6 bits 2.0,
   3 bits 2.0; nearest 6 bits 2.0, 3 bits 0.5). `choose.py` checks only η for list ends, so neither the page
   nor `data-provenance.md` mentions it. L8 to L10 ("given each its own step size, the two were level"; "what
   it does not buy is accuracy") rest on these arms. In the same way, the 3-bit fine-tuning rate (list end)
   is part of the "best chip arm" in L5′ at 3 bits, but only section 7's L6 sentence says it may be
   undersold. Fix: add a largest-weight check to `choose.py` and rerun it (cheap). On the page, write
   "largest weight as searched" where L8 to L10 are concluded, in section 8 and in the closing-table row.
   Add "fine-tuning's 3-bit rate as searched" where L5′ at 3 bits is stated (section 7's rival paragraph,
   and briefly in the answer or closing table).
3. *A boundary missing in the answer (design change 2).* Section 12 ends "the same Loihi measurement gives 23,
   42 or 313 times a CPU's efficiency" without naming the three boundaries in that sentence. Fix: "23 times by
   dynamic energy, 42 times by total power while running, 313 times at 100 inferences per second with the
   whole idle power charged (a workstation CPU idling at 17 W, no sleep)".
4. *ODIN's conditions are missing from the opening (design change 3, "the opening included").* The "In brief"
   figures (1074 operations, 9.06 nJ, 2.73 µJ, 0.3 %) do not give 0.55 V and 24 °C, that the network is
   priced at 3 bits (ODIN's synapse width) with 8.43 pJ per operation, or that the per-step leak events are
   not costed. The answer also leaves out the 3-bit pricing and the uncosted leak events. Fix: add them to
   both sentences, as section 3 already does.
5. *Lab A's tick labels run together at 390 px with a 32 px font.* The axis reads "0.1 1 10 1001000": the
   "100" and "1000" labels overlap by 0.4 px (measured; `nm-review/zoomA.png`). Fix: fewer ticks or a narrow
   layout (for example drop 0.1, or label 10⁻¹…10³), and check at every width.
6. *The boundary drawing's labels sit on box edges at a 32 px font (390 and 768).* "global: chip power ÷ rate"
   runs over the chip box's left and right border lines, and "incremental energy" touches the inner box's
   sides (`nm-review/zoomB.png`, `b768/768-32-fig-boundary.png`). It is fine at 1280/16. Fix: shorten the labels
   or stack them on two lines, or widen the inner boxes at narrow widths.

**Minors.**
- "Off the chip beat both" (opening; Readiness "training off the chip beat learning on it") has no printed
  paired interval for off-chip against the rounded on-chip arms at 8 bits (stochastic wins in world 3009).
  Have `judge.py` print it. The answer could also say the gap is settled: about 0.8 points even without
  rounding, about 1 point rounded.
- Section 3: "Why does the same chip cost 13 or 250 pJ" while the drawing and text give 255.8 / 256 pJ. Write 256.
- `data-provenance.md` lists "fine-tuning at 2 bits not run" among cuts "written before the final runs". The
  page and research.md §6 say it was dropped at the ask. Make the provenance agree.
- `plan.py` (shown on the page) line 18: the settings-worlds comment is appended to the `TWIN_WORLDS` line.
- `choose.stdout.txt` (shown) prints "nan" for checkpoints that were not run. Print "not run".
- Lab B readout at zero routing is a comma splice: "differ only by the zero-skipper's checks, event-driven is
  cheaper here".
- The analog-cell drawing (section 2) shows the capacitor and transistor but not the comparator that the text
  names, and the cells are drawn as text boxes.
- The loop drawing writes "target - output" with a hyphen; use −.
- BitsFigure: at 2 bits three arms' marks (0.496–0.505) sit on top of each other.
- research.md §7 says L7 held in "10 of 10" worlds; the finals give 9 of 10. It is a record only.

Evidence: scratch `scratchpad/closure/nm-review/` (b390/, b768/ outputs and screenshots, zoomA.png, zoomB.png,
rerun/ outputs).

## Author response to closure round 1 (27 December 2026)

- **B1.** Practice 4's program ships as `public/learn-code/neuromorph/practice_spread.py` (reads `NM_RUNS`,
  writes `runs/practice-spread.json`) with `practice_spread.stdout.txt`; rerun once (24.1 s), output equal to
  the record copy, which was removed. Linked only from practice 4's solution. Added to the README table and
  the provenance table; the README's "every number" line now says what is printed by programs and what the
  page computes itself (Labs A and B, the frozen-leak trace). In the ledger.
- **B2.** `choose.py` now flags list ends of the largest weight, of the off-chip C and of the fine-tuning rate
  (as edges), and prints "not run" for checkpoints that were not run. Rerun: every choice unchanged; edges
  listed in `choose.stdout.txt` and data-provenance.md. Page: "largest weight as searched" after L8–L10
  (section 8), in section 8's rival paragraph, the closing-table row, the opening and the answer;
  "fine-tuning's 3-bit rate as searched" in section 7's rival paragraph, the closing table and the answer.
- **B3.** The answer names each boundary: dynamic energy, total power while running, 100 inferences per
  second with the whole idle power charged (a workstation CPU idling at 17.01 W, no sleep).
- **B4.** "In brief" and the answer give 0.55 V and 24 °C, the 3-bit pricing at 8.43 pJ per operation, and
  that the per-step leak events are not costed.
- **B5.** Lab A's axis now spans 1 to 1000 pJ (three decades, ticks 1, 10, 100, 1000), so at 390/32 the ticks
  are well apart.
- **B6.** The boundary drawing was laid out again: each label starts at the left inside its own box, the
  inner box is taller, and "global energy: / chip power ÷ rate" is on two lines.
- **Checker.** `check_page.mjs` missed B5 and B6, so it now flags labels within 2 px of each other and any
  label that crosses a box's side.
- **Minors.** `judge.py` prints off-chip training minus each rounded on-chip arm at 8 and 4 bits (8 bits:
  +0.0104 and +0.0101, both settled); the opening, section 8, the answer and Readiness now say "about 1 point
  at 8 bits, settled". "13 or 256 pJ". data-provenance.md now says fine-tuning at 2 bits was dropped at the
  stop to ask, not before the finals. `plan.py`'s settings-worlds comment is on its own line. Lab B's comma
  splice is now a colon. The analog cell now has a capacitor, transistor and comparator box in a two-column
  grid (still schematic boxes, as the caption says). The loop drawing's "target − output" already uses
  U+2212 in the source. The marks in BitsFigure are spread side by side so that equal means at 2 bits stay
  visible. research.md: L7 is 9 of 10.
- **Budget.** choose.py and judge.py reruns: a few seconds; practice_spread.py: 24.1 s. Total at most about
  2271 s (37.9 min) of 45.

## Closure recheck (round 2) (27 December 2026)

**Verdict: ACCEPT.** Server http://localhost:7748 (dist-review-nm, build started 21:12:08). Every topic
source is older (page 20:54:07, figures and labs 20:55:16, results 20:52:06, programs 20:53:26 or earlier).
I checked the round-1 items and looked for regressions only.

- **Hashes.** All 23 ledger SHA-256 values recompute, and every shipped file is in the ledger
  (`practice_spread.py` and its stdout included). The `practice/` folder in the record is gone.
- **Reruns** from a scratch copy (OMP_NUM_THREADS=1): `choose.py`, `judge.py`, `energy.py` and `practice_spread.py`
  print exactly the shipped stdout (apart from processor time). The JSON they write (chosen, judge, energy,
  practice-spread) equals the saved files.
- **B1 closed.** `practice_spread.py` is shipped, reads `NM_RUNS`, and its output is shipped. It is linked
  from practice 4's solution and listed in the README and the provenance. The README's "every number" line is now accurate.
- **B2 closed.** `choose.py` flags 10 list ends: the 3-bit and 2-bit fine-tuning rates, the off-chip C, the
  float η, and the largest weight for float, nearest 6 and 3 bits, and stochastic 8, 6 and 3 bits. That is
  "five of the eight rounded arms" (section 8) and "six on-chip arms" (methods): both counts are right.
  "As searched" now appears in the opening, at L8–L10, in section 8's rival paragraph, in section 7's L5′
  sentence for the 3-bit fine-tuning rate, in the closing-table rows for the chip at 3–4 bits and for
  on-chip learning, and in the answer.
- **B3 closed.** The answer names dynamic energy, total power while running, and 100 per second with the
  whole idle power charged (workstation CPU at 17.01 W, no sleep).
- **B4 closed.** "In brief" and the answer give 0.55 V and 24 °C, the 3-bit pricing at 8.43 pJ, and that the
  leak events are not costed.
- **B5 closed.** Lab A's ticks are 1, 10, 100, 1000 and well apart at 390/32 and 1280/32.
- **B6 closed.** The boundary drawing's labels sit inside their boxes, clear of every edge, at 390/32, 1280/32 and
  1280/16.
- **Minors.** All closed. The new judge lines for off-chip minus on-chip at 8 bits are +0.0104 (+0.0061 to
  +0.0146) and +0.0101 (+0.0055 to +0.0147), both settled. At 4 bits they are +0.0562 and +0.0504, also settled.
  "About 1 point at 8 bits, settled" in the opening, the answer and Readiness is right, and section 8 prints
  the intervals. Also fixed: "13 or 256 pJ"; the provenance on the 2-bit fine-tuning; plan.py's comment; "not
  run" replacing nan; the Lab B readout (now a colon); the comparator in the analog-cell drawing; the BitsFigure
  marks at 2 bits, now side by side.
- **Browser** (updated `check_page.mjs`, 187 lab states at each size):
  - 390/32 (with fresh page text), 1280/32 and 1280/16: no faults, no console errors, no overflow.
  - Screenshots looked at: Lab A, the boundary drawing, the analog cell, BitsFigure, the trace drawing and Lab C, plus
    both tables at 1280/16 (styled).
  - `check_claims.py` on the fresh text: 0 failures.
  - No practice answer in the body, the drawing labels or any lab state.

**Minor (not blocking).** With Lab A's axis now starting at 1 pJ, leakage at 75 MHz and the busiest rate
(0.73 pJ) falls below the frame. It is drawn as a 1 px stub at the origin, labelled with its true value but
with no off-frame mark. Write "<1 (0.73)", or add a mark.

Evidence: `scratchpad/closure/nm-review/r2/` (b390/, b1280/, b1280s/, tab/; rerun outputs in neuromorph/).

## Full pass under the updated skill (29 Dec 2026, author record; not an independent review)

- **Drawings added:** OdinChipFigure (ODIN at three zoom levels: package with die, a single core, its synapse
  memory with one row lit, cell state, control; floorplan schematic).
- **Drawings redrawn:** MachinesFigure (boxes and circles → a PCB with processor, memory chips, bus and clock; a chip
  with a 4 × 4 die of cores and one core enlarged); NeuronKindsFigure analog half (generic capacitor/leak/comparator
  → Mead's Axon-Hillock circuit as Indiveri et al. 2011 describe it: C_mem, inverter pair, C_fb, reset transistor;
  the leak marked as an addition); LoopFigure (six sentence boxes → the network, its counts, the readout, teacher,
  error at one synapse, rounding unit, synapse memory, dashed download).
- **Text:** section 1 walks the hardware; section 2 introduces the core as an object before its flow (with the
  32 KiB synapse memory, our arithmetic); the analog paragraph traces one Axon-Hillock spike; section 8 walks the
  learning loop by its labels.
- **Sources:** Indiveri et al. 2011 read in full (PMC3130465, Chrome, 29 Dec) and cited at the analog circuit. Davies
  et al. 2018 (Loihi) not read: named in Technical references as unread; no Loihi core count on the page. All 26
  source tags now name their source and link to an anchored entry.
- **Nothing corrected:** no claim, number, program or result changed.
- **Finishing edit (29 Dec):** OdinChipFigure's "synapse memory" label now starts inside the core's outline; at
  390/32 it was centred over its block and ran across the outline's left edge.
