# Supervised Fine-Tuning (SFT) — skill-conformance review

Reviewed: 2026-12-06, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/supervised-fine-tuning.jsx`, `SftFoundations.jsx`, `SftBatching.jsx`, `SftStudy.jsx`, `SftFlowShared.jsx`, `sft-flow.css` unchanged since f5f36926). Rendered on http://localhost:4796 (build dist-review151) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 21 figures are `figure.sft-figure` with their controls inside. Ledger record `docs/teaching/llm-architecture-training/supervised-fine-tuning-sft/delivery.md`. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (the demonstration → serialization → shift → masked loss → prompt credit → roles/boundaries → padding/denominators → packing → complete code path → native trainer → Pythia-14M experiment → results/diagnosis sequence is complete, correct and carefully scoped; defects are practice leaks and wide drawings).

## Material findings

1. [D] Five practices are answered on the page.
   - M (changed-data capstone): figure S21 is placed inside practice M, above its question, and at its default state ("B answer contains no then yes" and "Select genuine EOS targets" both on — exactly the practice's records) prints the padded IDs, validity and labels for A and B, the packed IDs with reset positions, the two causal blocks, every contribution to W[q,yes], "49 allowed context edges; 5 targets; initial NLL log 7 = 1.94591" and "dW[q,yes] = −0.05952381 → SGD .1 → W[q,yes] = 0.00595238" (`capstone-answer-1280.png`). Its caption even says the exercise below "retains its original question".
   - C (`[BOS,user,q,assistant,not,sure,EOS]`: aligned labels, logit rows, target count): figure S05's "Use the longer answer: yes indeed" gives the same two-token answer at the same positions; the drawing then shows logits 3,4,5 predicting positions 4,5,6, and the caption states "Every selected target at j uses the logit at j−1".
   - K (two prompt/completion examples, 5 targets, become 9 under a text field): §9 (`supervised-fine-tuning.jsx:591–606`) prints this exact fixture and both counts, and figure S16's select is labelled "Prompt / completion: 5 targets" / "Text only: 9 targets".
   - G (all-assistant versus final-assistant; the word "assistant" in tool text): §5 `:312–318` and figure S09's "All assistant messages / Last assistant message" select state the answer, including "It does not search for the word 'assistant' inside text".
   - A (random initialization called SFT): §1 `:61–66` says "Starting the same architecture from random weights is training from scratch. Putting chat-looking labels on random-model training does not make it a fine-tune."
   Fix: move S21 out of the practice (or make it a different vocabulary/record pair from the exercise) and change M's records (e.g. A answer "no", B answer "yes yes", head entry W[user,yes]); C with a three-token answer after a two-token role prefix; K with three examples and a chat schema (count assistant-only versus full-text targets); G with three assistant turns and a system message, asking for the selected span indices; A as a diagnosis with an ambiguous checkpoint record (e.g. a "base" revision whose hash differs from the released one).

2. [E] Wide figures cut at every width with the 32 px font. `sft-flow.css:56` `.sft-table{min-width:36rem}` (1,152 px), `:88` `.sft-wide-svg{min-width:43.125rem}` (1,380 px), `:90` `.sft-shift-svg{min-width:42rem}` and `:140` `.sft-confusion{min-width:38rem}` make 27 figure parts scroll inside 750–760 px at 1280 (and 35–40 at 390/768):
   - S05 at 1280 shows positions 0–3 of the shift table, all "ignored"; the selected targets at 4 and 5 are off-screen, and the arrow drawing below starts scrolled to the right so the two views show different positions (`shift-table-cut-1280.png`);
   - the capstone's packed attention matrix shows columns 0–8 of 13 at 1280, hiding most of record B's block;
   - the confusion matrix at 390 shows only the gold-class column — none of the counts (`confusion-cut-390.png`);
   - the development-curve drawing (1,380 px) and the results tables (1,152–1,435 px) scroll at 1280.
   At 16 px three strips still scroll (870–1,733 px in 755). Fix: remove the rem min-widths; wrap the position strips into rows of ≤8 positions or transpose them to vertical lists on narrow columns; size the SVGs from the measured width; let the confusion matrix use abbreviated column heads (neg / none / pos / invalid) so it fits 350 px.

3. [E] Controls far from what they change (every control operated; distance to the changed drawing/table). The capstone's two checkboxes sit 2,230–2,346 px below the lanes they change at 390, 2,057–2,172 at 768 and 1280 (screen 844/1,024/900). The confusion figure's model select is 1,975 px from the comparison table at 390, 1,269 at 768 and 1,222 at 1280. At 390 also: S07's checkboxes 997–1,155 px from the credit graph, S11's "Faulty rule" 943 from the padded lanes. Fix: put each control row directly under the drawing it changes and move the long secondary tables (capstone contributions, outcome comparison) after the controls.

## Diagram and illustration gaps

None material. The decoder before/after an update (S01), the four independent choices (S02), the serialized record (S03), source families across splits (S04), the shift (S05), the loss terms (S06), the prompt-credit graph (S07), teacher forcing versus free histories (S08), role spans (S09), the BPE boundary (S10), padding/validity/labels (S11), unequal denominators (S12), the packed mask and reset positions (S13–S14), the pipeline, native trainer and experiment anatomy (S15–S17), results and confusion (S18–S19) are drawn before use.
1. Minor: S17's two objective panels are text boxes ("Answer + EOS targets / seed 17 …"); drawing one demonstration row twice with the selected target cells highlighted (two cells versus ~33) would show why the full-text run spends ~12× more target terms (4,242 vs 51,583).

## Minor findings

1. [D] Practice D's zero-target case and H's ID-based masking are shown by S06's "None: invalid batch" option and S11's "Faulty rule" toggle ("both genuine EOS targets erased"); the numeric parts still require work, so these are acceptable but close.
2. [E] Result tables use the section heading as caption ("1. Continue the model toward desired responses", "10. Run a controlled adaptation experiment", "11. Read results without overstating them" twice); give each a caption naming its content.
3. [E] S20 (diagnosis) at 390: the "Joint prompt/completion IDs" block extends outside the figure without a scroller (sweep `outside-root`).
4. [C] S17 frames the selected objective panel with a full border (a card) while the other panel has none; use the outline convention used elsewhere (white outline) rather than a bordered box.

## Verified clean

- Numbers recomputed (Python -B): .693147/1.386294 → 1.039721; 7/3; D 4 log2/3 = .924196 and log 4; I 5 log2/4 = .866434 and 7 log2/6 = .808672; J 6+10 = 16 edges; L accuracy .5, macro F1 .5; M −5/84, 1/168, 49 edges, log 7 = 1.945910; response/full means .721154/.564250 (stated .564249 from unrounded run values)/.657051/.357148, NLL .291385/.319278; 77/104 = .740385, positive F1 .375.
- Programs run offline: `sft_objective.py` (loss 1.891815 → 1.887540, prompt embedding gradient [0.019054, −0.030655, −0.041704], finite-difference error 1.48×10⁻¹⁰) and `sft_batching.py` (gradient error 1.11×10⁻¹⁶, update 2.78×10⁻¹⁷, accumulation 5.55×10⁻¹⁷, naive .138330, cross-record .305546, global positions 1.669420) — all match the prose. `sft_data.py`, `sft_study.py`, `sft_evaluate.py`, `sft_trl.py`, `acquire_model.py` download data/weights and were not run; `study-summary.json` values match the tables.
- Rendering: no raw TeX/`_`/`^`, no literal undefined/null/NaN/Infinity in values, no console errors at any width, no page-level horizontal overflow; `find-jsx-comma-text.mjs` clean; CSS braces balanced (136/136); 16 px pass styled normally; figure text ≥22 px at 390.
- Practices B, E, F, H, I, J, L require transfer; all have hints and worked solutions.
- Colour: prompt/answer/boundary/tool roles keep their hues across serialization, shift, roles, padding, packing and capstone views; records A/B keep blue/teal blocks in packed masks.

## Corrections

Fixer pass, 2026-12-06 (targeted). Files changed: `src/learn/data/topics/supervised-fine-tuning.jsx`, `src/learn/components/lesson-labs/SftFoundations.jsx`, `SftBatching.jsx`, `SftStudy.jsx`, `SftFlowShared.jsx`, `sft-flow.css`. No programme, data file, packet or shared reader file changed. The topic file header still says it is generated by `scripts/render-sft-lesson.mjs`; the edits were made in the topic file directly, so that script's frozen source is now stale and must not be rerun over this file.

### Material finding 1 — practices answered on the page

- **M.** Figure S21 is no longer inside practice M. It now sits at the end of section 8, after the dense-packing paragraph, with a lead question sentence; its caption no longer refers to the exercise. Practice M now uses three records over a nine-entry vocabulary (BOS=0 … maybe=6, unsure=7, EOS=8; padding stores 8): A `[0,1,2,3,5,8]`, B `[0,1,2,3,4,8]`, C `[0,1,2,3,6,4,8]`, and asks for head entry W[user, yes]. Recomputed with `contextTrace` from `sft-models.js`: 70 allowed edges (21+21+28), 7 targets, initial NLL log 9 = 2.197225, dW[user, yes] = −38/945 ≈ −0.0402116, update 19/4725 ≈ .00402116, zero embedding gradient. Hint, worked solution and equation rewritten. The lab only reaches two records over a seven-entry vocabulary (49 or 42 edges, log 7), so no lab state shows these values.
- **C.** New record `[BOS, system, user, q, assistant, not, quite, sure, EOS]`: answer starts at position 5, logit rows 4–7, four targets. S05 only reaches 6- or 7-token records with the answer at position 4.
- **D** (depends on C, so it changed too). Probabilities .83, .61, .47, .31: mean .651708, EOS alone 1.171183. These were chosen so that no S06 state (both sliders on their .05 grid, any ownership) prints any term, sum or mean of the practice; checked by enumeration in `practice-check.mjs`. An earlier choice (.8/.64/.5/.32) was rejected because S06 prints −log .8 and −log(.4·.8).
- **G.** New 23-position conversation with a system message, three assistant turns and the word "assistant" inside tool output at position 10; the learner lists positions: every-assistant 7, 8, 14, 15, 20, 21, 22 (7 targets), last-assistant 20, 21, 22 (3), substring loader adds 11, 12 (9). S09 shows positions 4, 5, 10, 11 / 10, 11 only.
- **K.** Three chat records (9+3, 6+4, 12+3 tokens): assistant-only 10 targets, full text 11+9+14 = 34. Section 9 and S16 print only the 5/9 fixture.
- **A.** Now a diagnosis: a "revision main" record whose weights hash differs from the pinned release and whose first logged response NLL is 10.83 nats with 50,304 output entries (log 50,304 = 10.825840, a uniform output; the pinned checkpoint started at 6.98432 on development, visible in S18's lanes, which the hint points to). Section 1 states the definition only.
- Leak check: `docs/teaching/skill-conformance-review/supervised-fine-tuning-sft/practice-check.mjs` recomputes every changed answer, enumerates S06's reachable printed values and the capstone's four states, and scans the topic source outside section 13 and all four lab files for answer strings. The browser sweep (below) also scanned every figure's text in every swept state and the rendered body outside the practices: no answer string found.

### Material finding 2 — wide figures cut

All rem `min-width`s are gone (`.sft-table`, `.sft-wide-svg`, `.sft-shift-svg`, `.sft-confusion`), and the horizontal `Scroll` wrapper is no longer used anywhere in the topic.
- Position lanes (`Lanes`) measure the column: a strip that does not fit wraps into consecutive column groups that repeat the lane names, and long strips with few lanes become one row per position (the index lane becomes the row header). Lane text is `clamp(13px, 3.9cqi, .87rem)`, so it is the reader's size at wide columns and never below 13 px.
- S04 (families), S05 (shift arrows), S07 (prompt-credit graph) and S18 (development curves) are drawn in CSS pixels at the measured column width with label size max(13 px, min(.8 em, width/24)). S04 switches from three split columns to stacked split groups when the labels do not fit; family links are routed orthogonally through a left gutter so they never cross a label. S05 switches from a row of positions to two aligned columns (logit row → next token) with diagonal arrows. S07 is a vertical chain (read bottom-up); hiding the user marker now visibly cuts only the E[user] → H₃ edge and stops the backward path at H₃. S18's long axis title moved into HTML above the plot.
- The attention matrices (S13, S21) are a fixed-layout table sized to the column with cell text clamp(12 px, …, .8rem): all 12/13 columns are visible at 390, 768 and 1280.
- The confusion matrix (S19) is a fixed-layout table that fits the column; below 34 em it uses neg / none / pos / inv. column and row heads with a key line, keeping the full names for screen readers.
- `SftTable` tables wrap first and turn each row into a labelled card if they still do not fit.

### Material finding 3 — controls far from what they change

Every control was operated in the browser at 390, 768 and 1280 (32 px font) and every changed part of its figure diffed (`fix-verification.json`, `controls`). Layout changes: S01 places the prompt line and its controls between the Before and After panels (stacked below 38 rem; below both panels when side by side), with each panel's readout above its bars; S03's controls sit under the source fields they edit; S09's control and readout sit above the role lanes; S12's controls sit directly under the microbatch drawing, above the readouts; S13's readouts sit directly under the matrix; S19 has one control group (method, test example, model) under the accuracy readout, followed by the test verse and an inspector that shows the record's free generation or its three candidate scores according to the method menu (the full template text was replaced by the verse; sections 2 and 8 show the template); S21 puts its readouts and then its controls above a "Show" menu (padded records A and B as one strip / packed row / attention graph / contributions table), so each object it changes starts right below the controls.

Measured result: every changed drawing, table and readout starts within one screen of the control that changes it at all three widths. The largest gaps are S01's After bars drawing (718 px at 390, 625 at 1280; the drawing's last bar row is 996 / 915 px away), S19's confusion matrix and inspector (under 844 at 390), and S21's panels (under one screen). At 16 px the largest gap at 1280 is 418 px.

### Diagram gap 1 (minor)

S17 now draws the same serialized record under each objective as a strip of position squares with the selected targets filled (3 of 31 versus 30 of 31) and states the count.

### Minor findings

1. D and H: D's numbers changed (above) so S06 cannot show any of its values. H is unchanged: S11's faulty-rule toggle shows the failure but the practice still requires the positional arrays for a different row; judged acceptable as the review did.
2. Result tables now have content captions ("Four separate choices in an SFT run", "Fixed protocol of the Pythia-14M experiment", "Each run: selected step, development NLL and test measurements", "Free-generation labels for the six predeclared test records"). Also fixed the run-on headers "Response17"… → "Response 17" and "ID0" → "ID 0".
3. S20's text is wrapped in a shrinkable span with break opportunities after slashes; nothing leaves the figure at 390.
4. S17's selected objective is marked by a white underline under its title instead of a bordered box.

### Verification

Build `dist-fix-llm11` served by `vite preview` on port 7125; Edge with a real 32 px default font (computed root 32 px) at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Every figure was swept over every checkbox × select combination with sliders on a grid (S01 slider every step), plus every button: no label below 12 px, no label outside its drawing, no label overlap, no stroke through a label, no element outside its figure, no horizontal scroller, no clipped cell or select text, no literal undefined/NaN/null/Infinity, no page overflow, no console errors, and no practice answer string in any figure state or in the body outside section 13 (`fix-verification.json`). `practice-check.mjs` passes; `find-jsx-comma-text.mjs` is clean on all changed files. Screenshots: `fix-shift-1280.png` (all shift positions visible at 1280), `fix-confusion-390.png` (whole confusion matrix at 390), `fix-capstone-390.png`.

Removed on purpose: S19's inspector no longer prints the full prompt template (the verse is shown; the template is in S03, S15 and section 8), and it shows either the free generation or the candidate scores according to the method menu instead of both at once. No prose explanation, caveat, definition or source link was removed.

## Closure (round 1, 2026-12-06)

Independent closure reviewer. Server http://localhost:4798 (dist-review161, build start 11:13:22); every topic source (topic file 09:20, labs 09:44–10:52, `sft-models.js`/`sft-runtime-data.json` October) is older than the build. Edge with a real 32 px default font (computed root 32 px) at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/sft161/` (`sweep.cjs`, `sweep-{390,768,1280}.out` + JSON, `probe.cjs`, `shots-*`).

