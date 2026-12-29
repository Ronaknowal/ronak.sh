# Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance — record

## Author record

**Scope.** New lesson, topic id `membrane-biophysics-ion-gradients-reversal-potentials-and-conductance`,
module computational-neuroscience. Every item of the catalogue entry is covered: diffusion
against electrical force, Nernst with units, temperature and logarithm base, GHK with its
assumptions, permeability against conductance, the equivalent circuit, the membrane time
constant and input resistance, depolarizing / hyperpolarizing / shunting, and the visual
question "Does opening a channel always excite a neuron?" answered by a simulation. Design,
design review (round 9, eight required changes) and the response to it are in research.md.

**Files.** Page `src/learn/data/topics/membrane.jsx`; drawings and labs
`src/learn/components/lesson-labs/membrane-reading-flow/` (MbxShared.jsx, MbxFigures.jsx,
MbxLabs.jsx, mbx-reader.css); model `src/learn/data/membrane-model.js`; generated results
`src/learn/data/membrane-results.js` (by make_results.py); programs and outputs
`public/learn-code/membrane/`; manifest line added to `src/learn/data/lesson-manifest.json`.

**Finals.** Six lines fixed before the run, all passed (public/learn-code/membrane/judge.stdout.txt):
L1 dividing line 1.92 to 2.43 mV below the mark at onset 0; at −37.5 ms 1.47 to 7.37 mV above
rest, nearer rest in every cell. L2 smoothed pull .961/.973/.990 (told the input) and
.950/.973/.983 (from a recording). L3 mark rule .889 against rest test .829 at 10 ms; equal at
20 ms (.861); rest test ahead at 40 ms (.885 against .840); label .530 to .582. L4 GHK chloride
moves the line by at most 0.254 mV. L5 steady current halved exactly; brief peak divided by 1.280.
L6 (cut to τ_m 10 ms) half step changes no printed digit.

**Budget.** Planned 10 processor minutes; used 822 s recorded plus about 3 minutes in a first
run of the last part that I stopped when I saw the total had passed the limit (it should have
been asked about at 8 minutes; the three main parts ran in parallel and passed the mark before
I read their totals). More time was asked for and granted (3.5 minutes); the step check was
cut to τ_m 10 ms. The page states the overrun, the reason and the cut.

**Checks run.**
- `python check_claims.py` — 0 failures on the rendered text of the build (rendered-page.txt);
  it failed once during writing (a parsing slip in its own judge check) and was fixed, so it can fail.
  It also checks that membrane-results.js equals what make_results.py builds from the saved
  outputs, and that the practice answers do not stand in the body.
- `node check_labs.mjs` — the labs' model equals the saved runs at all 180 cells the timing lab
  can reach and 12 others (largest difference 1.1e-16 in the natural-log effect); Nernst equal.
- `python check_practice.py` — every practice answer worked by program (check_practice.stdout.txt).
- Browser (check_page.mjs, one size per call, persistent profile with the default font size set):
  390/16, 390/32, 768/16, 768/32, 1280/16, 1280/32. Every lab control driven over a 5 × 5 grid of
  its range including both ends (52 states per size): no label overlaps, nothing outside a drawing,
  no page overflow, no equation scrolling, no console errors, keyboard sliders work.
  See the "Browser" lines below for the last result of each size.
- `npm run check:content`.

**Known limits, for the closure review.**
- Lab A prints settled voltages from −90 to +10 mV in 0.1 mV steps, so some state shows a value
  such as "−70.5 mV", which is also practice 1's answer for a different quantity (a Nernst
  potential the lab cannot compute). Not treated as a leak; say so if you disagree.
- Messier et al. and Holt & Koch are read from abstracts only; Hui et al. from the first third
  of its text. Kilb 2021 stayed unread after a bot check.
- The two map colours (steel, orange) are a separate encoding from the ion colours and are said
  so beside the map.

**Browser**
Last runs of check_page.mjs on the build of 27 Dec 2026 (each size one call, 52 lab states):
- 390/16 (after the last text edits; also saved rendered-page.txt, rendered-labels.txt, rendered-links.txt): no faults, 0 console errors.
- 390/32, 768/16, 768/32, 1280/16, 1280/32: no faults, 0 console errors. These ran before two
  wording changes in section 1 and 8 (no layout change).
