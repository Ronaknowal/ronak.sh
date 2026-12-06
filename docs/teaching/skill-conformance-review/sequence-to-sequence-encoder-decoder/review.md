# Sequence-to-Sequence & Encoder–Decoder — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-05):
- `src/learn/data/topics/sequence-to-sequence-encoder-decoder.jsx` (10-05 06:29);
- `src/learn/components/lesson-labs/` `Seq2SeqDrawings.jsx` (10-05 06:46), `Seq2SeqFlowLabs.jsx` (10-05 06:29), `Seq2SeqLabs.jsx` (10-05 06:06), `Seq2SeqIntuitionFigures.jsx` (10-05 06:23), `LessonFlow.jsx` (10-03), `useLessonViewport.js` (09-28), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27 15:35), `seq2seq-flow.css`, `seq2seq-labs.css`, `seq2seq-intuition.css` (10-05), `lesson-flow.css` (10-22), `lessons.css` (11-27 17:51); `src/learn/data/seq2seq-models.js`, `seq2seq-measurements.json` (09-24);
- `public/learn-code/sequence-to-sequence-encoder-decoder/` (09-24; `explicit-inflector.py` 10-05) and the reused `public/learn-assets/rnns-lstms-grus/recurrent-cells.py` (10-05).

Build checked: `dist-review11` on http://localhost:4798, `index.html` dated 2026-11-28 13:04. Every source above is older, so the rendered page is the current source and was judged as rendered.

