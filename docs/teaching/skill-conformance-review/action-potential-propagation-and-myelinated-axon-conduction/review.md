# Action Potential Propagation and Myelinated Axon Conduction — record

## Author record

**Scope.** New lesson, topic id `action-potential-propagation-and-myelinated-axon-conduction`, module
computational-neuroscience, position 13. Every catalogue item is covered: a passive pulse fades; Hodgkin-Huxley
membrane on a cable regenerates the spike; speed against the √D law (exact in the model, labelled a check);
myelin with excitable nodes; speed and a safety factor against internode length and myelin thickness; thinning
one internode (slowing, block, reliability); temperature; discretisation (grid and time step for the bare axon,
20 segments per internode and half the step for the wrapped fibre). It answers the Glia lesson's question (why
short internodes conduct slowly) with the mechanism (node load per millimetre) and a bound, the square-root
ceiling, tested on 26 fibres. Design, design review (round 24, six required changes) and the response are in
research.md.

**Files.** Page `src/learn/data/topics/propagation.jsx`; drawings and labs
`src/learn/components/lesson-labs/propagation-reading-flow/` (PropShared.jsx, PropSchematics.jsx,
PropPlots.jsx, PropLabs.jsx, prop-reader.css); generated results `src/learn/data/propagation-results.js`
(make_results.py); programs and outputs `public/learn-code/propagation/` with README.md and data-provenance.md;
manifest line added to `src/learn/data/lesson-manifest.json`.

**Finals (lines fixed before the run; check_claims.py judges them from the saved outputs).**
- U1 √D exact: passed (spread 2 × 10⁻¹⁴). U2 passive pulse gone at 5 λ_m: passed. U3 failure temperature to
  0.5 °C: passed (33.0 conducts, 33.5 does not).
- W1 wrapped exponent 0.85–1.15: passed (0.997). Crossing diameter: not reached on the grid (wrapped faster
  from 0.25 µm); printed so.
- **L1 the ceiling: passed.** Steepest slope 0.4730 over 25 conducting fibres (one fibre never conducted);
  the two kinetics variants 0.4645 at most. Finer grid and half step: no slope moved more than 0.0037.
- **L2 failed** (best spacing moves outward with load in 4 of 6 families; the two failures at 28 °C where
  the heaviest load blocks early). Printed as failed.
- L3 passed (corrected after closure round 1: the first count used the 25 µm speed by mistake): time per hop grew at
  least 6.86-fold between 50 and 1,131 µm in every fibre conducting at both.
- L4: every model ratio above the ceiling; smallest 0.713 against 0.500. M1: margin never rises with spacing
  at 20 °C. D1: block share 0.75–2.68 %, inside 0.1–10 %. Margins at short spacing reach the top of the search
  (64); printed as "above 63".

**Changes after first runs, before results were used** (also on the page): a printing error in
e3_spacing.py fixed and group 1 repeated; the node without potassium redefined (the first definition fired by
itself; kept as e3_nok_unbalanced.json).

**Budget.** 20 processor minutes, ask at 16. Used about 952 s (≈ 15.9 min): 765 s printed by 15 jobs, about
25 s in the repeated run, 162 s in the finer check, which had a stop written down before it ran.

**Sources.** Wu et al. 2012 (Europe PMC full text; its Figure 3 image refused, not read by any other route);
Arancibia-Cárcamo et al. 2017 (text sentences only; its Table 1 could not be checked on a page image, so no
number from it is printed); Schmidt & Knösche 2019 (full text); Brill 1977, Koles & Rasminsky 1972, Waxman &
Brill 1978, Schauf & Davis 1974 (abstracts, model results only). Safety-factor charge ratio: no defining source
read; printed as "one common form, source not read by us". NEURON's default resistivity not reached: 35.4 Ω·cm
is a [choice]. Hodgkin & Huxley 1952 unread.