Earlier runs found and fixed: labels on lines in the lock and circuit drawing, the ruler's end labels
and the off-scale sodium label, the balance drawing's charge marks under the arrows at 32 px,
the line label "inward" crossed by a curve, a timing-lab readout that pushed the map more than one
screen from its controls at 32 px, slider labels broken by subscripts, and "× 0.000" when the
opening alone reaches the mark.

## Closure (round 1, 27 December 2026)

**Verdict: NOT ACCEPTED: 3 blocking items, 12 minor.**

**What was checked.** Every topic source is older than the build start (01:48:33; membrane.jsx 01:41:45, labs 01:28). The 25 SHA-256 hashes in ledger-row-proposal.json were recomputed from raw bytes and all match. byhand.py, judge.py and library_route.py were rerun in a scratch copy (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2): stdout and byhand.json are byte-identical. check_claims.py gave 0 failures, check_practice.py reproduced its saved output, and check_labs.mjs agreed (192 cells, 1.1e-16). The rule scores (label, rest, mark), the 90/72/54 "opening alone" cases and the 19/720 cases set aside were recomputed from the saved effects. The hand numbers were recomputed independently: sphere 11.31 pF, 0.735 pC, 4.59 million ions, 353 billion K⁺, 1.82 µM; leak 23.1 pA, 31.8 ms, 884 MΩ. All five practices were recomputed, and the body, the drawing labels, the programme outputs and every lab state were searched for their answers. Browser checks (Edge, persistent profile, real default font): 390/32 with a full sweep (Lab A every 1 mV × 5 conductances, Lab B all 180 cells, 687 states); 768/32, 1280/32 and 1280/16 with quarter sweeps. Each check looked at the screenshots of every figure, table and lab state, measured control gaps to every changed element, the smallest drawing label (14.8 px at 390/32), overflow and console errors. CSS braces are balanced; the JSX comma and run-on scans found nothing. Evidence is in the scratchpad at closure/membrane/ (look.mjs, r768.txt, r1280.txt, r1280-16.txt, shots/).

**Design review's 8 changes:** 1, 2, 4, 5, 6, 7 and 8 are done. Change 3 is done in the opening, both table captions, the answer and Readiness, but not in the section 7 prose (minor m3). The rulings are applied. The budget overrun (about 17 of 10 processor minutes), its reason and the cut of the step check to τ_m 10 ms are on the page. The smoothed pull is presented as the model scored against its own approximation. Messier et al. and Holt & Koch are quoted from abstracts only, and the page says so. Nothing on the page is a claim about patients or devices.