Ledger: revision 5, content and implementation complete 2026-10-05; record `docs/teaching/deep-learning-beginner/sequence-to-sequence-encoder-decoder/reading-flow-revision.md` and `reading-flow-review.md` (source accepted). `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign**, but the revision record is stale: its "Current stage and next action" still says "Parent integration and central phase completion remain separate… Next action: parent shared production/loading integration", and unlike positions 13–14 it has no closure section, although the ledger records both phases complete (integration receipt `../integration/2026-10-04T23-36-39.868Z.json` is cited in the RNN record's closure). Add a closure note.

Classification: **targeted fixes, not a reading-flow rework.** The encoder/decoder anatomy, token lookup, decoder step with output mask, shifted tracks, scalar forward and credit, probability tree, frontier, length policy, group split, packing, state transfer, interfaces, reversal, scheduled-prefix, reward and smoothing figures are real drawings before their walk-throughs. The defects are practice leaks, process language, tables scrolling at 390, labels below 12 px at 390, wires through labels, and two labs whose controls sit far below what they change.

Programme reruns (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed; the page names Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu). All run here:
- `inflection-seq2seq.py` (101 s): stdout reproduces every page number (checkpoint table; final 1328/1323/1287 training and 53/41/52 development exact; CER .434670/.439255/.422636; NLL 1.285388/1.455556/1.232162; beam 3 56/447, CER .410888). `calculated-inputs.json` differs from the published file in three version strings and 870 low-order floats (max 7.2e-6, beam ranking scores; nothing shown changes).
- `saved-inflection.py`: stdout `3 lac False` / `16 lactated True`. The page quotes this as prose ("The recorded output is 3 lac False followed by 16 lactated True"); it is hand-typed but matches real stdout.
- `explicit-inflector.py`: runs when saved beside `recurrent-cells.py`, as the page instructs (cap 3 → `lac`, EOS False; cap 16 → `lactated`; beam 3 log P −0.119906). Without that file it falls back to a site path and fails with FileNotFoundError — acceptable given the instruction.
- `sequence-mechanics.py`: `mechanics-results.json` differs in 9 floats (max 5.4e-7); practice 7's `emo`, log score −0.833265 reproduces.
- `allowed-support-loss-snippet.py` is a declared snippet (not run standalone). No re-serialised output is presented as stdout.

Recomputed with Python -B (all correct): h₁ .235496, v .637647; s .404338/.455936, P(A) .691827/.713383; NLL .368419, 1.249609, mean .809014; ∂L/∂w −.00556958, w .70055696, NLL .80901091; tree .306/.360; length scores −1.125/−.981818 and −.66; token means 2.5/2; smoothing masses; reward derivative .24; reversal path counts; practices 2 (.1, .767528, .460517) and 4 (.33, .22, .3825, .0675; .495, .055). Script `scratchpad/review/dl1215/recompute.py`.

Evidence: `scratchpad/review/dl1215/s2s/` (`cap/` screenshots and `report-*.json` at 1280/390/768 with a real 32 px default font; `minfont.txt`, `labelcheck-*.txt`, `ctrl-*.out`, `def-1280-seq2seq-*.png`), reruns in `scratchpad/review/dl1215/run/s2s/`. `find-jsx-comma-text.mjs`: clean.

## Material findings

1. [D] **Practice answers and setups are on the page.**
   - Practice 3 (change the last reference character) is §2's `cared` → `carts` paragraph: unchanged encoder, fixed distribution at the edited position, changed following step.
   - Practice 4 (tree 0.55 / 0.60 / 0.85, then P(EOS|A) = 0.90): every value is a reachable state of the tree lab (sliders .01–.99, step .01) and the frontier lab (width 1–2), which print all complete products and the greedy/beam results.
   - Practice 5 (`worke→worked` / `work→worked`) repeats §6's example verbatim with its answer ("Treating their strings as unrelated would give a misleadingly clean 'no overlap' report").
   - Practice 7 (cap 3 versus 16 on a development input): the fitted lab's default query is `emmove + past` and its cap slider reaches 3, showing `emo` without EOS; §5 already says "The cap means 'we stopped generation,' not 'the model decided to finish'".
   - Practice 1's setup `try + past → tried` is printed in §1, and the shift lab's "Reference target" box accepts `tried`, producing the answer tracks.
   - Practice 6 is answered in §8 ("An increase in model score with a decrease in exact match is possible") and §6 ("The comparison is informative even though the neural model loses").
   - Fix: practice 3 should change a middle character and ask about two later steps; practice 4 should use a three-level tree or a width-3 frontier the labs cannot build; practice 5 needs a different leak unit (e.g. the same lemma under two request tokens split across partitions); practice 7 should use a non-default lemma and ask for a cap-dependent beam comparison; replace `try` with a lemma not used in the body; rewrite practice 6 around a case the body does not discuss (e.g. lower CER but fewer exact matches).
2. [B] **Revision and process words attached to programs, runs and outputs.** "The recorded run used Python 3.12.14…"; "Seeds make the experiment reproducible in the recorded environment"; "The recorded output is 3 lac False…"; "The recorded inflection experiment fixes α = 0"; caption "Recorded systems under one grouped split"; "The lines connect recorded points"; "the supplied program calls the same axis B"; "The supplied beam function owns candidate state"; "the recorded fits used smoothing zero"; "Can the network fit the supplied examples?". Linked `data-provenance.md`: "aggregate results solely as an author audit", "All three final fits were rerun…". Fix: "Results with Python 3.12…", "The program prints 3 lac False…", "The experiment fixes α = 0", "Systems under one grouped split", "inflection-seq2seq.py calls the same axis B", "the beam function…"; remove the audit wording from the provenance file.
3. [E] **Tables scroll sideways at 390 px.** Seven tables (360–500 px in a 350 px column): tensor axes, hand-calculation steps (500), tree probabilities, checkpoint curve values, length slices, systems (500), reversal paths. Fix: card layout below 40 em or split columns.
4. [E] **Drawing labels below 12 px at 390 with a 32 px default font.** Nearly every drawing scales to 11.3 px labels: anatomy (45/48 labels), lookup, decoder step, forward calculation (24/31), mask, credit, tree (22/30), frontier (23/40), length policy, state and prefix labs (`minfont.txt`). Fix: narrow recompositions (anatomy as two stacked lanes, tree drawn vertically, frontier as rows) so labels stay ≥ 12 px.
5. [E] **Wires through labels.** In the lookup drawing the selection wire passes through row label "17", "Other rows/columns omitted" and "E[17]: computed input vector" (`lookup-wire-through-labels-1280-32px.png`); in the decoder-step drawing strokes cross "sₜ: new state, 64" and "decoder weights and both…"; in the forward drawing a wire crosses "h₁" (also after Reset); a filled circle covers a "0". Fix: route the lookup wire left of the row labels and down the table's edge, move the omitted-rows note and output label clear of the wire, and offset the step-drawing labels.
6. [C] **Controls far from what they change.** At 390 the shift lab's "Inspect target position" slider is 1,334 px below the tracks it highlights (835 px at 1280); at 1280 the fitted-state lab's coordinate and step sliders sit at 1,899 px, under a second 970 px plot, about 1,100 px below the encoder trajectory they also change. Fix: put the position slider directly under the two tracks (the explanatory text after it) and place the state-lab sliders between the two plots or the plots side by side at ≥ 60 em.

## Diagram and illustration gaps

None material: the encoder–decoder objects, token/tensor jobs, handoff, loss, search and split are drawn before their walk-throughs.

## Minor findings

1. Reset buttons of five labs sit 948–1,038 px below their drawings at 390.
2. Five controls change no drawing (reference-target text, credit-lab rate/detach/reset only change readouts).
3. Stale "Current stage and next action" in `reading-flow-revision.md`; no closure note.
4. KaTeX displays scroll sideways at 390 (known shared follow-up).

## Verified clean

- All programs run locally and reproduce every number on the page; the prose-quoted inference output matches real stdout.
- Recomputed values listed above.
- No raw TeX; "null"/"NaN" occur only in explanatory prose; no literal undefined/Infinity in cells or readouts; no console errors; no page overflow at 390/768/1280 with a 32 px font.
- Fitted labs (query, state, prefix, context, beam) load their saved weights when scrolled into view.
- "Left/right" wording refers to lanes inside single SVGs that do not restack.
- Colour roles follow the DL vocabulary; no green/olive.
- `find-jsx-comma-text.mjs`: clean.

## Corrections

Corrected 2026-12-04 by the fixer (targeted fixes; structure and drawings kept). Verified on a fresh production build (`dist-fix-dl15`, port 7072, removed afterwards) at 390, 768 and 1280 px with a real 32 px default font. Evidence: `scratchpad/fix-dl15/` (`check-390.out`, `check-768.out`, `check-1280.out` and their JSON, `shots/`, `leak.out`, `astdiff.out`, `run/`).

1. **Practice leaks — fixed.** Practices 1–7 have new setups and recomputed answers (`practice.py`, `p7.mjs`):
   - P1 uses `acknowledge + past → acknowledged` (13 positions; positions 12 and 13). The shift lab accepts at most 10 letters, so it cannot print these positions.
   - P2 uses probabilities 0.9 / 0.6 / 0.35 (0.189; NLL 1.666008; mean 0.555336; ÷5 0.333202). No mask-lab state prints these values.
   - P3 changes a middle character (`planned` → `plenned`) and asks about positions 4 and 5; position 5 changes through the carried state although its input letter is unchanged. The body discusses only the step after a last-letter edit.
   - P4 is a three-way tree (R/S/T, then U) in which only a width-3 beam finds the best route (T,EOS 0.27). The tree lab has two root branches and the frontier lab reaches width 2.
   - P5 uses a different leak unit: one lemma under two requests split across partitions by a random row split (1 − 0.25² = 0.9375).
   - P6 covers lower CER with fewer exact matches (P: 3 exact, CER 5/22 = 0.227273; Q: 1 exact, CER 3/22 = 0.136364). The body does not discuss this case.
   - P7 uses `wade + past`, which is not in the extract or any result file. It compares widths 1 and 3 at caps 16 and 5: waned −1.2747 versus waded −0.9415, then capped −1.2744 / −0.9410. The values are lab (JS) values, cross-checked against the Python `greedy`/`beam` functions.
   - Leak check (`leak.mjs`, `leak.out`) covers every slider state of the forward, credit, mask, tree, frontier and length labs (1,011,862 states), the fixed-query fitted labs and typed shift-lab strings. Only short 2–3-decimal values coincide with unrelated printed quantities (for example a slider value −0.27). No answer structure, winner or six-digit answer is reachable. P7 is reachable by design only when the learner types `wade` into the beam investigation.
   - The body-text scan finds no practice setup or answer.
   - `sequence-mechanics.py` no longer computes the retired tree and cap-3 practice answers (`tree_fresh_*`, `fresh_cap_3`). It was rerun here: every page-quoted value is identical, and `mechanics-results.json` differs only in the removed keys and six parity-error floats (≤ 5e-7).
   - `seq2seq-models.js` tree defaults no longer use the retired practice values.
2. **Process words — fixed.**
   - Every listed phrase was rewritten: "inflection-seq2seq.py calls the same axis B", "The inflection experiment fixes α = 0", "Systems under one grouped split", "measured checkpoints", "its training examples", "The beam function in inflection-seq2seq.py…", "The inflection fits use no smoothing", "The extract keeps…".
   - Further revision words found by the rendered-prose scan (retained, supplied, preserve, original, unchanged, earlier, accepted, "the new connection", "This new constructed example") were reworded.
   - The environment sentence now says the shown results come from Python 3.12.14 / NumPy 2.3.5 / PyTorch 2.14.0+cpu (the versions recorded inside `calculated-inputs.json`), and that a rerun with Python 3.12.8 / NumPy 2.4.4 / PyTorch 2.6.0 printed the same reported numbers. That rerun is the reviewer's local run (`run/s2s/inflection-seq2seq.py.stdout`), rechecked against the page.
   - The saved-inflection result is now a real output block (`saved-inflection-output.txt`) holding the verbatim stdout of a local rerun (`run/saved-inflection.stdout.txt`).
   - `data-provenance.md` was rewritten without author-audit, packet, phase or superseded-protocol wording, and its missing spaces were restored.
   - `explicit-inflector.py` had comment-only edits (full AST identical). `prepare-inflection-data.py` had a docstring-only edit (AST identical apart from string constants); see `astdiff.out`.
3. **Tables — fixed.**
   - All nine topic tables use a topic `SeqTable`: a real table that becomes labelled cards below an em threshold in the container's em. Cells break only at spaces.
   - Long tables show an excerpt with a row count and a show-all button. The checkpoint table is regrouped by update (5 rows).
   - No table is wider than its column and nothing scrolls at 390, 768 or 1280. The word-split scan finds no mid-word breaks: `.seq2seq-lesson.neural-lesson` overrides the shared `overflow-wrap: anywhere`.
4. **Labels below 12 px — fixed.** Labels are now 12.5 or 14 drawing units, and every drawing renders at least 340 CSS px wide (or its full column). Long labels were shortened or moved. The smallest label at 390/32 is 12.5 px in every drawing and every swept state (`minfont` in `check-390.json`).
   - The anatomy keeps its two lanes, which stack at narrow widths. The tree stays vertical.
   - The frontier is a new rows drawing: one row per step, with solid kept and dashed pruned boxes.
   - The fitted beam is one rows drawing instead of three stacked panels.
   - The fitted-state lab keeps the trajectory plot and marks the selected step with a ring. The separate step cutaway is removed; the readout and a top-4 table give its values.
5. **Wires through labels — fixed.**
   - Lookup: the selection wire runs left of the row labels and ends at "17". The output wire runs down the table's right edge, clear of "other rows/cols omitted" and the vector label.
   - Decoder step: the parameter label sits beside the GRU, and the output wire enters the state vector from the left.
   - Forward: "h₁" sits beside its circle, away from the old-state wire, in every state. The decoder row labels are above their value circles, so no filled circle covers text.
   - The label/stroke/arrowhead-fill/overlap checker reports 0 issues on every drawing and in every swept lab state at all three widths. The sweep covered every slider step, a 5-level grid and long typed values.
6. **Controls — fixed.**
   - Every lab owns its state, so no control changes another lab.
   - The shift lab's tracks are drawn at the bottom of its drawing, with the position slider directly under them.
   - The fitted-state sliders sit directly under the trajectory plot.
   - The forward lab keeps the two input sliders between the encoder and decoder drawings; the shared weight is fixed at 0.7 and the prose says so.
   - The credit lab has its own update drawing, which rate and detach now change.
   - The 64-row context table is a static table outside the lab.
   - Readouts are shorter, and lab drawings are capped at about 40% of the viewport height.
   - Every control, reset and show-all button is within one screen of the farthest part it changes at 390, 768 and 1280 (`check-*.out`).

Minors:
1. Reset buttons sit inside each control group and are within one screen of everything they change. Fixed.
2. The reference-target box, rate and detach controls now change drawings. Fixed.
3. `reading-flow-revision.md` has a closure note pointing to this review in place of the stale stage and next action. Fixed.
4. KaTeX display scrolling is left as the shared follow-up.

Still open:
- The shared KaTeX overflow (minor 4).
- "NaN" and "null" occur only as explanatory prose words.
- With a 32 px font the tables render as cards even at 1280, because the column is under 30 em there; they never scroll.
- Other topics' evidence files that pin hashes of `sequence-mechanics.py`, `explicit-inflector.py` or `prepare-inflection-data.py` will see new hashes.


## Closure

Closure review, round 1, 2026-12-04. Reviewer: independent of the fixes. Build checked: `dist-review110` on http://localhost:4797, started 00:44:09; the newest topic source is 00:22:48.

**Verdict: not yet accepted. One material item remains (a small table fix) plus minors.**

### Remaining

1. **Material — finding 3 (tables), one state still open.** In the fitted-state lab at 390 px with a 32 px font, "Show all 32" makes the next-token table 412 px wide in a 350 px column. The document is then 42 px too wide, and because the body hides overflow, the right edge of "Probability" and "< 0.000001" is cut off. The cause is the unbreakable row labels `participle` and `third_person`, together with `cards={0}`. Fix: make the expanded table fit at 390 (cards at that width, or narrower cells with "third person" written with a space), then remeasure with show-all open. The four-row excerpt fits.
2. **Minor — wrong count.** The prose after that lab says the table "lists the five most probable tokens"; it lists four.
3. **Minor — restore the shared-weight slider in the forward lab** (range −1.5 to 1.5, reset to 0.7), and drop "the shared weight stays 0.7". See the judgement below.
4. **Minor — environment sentence.** "The results on this page come from Python 3.12.14 …" does not cover the `saved-inflection-output.txt` block, which was captured with Python 3.12.8 / NumPy 2.4.4 / PyTorch 2.6.0. Say "The training results on this page come from …", and give the saved-weights output its own environment. `mechanics-results.json` also comes from the local run, but it states no environment and the page does not link it.
5. **Minor — packing drawing** (older than these fixes): "row 1: state at 5" and "row 2: state at 8" are zero-based, while the boxes are numbered from 1 and the outlined boxes are 6 and 9. Write "index 5" and "index 8", or use the box numbers.

### Two removals the coordinator asked about

- **Forward-lab weight slider: the lesson teaches slightly worse without it; bring it back.** The section's point is that one weight is reused at both encoder positions, and section 4 differentiates the loss with respect to that weight. The learner can no longer change it anywhere: the credit lab only moves it from 0.7 to 0.70055696. The slider was also not a distance problem under the current rule. This is not blocking, because the prose matches the lab as it stands.
- **Fitted-state step cutaway: no real loss; it need not return.** Section 2 draws the same decoder step, the ring marks the selected step, the trajectory shows the old and new coordinate values as neighbouring points, and the table gives the chosen token's probability.

### Verified closed

- **Practices.** Answers to practices 1–7 recomputed and correct, including 0.189 / 1.666008 / 0.555336 / 0.333202; the width 1–3 searches; 0.9375; 5/22 and 3/22. Practice 7 was read from the live lab: −1.274735 and −0.941481 at cap 16, −1.27437 and −0.940967 at cap 5. Practice 8 is an unchanged design question with no numeric answer. No answer or setup appears in the body, drawing labels, programmes, result files or provenance. No mask-lab state prints a practice 2 loss. No tree-lab state shows more than 3 of the 6 practice 4 route values. Typing `wade` is the practice 7 task itself; the shift lab cannot hold `acknowledged`.
- **Programmes.** AST diff against 3f426dcd: `explicit-inflector.py` identical; `prepare-inflection-data.py` docstring only; `sequence-mechanics.py` docstring plus removal of the retired tree and cap-3 results. A rerun reproduces the published `mechanics-results.json` byte for byte. Against the earlier file, only the removed keys and six parity errors (at most 3e-7) differ. `saved-inflection.py` prints the shown output. No programme computes a practice answer.
- **Process words.** None left in the rendered text, programmes or `data-provenance.md`; remaining matches are plain uses.
- **Labels and wires.** 0 issues for label size, overlap, strokes, fills and arrowheads in about 1,350 lab states at each of 390, 768 and 1280, and on every static drawing. The smallest label is 12.5 px. All 32 drawings were also inspected by eye.
- **Controls.** Gap rule (nearest edge, full viewport height): 0 of 38 controls fail at any width. The largest gaps are 671 px at 390, 635 at 768 and 635 at 1280.
- **Tables otherwise.** The other seven tables fit at all three widths with show-all open; no mid-word splits.
- **Regressions.** Direct load has no page overflow, no page errors, and no control characters, damaged TeX or run-on numbers. The default `emmove + past` values match the prose.
- **Earlier minors 1–3** are closed; 4 (KaTeX scrolling) stays a shared follow-up.
- **Ledger proposal.** Revision 6; all 21 raw-byte SHA-256 values match. They will need refreshing after the fixes above.

Noted only: other topics' evidence (for example the attention lesson) pins hashes of the edited programmes.

Evidence: `scratchpad/closure/dl15/` (`page-*.out`, `sweep-*.out`, `overflow-390.out`, `astdiff.out`, `leak.out`, `run/`, `shots/sheet-0..3.png`, `shots/nexttoken-390.png`). `ctrl2-*.out` used the withdrawn far-edge rule and should be ignored.

## Coordinator follow-up (2026-12-04)

The closure left one material table item and four minors. All were fixed by the coordinator.

- **Fitted-state table:** it becomes cards in a narrow column (`cards={14}`). With all 32 rows open, it fits at 390, 768 and 1280.
- **Forward lab:** the shared-weight slider is back (range −1.5 to 1.5, default 0.7), and the sentence above the lab now asks what it does.
- **Wording:** the table lists four tokens; "The training results on this page come from …"; the saved-inflection output names the versions that produced it.
- **Packing drawing:** "state 6" and "state 9" match its numbered boxes.

Verified on dist-review111 (port 4797), Edge with a 32 px default font, using the closure reviewer's sweep.cjs at 390, 768 and 1280: 39 controls, none at or over one viewport (largest gap 731 px); 0 label issues; no page errors or page overflow. The practice leak sweep was not rerun: the forward lab prints only the context and P(EOS), which no practice asks for. Evidence: coordinator scratch `coord/dl15fix/`.