Verdict: **not accepted — three control-distance defects remain (one is the original finding 3 at 390).**

### Blocking

1. **S19, "Recorded model" select at 390** (original material finding 3 still open at this width). It recolors the confusion matrix, whose bottom edge is 856 px above the control's label and 910 px above the select (screen 844). 768: 701; 1280: 648. Fix: put the model select first in the control group (it changes the matrix; method and example change the inspector below), or move the key line/accuracy paragraph below the controls, and re-measure at 390.
2. **S17, Objective and Order seed selects.** They change the two objective panels (selected underline, seed underline), which end 1,001/1,159 px above the controls at 1280, 1,054/1,212 at 768 and 1,634/1,776 at 390 (the response panel, when stacked). Fix: put the controls directly under the two panels (before the selection route) so the gap to the response panel stays under one screen at 390.
3. **S15, "Inspect pipeline stage" select.** It also moves the highlight on the stage map at the top; with a tall stage open (Serialization) the map ends 1,059 px (390), 1,352 (768) and 1,175 (1280) above the select. Fix: put the select directly under the stage map, above the stage view.
(2 and 3 were missed by the original review and are not regressions. They are listed now so the next round can check them.)

### Minor

1. S12 prints raw `L_A` and `L_B` ("Scalar fixture at θ = 0: L_A = .5 + θ and L_B = 2 − 2θ"); use subscripts.
2. At 390 a results table in card mode splits "hyperparamet|er" mid-word (`.sft-cards dd { overflow-wrap: anywhere }`); prefer `break-word` plus `hyphens: auto`, or a narrower label column.
3. In practice M at 390, "0…5," breaks after the ellipsis ("0…" / "5,"); use a no-break joiner or write "0 to 5".
4. Lane headers such as "Development NLL" (S18) and "A padded IDs" (S21) run right up to the first cell at 390 and at 16 px (the `max-width: 6em` header is narrower than the word).
5. Shared follow-ups, not blocking: practice G's position grid, the template `pre`s and the M display equation scroll sideways at 390.
6. The topic file still says it is generated by `scripts/render-sft-lesson.mjs`. Rerunning it would overwrite these fixes. Update the generator or remove the header.

