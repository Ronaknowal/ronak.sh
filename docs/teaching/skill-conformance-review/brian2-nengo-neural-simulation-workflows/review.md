# Brian2, Nengo & Neural Simulation Workflows — record

## Author record

**Scope.** New lesson, topic id `brian2-nengo-neural-simulation-workflows` (row N11), built from
research.md after the design review (design-review.md, round 21). Topic entry
`src/learn/data/topics/simflow.jsx`; drawings, labs and primitives in
`src/learn/components/lesson-labs/simflow-reading-flow/`; Lab A's arithmetic in
`src/learn/data/simflow-model.js`; saved results in `src/learn/data/simflow-results.js` (generated
by `make_results.py` from `public/learn-code/simflow/*.json`); programs, outputs, README and
data-provenance in `public/learn-code/simflow/`. Manifest line added. Brian2 and Nengo were not
run: their code is quoted, marked "not run here" with page and read date, and no output is shown
under it.

**Design review.** All five required changes applied (research.md, "Response to design review"):
scoped tick claim and Euler's condition (in brief, opening table, answer); the unit-slip row names
exact-inside, with the tick-stamped 196.08 Hz beside it in section 2; Nengo claims say "our
stand-in", `test_standin.py` compares the stand-in with the quoted LIF.step lines (identical over
200 cells × 3,000 steps) and checks gain_bias at three settings; Brette et al. is "arXiv version";
the nudge sentence is the scoped one with Brette's report beside it; Lab A's controls are discrete
(25/50/100/150 Hz) so practice 1 is unreachable.

**Finals** (judge.py, `judge.stdout.txt`): 11 of 12 lines passed. **L12 failed**: the repaired
weights were not within 20 % of Nengo's step either way (up to 28 % worse at 30 cells, up to 45 %
better at 1,000); printed as failed in section 7 and Run it yourself (and, after closure round 1,
in the answer too; before it the answer did not print the failure). L4 on the fresh
grid: 25 of 89 (28.1 %, Wilson 95 % interval 19.8 to 38.2 %); the pilot's 21 of 63 is named on the
page. Processor time 18.6 of the agreed 25 minutes (as printed by the programs), plus about 0.5
minute timing one 1,000-cell run first; the coordinator was told at about 13 minutes that the
planned runs would end near 21 and agreed.

