## Author record

Topic `electrode-tissue-interfaces-impedance-and-electrochemistry`, revision 1, full delivery, written
27 December 2026. Design: `research.md` (stage 1, the response to design review round 36, the frozen
plan and the final runs). Design review: `design-review.md`.

**Scope.** The double layer (Helmholtz, diffuse layer, Stern), capacitive and faradaic transfer,
Butler–Volmer and the leak, spreading resistance, diffusion, the Randles circuit read as Bode and
Nyquist spectra, the three-electrode measurement, size and coatings, recording through the
interface, fitting a spectrum and its limits (E1, E2), the large-signal regime (water window,
access voltage, polarisation, voltammogram), porous coatings (E3, a model calculation), Shannon's
criterion with its conditions. No device-safety or clinical claim.

**Files.** Page `src/learn/data/topics/neuro-interfaces.jsx`; drawings and labs
`src/learn/components/lesson-labs/neurointerfaces-reading-flow/` (NtiShared, NtiFigures, NtiLabs,
nti-reader.css); model `src/learn/data/neuro-interfaces-model.js`; generated results
`src/learn/data/neuro-interfaces-results.js` (make_results.py); programs
`public/learn-code/neuro-interfaces/`; raw fits `runs/`; pilots `pilots/`.

**Finals** (about 7.3 of 15 processor minutes): lines 1, 2 and 5 FAILED, lines 3 and 4 passed (4 is a
theorem check). The failures stand in the opening, section 10, the answer (section 14), the closing
table's rows and Readiness. Details in research.md, "Stage 2: final runs".

**Checks run by the author** (not independent):
- `python check_claims.py` (reruns every program in a temporary folder, one E1 electrode of fit.py
  included; compares the data module, the labs, the practice answers and the rendered page text);
  `python check_claims.py --selftest` must report failures.
- `node check_labs.mjs`: the page's JavaScript against the Python programs (12 impedance points,
  720 pore-model values).
- `node check_page.mjs <url> <width> <16|32> <folder> [shots|text]` at 390, 768 and 1280 px with 16
  and 32 px default fonts: overflow, scrolling equations, labels under 12 px, lines and marks through
  labels, every lab driven over a grid of slider positions, keyboard, console errors. Output logs and
  results are listed below as they were obtained.
- `npm run check:content`.