**Checks run (before the corrections; see below for the rerun).** check_claims.py with the rendered page text: 44 checks passed, 0 failures
(evidence/check_claims.stdout.txt). check_page.mjs (every figure for lines and marks over labels, labels outside
drawings, labels under 12 px, page overflow, equations scrolling, both labs over 146 control states, keyboard):
no faults at 390/32, 768/32, 1280/32 and 1280/16 on the final build, and at 390/16 and 768/16 on the build before
the last label moves in four schematics (evidence/check_page-*.txt). Every lab control is within one screen of
its drawing (largest gap 385 px at 32 px type, window 844 px). npm run check:content passed. Links: all nine
lesson links resolve. Server stopped, build folder deleted.

## Closure (round 1, 27 December 2026)

**Verdict: NOT ACCEPTED — 9 blocking defects (B1–B9), 9 minors.**

Build: dist-review-propagation on http://localhost:7738, build started 2026-12-27 08:17:30; every topic source
(page, five lab files, propagation-results.js, manifest, public/learn-code/propagation/*) is older. Ledger proposal:
all 50 raw-byte SHA-256 hashes recomputed and equal; no file in public/learn-code/propagation/ is missing from it.
check_claims.py rerun with the page text: 0 failures (but see B2: it repeats the page's index error).

What I checked: all of review.md, design-review.md (six required changes), research.md response, README and
data-provenance.md, every program output against every page number; the design review's derivation of the ceiling
by hand; hhlib.py against row 10's file; the Glia lesson's promise (glia-myelin.jsx line 154, "why short internodes
conduct slowly is taken up in …": answered, and the 2.125 µs switch matches glia's caption); a swap test with row 10's
hhlib.py; check_page.mjs (author's) re-run by me at 390/16 and 768/16 (item 7: no faults, 146 lab states each),
and at 390/32, 1280/32, 1280/16 with screenshots of every figure and lab state that I looked at; JSX comma-text
script (clean), line-break run-on scan (clean), CSS braces (46/46), process words, practice leaks.
Evidence: scratchpad/closure/propagation/ (c390-16.txt, c768-16.txt, c390-32.txt, c1280-32.txt, c1280-16.txt,
their PNG folders, swap/ for the hhlib test).

### Blocking

- **B1. hhlib.py is not row 10's file.** public/learn-code/propagation/hhlib.py (md5 dd649b94…, CRLF) is row 10's
  *pilot* (docs/…/hodgkin-huxley-…/pilots/hhlib.py; docstring "pilot version"), not public/learn-code/firing/hhlib.py
  (md5 5b2dcbde…, LF): different classes, API and docstrings. The page ("copied unchanged"), axonsim.py's docstring,
  README and provenance are therefore false, and check_claims.py's checksum tests the file against its own md5.
  I swapped in firing/hhlib.py (scratch copy): axonsim's rates are numerically identical (Squid() at 6.3 °C has
  rate_factor 1); three saved speeds (e3 groups 0, 2, 3) repeat bit for bit and maps.py reproduces maps.stdout.txt
  and maps.json except cpu_s. **Fix:** copy firing/hhlib.py byte for byte, compare against that file (not a fixed md5),
  rerun at least one program per job to confirm, refresh the ledger hashes.
- **B2. L3's "4.94-fold" and "failed" come from an index error.** propagation.jsx line 39 and check_claims.py line 73
  compute the time-per-hop growth as `(1131 / v[9]) / (50 / v[0])`, but `v[0]` is the speed at **25 µm**
  (SPACINGS = 25, 50, 100, …). With `v[1]` the smallest growth from 50 to 1,131 µm over the 22 fibres is **6.86-fold**
  (12 °C, ×50, load ×20), so L3 passes on the grid's nearest point to 1,316 µm. **Fix:** use v[1]; correct section 5,
  the closing table row ("4.9-fold or more"), "What the plan said" (three lines did not pass, not four), the record, and
  check_claims.py.
- **B3. Lab A's "half the spacing" is wrong at 100 and 141 µm.** PropLabs.jsx takes `v[i − 2]` as half the spacing,
  but the grid starts 25, 50, 100: at 100 µm the readout says "At half the spacing (25 µm) … × 0.560 … against at least
  × 0.707 allowed by the ceiling" (12 °C, ×5, load ×5), which reads as a ceiling violation; at 141 µm it compares with
  50 µm. 36 reachable states. **Fix:** look up the spacing that is exactly half (or say "a quarter" with √¼), or hide the
  sentence where no half spacing exists.
- **B4. The test's grid is misdescribed.** Section 5 says neighbouring spacings "a factor √2 apart, from 25 to 3,200 µm",
  and data-provenance.md says "13 steps of √2"; the grid is 25, 50, 100 (factor 2), then √2 steps (13 values). In all 25
  conducting fibres the steepest slope is the first interval, 25→50 µm, at the grid's edge, rising toward 0.5 as the
  spacing shrinks. **Fix:** state the real grid, and say that the steepest slope sits at the shortest spacings in every
  fibre (where the bound is tight) while slopes fall at long spacing, where the lumping condition fails.
- **B5. The space-time maps do not show what the text says.** The two panels have no visible titles (bare vs wrapped is
  only in aria-labels), and each has its own axes (3.8 mm/4 ms against 9.2 mm/1.1 ms), so the bands have the same
  visual slope; "on the bare axon the bright band is shallow; on the wrapped fibre it is steep (fast)" cannot be seen,
  and with time running downwards a faster band is *flatter* on common axes. **Fix:** title each panel, and either draw
  both on common axes or describe the slope by the axis numbers.
- **B6. The lumping step (design change 5) is text, not a drawing.** The lower half of LoadsPerMmFigure is five lines
  of text ("lump: per mm, cₛ + Cₙ ÷ L", "× L gives …"). The prose calls it "the lower half of the drawing". **Fix:**
  draw the nodes spread into a uniform band (per-mm capacitance and channel bars) and the ×L rescaling as a drawn step,
  with the formulas as labels on it.
- **B7. Raw caret on the page.** "the gate-rate factor 3^((°C − 6.3)/10)" (line 69) renders literally. Row 10 sets it
  with KaTeX. **Fix:** <M>, or words.
- **B8. Practice 4 points to sources that lack the numbers.** It says "Use Lab A or section 5 for speeds", but Lab A has
  no ×25 fibre and section 5 gives no ×25, load ×3 speeds at 100–658 µm; the solution itself uses maps.stdout.txt, which
  is not shown on the page. **Fix:** name maps.stdout.txt (linked), or print those four speeds where the practice can use
  them.
- **B9. Provenance of the fibre settings.** 0.9 µF/cm², 70 Ω·cm, 15.6 nm
  and node g_Na 3,000 mS/cm² (×25) are the values of Arancibia-Cárcamo's Table 1 (research.md lines 203–205), which the
  design review ruled [para] until read on a page image. They appear on the page and in data-provenance.md as "[choice]"
  with no word of their origin. So the Table 1 numbers are not absent; their source is hidden. **Fix:** say they are
  picked to match a published model's parameter list read only as extracted text, not checked on the page image
  (none quoted as that paper's result), or choose other values.

### Judged as asked

1. **Ceiling.** The derivation is correct under its stated conditions (identical nodes, same channels per node,
   lumped regime): v = √L·u(cₛL/Cₙ), u non-increasing, so the slope ≤ ½. Scope is worded everywhere with PER
   ("identical nodes with squid-type kinetics (and the two variants), one cable, compact myelin, no space under the
   sheath"), and the double cable is named untested. L1: unrounded 0.4730460 (page 0.474, rounded outward); kinetics
   cells 0.4645; finer check: largest change 0.0037; all correct. Caveats in B4.
2. **L2** printed as failed honestly (4 of 6; recomputed). **L3** printed as failed, but wrongly (B2).
3. **No-potassium node.** Disclosed on the page, README and provenance; first version kept (e3_nok_unbalanced.json:
   "speeds" up to 10¹⁵ m/s, so it was self-firing, not a slope result). Timeline: unbalanced run 06:39:41, axonsim.py
   change 06:40:22, group 3 rerun 06:44:43; nothing printed uses the first version except the disclosure. Acceptable.
   Wording (minor m6): its "slopes" were computed and are printed (21.0), so "before reading any slope from it"
   should be "before using any result from it".
4. **Wu.** A condition throughout; "in a figure we could not open" present (opening, section 5, section 8, references);
   no cause named; no "explains" about the model. One near-miss in the answer (m1). Table 1: see the provenance item.
5. **hhlib** not byte-identical (B1). C_m: node 1.0 (row 10's squid patch), sheath 0.9 per membrane (row 12's value);
   dt wording; rest −65.000 mV unit test in e1_bare.stdout.txt. Consistent once B1 is fixed.
6. **Glia promise** answered (opening question, section 5 mechanism and bound, answer).
7. **390/16 and 768/16 rerun** on this build: no faults (146 lab states each, keyboard ok, no console errors).

### Minors

- m1. Answer: "spacing alone could explain a halving only if…" — use "account for", as section 5 does.
- m2. "The charge ratio … near 1 everywhere": it runs 0.44–1.43 (e4_margins_2.stdout.txt).
- m3. Lab A prints the steepest slope rounded to nearest (0.473), the page outward (0.474) for the same fibre.
- m4. Wu legend at 390/32 splits "20 / °C" across lines; use a no-break space before °C in legends.
- m5. Model figure: the core is labelled "Rₐ between compartments" but no resistors are drawn; amber (channels) and
  orange (load) are hard to tell apart.
- m6. No-potassium wording (item 3 above).
- m7. Anatomy figure: the "spacing L" bar does not run node to node; diameters are not drawn as dimensions.
- m8. Travel figure: the grey "part above −20 mV" bar sits below the −20 mV line, not on it.
- m9. Deeper ceiling: the sheath leak (g_s·L, which only lowers the slope) is not in the conditions.

Coverage: drawings looked at in all screenshots listed above; the 768/32 pass was not repeated by me (author's evidence
on the final build only). Programs: only maps.py rerun in full (swap test) plus check_claims' three repeats; about 75
minutes used.

## Corrections (after closure round 1)

- **B1.** public/learn-code/propagation/hhlib.py is now a byte-for-byte copy of public/learn-code/firing/hhlib.py;
  check_claims.py compares the two files' bytes (no fixed checksum). e1_bare.py, maps.py and wu.py were run again with
  it: every printed line except the processor time and both JSON files except cpu_s are identical; check_claims also
  repeats one speed from e3 groups 0, 2 and 3 and one hop of e5 with the final files (bit for bit). Page, README,
  provenance and the "What the plan said" paragraph say so. About 31 s of processor time for the reruns.
- **B2.** L3 now uses the 50 µm speed (index looked up by value in page and checker). Smallest growth from 50 to
  1,131 µm over the 22 fibres conducting at both: 6.86-fold, so **L3 passed**. Section 5, the closing table, "What
  the plan said" (three lines did not pass as written: L2, the margin's search top, the crossing diameter) and this
  record corrected. check_claims checks the grid's first values and L3 by value.
- **B3.** Lab A looks up the grid spacing that is exactly half; where none exists (25, 141 µm and the √2 points
  without a half on the grid) the sentence is not shown.
- **B4.** The grid is stated as 25, 50, 100 µm then steps of √2 to 3,200 µm (page and provenance); the page says the
  steepest slope is the first interval (25 → 50 µm) in all 25 conducting fibres, at the grid's short edge, and that
  slopes fall at long spacing. check_claims tests both.
- **B5.** Both space-time panels carry titles (bare axon 2 µm 18.5 °C; wrapped fibre 329 µm 20 °C); the text reads the
  speeds from the axis numbers instead of comparing visual slopes.
- **B6.** The lumping step is drawn: each fibre's millimetre as an even band (sheath and node parts), an arrow, and
  the band × L (relative to 329 µm), with the formulas as small labels.
- **B7.** The gate-rate factor is in words (×3 per 10 °C above 6.3 °C).
- **B8.** Practice 4 links maps.stdout.txt for its speeds.
- **B9.** At the values and in data-provenance.md: the fibre settings are [choice] picked to match Arancibia-Cárcamo
  et al.'s parameter list, read only as extracted text, not checked on the page image; no result of that paper is
  taken from them.
- **Minors.** m1 "account for"; m2 charge ratio printed as its range from the output (0.44–1.43); m3 Lab A rounds the
  steepest slope outward like the page (0.474); m4 no-break spaces before °C in legends; m5 resistors drawn along the
  model's core and the node load recoloured cyan (amber stays channels); m6 "before using any result from it"; m7 the
  spacing bar has end ticks at the nodes and the two diameters have dimension lines; m8 the grey span bar sits on the
  −20 mV line; m9 the sheath leak (g_s L) added to the ceiling's conditions.
- **Checks after the corrections.** check_claims.py with the rendered text: 58 passed, 0 failures (it now compares
  hhlib.py's bytes with firing/hhlib.py, checks the grid's first values, finds the 50 µm speed by value for L3, and
  checks that the steepest slope sits at the first interval). check_page.mjs: no faults at 390/32, 768/32, 1280/32 and
  1280/16 on the final build; 390/16 and 768/16 clean on the build before the last move of the anatomy figure's
  spacing label (a change that only mattered at wide drawings). Evidence in evidence/. Ledger proposal refreshed
  (50 files). npm run check:content passed. Server stopped, build folder deleted.

## Closure recheck (round 2, 27 December 2026)

**Verdict: NOT ACCEPTED — 1 blocking defect (a regression from the B9 fix); everything else closed.**

Build started 2026-12-27 10:03:33; every topic source is older (latest PropSchematics.jsx 09:23). Ledger: 50 hashes
recomputed, all equal. check_claims.py with the page text: 0 failures. My check_page.mjs runs at 390/16 and 768/16 on
this build (the sizes not rerun after the last label move): no faults, 146 lab states each, keyboard fine, no console
errors (scratchpad/closure/propagation/r2/). I looked at the new and changed drawings at 390/16.

### Round-1 items
- B1 closed: hhlib.py equals public/learn-code/firing/hhlib.py byte for byte (cmp), and check_claims compares bytes with
  that file. The README, provenance and plan paragraph disclose that the first finals ran with the draft copy (same rates)
  and which programs were rerun.
- B2 closed: the 50 µm and 1,131 µm indices are looked up by value; smallest growth 6.86-fold; L3 printed as passed
  (section 5, table, plan paragraph).
- B3 closed: Lab A finds the grid spacing exactly half (|x − sp/2| < 1.01). I checked every grid point: 141 µm and 25 µm
  show no sentence; 283→141, 566→283, 1131→566 and 2263→1131 are correct halves.
- B4 closed: the grid is stated as 25, 50, 100 µm then steps of √2 (page and provenance). The page says the steepest
  slope is the first interval in all 25 fibres and that slopes fall at long spacing.
- B5 closed: both panels are titled, and the text reads the speeds from the axis numbers (3.8 mm in about 3 ms; 9 mm in
  about 1 ms).
- B6 closed: the lumping step is drawn as even per-millimetre bands (sheath and node parts) for 329 and 658 µm, an arrow,
  and the bands × L. The node parts become equal while the sheath part doubles, which is correct.
- B7 closed (in words). B8 closed (maps.stdout.txt linked).
- **B9: fixed at the values, but the references now contradict it (regression, blocking).** Section 4 and
  data-provenance.md now name Arancibia-Cárcamo's list with honest wording. But the Technical references entry
  (propagation.jsx line 299) still ends "Its parameter table could not be checked on a page image …, so no number from it
  is printed." The page now prints 15.6 nm, 0.9 µF/cm², 1.0 mS/cm², 70 Ω·cm and 3,000 mS/cm² from that list.
  **Fix:** reword the reference, e.g. "… so its numbers are used only as our picked settings (section 4), not quoted as
  its results."
- Minors m1–m9 closed: "account for"; charge ratio given as its range (0.44–1.43, checked); Lab A rounds outward; no-break
  spaces in the legends (seen in the source); resistors on the core, with the load in cyan; "before using any result";
  the spacing bar runs node to node; the span bar sits on the −20 mV line; g_s·L is in the conditions.

### "What the plan said" (checked against research.md, section 6)
- L2 is a frozen line and failed: correct.
- The channel margin's search top fits M1: M1 ("margin falls with spacing in every row") cannot be shown at 100–200 µm,
  where both values sit at the top of the search (63.48). Calling it "did not pass as written" is honest.
- L3 passed (correct, by value).
- **Minor n1.** The crossing diameter was not a line: the plan says "crossing printed with conditions, no line". Listing
  it among "lines that did not pass" overstates rather than hides, but it is inaccurate. Also, two planned printouts are
  not mentioned:
  - E4's "length at block" and the scored length rule (the page gives only a qualitative "no single spacing is the limit");
  - L1's "share of pairs above 0.45".
  
  Say so in the paragraph (or the record).
- **Minor n2.** The lumping drawing's last label, "node part now equal: √L", is terse. It would read better as "node parts
  now equal, so speed ∝ √L at most".
- **Minor n3.** The anatomy figure's diameter dimension is only a short tick at the axon's left end, and the diameters are
  still named only in text.

I deleted my browser profiles (r2/c390-16, r2/c768-16).

## Corrections (after closure recheck, round 2)
- Regression from B9 fixed: the Technical references entry for Arancibia-Cárcamo 2017 now says its numbers appear
  only as our picked fibre settings (section 4), read from extracted text, and are not quoted as its results.
- n1: "What the plan said" now lists two lines that did not pass as written (L2; the margin's search top), names the
  crossing diameter as a planned printout with no line, and says that two planned outputs were not made (E4's length
  at block with its scored length rule; L1's share of pairs above 0.45).
- n2: the lumping drawing's last label reads "equal node parts: v ∝ √L at most".
- n3: the anatomy figure has dimension lines with arrowheads for Dₐ (in the bare stretch) and D (across a sheath),
  and its key line reads "Dₐ = 2.6 µm (axon); D = outer diameter".
- check_claims.py gained checks for the new wording and against the old phrases.
- Rechecked: check_claims 62 passed, 0 failures; check_page clean at 390/32 and 1280/16 (146 lab states, 0 console errors); ledger proposal regenerated (53 files).

## Closure recheck (round 3, 27 December 2026)

**Verdict: ACCEPT.**

Build started 2026-12-27 10:59:38; every topic source is older (latest PropSchematics.jsx 10:48). Ledger proposal: all
53 hashes recomputed and equal. check_claims.py with the page text: 0 failures.

- B9 regression closed. The Arancibia-Cárcamo reference now says its numbers appear only as our picked fibre settings
  (section 4), read from extracted text, and are not quoted as its results. This agrees with section 4 and
  data-provenance.md.
- n1 closed. "What the plan said" matches research.md section 6:
  - two lines did not pass as written, L2 and M1 at the search top;
  - the crossing diameter is named a printout with no line;
  - the two planned outputs not made are stated (block spacing with the length rule; share of slopes above 0.45);
  - L3 passed.
- n2 closed. The label now reads "equal node parts: v ∝ √L at most", seen at 768/32.
- n3 closed. Dimension lines with arrowheads for Dₐ (across the bare axon) and D (sheath outer edge to outer edge) are
  correct and clear of labels at 768/32 and 390/16.
- Regressions: check_page.mjs at 768/32 and 390/16 on this build found no faults (146 lab states each, keyboard ok, no
  console errors). I looked at the anatomy and lumping drawings. Evidence: scratchpad/closure/propagation/r3mine/. I
  deleted my browser profiles there.

## Full pass (30 December 2026, author of batch p6)

Under the updated skill. Drawing plan and source log: research.md, "Drawing plan (full pass, Dec 2026)" and "Source re-reading used in this pass".

**Drawing added.** TeasedFigure (section 5, "The mouse"): three teased fibres to one scale over 1.5 mm, nodes ticked, at 329 µm (mutant, measured), about 455 µm (normal, read by eye) and 1,316 µm (what spacing alone would need). Placed after the paragraph that settles the question; the next paragraph has the reader count internodes per millimetre.

**Drawings changed.**
- AnatomyFigure: the wrapping cell's outer cytoplasm and nucleus drawn outside the turns on the right-hand internode, labelled "nucleus"; caption and aria-label say it is a Schwann cell in a limb nerve, drawn on one internode. This was the redraw review's optional item; done because the text says a wrapping cell coils "its own membrane", and the section showed no cell.
- WuFigure: a dash-dot line at the read-by-eye 455 µm, in the key and the aria-label ("a figure we could not open" removed).

**Text changed.**
- Opening ("In brief"), section 5 subsection (renamed "The mouse: spacing alone is not enough"), "Where our description stops", the answer, Readiness and Further learning: the open conditional is settled. The normal spacing at 3 weeks, read by eye from Wu et al.'s Figure 3, is about 455 µm, far below the 1,316 µm the square-root ceiling needs; at 455 µm the ceiling allows the normal nerve to be at most 1.18 times as fast [ours], against about 2.5 times from the bars [ours]; so something besides spacing differed. No program or result changed.
- Section 3: cytoplasm 35.4 Ω·cm is NEURON's default [source: NEURON 9.0.1 documentation]; the gate-rate factor quoted from Hodgkin & Huxley (1952, p. 519), with its use at every temperature kept as our choice.
- Section 4: the wrapping cell's nucleus named in the walk-through; the fibre settings now "[source: Arancibia-Cárcamo et al. 2017, Table 1 and Methods; model settings, not measurements]" instead of "[choice] … not checked on the page image"; the measured-nerve proportion "roughly 6 m/s per µm, a scale factor that does vary" added beside the diameter laws.
- Section 5: Scurfield & Latimer's halving (40.44 → 31.91 m/s, a factor 1.27 against the ceiling's 1.41) beside the test result; Brill et al.'s broad maximum at 1,000–2,000 µm (100–200 diameters) and failure before 10,000 µm beside the best spacing.
- Legend: "[source: …, measured]" and "[source: …, model]" name the paper at the mark.
- Technical references: ids and links for every entry; NEURON documentation, Hodgkin & Huxley (pages read), Scurfield & Latimer and Brill (pages read) added or updated; Arancibia-Cárcamo "Table 1 read"; Wu "Figure 3 looked at, read by eye"; "Hodgkin and Huxley (1952) is not read and not used" removed.

**Source corrections.** None contradicted the page; the conditional on the normal spacing is now resolved by the reading.

**Bare source tags.** The two bare items of the legend rewritten; six named but unlinked marks linked; five new marks.

**Checks.**
- check_claims.py (with evidence/page-text.txt from the 1280/16 run): 0 failures, 77 PASS lines. One literal updated for wording: "are not quoted as its results" (the old Arancibia reference) is now "no result of that paper is quoted from them"; 13 new sentence checks and 2 arithmetic checks for the added numbers; "could not open" and "is not read and not used" added to the words that must not be on the page.
- check_page.mjs at 1280/16 (text): opening state [], 146 lab states, 0 new faults, keyboard ok, 0 console errors. Lab-state re-checks now test only the moved lab's drawings. Page text, labels and links in evidence/ refreshed from this run.
- check_page.mjs at 390/32 (shots): a first run found TeasedFigure's third heading running outside the drawing (“what spacing alone would need: 1,316 µm”); shortened to “spacing alone would need: 1,316 µm”. Final runs on the rebuilt page: 390/32 and 1280/16 both opening state [], 146 lab states, 0 new faults, keyboard ok, 0 console errors; check_claims.py rerun on the final text, 0 failures.
- Screenshots of every drawing at 390/32 and 1280/16 looked at (scratchpad fullpass/p6/checks/<id>-390 and -1280). The redraw review's fixes (anatomy section, thin-internode figure and lab) hold; the optional Schwann-nucleus item is done (above).