**Checks run by the author.** `check_claims.py` (rendered page text against the saved runs; the
results file against a fresh regeneration into a temporary folder; Lab A in JavaScript against
`simlib.py`; practice-answer search over the body, drawings and every Lab A state).
`check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px default fonts: page overflow, label
size, lines and marks over labels, labels outside drawings, scrolling equations, empty cells,
"undefined/NaN", every combination of every lab control (61 states), console errors. Results are
in the sections below as the runs finish.

**Results of the author's checks** (27 Dec 2026, build on port 7732 from the current source):
- `check_claims.py rendered-page.txt rendered-labels.txt` → "ALL CLAIMS MATCH" (`check_claims.stdout.txt`);
  shown failing on a deliberately altered copy of the page text (one count changed).
- `check_page.mjs` at 390/768/1280 × 16/32 px (`page-checks.txt`): no faults in the opening state or
  in any of the 61 lab states at any size; no console errors; every lab control in the tab order;
  largest drawing-to-control gap 301 px at 390/32 (viewport 844). Figures and lab states were looked
  at in screenshots at 1280/16, 390/32 and 768/32; label collisions found there were fixed and the
  checks rerun.
- `npm run check:content` passed. `node scripts/find-jsx-comma-text.mjs` on the changed files: clean.
- Open for the closure review: N10's LIF section is designed in parallel; the review said it will
  check consistency at closure. Two size checks (1280/16 and 390/32) ran in one queued call.

## Closure (round 1, 27 December 2026)

Independent closure reviewer. Server http://localhost:7732 (dist-review-simflow, build started
2026-12-27 07:59:51). Every topic source (simflow.jsx 06:50, SfwFigures/SfwLabs 07:07, SfwShared
and CSS 06:17, simflow-model.js 06:04, simflow-results.js 06:16, public/learn-code/simflow/ up to
06:29) is older than the build start. Evidence: scratchpad/closure/simflow/ (sweep.cjs; out/ = 390/32
with screenshots; out768s/ = 768/32 with screenshots; out1280-16/ = 1280/16 with screenshots;
out1280-32/; labtext-*.txt = every lab state's readout, aria label and drawing text; rerun/ =
program reruns; nums.py).

**Verdict: NOT ACCEPTED.** Seven material items (below). The lesson is strong, the numbers I
recomputed are right, the programs reproduce, and the layout is clean at every size; the blockers
are two practice leaks, one wrong practice solution, an unexplained contradiction between the drawn
cell and the quoted CUBA code, two statistics stated for "every size" that fail at 30 cells, two
places where stand-in results are called Nengo's, an incomplete design-review change, and two
diagram gaps under the owner's rule.

### What I checked
- Design review, round 21, five required changes. (1) Conditions: met in the brief ("For this
  linear cell with an exact or fourth-order update … cells with voltage-gated channels also need a
  small step for the spike itself") and in the opening table's Euler row ("this current only; up to
  7.6 % off at others"; worst 7.56 % in e1.json). The answer carries the scope but NOT the added
  clause about voltage-gated cells (see M7). (2) Unit-slip row names exact-inside, 199.80 Hz, with
  the tick-stamped 196.08 Hz in section 2: met (recomputed 199.800 and 196.078 Hz). (3) Stand-in:
  test_standin.py exists and reruns byte-identical; "arXiv version" at first citation and in the
  references: met, but two sentences still call stand-in results "Nengo's step" (M6). (4) Nudge
  sentence scoped, Brette et al. beside it, section 9 repeats the scope: met. (5) Lab A discrete
  (25/50/100/150 Hz × 7 steps); no Lab A state shows 2.9 %, 0.084 or 29 % (all 28 states read):
  met.
- Quoted Brian2/Nengo blocks: three (brian2_cuba_equations.py, nengo_lif_step.py,
  brian2_cuba_network.py), each titled "Quoted from <page>, read 27 December 2026; not run here";
  prose follows each, no output under any. The opening says once that neither tool was run.
  Inline snippets carry their source file. Met.
- L12 reported honestly: section 7 ("our line said 'within 20 % either way', and it failed at both
  ends"), Run it yourself (numbers 28 % worse at 30 cells, 45 % better at 1,000, recomputed from
  e3_*.json) and judge.stdout.txt shown. The answer says only that the repaired weights "repaired
  it" (minor m1; the author record's claim that the answer prints the failure is not true).
- Module rules: no clinical, device or patient claim ("Nothing here is a claim about a brain, a
  device or a patient"); simulations labelled [ours]; "settled" is computed as lo·hi > 0, used only
  for Euler at 1 ms (+0.099 to +0.211 Hz) and "not settled" for the exact update (−0.031 to
  +0.053 Hz); units present on every printed quantity I read. A few choices are unmarked (m2).
- Numbers recomputed (Python -B, node over simflow-results.js): opening 99.990 / 99.010 / 90.909 /
  100.00 Hz; crossing 5.001 ms; slip 199.80, 196.08 Hz; tick rule 0.99 % and 9.09 % at 100 Hz;
  Wilson 95 % for 25/89 = 19.8 to 38.2 %; network tick-rule bound 0.556 %; medians and ratio ranges
  of E3 at all four sizes; range of rates 10.78 to 119.08 Hz; practice 1 (2.91 %, 0.0838 ms),
  practice 5 (28.6 %), practice 4's crossing formula. check_claims.py's 47 strings agree with the
  saved runs.
- Program reruns (Python 3.12.8, NumPy 2.4.4, one thread, in a copy of the folder): unit_check.py,
  test_standin.py, judge.py byte-identical to their saved outputs; e3_ensemble.py 30 1109 printed
  the same RMSE line as e3_30.stdout.txt (processor time differs). e1 and e2 not rerun (minutes of
  processor time); their outputs feed judge.py, which reproduces.
- Ledger: all 41 raw-byte SHA-256 hashes in ledger-row-proposal.json recomputed: all match.
- Layout, my own sweep at 390/32, 768/32, 1280/32 and 1280/16 (Edge, persistent profile with
  default_font_size): direct-load overflow 0 at every size; no page overflow; no drawing, table or
  equation scrolls sideways; smallest drawing label 14.8 px at 390/32; no lines or filled marks
  over labels in any of the 57 lab states at any size; no console errors; CSS braces balanced in
  all four stylesheets; find-jsx-comma-text clean; no JSX line-break run-ons; no process words
  (only "accepted" as the unit check's verdict). The bounding-box overlaps my script reported for
  two-line box labels at 768/32 and 1280 are not visible in the screenshots (glyphs clear).
  Largest control-to-changed-element gap: 261 px at 390/32 (844), 298 px at 768/32 (1024), 243 px at 1280/32 and 94 px at 1280/16 (900). Smallest drawing label 14.4 px at 1280/16; at 1280/16 the section 1 table shows as styled cards.
  One mid-token split at 390/32: `nengo.LIF(tau_rc=0.02)` in the section 1 table card (m5).
- Drawings looked at in screenshots at 390/32, 768/32 and 1280/16: hills, cell circuit, trace,
  unit check, loop, update step, ticks, staircase, error panels, network storage, seed, network
  rate, pipelines, ensemble, ensemble error, workflow, and every lab at both ends of each control.

### Material (blocks closure)
- **M1. Practice 5 leaks from section 7.** Section 7 says "At up to 400 Hz a 1 ms step is up to
  29 % of an interval", which is practice 5's answer (400 Hz, 1 ms, 0.4/1.4 = 29 %), and the next
  sentences give its second part (solve the weights on the rates the code really produces). The
  sentence is also wrong as worded: 1 ms is 40 % of a 2.5 ms interval; 29 % is the rate-error
  bound. Fix: replace the sentence with one that gives no number at 400 Hz (for example "near the
  top of the 200–400 Hz range a 1 ms step is a large part of an interval"), and change practice 5
  to ask something the body does not answer (another rate and step, and, for the second part, e.g.
  how many sample values the measured tuning needs, or what changes if the step is 0.5 ms).
- **M2. Practice 2 is answered by section 2.** UnitsFigure's bottom row (dv/dt = El − v, V/s
  against V, "units differ: stopped"), its walk-through, and unit_check.stdout.txt give exactly the
  practice's diagnosis, expected unit and fix (divide by a time constant). Fix: change the practice
  to a unit fault the page does not show, e.g. `dv/dt = (El - v)/tau + I : volt` with I in amperes
  (a sum of V/s and A; fix: I/C with C in farads), and check that its answer is not on the page.
- **M3. Practice 3's solution is wrong.** "The two seeds already differ by 0.22 Hz, more than the
  0.05 to 0.27 Hz gap to the coarse run": 0.22 is less than 0.27. Fix: e.g. "differ by 0.22 Hz,
  as large as the 0.05 and 0.27 Hz gaps to the coarse run".
- **M4. The drawn cell contradicts the quoted CUBA code, unexplained.** Section 1 gives E_L =
  −60 mV "[source, assumed there: Brette and colleagues 2007, appendix, and Brian2's CUBA
  example]"; the quoted CUBA lines in section 2 (and cuba.py) have `El = -49*mV`, above the mark,
  and the page never says why. Fix: attribute −60 mV to the appendix cell used by simlib.py, and
  add one sentence where the CUBA code is quoted (or in section 6): in CUBA the leak's resting level
  is −49 mV, above the −50 mV mark, so every cell fires with no outside input; it is the −60 mV cell
  with a steady drive of 11 mV × 0.05 mS/cm² = 0.55 µA/cm² [ours, arithmetic].
- **M5. Two E3 statements fail at 30 cells.** (a) Section 7: "The white circles, spikes on the tick
  at 1 ms, stay near 0.056 at every size": medians are 0.079 at 30 cells, 0.060, 0.056, 0.055 at
  100–1,000 (EnsembleErrorFigure's label says 0.055). (b) The brief and the answer: "with spikes on
  the tick the same ensemble was 2.8 to 7.3 times worse": that range is 100 to 1,000 cells; at 30
  cells it is 1.35 to 2.57, at 300 3.85 to 6.03. Fix: state the sizes ("from 100 cells on … 0.055
  to 0.060; 0.079 at 30"; "2.8 to 7.3 times worse at 100 to 1,000 cells, 1.4 to 2.6 at 30") and
  make the figure label agree.
- **M6. Stand-in results called Nengo's.** Section 7: "They were 0.90 to 1.28 times the error of
  Nengo's step at 30 cells …"; Run it yourself: "come within 20 % of Nengo's step either way".
  Both numbers come from our stand-in (design-review change 3). Fix: "of our stand-in of Nengo's
  step" in both.
- **M7. Design-review change 1 is incomplete in the answer.** The review asked that the answer's
  sentence carry the scope AND add that conductance-based and Hodgkin–Huxley cells need a small step
  for the spike itself. The answer has the scope only. Fix: add the clause to the answer's solver
  sentence.
- **M8. Diagram gaps (owner's rule "Draw everything the topic explains").**
  (a) The straight-line repair (Euler with interpolation, one of the four programs plotted in
  section 4) and the crossing solved inside the step (s before the tick; Nengo's `delta_t` and
  `t_spike`) are explained only in words; TicksFigure shows the true crossing and the tick but not
  the two tick voltages, the chord and its crossing, or s. Fix: add them to TicksFigure (or a
  second panel) with labels, without printing practice 4's formula.
  (b) The check that section 7 and step 3 of the workflow rest on, "measured tuning against the
  rate formula", and the repair (weights solved on measured rates) are not drawn: no drawing shows
  one cell's formula tuning curve beside its tick-stamped measured curve, or the pipeline with the
  "rate formula" box replaced by "measured rates". Fix: draw one cell's two curves (formula and
  measured, saved E3 values) and mark where they part; add the repaired path to the pipeline
  drawing or beside it. Check the new drawing against practice 5 after M1's change.

### Minor (do not block)
- m1. The answer says the repaired weights "repaired it" without the failed L12 line; add "(up to
  28 % worse than the inside step at 30 cells, 45 % better at 1,000; our planned 'within 20 %'
  line failed)". The author record's statement that the answer prints the failure should be
  corrected.
- m2. Unmarked choices: the 1 % "badly wrong" bar and the 0.5 % pass rule of the halving check,
  the 200 measured values and the 41 test values (marked only at the end of their sentence), the
  opening's current 2.26 µA/cm² (marked only in data-provenance.md). Mark them [choice].
- m3. "Our stand-in, nef.py, builds the ensemble with Nengo's defaults": data-provenance says the
  500 sample values are evenly spaced where Nengo draws them at random. Say so on the page.
- m4. EnsembleErrorFigure label: repaired weights "below them at 300 and 1,000 cells"; they are
  also below at 100 (0.0163 against 0.0172). Pipelines label mentions a 5 ms filter that is not
  drawn.
- m5. `nengo.LIF(tau_rc=0.02)` splits mid-token in the section 1 table card at 390/32; give it a
  break point. In the cards, "τm dV/dt = −(V − EL) + I/gL" loses its subscripts; and the column
  heads "Brian2 (quoted)" / "Nengo (quoted)" sit over paraphrases ("at the tick", "checked when the
  group is built"); head them "Brian2" / "Nengo" with quoted lines in code style.
- m6. Quoted blocks carry invented file names (brian2_cuba_equations.py, nengo_lif_step.py,
  brian2_cuba_network.py) that exist nowhere; name the real files (examples/CUBA, nengo/neurons.py)
  as "excerpt".
- m7. CellFigure: the "spike, then hold at reset" box is not connected back to V (N10 draws a
  reset switch); add the switch or an arrow to the V rail. EnsembleFigure: "weighted sum" and
  "cells preferring +x" share one colour, and the target is hidden under the sum.
- m8. HillsFigure's label calls the log-keeper "his"; use neutral wording.
- m9. Symbols θ, V_reset and t_ref first appear inside the rate formula without being tied to "the
  mark", "the reset value" and "the 5 ms hold"; name them at the formula.
- m10. Network lab: the axis note "ms; bars: share repeated" sits a few px below the drawing's box
  at 768/32 (visible, not clipped).

### Consistency with row 10 (Hodgkin–Huxley & LIF), checked against its page source
src/learn/data/topics/firing.jsx (07:16) and its rendered text in its record (08:03), and its
research.md:
- Symbols agree: θ (the mark, the integrator's threshold), V_reset, t_ref (N10 changed from
  t_dead), dt for the step (N10: dt = 0.01 ms for its gate update). N10's ISI formula
  t_ref + τ_m ln((V∞ − V_reset)/(V∞ − θ)) is N11's, inverted; the ceiling 1/t_ref agrees with
  N11's 1/5 ms = 200 Hz; N10's "V held at V_reset during t_ref" agrees with N11's hold.
- Nothing in N11 contradicts N10's LIF section. N10 links to N11 for "the choice of solver and how
  to check any solver" and says N11 "builds simulations of an integrator and a network and checks
  them"; N11 does that.
- Minor alignment items (n1–n3, do not block): n1. N11 says its cell differs from "the module's
  usual −65 mV and 0.9 µF/cm²", but N10's example integrator has C_m 1 µF/cm² and g_L 0.05 mS/cm²
  like the benchmark; the real differences from the previous lesson are E_L = V_reset = −65 mV and
  t_ref 2 ms. Rewrite the sentence against N10's integrator. n2. N10 writes the current I_inj, N11
  writes I; say once that they are the same. n3. N10's solver is exponential Euler and sends the
  reader to N11 for it; N11 never names it (its "exact update" is exponential Euler for a fixed
  conductance; one sentence would close the loop).
- Can be confirmed only when N10's page is accepted and built in a shared dist: that the link
  targets resolve both ways, that N10's integrator drawing (comparator and reset switch) matches
  N11's "the circuit the previous lesson built", and that N10's final text keeps these symbols.

### Coverage limits
e1 and e2 programs not rerun (judge.py from their saved outputs reproduces). Lab states checked:
57 (4×7 + 4 + 3×3 + 4×4), every combination, at 390/32, 768/32, 1280/32 and 1280/16.

## Corrections

Closure round 1 answered, 27 December 2026. No new simulation runs; the finals and their 18.6 processor
minutes are unchanged. Every number changed on the page is computed from the saved results.

- **M1.** Section 7 now says "near the top of the 200 to 400 Hz range a 1 ms step is a large part of an
  interval"; no figure. Practice 5 is new ("Halve the step instead": 400 Hz at 0.5 ms and at 1 ms, why
  halving does not halve the bound, 40 Hz contrast). Its answers (0.2/1.2, 16.7, 28.6, 0.4/1.4, "29 %")
  are on the leak list of `check_claims.py` and do not appear in the page text.
- **M2.** Practice 2 is a new fault: `dv/dt = (El - v)/tau + I : volt` with I in amperes; fix `I/C`.
  "I/C" and "ampere per farad" are on the leak list and appear only inside the solution.
- **M3.** Practice 3 solution: "differ by 0.22 Hz, as large as the gaps of 0.05 and 0.27 Hz to the coarse run".
- **M4.** Section 1 credits the cell to the appendix of Brette and colleagues 2007 only; the opening calls
  it the cell from which Brian2's benchmark network example is built. Section 2 now says that CUBA's
  El = −49 mV lies above the −50 mV mark, so every cell fires with no input from other cells, and that this
  is the −60 mV cell with a steady drive of 11 mV × 0.05 mS/cm² = 0.55 µA/cm² [ours, arithmetic].
  Both strings are checked.
- **M5.** Section 7: "stay between 0.055 and 0.060 from 100 cells on, and are at 0.079 at 30 cells", and
  "1.4 to 2.6 times worse at 30 cells, 2.8 to 4.2 at 100 and 6.3 to 7.3 at 1,000". In brief and the answer:
  "2.8 to 7.3 times worse at 100 to 1,000 cells (1.4 to 2.6 times at 30)". The error figure's label says the
  same. All computed from E3 and checked by `check_claims.py`.
- **M6.** "of our stand-in of Nengo's step" in section 7's repaired sentence, in Run it yourself (L12) and
  in the answer.
- **M7.** The answer's solver sentence adds that cells with voltage-gated channels, such as Hodgkin–Huxley
  cells, also need a small step for the spike itself, which this page did not measure. Checked.
- **M8.** (a) The ticks drawing is redrawn at a current where the crossing falls inside the 4–5 ms step
  [choice, stated]: the two tick voltages (dots), the straight line between them and its crossing (square),
  the true crossing, the tick, and brackets for t_spike (from the step's start) and s (to the tick). The
  prose walks through each label and ties `t_spike` in the quoted Nengo lines to the bracket; practice 4's
  formula is not printed. (b) New drawing "the tuning check": one cell's tuning by Nengo's formula and its
  rate measured in a tick-stamped 1 ms program (computed in the page by the arithmetic of nef.py's 'tick'
  branch, 2 s per x, stated as ours), parting as the rate rises, with the two paths below: weights from the
  formula (Nengo's path) and weights from measured rates (the repair). The new practice 5 does not use it.
- **m1.** The answer prints the L12 failure (up to 28 % worse at 30 cells, 45 % better at 1,000; planned
  "within 20 %" line failed). The author record now says the answer did not print it before this round.
- **m2.** [our choice] at the 1 % and 0.5 % halving lines, the 200 measured values, the 41 test values and
  the opening's current.
- **m3.** Section 7 says the 500 sample values are evenly spaced where Nengo draws them at random [our choice].
- **m4.** Error-figure label: repaired lies below the others from 100 cells on. The pipelines label no
  longer mentions the 5 ms filter, which is not drawn.
- **m5.** `nengo.LIF(<wbr>tau_rc=0.02)` and the other long code cells break; the equation column uses real
  subscripts; column heads "Brian2" and "Nengo"; quoted lines are in code style and the caption says plain
  words describe what the tool does.
- **m6.** Quoted blocks are named CUBA.py and neurons.py and titled "Excerpt quoted from …".
- **m7.** Cell drawing: an arrow runs from the reset box back to the inside rail; label and prose say so.
  Ensemble drawing: the weighted sum is lavender and drawn under the dashed target, so both show.
- **m8.** Hills label: "the looks are ticks".
- **m9.** At the formula: θ is the mark (−50 mV), V_reset the reset value (−60 mV), t_ref the 5 ms hold.
- **m10.** Network lab drawing made 12 px taller so the axis note sits inside it.
- **n1.** Section 1 now says the previous lesson's integrator has the same C_m and g_L and differs in its
  resting and reset level (−65 mV) and its 2 ms hold.
- **n2.** Section 1 says once that I is the previous lesson's I_inj.
- **n3.** Section 3 says the exact update is what the previous lesson calls exponential Euler, exact whenever
  the input and any conductance are held fixed over the step.

Checks after the corrections (final build, port 7732): `check_page.mjs` at 390, 768 and 1280 px × 16 and
32 px root, one size per queued call: 0 faults in the opening state and in all 61 lab states, 0 console
errors at every size (an earlier 390/32 pass flagged one overflowing label in the new ticks drawing; it was
split into four lines and rechecked). Text mode at 390/32 copied to rendered-page.txt, rendered-labels.txt
and rendered-links.txt. `check_claims.py`: ALL CLAIMS MATCH (`check_claims.stdout.txt`). `npm run
check:content` exit 0; find-jsx-comma-text clean. `ledger-row-proposal.json` regenerated (41 files).
Server stopped, dist-simflow and scratch files deleted.

## Closure recheck (round 2, 27 December 2026)

Scope: the round-1 items (M1–M8, m1–m10, n1–n3) and regressions from the corrections. Build on
port 7732 (dist-review-simflow, started 2026-12-27 09:48:21); every topic source is older (simflow.jsx
and SfwFigures.jsx 09:00, SfwLabs.jsx 08:43, the rest unchanged since round 1). Evidence:
scratchpad/closure/simflow/r2-390, r2-768-32, r2-1280-16, r2-1280-32 (sweep logs, screenshots,
page text with drawing labels, every lab state's text), tune.mjs/tune.py (tuning-check arithmetic).

**Verdict: ACCEPT.**

Blocking items, all closed:
- M1. Section 7 now says only "near the top of the 200 to 400 Hz range a 1 ms step is a large part of
  an interval". New practice 5 (400 Hz at 0.5 and 1 ms): answers 16.7 %, 28.6 %, factor 1.71, and the
  40 Hz contrast 1.96 % / 3.85 % (factor 1.96) recomputed; none of 16.7, 28.6, 0.2/1.2, 0.4/1.4, 29 %,
  1.71 appears in the body, drawing labels or any lab state. Lab A shows "−1.96 %" at two states
  (100 and 150 Hz at 0.2 ms); that is the solution's side example at 40 Hz, not an answer asked for, so
  not a leak.
- M2. New practice 2 (`+ I` in amperes, fix `I/C`): "I/C", "ampere per farad" and the diagnosis are not
  in the body; the body's unit drawing shows only the missing time constant. Closed.
- M3. "as large as the gaps of 0.05 and 0.27 Hz": correct.
- M4. Section 1 credits −60 mV to the appendix cell only; section 2 explains El = −49 mV above the
  mark and the equivalent 0.55 µA/cm² drive (11 mV × 0.05 mS/cm², recomputed).
- M5. Section 7, the brief, the answer and the error figure's label give the sizes: 0.055–0.060 from
  100 cells on, 0.079 at 30; 1.4–2.6 / 2.8–4.2 / 6.3–7.3 times; recomputed from E3.
- M6. "our stand-in of Nengo's step" in section 7, Run it yourself and the answer.
- M7. The answer adds the voltage-gated / Hodgkin–Huxley clause.
- M8. (a) The ticks drawing now shows both tick voltages, the straight line and its crossing (4.406 ms
  against a true 4.400 ms at the drawn current, recomputed: "almost on the true crossing" is right),
  the tick, and t_spike and s as brackets; the prose ties Nengo's `t_spike` (= dt − s) to the bracket,
  which agrees with the quoted line `t_spike = dt + tau_rc·log1p(…)`. Practice 4's formula is not
  printed. Looked at 390/32 and 768/32: labels clear. (b) TuningCheckFigure: its `tickRate` is the
  same arithmetic as nef.py's 'tick' branch (whole-step hold, exact update, counted after 0.2 s over
  2 s): for the drawn cell at all 51 x values the JavaScript and `nef.spike_counts(J, 0.001, 2.2,
  'tick')` agree exactly (largest difference 0 Hz; at x = 1, 333.5 Hz measured against 380 Hz by the
  formula). The stepped shape matches the prose (intervals in whole milliseconds). The two paths to
  the weights are drawn below.

Minors: m1–m9 done as described in the Corrections; m10 closed (no label outside its drawing at any
size). n1–n3 done (previous lesson's integrator: same C_m, g_L, −65 mV and 2 ms hold; I = I_inj;
exact update = exponential Euler for fixed input and conductance), consistent with firing.jsx.

Regressions: none blocking. 390/32, 768/32, 1280/32, 1280/16: direct-load overflow 0, nothing scrolls
sideways, smallest drawing label 14.4 px, no line or filled mark over a label and no label outside a
drawing in any of 57 lab states, no console errors; largest control gap 261 / 298 / 243 / 94 px.
Ledger: 41 hashes match. find-jsx-comma-text clean; no JSX line-break run-ons; no process words.
New minor notes (do not block):
- r1. Tuning-check drawing: both arrows to the boxes start in empty space beside the axis title
  "represented value x" (the amber one touches its first letter at 768/32), not at the curves they
  stand for; starting them at the formula curve and the measured curve would read better.
- r2. Section 1 table at 1280/16 (now a real table): "τm dV/dt = −" breaks before "(V − EL)", and code
  cells break inside tokens ("refractory=5 / *ms", "reset='v = / Vr'"); a no-break between "−" and
  "(V" and break points at "=" would fix it.
- **Recheck round 2 leftovers (r1, r2).** r1: in the tuning-check drawing each arrow now starts on its own curve (the formula at x = 0.12, the measured curve at x = 0.9), clear of the axis title; checked at 768/32. r2: in the section 1 table the equation is kept in three unbreakable pieces, so "−" stays with "(V − E_L)", and the code cells break only at spaces (`<wbr>` removed; `word-break: keep-all`, `overflow-wrap: normal`). At 1280/16 the unbreakable tokens no longer fit the five columns, so the table's own fallback shows it as cards; there no token breaks. check_page at 768/32 and 1280/16: 0 faults in 61 states, 0 console errors. check_claims: ALL CLAIMS MATCH. Ledger proposal regenerated.

## Full pass (drawings and sources, 30 December 2026)
- **Added drawings.** RealCellFigure (section 1): the neuron with a patch pipette injecting I and a
  zoom to its membrane (bilayer = C_m, leak channels = g_L, outside 0 mV, inside V), before the
  circuit. MachineFigure (section 6): script → generated code (NumPy, Cython or C++) → processor
  and memory holding the network's arrays → spike monitor, with the seed. Kit components only.
- **Text.** Section 1 walks from the pipette and membrane into the circuit and names the one-voltage
  simplification (link to Cable Theory); the circuit paragraph now begins "Follow the circuit from the
  left". Section 6 walks through the machine by its labels and ties code targets and the seed to it.
- **Sources.** Hansel et al. 1998 and Shelley & Tao 2001, earlier "not read", now read as abstracts
  through Europe PMC (the MIT Press page refused the fetch): section 4 quotes Hansel's finding and adds
  Shelley & Tao's step sizes for six-digit accuracy (0.5 ms fourth order with interpolation, about
  0.01 ms second order, about 10⁻⁶ ms first order; their conductance-based all-to-all network). The
  reader-facing "which we have not read" notes are removed. Brian2's "Computational methods" page
  read for the code targets. No correction to an earlier claim.
- **Named sources.** Every source mark names its source and links to Technical references; entries
  added for Hansel and Shelley & Tao; Bekolay and Brette entries gained links.
- **check_claims.py** gained checks of the Shelley & Tao numbers (seconds → ms conversion), the Hansel
  quote, the Brian2 default-target quote, and no bare "[source]".
- **Checks on the final build (30 Dec 2026).** check_claims.py passes on page text saved at 1280/16.
  check_page at 1280/16 and 390/32: opening state [] at both, no new fault in any lab state, console
  errors 0. The lab-state re-checks now test only that lab's own drawings (the opening state still
  tests every drawing); no test was removed or loosened. Every new drawing was screenshot at 390/32
  and 1280/16 and looked at.
