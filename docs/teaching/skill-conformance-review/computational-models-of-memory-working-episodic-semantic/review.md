# Computational Models of Memory (Working, Episodic, Semantic) — record

## Author record

**Scope.** A new lesson (revision 1, full delivery), designed in research.md and changed by the design review of
round 38 (design-review.md; answers in research.md, "Response to design review (round 38)"). Page
`src/learn/data/topics/memory-models.jsx`; drawings, plots and labs in
`src/learn/components/lesson-labs/memory-models-reading-flow/` (MemShared, MemDrawings, MemFigures, MemLabs,
mem-reader.css; MemShared and the css are the ratenet primitives with their own class names); the delay lab's model
in `src/learn/data/memory-models-model.js`; the saved results the page reads in
`src/learn/data/memory-models-results.js` (made by make_results.py); programs, outputs, README and data provenance in
`public/learn-code/memory-models/`. Manifest entry added (one line). No shared component or css was edited.

**Final runs and lines** (public/learn-code/memory-models/judge.stdout.txt): WM-L1 passed, WM-L2 (check by
construction) passed, WM-L3 passed (ratio 1.617, band [1.6, 2.4]), L-dt passed, EP-L1 passed, EP-L2 passed, EP-L3
passed, CAP-L1 passed (grid edge not reached), **SEM-L1 failed** (focused median 0.250 < 0.30; damage in 10 of 10
seeds), SEM-L2 passed (category copy and nearest item beat the network, printed), SEM-L3 passed, learning-rate check
passed. The failed line is printed as failed in the opening, section 9, the answer and Readiness. The simple rivals
that win (the lookup on every recall comparison; the category copy on haddock) are named in the opening, their
sections, the closing table, the answer and Readiness.

**Budget.** About 10.5 processor minutes of 20 (ask mark 16 never reached); see research.md "Finals". One loop of
wm.py was started outside the queue by mistake (about one processor minute, no thread limit); it was stopped by pid,
its outputs discarded and the runs repeated through small.sh.

**Checks run by the author** (outputs in this folder):
- `check_labs.mjs` → check_labs.stdout.txt: the delay lab's JavaScript model equals wm.py without noise (five cases,
  largest difference 3.8 × 10⁻⁶ in Hz or p_rel). Two differences were found and fixed in the JavaScript (the order of
  recording p_rel and the use of the updated p_rel in the depression step, both as wm.py does).
- `check_claims.py` → check_claims.stdout.txt: judge.py re-run on the saved runs gives the shipped judge.json and
  judge.stdout.txt; every number typed into the page (development notes, practice solutions, the blend arithmetic,
  capacity ratios) is checked against its origin; the results file equals finals.json to twelve digits. Numbers in
  sentences are otherwise computed in the page from the results file and rounded once.
- `check_practice.py` → check_practice.stdout.txt: every practice solution with a number was carried out
  (practice 3 and 7 are open tasks and say so).
- `check_leaks.py` → check_leaks.stdout.txt: no practice answer in the body, drawings, labs or program output;
  "0.36" (practice 4) can appear in a recall-lab state as a different quantity (identity, overlap or blend).
- `check_page.mjs` (one size per call, persistent Edge profile with a real default font size): page-checks/.
- `node scripts/find-jsx-comma-text.mjs` on the changed files: nothing found.

**Open for the closure reviewer.**
- The delay lab scores 50 + 50 trials of one draw; its readout says so and that it moves by several points from the
  five-seed table.
- Lab B shows one world (3301) at shared shares 0–0.9 and damage 0–0.6; the table averages ten worlds at eight
  settings.
- Barak & Tsodyks 2007 (PLoS Comput Biol) was read in its online text for the description of the two synaptic
  variables; it is cited in the page, though it was not in the design's ledger.

## Closure (round 1, 27 Dec 2026)

Independent closure reviewer, round 1. Server http://localhost:7757 (dist-review-mem, build start 2026-12-27
20:30:02); every topic source, the record's outputs and ledger-row-proposal.json are older than the build start.
Evidence: scratchpad/closure/mem-review/ (pc/ check outputs and screenshots, rerun/, judge/, src/ abstracts).

**Verdict: NOT ACCEPTED — 3 blocking defects, minors below.**