### Verified closed

- Finding 1 (practices): M, C, D, G, K and A recomputed independently (Python `fractions`): M has 70 edges, 7 targets and log 9 = 2.197225, with dW[user,yes] = −38/945 and an update of 19/4725 ≈ .00402116; C uses rows 4–7 and has 4 targets; D's terms are .186330/.494296/.755023/1.171183, sum 2.606831, mean .651708; G has 7/3/9 targets at the stated positions; K has 10 and 34 targets; A uses log 50,304 = 10.825840, and the step-0 development NLL of 6.98432 appears in S18's lanes. `practice-check.mjs` passes. Every lab state was swept for leaks at three widths (S06: all 1,200 grid × ownership states; S21: every checkbox × view): no answer string appears. The only hit was ".0402" inside S06's sum 2.040221, which is a substring coincidence. A static scan of the body and labs for the B, E, F, H, I, J and L answers (.866434, .808672, [0,1,2,0,1,2,3], 16 edges, [1,1,1,1,0], macro F1) is also clean. S21 now sits at the end of §8; its four views together contain every object HEAD showed (vocabulary, padded A/B, packed row/positions/labels, attention blocks, contribution table, readouts). The view menu reads clearly, and the readouts the checkboxes change sit right above the controls.
- Finding 2 (wide figures): there is no page overflow and no drawing, lane or table scroller at any width or at 16 px. No CSS rem min-width remains on any drawing or table. The attention matrices (13 columns) and the confusion matrix fit at 390; tables wrap and then turn into cards. Labels are at least 12 px everywhere (smallest: S21 matrix 12.0, S13 12.6, SVG/lane text 13.3 at 390). They are legible against the 32 px body, though S07 and S18 read as compact. No SVG label lies outside its drawing, overlaps another label or has a stroke or fill through it. No clipped cell. No literal undefined/NaN/null/Infinity and no console errors. CSS braces are balanced (sft-flow 166/166, lesson-flow 31/31).
- Finding 3, all other controls: largest gaps are S01 718, S07 794, S13 776, S12 694 at 390 (S21: 526 at 390, 437 at 1280).
- Minors 1–4 and diagram gap 1: closed. S17 has a strip of 3 of 31 versus 30 of 31 targets; captions are content captions; S20 fits at 390; the underline replaces the box.
- `sft_objective.py` and `sft_batching.py` reran offline and reproduce the shown values. `find-jsx-comma-text.mjs` is clean, and there are no JSX line-break run-ons. All 27 SHA-256 hashes in the current row of `ledger-row-proposal.json` match. One previous-revision entry (`public/learn-code/causal-language-modeling/tiny_causal_lm.py`) differs, but it is a frozen historical row.