**Lab A showing −70.5 mV:** not a leak. It is a settled voltage of an arbitrary channel, while practice 1 asks for a Nernst potential, which the lab cannot compute. The same holds for "+56.1" (squid E_Na in byhand's output) against practice 1's −56.1.

### Blocking
- **B1, the moment rule is missing where the page concludes.** It beats the mark rule and the rest test at every τ_m (.893 / .924 / .945 on the grid), yet it appears only as a row of the section 7 table. The opening calls the mark rule "the simple rule to beat", and the closing table, the answer and Readiness do not name the moment rule. Readiness's "In one line" *is* the moment rule. **Fix:** name it with its shares, and say what it needs (E_c and the voltage the cell would have without the opening when the opening peaks), in the opening, the section 7 prose, a row of the closing table, the answer and Readiness. Correct "the simple rule to beat", and tie the one-line summary to its score.
- **B2, the rest test's win at 40 ms is softened.** The answer and Readiness say only that the mark rule is "ahead only for a fast membrane", and the closing table's mark-rule row gives only .889 at 10 ms. **Fix:** say plainly in all three places that the rules tie at 20 ms (.861) and that the rest test is ahead at 40 ms (.885 against .840).
- **B3, a process word.** "recorded {x} processor minutes … not recorded" in "What the plan said and what was run", and "s recorded" in data-provenance.md. **Fix:** use "measured" or "printed by the program". Re-hash data-provenance.md afterwards.

### Minor
- m1. Practice 2: the solution's printed arithmetic with 26.73 gives +132.4 mV and 30.78 mV, not the printed 132.3 and 30.77. Use 26.727, or print the values the shown arithmetic gives.
- m2. Section 8: "−31.4 mV at 37 mM … −61.5 mV at 12 mM" carries no temperature, although the page promises one with every reversal potential. Add "at 37 °C"; the 37 mM is easily misread as 37 °C.
- m3. Section 7 prose (the mark rule against the rest test; the smoothed pull's shares): the grid is not in the same sentence (design change 3).
- m4. "The version told the input / from a recording": "version" is on the process-word list. Write "the form".
- m5. Practice 4: changing EL and THETA in finals.py and running a part does not produce −55 mV at −30 and 0 ms. Give the few lines (import finals, set EL and THETA, call Membrane(10).needed). "A strong input" is undefined: the solution uses the input that just reaches the mark.
- m6. Practice 5 solution: for the slopes to be in proportion to the permeabilities, the two ions also need the *same* concentration as each other, not only equal concentrations inside and out.
- m7. Drawing tick labels use an ASCII hyphen ("-50", "-65", "-75", "-100 to +80 mV") where the text uses a typographic minus.
- m8. Lab traces: at 768/32 and 1280/32 (taller windows), "85 ms shown; voltage in mV" extends a few px below the SVG box. It is visible and collides with nothing, but give it room.
- m9. Lab B, opening-alone cells: "natural log −16.237" is the floor of the 30-halving search, not a value. Say so, or print only "under 1 %".
- m10. Closing table: number formats are mixed (".530 to .582" beside "0.885"). The label rule's "misleads everywhere else" overstates: it is also right between rest and the line.
- m11. The map key says "deeper = more", while the caption says the colour means the sign. Mention depth in the caption.
- m12. data-provenance.md: "agreed when the budget was passed" and "the lesson's record folder" are process-flavoured.

## Corrections (after closure round 1)

No new simulation. Every number below comes from the saved runs.
- **B1.** The moment rule (it compares E_c with the voltage the cell would have without the opening
  at the moment the opening is most open; one recording) is now named with its shares wherever the
  page concludes. In the opening: 0.893 to 0.945, "the simple rule to beat", ahead of the other three
  at every time constant; "the mark rule is the simple rule to beat" is gone. In section 7 prose:
  0.893, 0.924 and 0.945 at 10, 20 and 40 ms, on the grid. The closing table has a moment-rule row
  (what it needs; where it is enough; wrong in 0.055 to 0.107 of cases). The answer and Readiness
  name it. "In one line" is now called the moment rule and tied to its score.
- **B2.** The answer, Readiness and the closing table (rest-test and mark-rule rows) say that the
  two rules tie at 20 ms (0.861) and that the rest test is ahead at 40 ms (0.885 against 0.840). The
  opening says the same.
- **B3.** The budget paragraph says "used … processor minutes, as printed by the program" and
  "about 3 more that it never printed". data-provenance.md says "as printed by the program"; its
  process-flavoured phrases are rewritten (m12).
- m1: practice 2 uses 26.727 and 2.3026, which give the printed +132.3 and 30.77.
- m2: chloride over development now reads "at 37 °C, at −31.4 mV with 37 mM inside and −61.5 mV with 12 mM".
- m3: the grid sentence now stands in the section-7 sentence on mark rule against rest test, and in the smoothed-pull sentence.
- m4: "version" is now "form".
- m5: practice 4 gives the five lines to run and defines the input as the one that just reaches the mark.
- m6: practice 5's condition is now: same charge and the same concentration as each other, equal inside and outside.
- m7: tick labels already used U+2212 through `fixed()`; the one ASCII hyphen was in Lab A's screen-reader label (`${ec}`), now `fixed(ec, 0)`.
- m8: the lab traces' drawing is 160 units tall, not 150, so the bottom label has room (checked at 768/32 and 1280/32).
- m9: when the opening alone reaches the mark, Lab B prints only "under 1 %" and says that the search stops at its smallest step.
- m10: every share on the page is printed with a leading zero (0.530 to 0.582). The label rule's row now says where it is enough (below the dividing line) and where it misleads (above it).
- m11: the map's colour note says that a deeper colour means a larger effect.
- m12: data-provenance.md: "with more time granted after the budget of 10 minutes was passed"; the practice program is described without the record folder.
- Also: README and byhand.py say "the hand arithmetic" instead of "the calculator's record". byhand.py was rerun and its stdout is byte-identical.

Checks after the corrections:
- check_claims.py: 0 failures on the new rendered-page.txt (390/16 build). New checks cover B1 and B2, the moment rule being ahead at every τ_m, and no "recorded" in the budget paragraph.
- check_labs.mjs: agrees (192 cells, 1.1e-16).
- make_results.py --check: matches.
- npm run check:content: passed.
- Browser, one size per call, 52 lab states each: 390/16, 390/32, 768/16, 768/32, 1280/16 and 1280/32 show no faults and 0 console errors.
- Ledger-row proposal re-hashed.

## Closure recheck (round 2, 27 December 2026)

**Verdict: NOT ACCEPTED: one blocking item, a regression in the closing table caused by the B1 repair.** Everything else listed in round 1 is closed.

**Checked.** Every source is older than the new build start (02:31:28; the newest source is 02:14:24). All 25 ledger hashes match the raw bytes. check_claims.py gave 0 failures and check_labs.mjs agrees. Practice 2 recomputed: (26.727/2) × ln 20 000 = 132.34 and 26.727 × 2.3026 / 2 = 30.77, as printed. Practice 4's five lines are the calls that check_practice.py makes. Practice 5's condition is now correct. The rendered text at 390/32 was searched for every practice answer: none in the body, the drawing labels or the lab readouts. Browser: 390/32 with a full sweep (687 states) and 768/32 with a quarter sweep (52 states). No label faults (the 85 ms axis label now sits inside its drawing at 768/32: m8). Smallest label 14.8 px. Control gaps to the changing parts are at most 689 px (390) and 438 px (768); the larger figures belong to the map's key, which does not change. 0 console errors. Evidence is in the scratchpad at closure/membrane/: r2-390.txt, r2-768.txt, text-390-32.txt, shots2/.

**Round 1 items.** B1: the moment rule, with its shares, now stands in the opening ("the simple rule to beat"), the section 7 prose, a closing-table row, the answer and Readiness, and the one-line summary is tied to it. Every claim that it is "ahead of the other three at every time constant" is true (.893 > .889 at 10 ms; .924 and .945). B2: the tie at 20 ms and the rest test's lead at 40 ms (.885 against .840) stand in the opening, section 7, the answer, the closing table and Readiness. B3: the budget paragraph and data-provenance.md say "as printed by the program"; the only remaining "recorded" is "We recorded nothing ourselves" (data collection). m1–m12: closed as described in Corrections. m7 is confirmed: the tick labels use U+2212.

### Blocking
- **R1, the closing table's "where it misleads" column now mixes two kinds of share.** The new moment-rule row prints "wrong in 0.055 to 0.107 of cases". The other rows print right-shares, unlabelled, in the same column: label rule "…; 0.530 to 0.582 of cases", rest test "…; 0.829 at 10 ms", mark rule "…; 0.861 at 20 ms (a tie) and 0.840 at 40 ms". A reader takes them as error shares too: the label rule's real error share is 0.418 to 0.470, not 0.530 to 0.582. **Fix:** label every share in that column the same way: "right in …" throughout, with the moment rule as "right in 0.893 to 0.945", or "wrong in …" throughout, with the values computed as 1 − share.
- R1 (closure recheck round 2): the "where it misleads" column of the closing table now prints every share as "right in …" (edited in membrane.jsx at the recheck). I changed check_claims.py so that it expects the new wording for all four rows (label rule "right in only …", rest test, mark rule, moment rule "right in 0.893 to 0.945 of cases") in place of "wrong in …". After rebuilding I re-rendered rendered-page.txt at 390/32. check_claims.py: 0 failures. npm run check:content: passed. 390/32 run (52 lab states): no faults, 0 console errors. I looked at the closing table at 390/32 (cards) and 1280/16 (table): no overflow, and the wording is consistent. Ledger-row proposal re-hashed. Nothing else changed.

## Diagrams added (27 December 2026)

Owner's request for drawings of the thing itself (visual audit, section 9, and the rule "Draw everything the topic explains"). All new figures are in `MbxFigures.jsx`, use the lesson's primitives and ion colours (potassium blue, sodium amber, chloride lavender, the mark salmon), have an accessible description and a caption that says what to notice. Each has a short walk-through paragraph after it in `membrane.jsx`, naming its labels; no number, claim, source mark, link, result, practice or code output was changed. Large round outlines are drawn as paths so the page's layout check treats them as strokes.

- **TwoPlacesFigure** (audit 9.1), after the GtACR2 paragraph that ends with the lesson's question: a schematic neuron with the same light-gated Cl⁻ channel at the soma (Cl⁻ in, E Cl below V, V pulled down, inhibited) and at the presynaptic terminal (Cl⁻ out, E Cl above V, V pulled up, depolarized). Signs only; the caption says the abstract gives no concentrations, so none is drawn.
- **PatchFigure** (audit 9.2), section 1 after the concentration quote and before BalanceFigure: membrane slab with K⁺ 140/5, Na⁺ 10/145 [source] and Cl⁻ 7/120 [choice] as bars to scale, one channel per ion, and the pump: 3 Na⁺ out, 2 K⁺ in, 1 ATP per cycle [source: Forrest 2014]. The walk-through names the pump without its numbers, which section 2's quote gives.
- **SphereFigure** (audit 9.4, medium), "How many ions does it take?": the 20 µm sphere filled with potassium dots and a film of minus and plus charges on the two faces (drawn far thicker than it is), with 4.59 million ions in the film, 353 billion K⁺ inside, 1.3 in every 100 000 [ours].
- **DriveFigure** (audit 9.3; a new strip, RulerFigure kept as it is), section 4 after the driving-force paragraph: one voltage axis from −100 to +80 mV, V = −65 mV dashed; for each ion an arrow from its reversal potential to V, labelled with V − E: K +24.1 outward, Cl +10.9 outward, Na −136.5 inward (37 °C) [ours]; "arrow to the right: outward".
- **TrialFigure** (extra), section 7 after the simulation's set-up paragraph: one trial on a time axis, the excitatory conductance (alpha, τ 2 ms, E e 0 mV) at 0 and the opening (alpha, τ 10 ms) at the earliest grid onset, −37.5 ms, and at 0; below, what is found: the smallest input reaching −50 mV with and without the opening. Shapes follow `finals.py`.

Checks: built with `build-one-lesson.mjs`; every new figure looked at in screenshots at 390, 768 and 1280 px with 16 and 32 px default font. `check_page.mjs` at all six sizes (390, 768, 1280 × 16, 32): opening state clean, 52 lab states with no new fault, 0 console errors (one "line through" a TrialFigure label at 390/32 was fixed first). rendered-page.txt, rendered-labels.txt and rendered-links.txt re-rendered at 390/32 from this build; `check_claims.py`: see the hand-back. Practice answers (−70.5, −56.1, 132.3, 30.77, 133.3, 13.33, −59.42, −48.30, 0.933, 1.110, 100 pF) checked against the new labels, captions and walk-throughs: none present.

## Diagram review (27 December 2026)

Independent reviewer; did not draw these. Built alone with `build-one-lesson.mjs` (port 7762), page read in order, every new figure looked at in screenshots at 390/32, 768/32 and 1280/16. `check_page.mjs` at those three sizes: opening state clean, 52 lab states with no new fault, 0 console errors. Page text rendered from this build at 390/32 matches the folder's `rendered-page.txt`. `check_claims.py` run on that text (a scratch copy of the script pointed at it): 0 failures. `git diff` of `membrane.jsx`: additions only (five figures and five walk-through paragraphs); no number, claim, source mark, link, result, practice or program output changed. The practice answers (−70.5, −56.1, 132.3, 30.77, 133.3, 13.33, −59.42, −48.30, 0.933, 1.110, 100 pF) appear in no new label.

Accepted as drawn: TwoPlacesFigure (signs and arrows right: E Cl below V at the soma, Cl⁻ in, pulled down; above V at the terminal, Cl⁻ out, pulled up), PatchFigure (bars to scale, marks right, pump arrows the right way), SphereFigure (4.59 million, 353 billion and 1.3 in 100 000 match the paragraph [ours]), TrialFigure (onsets −37.5 and 0, τ 2 and 10 ms, as the set-up paragraph says). All are placed where the concept is first explained and fit the column at all three sizes.

**Verdict: REQUIRED CHANGES**

1. **DriveFigure, arrow direction.** Each arrow runs from the ion's reversal potential to V, so it points away from where the channel pulls the voltage. The lesson's central rule (introduction, section 4, the pull rule of section 6, and TwoPlacesFigure's "V pulled down/up") is that an open channel pulls V towards E. Read naively, the potassium arrow says rest is pushed up towards −65 and the sodium arrow says V is pulled down. The visual audit (9.3) also asked for arrows from V towards each E. Fix (preferred): start each arrow at V and point it at the ion's dot. Keep the labels (K +24.1 outward, Cl +10.9 outward, Na −136.5 inward) and change the key to "arrow to the left: outward current, pulls V down". Then change the walk-through and caption to say each arrow is the pull and its length is |V − E|. Minimum fix if the arrows stay: add a sentence to both the caption and the walk-through, "the arrow is V − E; the open channel pulls V the other way, towards the dot."

Optional: TrialFigure draws the excitatory input in sodium's amber and the opening in chloride's lavender, in a lesson where those colours name ions. The input is not a sodium current, and E c ranges over the whole grid. Either say in the caption that the colours here mark the input and the opening, not ions, or use the neutral and text inks.

Still only in words, worth a drawing: (a) section 3/4: rest as the conductance-weighted (GHK: permeability-weighted) position between E K, E Cl and E Na; one more mark on DriveFigure's axis would show it; (b) section 8: chloride differing by compartment and by age (the review's 37 → 12 mM, the axon and terminal against the soma) and the somatodendritic targeting fix. That is the engineering answer to the opening story, and it is currently prose only.

## After the diagram review (27 December 2026, author)

1. **DriveFigure, arrow direction (the preferred fix):** every arrow now starts at V and points at the ion's dot, the way the open channel pulls the voltage; the value labels are unchanged (K +24.1 outward, Cl +10.9 outward, Na −136.5 inward). The key reads "arrow to the left: outward current, pulls V down". The description, the caption ("each arrow starts at the resting voltage and points at the ion's reversal potential, the way that open channel pulls V; its length is the size of the driving force V − E") and the walk-through ("Potassium's and chloride's arrows point left: V − E is positive, the current is outward, and it pulls V down. Sodium's … points right: an inward current that pulls V up.") all match.
- Drawn from words: **rest as the weighted position**, on DriveFigure: the line "V: a weighted average of the three E" under its axis, and a walk-through sentence that V sits between the three dots where their pulls cancel, leading into the parallel-conductance equation. **PlacesFigure**, section 8 after the paragraph on the tests and the targeting motif: a schematic neuron with the channel kept in soma and dendrites (inhibits) and kept out of axon and terminal (less release), and below it chloride inside falling with age, 37 mM at E18 to 12 mM at P16 [source: Hui and colleagues], E Cl −31.4 to −61.5 mV at 37 °C with our 120 mM outside [ours], with a walk-through paragraph.
- Optional, done: **TrialFigure** now draws the input in white; the caption says the opening keeps the lavender this page uses for chloride and the extra opening, and that neither colour names an ion current there.

Checks: rebuilt; changed and new figures looked at in screenshots at 390, 768 and 1280 px with 16 and 32 px default font. `check_page.mjs` at 390/32, 768/32 and 1280/16: opening state clean, 52 lab states with no new fault, 0 console errors. rendered-page.txt, rendered-labels.txt and rendered-links.txt re-rendered at 390/32 from this build; `check_claims.py`: 0 failures. No practice answer in the new labels. The PlacesFigure caption was corrected before the checks to say that lowering chloride in the axon and terminals reduced the release, as the abstract reports, not that chloride there is lower.

## Diagram recheck (27 December 2026, reviewer)

Rebuilt alone (port 7762). Looked at DriveFigure, the new PlacesFigure and TrialFigure at 390/32, 768/32 and 1280/16, and read their walk-throughs. `check_page.mjs` at the three sizes: opening state clean, 52 lab states with no new fault, 0 console errors. `check_claims.py` (scratch copy) on freshly rendered 390/32 text: 0 failures.

- Required change (DriveFigure): done as preferred. Arrows start at V and point at each E (K and Cl left, Na right), the labels are unchanged, and key, caption, description and walk-through all say "pulls V" consistently. The added "V: a weighted average of the three E" draws the earlier words-only point.
- PlacesFigure: channel kept in soma and dendrites, kept out of axon and terminal; 37 → 12 mM [source]; E Cl −31.4 → −61.5 mV at 37 °C with 120 mM outside [ours]. I recomputed both with RT/F = 26.73 mV and they are right. The caption attributes the release result as the abstract reports it.
- TrialFigure (optional): input now white; the caption explains the colours.

**Verdict: ACCEPT.**


## Full pass (29 December 2026): drawings, text and sources

Author record, not an independent review. Drawing plan and source log: research.md, "Drawing plan (full pass, Dec 2026)".

**Drawings added** (membrane-reading-flow/MbxExtraFigures.jsx):
- ConstantFieldFigure (section 3): the bilayer upright with the voltage drawn across it — flat in each solution, a straight line through the membrane — and boxes for the edge concentrations: the three GHK assumptions on the membrane itself.
- TransporterFigure (section 8): NKCC1 loading and KCC2 removing chloride, a GABA-gated channel passing Cl⁻ and HCO₃⁻, and the two ages with E_Cl.
Drawings changed: captions of TwoPlacesFigure, PatchFigure and PlacesFigure (sources named and linked; "the paper gives no concentrations").

**Text changes:** section 2 prints Henley's textbook chloride beside our choice and says why the choice stays; section 3 walks through the constant-field drawing and adds Hodgkin & Katz's "found by trial and error"; section 6 adds Kilb's "not necessarily excitatory"; section 8 asks what moves chloride and walks through the transporter drawing; section 9's bicarbonate limit gets its numbers; the opening's Messier citation names the preparation instead of "dish or slice not stated".

**Chloride decision:** kept the [choice] 120 mM out / 7 mM in; Henley 2021's 150/13 mM ("−65 mV") is printed beside it as a textbook value [source]. No program rerun; every printed E_Cl is unchanged.

**Source changes:**
- Added: Henley 2021 Table 3.1; Kilb 2021 (transporter stoichiometry, development, shunting, bicarbonate 0.18–0.44 and ≈ −10 mV); Hodgkin & Katz 1949 pp. 68–69 (ratios cited to the paper).
- Confirmed: Messier et al. 2018 full text (was abstract only).
- Notes removed: "We could not open a document with mammalian chloride concentrations"; the "Not used" item (Kilb, the open textbook, and "Hodgkin and Huxley (1952) is not used either"); "as quoted by Alvarez and Latorre" for the ratios. Notes kept: none needed.
- Bare or unnamed tags replaced: 2 bare "[source]" (page and PlacesFigure caption), "[source, from the abstract]", "[source, abstract]", "[source: same chapter]"-style vague tags; every tag now links to an id in Technical references.
- check_claims.py: new checks for Henley's values beside the choice, Kilb's numbers and stoichiometry, the Hodgkin & Katz quote, the withdrawn note and bare tags.

**Finishing (29 December 2026):** TransporterFigure: "outside" and "inside" moved into the middle of their solution bands (at 390/32 the inside band's edge crossed "inside"). check_page.mjs skips paths with an empty d (they draw nothing; getPointAtLength threw on them), which is not a weakened check.

**Checks:** check_claims 0 failures (page text saved at 1280/16); check_page 390/32 and 1280/16: opening state clean, 52 lab states with 0 new faults, console errors 0. `npm run check:content` and `node scripts/find-jsx-comma-text.mjs` pass.
