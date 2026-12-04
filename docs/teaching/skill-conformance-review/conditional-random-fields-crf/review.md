# Conditional Random Fields (CRF) — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/conditional-random-fields-crf.jsx`;
- `src/learn/components/lesson-labs/CrfLabs.jsx`, `CrfFigures.jsx`, `CrfIntuition.jsx`, `crf.css`, `crf-intuition.css`;
- `src/learn/data/crf-examples.js`, `crf-mechanism-program.js`;
- `public/learn-assets/crf/crfsuite-bridge.py`.

Reviewer: independent.
Verdict: material improvements

The ledger records revision 4 with both phases complete under the older concept-intuition standard (record `docs/teaching/concept-intuition/conditional-random-fields-crf/review.md`). `scope.json` marks it `implementation-stale`. The handoff's restart map has no entry for this topic. Its content packet in `docs/teaching/drafts/conditional-random-fields-crf/` was consumed by that implementation; there is no unreleased design folder.

The page has 10 sections, 11 figure panels, 2 investigations, 3 programmes and 5 practice tasks. Only one SVG exists on the whole page: the trellis inside the first lab. Every other "figure" is an HTML grid of bordered boxes, text lines or bars. The exposition itself is good:
- score → mass → Z;
- forward, Viterbi and backward on a two-position example;
- the observed-minus-expected gradient;
- label bias;
- BIO legality as a mask;
- a real EWT comparison.

Numbers I recomputed with Python -B agree:
- masses AA/AB/BA/BB 3/24/1/2, Z = 30, log Z = 3.401197;
- α₂ = (4, 26), β₁ = (9, 3), P(y₁ = A) = 0.9, edge marginal A→B 0.8 and gradient +0.2;
- label bias 1/101 = 0.009901;
- practice 1 masses 8/4/6/12, Z = 30, P(first A) = 0.4, P(second A) = 7/15;
- practice 2 derivative 0.8 and 12/36;
- real results 269/341 = 0.788856, 281/341 = 0.824047, 293/370 = 0.791892, 7/40 = 0.175;
- sampling 12/13 and 1/13.

Evidence: http://localhost:4798/learn/topic/conditional-random-fields-crf (dist-review11). The Edge profile has `default_font_size` 32, and computed `html` is 32px at all three widths. Scripts and outputs are in `scratchpad/review/cml17/` (`crf/`); the tools are as in the AutoML record, plus `hscroll.cjs` and `mathshot.cjs`.
- **Console:** no console errors.
- **Comma check:** `find-jsx-comma-text.mjs` on the topic and the three Crf component files reports nothing.
- **Not counted (shared follow-ups):** NeuralTable, MathBlock panning at 390, the LessonTable threshold and code-filename headers.

## Material findings
1. [E] Figure and lab text ignores the reader's text size. `crf.css` sets fixed pixel sizes on every figure and lab:
   - labels and buttons 14px;
   - `.crf-chain-head` 12px, and 11px under the narrow breakpoint;
   - `.crf-factor` and `.crf-tag` 12px;
   - bar rows 13px;
   - token lists 13px;
   - errors 13px.

   **Effect:** with the 32px default font, body prose renders at 23–32px while the factor chain, path bars, message figure, count bars, BIO figure, real-error list and both labs' controls render at 11–14px. That is about 40% of the surrounding text; `minfont3` gives 11.0px "Observed word" at 390. The lab's preset buttons, field labels and legend are in this tiny type. Evidence: `trellis-lab-1280-fixed-px-controls.png` here.

   Fix: size these in em/rem like the rest of the reader.
2. [E] Clipped text and run-ons.
   - **Clipped:** at 390 and 768 the unbreakable sentence ID `weblog-blogspot.com_nominations_20041117172713_ENG_…` in the data-provenance panel runs past the viewport. The body has `overflow-x: hidden`, so the text is cut rather than scrollable (`textclip`: right edge 1090 at 390, 1115 at 768). The practice ending's "sums/maxima/marginals," is cut at 395 on the 390 layout.
   - **Run-ons:** the factor-chain figure prints `e1(y)`…`e5(y)` and `y1`…`y5` as plain letter+digit runs, rather than e₁(y) and y₁.
   - **Mid-word breaks:** `.crf-tag` uses `overflow-wrap: anywhere`, which permits mid-word breaks.

   Fix: break or shorten the ID (show the sentence text, keep the ID in the downloadable file). Use subscripts. Remove `anywhere`.