## Corrections (closure round 1)

Fixer, 2026-12-06. Build `dist-fix-llm11` on port 7131; Edge, real 32 px default font, 390×844 / 768×1024 / 1280×900. Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-llm11r1/` (reviewer's `sweep.cjs`/`probe.cjs`/`shots.cjs` repointed to 7131; `sweep-{390,768,1280}.out`, `probe-390.out`, `shots-{390,768}-profile32/`).

Blocking:
1. S19: the accuracy/highlight line now sits between the matrix key and the controls, and the controls read Recorded model → Predeclared test example → Evaluation method; the inspector (verse, output) follows. Worst gaps: model 650/586/533 (to the inspector output), example 768/542/490 (matrix), method 409/398/398 at 390/768/1280.
2. S17: controls and the "Actual run" readout now sit directly under the two objective panels, before the selection route. To keep the stacked response panel within one screen at 390, the per-arm "843 training records → 200 updates each" moved once into the root line ("Every arm: …"), the per-arm count reads "N of 31 positions are targets", and the seed row is tighter. Worst gaps: Objective 680/465/465, Order seed 822/623/623.
3. S15: the stage select is directly under the stage map (gap 32 px at 390 in any stage); the furthest thing it changes (the inference stage's last line) is 753/440/440 below.

Whole page re-swept by operating every control: no gap over a screen. Worst per width: 390 — S17 Order seed 822, S07 794, S13 query select 776, S19 example 768, S15 753; 768 — S07 691, S17 623, S01 607; 1280 — S07 702, S01 625, S17 623. No overflow, clipping, overlaps, undefined/NaN or console errors; leak hits unchanged (only the known ".0402" inside S06's 2.040221).

Minors: S12 uses L<sub>A</sub>/L<sub>B</sub>; `.sft-cards dd` is `overflow-wrap: break-word; hyphens: auto`, and the protocol table's "hyper­parameter" carries a soft hyphen (Edge here does not auto-hyphenate), so it now breaks as "hyper-/parameter"; practice M's "0…5, 0…5 and 0…6" use word joiners and no longer break after the ellipsis; lane headers use `width: 6em` (grows to the longest word) with .7em right padding, so "Development NLL" / "A padded IDs" no longer touch the first cell. The topic header now says the file is hand-maintained and must not be regenerated with `scripts/render-sft-lesson.mjs` (script not run). Shared follow-up 5 not addressed.

## Closure recheck (round 2, 2026-12-06)

Independent closure reviewer. Server http://localhost:4795 (dist-review165, build start 14:22:50); every topic source (topic file 12:12, labs 09:44–12:45, CSS 12:45) is older than the build. Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/sft165r2/`. This folder holds `sweep-{390,768,1280}.out` (the round-1 sweep, repointed), `probe2.cjs` and `probe2-*.out` (S15/S17/S19: every option of every select, every changed figure child measured after operating it), `s19.cjs`/`s19-390.out` (model × method grid) and `shot-*.png`.