### Blocking
1. **SilentTrialFigure (MemDrawings.jsx, `top = 60`, `Y = v => … Math.min(v, top)`) clips the rates at 60 Hz
   with no off-frame mark.** The cue response and the ping response of item 2 (about 77–80 Hz, as Lab A shows on
   its 0–80 axis for the same model) are drawn as flat plateaus on the "60" tick. Carried rule: values off the frame
   get an off-frame mark. Fix: set the rate axis to 80 Hz (R_max), or mark the clipped parts as off frame.
2. **The closing table's "focused learning" row does not say the line fixed beforehand (SEM-L1) failed.** The
   opening, section 9, the answer and Readiness carry it; the closing table only gives "damages old facts in 10 of 10
   seeds (median 0.250 …)". Carried rule: a failed line goes into the closing table wherever it bears on a
   conclusion. Fix: add "(the line fixed beforehand, at least 0.30, failed)" there. In the same table, the
   category-copy row gives 0.00 but not the network's 0.50, so it does not show that the rival won: add it.
3. **"Every setting" is wider than the evidence on the page.** Section 7 ("recalled the right event in every
   setting"), the closing table ("in every setting here"), the answer ("recalled every event in every setting") and
   Readiness ("recalled every event here") refer to the eight table settings, but Lab B on the same page shows the
   lookup at 73 % (shared share 0.9, damage 0.6) and at 94–98 % in four other states (0.7/0.6, 0.8/0.6, 0.9/0.4,
   0.9/0.5). No network beats the lookup in any of the 70 lab states (checked on finals.json), so the conclusion
   stands. Fix: scope the sentences to "the eight settings of the table" and say that the lookup drops at the lab's
   most extreme settings while still beating every network.

### Minor
- §4 before Lab A: "scores the two readers on 100 fresh trials". The readout says 50 are scored (50 others train).
- §4: "chance by 5 s". The ping is at 30 % at 5 s and 27 % at 7 s. Say "near chance (30 %)".
- "What the plan said": research.md says both τ_F arms got the 5 and 7 s delays. The page names only τ_F = 3 s,
  yet quotes the 1.5 s arm at 5 s.
- §7 and the F-sep label say "the curves lie under the diagonal". The dense curve is above it at input overlap 0
  (0.07) and level with it at 0.1 (0.10).
- F-interf top axis at 390/32: the tick labels "1.0" and "1.5" nearly touch ("1.01.5").
- Lab B readout at 390/32: "26" and "%" break onto separate lines. Use a no-break space before %.
- Further learning: "with the penguin that this page's gazpacho imitates" is not in the abstract that was read, and
  it is not in the claim ledger. Read it or drop it.
- §5: "Mongillo and colleagues' own model also has a regime in which the held item is refreshed by brief bursts of
  activity" goes beyond the abstract, which says "loaded, refreshed, and read out by spiking activity". Use the
  abstract's wording.
- §2, Luck & Vogel: "and four objects as well as four features" is garbled. The abstract says people kept both the
  colour and the orientation of four objects.

### What was checked
- **Hashes.** Raw-byte SHA-256 of all 17 files in ledger-row-proposal.json: all match.
- **Comma scan.** `find-jsx-comma-text.mjs` on the page and the four component files: nothing found.
- **CSS.** mem-reader.css braces are balanced (47/47). It has no rem min-widths on drawings.
- **check_labs.mjs rerun.** All PASS, largest difference 3.8 × 10⁻⁶. The JS model equals wm.py.
- **Program reruns** (scratch copy, through small.sh). wm.py 3302, episodic.py 3304, episodic.py sep,
  semantic.py 3305, capacity.py cap 3302 and capacity.py forget 3303 are each identical to their finals.json entry
  (cpu_s excluded). judge.py on the saved runs reproduces judge.stdout.txt byte for byte, and judge.json equals
  finals.json's judge.
- **Unqueued loop.** The wm runs are deterministic and the rerun equals finals, so nothing from the discarded loop
  can differ from what is shipped.
- **Lines on the page.** SEM-L1 is printed as failed in the opening, §9, the answer and Readiness (closing table:
  blocker 2). WM-L3 reads "passed, close to its lower end", which does not oversell it.
- **The rivals that win.** The lookup is named in the opening, §7, the closing table, the answer and Readiness.
  The category copy is named in the opening, §8, the answer and Readiness.
- **Separation–completion trade-off.** Not claimed. §7 says it was planned and not shown at damage 0.4, and that
  larger damage was not run.
- **Changes before the finals** (centring, and delays to 7 s) are stated in §7 and in "What the plan said".
- **Design review (round 38).**
  - 1(a)–(f): quotations re-read, Mongillo's values marked [choice], Tsodyks & Feigel'man used for the scaling
    only, Marr absent, equations marked ours, Hopfield not quoted.
  - 2: "Deeper" part present.
  - 3: grid edge not reached; capText handles it.
  - 4: E-cons dropped.
  - 5: lookup wording, with no untested cause.
  - 6: a_code, μ_i, θ, k_R and w_ii/w_iI/w_Ii are used.
  - 7: readout drawing present.
  - 8: met.
  - All applied.
- **Quotations.** Each was checked verbatim against the Europe PMC abstract:
  - Funahashi (corrected wording);
  - Rose ×3, Wolff, Mi ×2, Mongillo, Luck & Vogel, Treves & Rolls ×2, Leutgeb ×2;
  - McClelland et al. ×3, Compte, Fusi, Nadel & Moscovitch ×2, Kumaran, Wilson & McNaughton, Squire & Alvarez, Saxe;
  - Tsodyks & Feigel'man, against the iopscience abstract.
  - All present. Barak & Tsodyks 2007 was not re-fetched.
- **Practice.** Recomputed: P2 = 1.364 s and 0.879 s; P5 = 3.25. P1, P4 and P6 agree with check_practice.stdout.txt.
- **Leaks.** No practice answer appears in the body, drawings, readouts or programs. "0.36" appears as the direct
  store's overlap with the typical pattern in Lab B (shared 0.3, damage 0.1/0.2) and as the dense curve's value at
  input overlap 0.6 in F-sep's label. Both are different quantities from P4's code overlap at coding level 0.05 and
  input 0.7: not a leak.
- **Numbers in sentences.** Spot-checked against the results file (WM delays, distractor, wipe, margin 5.1 %,
  crossings, SEM ranges, epochs, haddock): correct.
- **Rendered page.** check_page.mjs was rerun at 390/32 (with page text), 768/32, 1280/32 and 1280/16:
  - every lab control driven through 91 states;
  - no overflow, label faults, small labels, NaN/undefined or console errors;
  - control gaps under one viewport;
  - keyboard works.
  - I looked at every drawing at 390/32 and 768/32, and at selected drawings and labs at 1280/16.

## Author repairs after closure round 1 (27 Dec 2026, no new runs)

- B1: SilentTrialFigure's rate axis now runs to 80 Hz (R_max); nothing is clipped.
- B2: closing table, focused learning: "(the line fixed beforehand, at least 0.30, failed)"; category copy: the network's 0.50 printed beside the rival's 0.00.
- B3: §7, the closing table, the answer and Readiness now speak of the eight table settings. §7 adds that the lookup drops at the recall lab's most extreme setting (73 % at shared share 0.9, damage 0.6) and that no network beats it in any of the 70 lab states. Both numbers are computed in the page from finals-eplab.
- Minors:
  - §4 before Lab A: "50 fresh trials, after they learn from 50 others".
  - §4: "near chance from 5 s (30 %)".
  - "What the plan said": both τ_F arms got the 5 and 7 s delays.
  - §7: the dense curve is above the diagonal for nearly unrelated inputs; "under the diagonal" now holds only above an input overlap of about 0.1.
  - F-interf: ticks 0, 0.75 and 1.5 at narrow widths.
  - Lab readouts: no-break space before %.
  - The penguin line is dropped.
  - §5: Mongillo quoted as "loaded, refreshed, and read out by spiking activity".
  - §2: Luck & Vogel reworded to "kept both the colour and the orientation of four objects". Both quotations were re-checked against the Europe PMC abstracts on 27 Dec.
- Checks rerun (outputs in this folder): check_practice, check_claims (all PASS), check_labs (all PASS) and check_leaks ("0.36" appears only as a different quantity in a recall-lab state). check_page was run at 390/32, 768/32 and 1280/16 on port 7765, one size per call (page-checks/).

## Closure recheck (round 2, 27 Dec 2026)

Same reviewer. Server http://localhost:7757, build start 2026-12-27 21:15:17. Every topic source and the ledger row
are older than the build start. Evidence: scratchpad/closure/mem-review/pc2/.

**Verdict: ACCEPT.**

### The three blocking items
- **B1, silent-trial drawing.** The rate axis now reaches 80 Hz (`top = 80`). The model's ceiling is R_max = 80, so
  `Math.min` can no longer clip anything. At 390/32 the cue and ping responses show as peaks just under 80, with no
  flat top.
- **B2, closing table.**
  - The focused-learning row now carries "the line fixed beforehand, at least 0.30, failed".
  - The category-copy row now prints the network's 0.50 beside the rival's 0.00.
  - Both are visible in the rendered text.
- **B3, the lookup's settings.**
  - Section 7, the closing table, the answer and Readiness now speak of the eight table settings.
  - The 73 % at shared share 0.9, damage 0.6 is computed in the page from `memory.eplab` (minimum over the
    lookup's scores).
  - "No network beats it in any of the 70 states" is computed with `<=` over all four arms.
  - Both agree with my own count on finals.json's lab grid: minimum 0.73 at (0.9, 0.6), no state beaten, 70 states.

### The minors
- **Diagonal claim.** "Above an input overlap of about 0.1 the curves lie under the diagonal" matches the
  separation data: dense 0.068, 0.102, 0.140 at input overlaps 0, 0.1, 0.2; sparse always under.
- **Lab A wording.** It now reads "50 fresh trials, after they learn from 50 others".
- **Ping at 5 s.** It now reads "near chance from 5 s (30 %)".
- **Plan section.** It now states that both τ_F arms got the 5 and 7 s delays.
- **F-interf ticks.** At narrow widths they are 0, 0.75 and 1.5, and they are seen to be separate at 390/32.
- **Lab readouts.** Three no-break spaces before % are in MemLabs.
- **Penguin line.** Gone.
- **Mongillo.** Quoted as "loaded, refreshed, and read out by spiking activity". This is verbatim in the abstract
  (checked in round 1).
- **Luck & Vogel.** Reworded to match the abstract.

### Regressions
- **Ledger.** All 17 raw-byte SHA-256 hashes match.
- **Comma scan.** `find-jsx-comma-text.mjs` finds nothing.
- **check_labs.mjs.** All PASS.
- **check_page.mjs at 390/32 (with text) and 1280/16:**
  - 91 lab states;
  - no faults, no overflow, no console errors;
  - no undefined or NaN in the text;
  - control gaps as in round 1;
  - keyboard works.
- **Practice answers.** No new number touches one.

No result, program or output changed (no new runs).

## Full pass under the updated skill (29 Dec 2026, author record; not an independent review)

- **Drawings added:** DelaySetupFigure (the delayed-response set-up: macaque, screen, fixation, 8 places, cue,
  saccade, electrode in prefrontal cortex); CortexCircuitFigure (four pyramidal cells in II/III, two of item 2
  exciting each other, a basket cell inhibiting all); HumanProbeFigure (head with EEG cups, flash, TMS coil; new
  kit part `anatomy/TmsCoil.jsx`); ExpansionFigure (the separation stage on a 16 → 40 example computed by the page).
- **Drawings redrawn:** ReadoutFigure (sentence boxes → rasters, windows, counts, item means, nearest); ClsFigure
  (boxes → hippocampus and neocortex on BrainLateral with replay); the storage/recall panels under the hippocampus
  (text boxes → two small sections with active paths bright); the "perforant path" leader now ends at the start of
  the solid line, clear of the dashed direct path (the optional nit of the realism review).
- **Text:** each new or redrawn drawing is walked through by its labels where it is first explained; the circuit
  of section 3 now goes cells → populations; the readers' windows are explained on the raster; the human probes
  are explained before the quotations that use them.
- **Sources:** Barak & Tsodyks 2007 read in full (PMC1808024, Chrome, 29 Dec): its J-versus-1/U condition added
  to section 4. Mongillo et al. 2008 stays blocked (registration wall); named in Technical references with what it
  would have checked; τ_F, τ_D, p_0 stay [choice]. All 21 source tags now name their source and link to an anchored
  entry; the references became one entry per source.
- **Nothing corrected:** no claim, number, program or result changed.
- **Finishing edits (29 Dec):** the "perforant path" leader now ends at the first point of the solid line, before
  the dashed direct path begins; CortexCircuitFigure's pyramidal cells are clipped to the slab with a `<path>`
  clipPath (id from useId) and their apical dendrites shortened, because at 390/32 the tufts crossed the pia; the
  19 reference entries without a link now link to their DOIs (each resolved on doi.org, title matched on Crossref);
  check_claims.py gained three checks (entries linked, tags anchored, Mongillo named as unread). HumanProbeFigure:
  the head moved 8 units left, because the rear EEG cup was cut by the drawing's right edge.