**Results of the author's checks (27 December 2026, final build).**
- `check_claims.py`: 94 checks passed, 0 failed; `--selftest`: 6 failures reported on altered results (the checker can fail).
- `check_labs.mjs`: PASS (worst relative differences 2.3e-16 and 4.6e-14).
- `check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px default fonts (`evidence/check-page-*.txt`):
  no fault in the opening state at any size, 205 lab states per size with 0 new faults, keyboard ok,
  no console error. Earlier runs found and led to fixes of lines and boxes through labels, labels past the
  frame, a scrolling equation at 390/32, a clipped curve drawn flat at the frame edge, an unmarked
  off-frame value and an overlap of tick labels; all are fixed and the six sizes were run again.
- Drawings and labs looked at as pictures at 390/32, 768/32 and 1280/16.
- `npm run check:content`: passed.

**Open for the closure review.** Lines 1, 2 and 5 failed and are reported as failed; the reading of
line 1's failure against chance was made after the final runs and is labelled so on the page. E3 is a
model calculation with partly-by-construction agreement for the pulse-matched reading, said on the page.
No per-material charge-limit numbers (accepted in design review).

## Closure (27 December 2026, round 1, independent reviewer)

**Verdict: NOT ACCEPTED: 8 blocking defects, 10 minor.** The electrochemistry, the sources and the reruns are sound.
The blocking items are four false or mislabelled statements, a failed line left out of the closing table, required
change 4 left half-done, and two drawings.

Server http://localhost:7760 (dist-review-nti, build started 2026-12-27 21:29:46). Every topic source is older than the
build: the page 20:17, NtiFigures 21:00, NtiLabs 20:16, model 19:42, results 19:59, programs ≤ 20:03. The page text
captured fresh at 1280/16 is byte-identical to `evidence/page-text.txt`, so check_claims' page checks apply to this build.

### Checked
- `python -B check_claims.py`: 94 passed, 0 failed (24 s). It did not rewrite the data module, whose mtime is unchanged.
  Ran directly from a scratch copy: interface.py, pores.py, library_route.py and summarize.py on the saved runs reproduce their
  outputs byte for byte, and `results.json` is equal without `cpu_seconds`. `fit.py E2 9` gives the saved raw fits exactly
  (77 s), and `fit.py E1 0` matches inside check_claims. Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2.
- Ledger: all 19 raw-byte SHA-256 values match. CSS braces balance (46/46). `find-jsx-comma-text.mjs` reports nothing. No JSX
  run-ons and no process words (“accepted paper” is the paper's own status).
- Seeding: one `SeedSequence([36, E, electrode, setting, band, draw])` per spectrum, so no two cells share noise. The change
  from the plan is disclosed in research.md (response point 11), before the frozen plan.
- Design review round 36: changes 1–3 and 5–11 are applied (E3 framed as derivation plus Lab C, with ratios only; 1.932 printed
  with its condition and “in this model”; the offset is one sentence with a link and no Intan bound; Helmholtz 10.6–29.5 and
  Stern 9.4–21.9; line 4 is a theorem check; the overpotential share; the cut written before the runs; D11–D13 drawn;
  α 0.89/0.94 with their liquids; the water window given as a spread; practice 2 and 8 wording). Change 4 is only partly
  applied (B6).
- Sources against scratchpad/n36/src: the thesis gives α 0.89 in PBS, α 0.94 / 18 µF / 55 Ω in 0.9 % saline, the windows
  [−0.6; +0.8] “usual”, [−0.6; +0.9] PBS, [−0.9; +1.2] (Boehler 2020b, and its own saline), [−0.8; +1] on the Pt cuff/pads.
  The paper gives “typically [−0.6 V to +0.8 V]” and the Table 1 image matches interface.py row for row. The tutorial behind
  “5 mV to 100 mV” is Boehler et al. (thesis l. 1403), which is cited as 503 / “not read by us”. The 403 document is named nowhere.
- Practice 1, 2, 5, 6 (exact series 0.21074), 7 (x 0.24458, 6.54 mV) recomputed. Practice 3 run on 5 seeds: the four-part fit
  gives 45.5 MΩ [44.4, 46.6], the six-part fit about 60 MΩ, and the lowest reading 54 MΩ, consistent with its solution. No
  practice answer appears in the body, the drawing labels or any of the 205 × 3 lab readouts printed.
- Browser (Edge, real 32 px default font, one at a time): check_page.mjs rerun at 390/32, 768/32 and 1280/16 found no fault in
  the opening state and 0 new faults in 205 lab states at each size, no console errors, keyboard ok. My own pass found no page
  overflow at 390/768/1280 with 32 px, a smallest drawing label of 14.8 px at 390/32 (19.5 at 768, 17.2 at 1280), no
  sideways-scrolling table or drawing, and largest control gaps of 336/444/444 px against viewports of 844/1024/900. I looked at
  every drawing at 390/32, 768/32 and 1280/16, and at the tables at 1280/16, which are styled. Evidence:
  scratchpad/closure/nti-review/ (logs o*-*.log, shots o*/, meas/).

### Blocking
- **B1 Opening, last sentence (page line 120).** “the larger six-part model, too, gave narrow intervals that missed whenever the
  band stopped short” is false. In the 54 cells where the band stopped short, the six-part interval covered 783 of 1080
  spectra. Line 5 failed because 296 of its 297 misses there were narrow. Say that.
- **B2 Section 10, E1 paragraph (line 50).** “its interval covered the truth in at least 88 %” is wrong, because the worst cell is
  35/40 = 87.5 % (a lower bound rounded up). Print 87.5 %. “within a factor 1.25 in at least 100 %” should read “in every
  spectrum (1400 of 1400)”.
- **B3 E1 table (nm(), line 46).** The E1 summaries have no `r_s` field, so the 67 kΩ site's rows are labelled “1.2 MΩ, n 0.90,
  leak 980 kΩ / 700 kΩ”. No row names the site, although the text says the table shows it. Label rows from `name`/`electrode`,
  and add a row-label check to check_claims.
- **B4 Closing table (Answer).** The six-part row omits line 5's failure (narrow intervals in 296 of 297 misses when the band
  stops short). The four-part “where it is enough” omits line 1's failure (35 of 40 in its worst cell). This breaks the carried
  rule that every failed line goes into the closing table.
- **B5 Closing table, measured-rule row.** “pores much faster or much slower than the delay” contradicts section 12's figure and
  Lab C: as the pores slow, the ratio plateaus at its maximum (1.932 at 20 µs, 1.25 at 200 µs, 1.07 at 2 ms). Write “pores much
  faster than the delay, or pulses much longer than it”.
- **B6 Symbols (required change 4).** The R_s equations (lines 196, 198) and the spreading drawing's labels use bare *a*.
  Practices 1 and 5 use bare ρ and *a*, and so does data-provenance.md. Use ρ_el and a_disc throughout.
- **B7 Double-layer drawing.** “compact | diffuse” starts at the outer Helmholtz plane, so “compact” sits over the diffuse region.
  The parts the prose walks through (water layer, solvated ions, inner/outer Helmholtz planes, gap d_H) have no visible labels:
  they are named only in the aria-label. The diffuse cloud shows three − and two + facing a negative metal, so its excess has the
  wrong sign. Label the parts, put the divider at the outer plane, and make the cloud's excess positive.
- **B8 Lab A (spectrum reader).** When the leak's corner falls below 0.01 Hz (leak slider high), its line vanishes while the key
  still lists it, and there is no off-frame mark. This breaks a carried rule. Add an off-frame mark with the value.

### Minor
1. FailNote sentences start lowercase (“line 2 predicted”, “line 5:”), and “2 passed and lines 1, 2 and 5 failed” reads as if
   line 2 passed. Write “two (lines 3 and 4) passed”.
2. `systems` is unused: the page mentions linearity without linking Signals and Systems. Section 9's “as the circuits lesson
   derived” is not linked either (change 7 asked for that link).
3. fit.py's docstring says “merge.py collects them”, but there is no merge.py; summarize.py does it.
4. check_page.mjs gathers lab readouts but never writes page-readouts.txt, so check_claims' readout leak check tests an empty
   string. I checked the printed readouts by hand.
5. Lab A readouts show “12700 GΩ”, “25500 GΩ” and “2510000 times” (use TΩ or powers of ten). Lab C shows “1000 µs”.
6. The voltammogram's “shaded: storage” is a flat band that leaves out the cathodic peaks, while the text defines storage as the
   charge under the cathodic branch.
7. In the set-up drawing, “V” and “I” float between the wires. Show what V is measured across and what I flows through.
8. In the ticket office, “tray: reactions” sits beside the fourth row of dots, not beside the tray.
9. The pore-curves figure leaves out the 1 kHz readings' curves listed in the frozen plan (the prose gives their ranges).
10. The E2 paragraph compares the six-part medians over all 60 cells with the lowest reading over a different set of cells.

Coverage limits: Lab A and Lab B were driven on check_page's grid (0, ½, 1 per slider), not at every step. Only one E2 electrode
of fit.py was rerun.

## Repairs after closure round 1 (author, 27 December 2026)
No new runs: results.json, the raw fits and the data module are unchanged.
- B1: the opening now says the six-part fit covered 783 of 1080 spectra where the band stopped short, and that 296 of its 297
  misses there had narrow intervals (both computed on the page from fits.E2 and lines.5).
- B2: E1 paragraph prints 87.5 % (worst cell, one decimal) and “in every spectrum (1400 of 1400)”.
- B3: E1 row labels come from the electrode index (9 and 10 are the 67 kΩ site); check_claims builds every row label from the
  run's `name` and requires it, with its frequency and ratio, in the page text.
- B4: closing table: the four-part row carries line 1 (1324 of 1400 pooled, 35 of 40 in the worst cell, failed); the six-part
  row carries line 5 (medians where the band stops short, 296 of 297 misses narrow, failed).
- B5: measured-rule row reads “pores much faster than the delay, or pulses much longer than it”.
- B6: ρ_el and a_disc in both R_s equations, the spreading drawing (labels and description), practices 1 and 5 (hint and
  solution) and data-provenance.md.
- B7: double layer: “compact | diffuse” split exactly at the outer plane; the gap d_H drawn and labelled from the metal to the
  outer plane; the water layer, solvated ions and both Helmholtz planes named in the key under the drawing; the diffuse cloud
  now holds six + and two − (positive excess facing the negative metal), stated in the drawing and its description.
- B8: Lab A's Bode plot prints “◂ corner <value>” at the top left when the leak's corner is below 0.01 Hz (and “corner
  <value> ▸” above 100 kHz).
- Minor 1: FailNote sentences start with capitals; the answer reads “two (lines 3 and 4) passed and lines 1, 2 and 5 failed.”
- Minor 2: linearity links Signals and Systems for Neuroengineering; section 9 links Physical Units and Circuit Foundations.
- Minor 3: fit.py docstring names summarize.py.
- Minor 4: check_page.mjs writes page-readouts.txt (every readout of every driven lab state plus the reloaded opening
  readouts); check_claims now requires that file and fails if it holds too few lines.
- Minor 5: ohms() uses TΩ above 1e12; ratios of 10⁴ or more print as powers of ten; micros() switches to ms from 0.9995 ms,
  so no “1000 µs”.
- Minor 6: the voltammogram shading is darker and runs from the zero line to the cathodic branch, peaks included; the
  description says so.
- Minor 7: the set-up shows V as a bracket between the working and reference wires and I as an arrow on the counter wire.
- Minor 8: “tray: reactions” sits directly under the tray; “glass screen” moved to the top of the glass.
- Minor 9: the 1 kHz curves are omitted, and the page now says why (they depend on the pulse width itself, not only on the
  ratio) and that their ranges follow below the plot.
- Minor 10: the E2 paragraph compares six-part and lowest-reading medians over the same 54 cells.

Checks after the repairs (build on port 7770): check_claims 115 passed, 0 failed (row-label check and readout file included);
self-test reports 7 failures; check_page at 390/32 (text mode), 768/32 and 1280/16: no faults in the opening state or in any
of 205 lab states, no console errors. Evidence refreshed: page-text, page-labels, page-links, page-readouts (207 lines) and
check-page-390-32, -768-32, -1280-16. Ledger proposal regenerated.

## Closure recheck (round 2, 27 December 2026, independent reviewer)

**Verdict: ACCEPT.** All 8 blocking items and all 10 minors from round 1 are closed, and I found no regression. One new
cosmetic minor is listed below; it does not block.

Server http://localhost:7760 (dist-review-nti, build started 22:43:48). Every topic source is older than the build: the page
22:06, NtiFigures 22:15, NtiLabs 22:03, data-provenance 22:05, fit.py 22:01. results.json, the runs and the data module are
unchanged.

- `python -B check_claims.py`: 115 passed, 0 failed; `--selftest` reports 7 failures. All 19 ledger hashes match.
- check_page.mjs (the current version) rerun at 390/32 in text mode against this build: no fault in the opening state, 0 new
  faults in 205 lab states, no console errors. Its page-text, page-labels and page-readouts files are byte-identical to
  `evidence/`.
- B1: the opening reads 783 of 1080 covered, with 296 of 297 misses narrow. The page computes this from the cells where the
  band stops short (`e2Short`), matching my round-1 count.
- B2: the page prints “in every spectrum (1400 of 1400)” and “at least 87.5 %”.
- B3: the E1 rows read “67 kΩ site, leak 980 kΩ” and “1.2 MΩ, n 0.90, leak 12 MΩ”, which match the runs. I ran check_claims'
  page checks on my round-1 page text: the new row-label check fails on every old mislabelled row and on “site not named”, so it
  would have caught the defect.
- B4 and B5: the closing table carries lines 1 and 5 with their numbers. The measured-rule row now reads “pores much faster
  than the delay, or pulses much longer than it”.
- B6: ρ_el and a_disc appear in the equations, the spreading drawing, practices 1 and 5, and data-provenance.
- B7, double layer, looked at in clean screenshots at 390/32 and 768/32:
  - the “compact | diffuse” divider sits on the outer plane;
  - d_H is drawn from the metal to that plane;
  - the key names the water layer, the solvated ions and the metal charge;
  - the cloud holds six + and two −, and is labelled “more + than −”.
- B8: Lab A shows “◂ corner 0.00017 Hz” at every leak-high extreme, at 390/32 and 768/32. The corner never passes 100 kHz
  (it peaks at 60.1 Hz), so the ▸ mark is never needed.
- Minors 1–8 and 10: closed.
  - Readouts now show TΩ and powers of ten, and no longer show “1000 µs”.
  - page-readouts.txt has 207 real lines, and check_claims requires it.
  - The voltammogram shading now includes the peaks.
  - The set-up drawing shows V as a bracket and I as an arrow.
  - The tray label sits under the tray.
  - Signals and Systems is linked.
  - fit.py's docstring names summarize.py.
- Minor 9: acceptable. The page says that the 1 kHz readings depend on the pulse width itself, so one curve cannot show them;
  it prints their ranges, and Lab C shows them for any width.

New minor (not blocking): in the double-layer drawing, the water circles are centred at 0.15 nm, slightly left of the dashed
line at 0.25 nm, while the key says “centres on the inner Helmholtz plane (left dashed line)”.

Evidence: scratchpad/closure/nti-review/ (cc2.log, r2-390-32.log and shots, r2s/).

## Coordinator note (27 Dec 2026)
After round-2 ACCEPT, the new minor was fixed: the water-layer circles in the double-layer drawing are now centred on the inner Helmholtz plane (0.25 nm), as the key says. Page check at 390/32 on the rebuilt copy: opening state clean, 205 lab states with 0 new faults, 0 console errors.

## Full pass under the updated skill (29 Dec 2026, author record; not an independent review)

- **Drawings added:** ZoomFigure (a microwire in cortex beside a cell → its bare tip in the salt water, the
  surface the next drawing enlarges); ShannonSetupFigure (a platinum disc 1.6–8 mm across on the pia, the data
  behind Shannon's line, against a microelectrode inside the cortex).
- **Text:** section 1 starts from the electrode in tissue; section 13 walks the new drawing and lists the
  conditions from Cogan et al. 2016 read in full.
- **Sources:** Cogan et al. 2016 read in full (PMC5386002, Chrome, 29 Dec): confirms the abstract-based claims;
  added McCreery's conditions, k "typically chosen between 1.5 and 2.0", Fig. 1 at 1.85, and the authors' caution
  about 4 nC per phase; its reference entry no longer says "abstract only". Boehler et al. 2020 stays unread
  (HTTP 503): moved from Further learning into Technical references with what it would have checked. Every tag
  ("[source]", "[source: measured]", "a thesis citing a textbook") now names Niederhoffer 2024 (thesis),
  Niederhoffer et al. 2024 or Cogan et al. 2016 with a link; 17 tags named, three added.
- **Nothing corrected:** no number, program or result changed.
- **Finishing edits (29 Dec):** ZoomFigure's pyramidal cell is clipped to the slab (`<path>` clipPath, id from useId)
  and its apical dendrite shortened, because at 390/32 the tuft crossed the pia; two ion labels moved (one
  overlapped "insulation", one touched "this surface:"). check_page's opening state flagged the new drawing at both
  sizes (layer boundaries and texture through "cortex", "a cell" and "insulated wire"; the inset's dashed frame, a
  rect, counted as a mark on every label inside it): the three slab labels now sit between layer boundaries on
  cleared tissue, and the frame is drawn as a path.
- **Per-material charge-injection limits:** the old record never named the tables it meant, so they could not be
  looked up; the page prints no per-material limit, so no claim rests on them.