Verdict: **not accepted. One control-distance defect remains in S19 at 390.**

### Blocking

1. **S19, "Evaluation method" select at 390.** The method select does more than switch the inspector. It switches `metrics = evaluation[mode]`, which drives the confusion matrix, the accuracy/macro-F1 line and the highlighted cell. For the base checkpoint, generation gives 0/0/0/19 | 0/0/0/69 | 0/0/0/16 with accuracy 0. Constrained gives 7/7/5/0 | 26/28/15/0 | 1/12/3/0 with accuracy .3654. The round-1 fix moved this select to the end of the control group. The matrix's bottom edge is now 910 px above the select and 856 px above its label (screen 844); with the base model in generation mode it is 858/803. At 768 the gap is 701 and at 1280 it is 648, both fine. The fixer's sweep started from response-17, where the two methods' matrices are identical, so it missed this. Fix: put the method select second (model → method → example). Alternatively, place model and method side by side, or move the key line below the controls. Then re-measure at 390 with model = base. Also correct the closing sentence "The method menu switches the inspector between …": the method also switches the matrix and the metrics.

### Verified closed

- S19 model select: it is first. Its gaps are 583/528 (select/label) to the matrix at 390, and 650 to the inspector output. At 768 they are 384 and 586, at 1280 331 and 533. Example select: matrix 715/618 at 390 (model = base), inspector at most 570. At 768 and 1280: 490 and 481/428.
- S17: the controls sit directly under the two panels. Objective worst is 680/465/465, Order seed 822/623/623 at 390/768/1280 (to the stacked response arm). No information a learner needs was lost against HEAD. "843 training records → 200 updates" appears once in the root line as "Every arm: …". Each arm keeps its title, target strip, "N of 31 positions are targets" (3 and 30) and seed row. The readout keeps presentations, valid input positions, selected targets and the selected step (full-17: 1595 / 53,178 / 51,583 / 200). The selection route follows.
- S15: the select sits 32 px under the stage map in every stage. The furthest thing it changes ("No gold answer is in the input.") is 753/440/440 below.
- All other controls were operated at three widths, and every changed element was measured: everything is under one screen. The worst gaps are S07 794 and S13 query select 776 at 390, S07 691 at 768 and S07 702 at 1280. These match the fixer's figures.
- Minors: S12 shows L<sub>A</sub>/L<sub>B</sub> and there is no raw `L_A` on the page. "hyper­parameter" breaks at its soft hyphen at 390 and stays on one line at 768 and 1280. Practice M's ellipses no longer split at any width. Lane headers keep at least 10 px from the first cell at 390 and at 16 px (19–20 px at 768/1280). The topic header says the file is hand-maintained.
- Regressions: none. No page overflow; the only scrollers are the known shared `pre`/KaTeX follow-ups. No console errors and no literal undefined/NaN. The only leak hit is the known ".0402" inside S06's 2.040221. `practice-check.mjs` passes, `find-jsx-comma-text.mjs` is clean and CSS braces balance (166/166). The S19 "clipped SPAN.sft-full" hits are the visually hidden full labels beside the abbreviations, by design. All 27 SHA-256 hashes in the current row of `ledger-row-proposal.json` match.

## Coordinator follow-up (2026-12-06)

Round-2 blocker: in S19 the abbreviation key and the accuracy/macro-F1/highlight line now sit after the controls, so all three selects move up next to the confusion matrix; the closing sentence now says the method menu switches the matrix, the accuracy and macro-F1 line and the inspector. To be measured on the next review build at 390 with model = base, both methods.

Verified on dist-review167 with the round-2 reviewer's s19.cjs at 390 (32 px font): the Evaluation method select is 409 px from the confusion matrix (label 355) in every model × method state, including base/generation and base/constrained; the matrix, metrics line and highlight change as described. The other two selects sit above it and are closer.