3. [E] Strokes cross labels. In the lab trellis (the page's only SVG), every edge line runs through the node letters A and B, at default and under each "Trace" state (`labelcheck-fill`: 20 distinct stroke-through cases at 390 and 1280).

   Fix: end the edges at the node circles.
4. [D] Practice answers are reachable in a lab, and the labs carry their own answer reveals.
   - **Practice 1:** input [2,3], [2,2] and pair [[2,1],[1,2]] are all inside the trellis lab's range [0.125, 16]. The lab then prints the four masses, Z = 30, the best path BB and the first-label grouping 0.4 directly.
   - **Practice 3:** the forward-sum and largest-mass comparison is the lab's always-visible table "Incoming masses: summation and maximization".
   - **Practice 2:** its second half (doubling BA to 12/36) is reachable by setting B→A to 2.
   - **Answer reveals in the labs:** "Independent transfer: reverse the disagreement … One construction, after trying" (trellis lab) and "Independent transfer: restore a 50–50 outcome … Reveal the relation: 0.25a = 0.75b, so a = 3b" (label-bias lab). These are practice tasks with answer reveals inside the investigations.

   Fix: move those tasks to practice with hints and solutions, and give practice 1–3 operands the lab cannot hold. For example, three labels, or a three-position chain.
5. [C] Card chrome and tall text outlines stand in for drawings.
   - **Frames:** all figures and both labs are bordered panels with a dark green-black background (`.crf-figure, .crf-lab { border; background: #0b100e }`). The labs carry h3 titles ("Investigate: …") and preset rows (5 and 3 buttons). `scan16` counts 2 lab frames, 4 figure frames and 1 intuition frame.
   - **Text standing in for drawings:**
     - the message figure is a row of text ("prefix α: 3 → (A) ← suffix β: 9") plus a key/value list;
     - the BIO figure is a list of "× forbidden / → allowed" text rows;
     - the neural figure is text boxes;
     - the label-bias lab draws no paths at all, only text formulas and bars.
   - **Distance:** 36 of 38 controls have no drawing within a screen at 390 (`ctrlnear`; the label-bias lab, real-error browser and BIO figure have 0 SVGs).

   Fix: draw the objects (see gaps), drop the chrome, and keep one to three controls under each drawing.
6. [B] Author, process and revision language reaches learners.
   - **Banned words attached to runs, outputs or data:**
     - "**Recorded** output from the tested CPU environment" (bridge output);
     - "**Recorded** outputs of the downloadable program" (real-error caption);
     - "This bridge fits a small invented **fixture**" and "checks CRFsuite inference on a small invented **fixture**";
     - "The complete program was **executed** with Python 3.12.14…" and "Our **executed** comparison";
     - "The **original** chain development noun recall is 52/72";
     - "Reproducing the **original** baseline";
     - "**Original** annotation and data provenance" (panel heading) and "Original UPOS";
     - "**Original** factor-4 model" and "regains its original probability";
     - "For an **original** teaching scenario";
     - "On the **supplied** development split".
   - **About how the lesson was made:** "The documentation was **inspected**"; "The explanatory page and code were reviewed; its neural program was not run for this lesson" (PyTorch resource).

   Fix: describe the subject: "the program prints", "a small three-sentence example", "the chain model's development noun recall", "the starting factor-4 model", "the EWT labels".
7. [B] Internal IDs reach learners.
   - **File names:** `conditional-random-fields-crf-example-05.sh` in the file index.
   - **Sentence IDs:** the real-error browser's only selector is a list of 40 raw EWT sentence IDs (`weblog-blogspot.com_marketview_20040611132900_ENG_…-0002`), with no sentence text in the options.

   Fix: name the file by its content, and label the options with the sentence text (keeping the ID in provenance).
8. [C] Olive/green is painted in the topic.
   - **Painted marks:**
     - pressed buttons use background rgb(47,50,32) (`#2f3220`, olive);
     - bar tracks use rgb(28,39,32) (19 tracks);
     - the selected path row uses `#192017`;
     - borders use the olive-grey `#69745d` (buttons), `#748779` (factors) and `#637367` (inputs);
     - panels use `#0b100e`.
   - **Trellis:** its unselected node rings stroke rgb(184,191,171).

   Fix: use the neutral charcoal and the section's declared hues.
9. [E] "The right-hand strip is one legal labeling" (factor chain caption) is wrong at 390, where the labels drop below each node rather than forming a strip to the right.

## Diagram and illustration gaps
1. **HMM against linear-chain CRF**, the canonical figure for this topic (Sutton–McCallum's directed HMM beside the undirected chain). Absent. Proposed drawing:
   - two aligned chains over the same five words;
   - the HMM with arrows y→y and y→x;
   - the CRF with undirected label edges and x as an observed, unmodelled input feeding every factor;
   - labels: "models p(x, y)" and "models p(y | x)".
   Place it in §1 beside the factor chain.
2. **Forward and backward messages on the trellis** — a text line and a key/value list. Proposed drawing:
   - the two-position trellis with α values written in the left column and β values in the right;
   - the cut at position 1 drawn as a vertical line;
   - each node's α·β product and the shared Z = 30.
3. **Label bias** — the lab has formulas and bars only. Proposed drawing:
   - the branching MEMM graph: start → A, start → B, each with one exit;
   - the local denominators boxed per branch;
   - the same graph with one shared Z box, path masses .005 and .5 on the edges.
   The lab's controls (p, later factors) sit directly under it.
4. **BIO legality** — a text list. Proposed drawing:
   - a label-transition graph over O, B-PER, I-PER, B-ORG and I-ORG, with allowed edges solid and forbidden edges absent or struck;
   - START with its masked I-* edges;
   - one legal and one illegal path traced on it.
5. **The real tagger's decisions** — a token list. Proposed drawing:
   - a three-row (NOUN/VERB/OTHER) trellis over one development sentence;
   - the independent model's choices as isolated marks and the chain's Viterbi path as a connected line;
   - gold labels underneath, and the changed tokens marked.
6. **A neural encoder feeding CRF scores** — text boxes. Proposed drawing:
   - token vectors → encoder → per-token score columns (the emission grid) → CRF layer with the transition matrix as a 3×3 grid;
   - the training (log Z) and decoding (Viterbi) branches separated.

## Minor findings
1. The page's `scrollWidth` is 1090 at 390 and 1115 at 768, but the page cannot scroll (`scrollX` stays 0) because body overflow is hidden. The excess comes from the hidden MathML of the α recurrence display, so it belongs to the MathBlock follow-up. The only visible clipping it causes is finding 2.
2. The CRFsuite bridge programme sits behind a "Read the complete … bridge" disclosure ("Loading program…" until opened). Instructional code should be visible.
3. The first-pass route promises "practices 1–4" but practice 5 is the only real-data task. It is fine as a project, though its hint gives the baseline's noun/verb recall.

## Verified clean
- No console errors; no raw `_`/`^`/TeX in rendered prose; no literal `undefined`/`NaN`/`null` in lab states (`labelcheck-fill`: 69 states in the trellis lab, all states in the label-bias lab).
- All recomputed numbers agree with the page, programme output and solutions.
- The conditions on convexity, legality masks in the partition function, decision-loss distinctions and label bias are stated correctly.

## Corrections

Fixer, 2026-12-02. Reading-flow rework to the level of the recently closed Classical ML topics (models: DBSCAN and bias–variance).

**Files**
- Changed: `src/learn/data/topics/conditional-random-fields-crf.jsx`, `src/learn/components/lesson-labs/CrfFigures.jsx`, `CrfLabs.jsx`, `CrfIntuition.jsx`, `crf.css`, `public/learn-assets/crf/data-provenance.md`.
- New: `src/learn/components/lesson-labs/CrfShared.jsx` (drawing kit, wrapping table, controls) and `src/learn/data/crf-independent-dev.json` (the independent model's development labels).
- Removed: `crf-intuition.css`, now folded into `crf.css`.
- Not edited: `crf-models.js`, `crf-data.json`, `crf-examples.js`, `crf-mechanism-program.js`, `crf_example.py`, `crfsuite-bridge.py`. The bridge cannot run here because sklearn-crfsuite is not installed, so its source and printed output are untouched.

**How it was checked**
- Production build `dist-fix-crf` on port 7028, using an Edge profile whose default font is 32 px. Computed `html` is 32 px at 390, 768 and 1280.
- Scripts are in the fixer's scratch folder `crf-fix/`: `labelcheck.cjs`, `tsnecheck.cjs`, `ctrldiffg.cjs`, `ctrlgap2.cjs`, `textclip.cjs`, `selects.cjs`, `minfont.cjs` and `textscan.cjs`.
- Evidence kept here: `practice-leak-check.cjs`, `independent-dev-labels.py`, and three screenshots (`fix-*.png`).
- The server is stopped, port 7028 is free and the dist folder is deleted.

### Material findings
1. **Fixed-pixel text (E).**
   - `crf.css` is rewritten in rem/em, and every drawing is laid out in CSS pixels at its measured width.
   - Labels are max(13 px, min(0.75 rem, width/24)). Subscripts are max(12 px, 0.78 × label).
   - Controls, keys, readouts and tables inherit the reader's size.
   - `minfont` at 390/32: every drawing's smallest label is 14.6 px, except the subscripts (12.0 px). No text is under 12 px.
2. **Clipped text and run-ons (E).**
   - The sentence ID now breaks only at `_`, `.` and `-` (`<wbr>`), inside a provenance line under the drawing.
   - "sums/maxima/marginals" is now "sums, maxima and marginals".
   - The factor chain is redrawn, so e₁…e₅, y₁…y₅ and x₁…x₅ are real SVG subscripts. `overflow-wrap: anywhere` is gone from tags.
   - `textclip`, with every `details` open: 0 clipped words at 390, 768 and 1280, outside the visually hidden lab titles of the shared wrapper. `scrollWidth` equals the viewport at all three widths.
   - `textscan`: no letter–digit run-ons in prose. The only hits are KaTeX's own `log 4` spacing and code identifiers.
3. **Strokes through labels (E).**
   - Every trellis edge is trimmed to the node rims. Pair-factor labels sit in the clear wedges between edges.
   - The α/β cut line is drawn in three segments that stop at the nodes.
   - Every label has a dark halo.
   - `labelcheck` (the `labelcheck-fill` checker, which also tests fills over labels) found 0 issues over all 40 SVGs and all lab states at 390, 768 and 1280. The trellis lab had 37 states, the count figure 5, the label-bias lab 142, the real-tagger figure 41 (every sentence) and the partial-label lab 22.
   - The lab states are a grid: every select or choice × each slider at 0, ¼, ½, ¾ and 1, plus typed extremes and reset.
   - The independent `tsne/labelcheck` checker also found 0 issues at 390 and 1280.
4. **Practice leaks and answer reveals (D).**
   - Both "Independent transfer … reveal" blocks are removed. No lab has presets, drafts or reveals.
   - Practices 1–3 now use a three-position chain the two-position labs cannot hold:
     - inputs [1,2], [3,1], [1,2] and pairs [[2,1],[1,3]];
     - masses 12, 12, 1, 6, 12, 12, 6, 36 and Z = 97;
     - best path BBB against independent BAB, which absorbs the removed "reverse the disagreement" task;
     - B→A expected count 31/97 and derivative 66/97, then Z = 128 and 24/128;
     - Viterbi [12, 36] against forward (12, 7) and (31, 66).
   - The label-bias transfer is now practice 4, with three branches (0.2, 0.3, 0.5; compatibilities 3, 2, 1): 6/17, 6/17, 5/17, and C wins only above 1.2. The two-branch lab cannot set it up.
   - The information-contract task is now practice 5 and the real-data project practice 6. All numbers were recomputed by enumeration with Python -B.
   - `practice-leak-check.cjs` searches all learner text outside practice (SVG text, aria-labels and opened details included) and 165 grid states of the three labs for every setup phrase and answer. It reports `leaks: []`. A coincidental digit run "0.0128" in a lab state was excluded by matching "=128".
5. **Card chrome and text standing in for drawings (C).**
   - All frames, fills, h3 lab titles and preset rows are gone. Labs use the shared inline `Investigation` wrapper, with a lead question in the prose before each lab.
   - Each lab reads key → drawing → 1–3 controls → live readout → table.
   - Every topic table uses the wrapping `Table`, which turns into labelled cards when a table does not fit.
   - All figures are now real SVG drawings (see the diagram gaps).
   - `ctrldiffg` operated every control and diffed the drawing markup: 0 of 20 controls are over one screen and none changes nothing. The largest distances are 682 px at 390 and 433 px at 1280.
   - `ctrlgap2`, from drawing top to controls: at most 579 px at 390 and 657 px at 1280.
6. **Process language (B).**
   - Removed or rewritten: "Recorded output…" (the shared `MechanismProgram` is no longer used; the topic prints "The program prints:" over the unchanged output), "invented fixture", "executed", "original…", "supplied", "inspected" and "reviewed; … not run".
   - Plain subject uses of earlier, retain, new and unchanged were also reworded, including three H3s. H2 anchors are unchanged.
   - `data-provenance.md` is rewritten for learners: no author probe, no internal files, and the missing spaces fixed.
   - `textscan` of the rendered text (details, SVG text and aria-labels) finds none of the listed words.
7. **Internal IDs (B).**
   - The shell block is now `run-crfsuite-bridge.sh`, and the bridge output is `crfsuite-bridge-output.txt`.
   - The sentence selector labels options with the sentence's opening words ("1. From the AP …"). The ID stays in the provenance line.
   - `selects`: all 44 options fit their select at 390, 768 and 1280.
8. **Olive and green (C).** All `#0b100e`, `#2f3220`, `#1c2720`, `#192017`, `#69745d`, `#748779` and `#637367` are gone. The colour roles are declared in `CrfShared.jsx`, using the vocabulary's blue, violet, rose, cyan and peach, with amber for focus.
9. **"Right-hand strip" (E).** The figure is replaced. Its tags now sit above the label nodes, and the prose says "above the circles".

### Diagram gaps
1. **HMM beside CRF.** Two stacked panels over "Maya Chen joined Cedar Labs":
   - the HMM has y→y and y→x arrows and is labelled "models p(x, y)";
   - the CRF has undirected label edges through violet pair-factor squares, peach input-factor squares e₁…e₅ feeding one observed band, and the BIO tags above;
   - it is labelled "models p(y | x)" and "x observed · not modelled".

   It replaces the old factor chain in §1 and is followed by a walkthrough.
2. **Forward/backward messages.** The worked trellis has α and β beside every node, the cut at t = 1 as a dashed amber line, and the products under each column (27 + 3 and 4 + 26, each summing to Z = 30). It now comes before its walkthrough.
3. **Label bias.** The lab draws the branching graph twice:
   - local normalization, with a dashed private denominator box per branch ("0.01 ÷ 0.01", "exit 1 · path 0.5");
   - global normalization, with one shared box "÷ Z = 0.505" and path masses on the edges.

   Its controls (p and the two later compatibilities, on log sliders) sit directly under it.
4. **BIO legality.** A trellis over three words shows every allowed transition, with forbidden ones absent. It shows the start node's masked I-* edges (rose, with stroked crosses), the legal path B-PER → I-PER → O in amber, and the illegal path O → I-ORG → O with a cross on its forbidden step. The one-token mask table follows.
   - A label-transition graph would need 22 crossing edges, so the time-unrolled form was chosen.
5. **The real tagger's decisions.** A vertical three-column (NOUN/VERB/OTHER) trellis over each of the 40 development sentences shows:
   - the chain's Viterbi path as a connected amber line;
   - the independent model's choices as blue rings;
   - gold labels as light squares;
   - chain errors as stroked crosses;
   - changed tokens in bold amber;
   - chain marginals as bars in each cell.

   The independent labels come from rerunning the lesson's own `crf_example.py` here (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2). The run reproduces the program's exact printed output, every stored chain prediction and marginal, and 269/341. The script is `independent-dev-labels.py`.

   The walkthrough points out that "AP" is decoded NOUN although OTHER has the larger marginal (0.4452 against 0.4164).
6. **Neural encoder feeding the CRF.** Top to bottom: tokens → encoder (B, T, H) → per-token score columns (B, T, K) beside the 3×3 transition matrix A → CRF → separate training (log Z − s(gold)) and prediction (Viterbi) boxes, with dashed amber gradient paths back to A and the encoder.

The deeper-branch figures are also drawn:
- the second-order sliding window;
- the backward-sampling tree, with the exact 3/30, 1/30, 24/30 and 2/30;
- the partial-label lab, now a trellis with compatible paths in amber over path bars, controlled by three choice buttons and the A→B slider.

### Minor findings
1. **The MathML overflow.** It belongs to the shared MathBlock follow-up and is not touched. No visible clipping remains.
2. **Bridge code loading.** The bridge source now renders through `RemoteCodeBlock` with no "Read the complete…" disclosure title. It still loads lazily, 600 px before it scrolls into view; that is a shared component, and the code is visible once near.
3. **First-pass route and practice 6.** The route now says practices 1–5, with practice 6 as the project. The baseline recalls (52/72 and 31/53, recomputed from the stored predictions) moved from the hint to the solution.

### Still open
- `scripts/verify-live-exploration-classical-late.cjs` (shared, historical) still looks for the removed `data-crf-lab="trellis"` and `.crf-result`. It is not edited, because it belongs to another owner.
- `scripts/verify-crf-models.mjs` was not rerun, because it overwrites `docs/teaching/evidence/crf-models.json`. `crf-models.js` is not edited.

## Closure

Closure reviewer, 2026-12-02 (independent; did not write the fixes). Verdict: **ACCEPT**. All nine material findings, all six diagram gaps and the three minor findings are closed or carry an acceptable recorded reason.

**Server and freshness.** http://localhost:4794/learn/topic/conditional-random-fields-crf (dist-review42, build started 06:01:20). The newest topic source is `conditional-random-fields-crf.jsx` at 05:58:17; every other changed file is older. Edge persistent profile with `default_font_size` 32; computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/closure/crf/`.

**Numbers (Python -B, `nums.py`).**
- Practice 1: path masses 12, 12, 1, 6, 12, 12, 6, 36 and Z = 97. The best path is BBB at 36/97, the independent choice is BAB, p(y₂ = A) = 48/97 and both outer marginals of B are 66/97.
- Practice 2: E[B→A] = 31/97 and the derivative is 66/97. After doubling, Z = 128 and the gold BAB goes from 12/97 to 24/128 = 0.1875.
- Practice 3: α₂ = (12, 7), α₃ = (31, 66) and Viterbi (12, 36). The dropped masses 19 and 30 are correct.
- Practice 4: 6/17, 6/17 and 5/17 with Z = 1.7. C is the single most probable path for c > 6/5 = 1.2.
- Messages figure: α₁ = (3, 1), β₁ = (9, 3), α₂ = (4, 26) and β₂ = (1, 1). The column products are 27 + 3 and 4 + 26, both equal to Z = 30.
- Real-tagger walkthrough: on "AP", OTHER has marginal 0.4452 against NOUN's 0.4164, and the chain decodes NOUN. Sentence 1 has chain 6/7 and independent 4/7, matching the stored marginals and predictions.

**Independent-model labels.** I reran the fixer's generator (`independent-dev-labels.py`) unchanged, except that its output path pointed to scratch (`gen-copy.py`, Python 3.12.8, about 18 s). The run:
- asserts that the program's stdout equals the stored `crf-data.json` stdout;
- checks every chain prediction and marginal, and the 269/341 count;
- printed 40 sentences, 269 correct and 25 sentences where the models differ.

`indep-rerun.json` is byte-identical to `src/learn/data/crf-independent-dev.json`. These files are unmodified in git: `crf-data.json`, `crf_example.py`, `crfsuite-bridge.py`, `crf-examples.js` and `crf-models.js`. The shown outputs are therefore the unchanged real-run outputs.

**Practice leaks.** I read `practice-leak-check.cjs` critically:
- Its needles are literal strings, and its lab selector does match the three `section.lesson-lab` labs: it drove 165 states, and `leaks: []` on 4794 (`leakcheck.out`).
- I added a wider regex search of all text outside practice (details open, SVG text, aria-labels; `body-1280.txt`). The search covered 97, 128, /17, 1.2, BAB/BBB/AAA, "three-position", 0.2/0.3, 48/66/31, (12, 7), (12, 36), L2/λ and log 2. The only hits are unrelated: the Z = 30 log value, confusion-matrix counts, selector numbering and the general λ objective.
- Reachability: the trellis and count labs are two-position, and the label-bias lab has two branches with p₁ + p₂ = 1. No lab state can hold the three-position chain or the three-branch model.
- Practice 5's ingredients are taught in the body (causal windows, and `all_possible_transitions` not being a mask). The task combines them as a transfer task, which is acceptable.
- Practice 6's 12/40 baseline is the programme's own printed output, used as a reference.
- Every hint and solution was read; none has a "Practice N" preset or a graded gate.

**Rendering checks.**
- **Overflow:** `probe.cjs` at 390, 768 and 1280 finds page `scrollWidth` equal to the viewport, no SVG, table or figure past the viewport and no console errors. The only sideways scrollers are KaTeX displays and `pre` blocks (the shared follow-up). The run found no raw TeX outside code, no undefined/NaN/null/Infinity, no banned process words and no internal IDs.
- **Left/right wording:** the only hits are "Read the drawing from left to right", where the trellis stays horizontal at 390, the "left, right" code key, and plain meanings.
- **Label sizes:** the smallest SVG label at 390 is 14.58 px, and 24 px at 768 and 1280. HTML text under 12 px exists only in the visually hidden lab eyebrows.
- **Label strokes and fills:** `labelcheck-fill` (390 and 1280) and the t-SNE `labelcheck` (768) checked 40 SVGs and 201 texts. Lab states: trellis 22, count 7, label bias 31, real tagger 43, partial labels 16. 0 issues.
- **Grid sweep:** `grid.cjs` drives every choice or select option × each slider at 0, ¼, ½, ¾ and 1 as a full grid. It covered 209 states at each of 390 and 1280 with 0 label issues and 0 literals.
- **Clipped text:** `textclip` with every `details` open finds only the visually hidden lab kicker and title of the shared Investigation wrapper.
- **Select options:** `selects` reports 44 of 44 options fitting at all three widths and no run-ons.
- **Control distance:** `ctrl2` covered 5 controlled figures and labs, 20 controls. None is over one screen and none changes nothing. The worst is 682 px at 390 (label-bias Reset, below an 844 px screen) and 433 px at 768 and 1280, confirming the fixer's figure.
- **Comma check:** `find-jsx-comma-text.mjs` on the topic and the four Crf component files reports nothing.
- **Colours:** no green or olive. The topic tokens are neutral greys, amber, blue, violet, rose, cyan and peach; `#6b5a3a` and `#26221a` are warm amber-browns.

**Drawings looked at (screenshots in `shots-390/`, `shots-768/` and `shots-1280/`, with zooms `trellis390-zoom.png`, `bio390-zoom.png`, `bias390-zoom.png` and `real390-zoom.png`).**
- **HMM/CRF pair:** stacked, with real subscripts.
- **Trellis:** pair-factor labels sit in clear wedges and edges stop at the node rims.
- **Messages figure:** the α/β beside the nodes and the column sums are legible at 390.
- **Label-bias branches:** no line passes through the box texts.
- **Real-tagger trellis:** rings, squares, crosses and bars are distinct.
- **Neural pipeline:** fits at 390.

**BIO trellis.** The unrolled form is adequate. It is the object Viterbi and the normalizer run on, and it shows:
- the START mask as crossed rose edges;
- one legal path (amber);
- one illegal path, with a cross on its forbidden O → I-ORG step.

A full transition graph would add little beyond this. Non-blocking observation: at 390 the 19-edge-per-step mesh is dense, so the *absence* of individual forbidden edges is hard to read off. The traced illegal step and the mask table carry that point.

**Known, not counted.** `scripts/verify-live-exploration-classical-late.cjs` still targets the removed selectors (a shared follow-up). The KaTeX/`pre` sideways scrolling and the lazy `RemoteCodeBlock` loading belong to shared components.

Remaining items: none.
