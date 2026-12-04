# Hidden Markov Models — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/hidden-markov-models-hmm.jsx`;
- `src/learn/components/lesson-labs/HmmLabs.jsx`, `HmmFigures.jsx`, `HmmShared.jsx`, `hmm-labs.css`;
- `src/learn/data/hmm-models.js`, `hmm-data.js`, `hmm-examples.js`.

Reviewer: independent.
Verdict: material improvements

The ledger records revision 3 with both phases complete under the older concept-intuition standard (record `docs/teaching/concept-intuition/hidden-markov-models-hmm/review.md`). `scope.json` marks it `implementation-stale`. The handoff's restart map has no entry for this topic. Its content packet in `docs/teaching/drafts/hidden-markov-models-hmm/` was consumed by that implementation; there is no unreleased design folder.

The page has 13 sections, 9 numbered figures plus 6 lab drawings (37 SVGs), 6 investigations, 7 displayed programmes and excerpts, and 10 practice tasks. The mathematics is sound and the canonical pictures are present:
- the state graph and unrolled chain;
- forward and Viterbi trellises;
- filtered and smoothed belief bars;
- the constrained three-state graph;
- the expected-count flow and EM history;
- duration bars;
- profile and factorial HMM sketches.

The failures are presentation, process language, practice leaks and graded tasks inside the labs.

Numbers I recomputed with Python -B agree:
- α columns (0.06, 0.24), (0.0552, 0.0486), (0.005808, 0.027432), (0.0075192, 0.00182016) and P(o) = 0.00933936;
- filtered rows 0.2 / 0.531792 / 0.174729 / 0.805109 and smoothed rows 0.194943 / 0.433828 / 0.236316 / 0.805109;
- β₂ = 0.38 / 0.26;
- Viterbi path Sunny→Sunny→Sunny→Rainy, joint 0.0031104, posterior 0.333042;
- forecast after Walk [0.46, 0.54], next report (0.37, 0.346, 0.284), collapsed Shop 0.3;
- durations 3.333 / 20, and P(D = 3) at a = 0.8 = 0.128.

Evidence: http://localhost:4798/learn/topic/hidden-markov-models-hmm (dist-review11). The Edge profile has `default_font_size` 32, and computed `html` is 32px at all three widths. Scripts and outputs are in `scratchpad/review/cml17/` (`hmm/`); the tools are as in the AutoML record.
- **Console:** no console errors.
- **Comma check:** `find-jsx-comma-text.mjs` on the topic and the three Hmm component files reports nothing.
- **Not counted (shared follow-ups):** NeuralTable, MathBlock panning at 390, the LessonTable threshold and code-filename headers.

## Material findings
1. [E] At 390 every drawing scrolls sideways, and the page overflows.
   - **Drawings:** all 14 `hmm-diagram` drawings are 420 px wide inside a 348/319 px box. They carry the caption "Drag the drawing sideways to see the rest of it". This covers the state graph, unrolled chain, forward trellis, beliefs, Viterbi trellis, constrained graph, count flows, duration bars, and the profile and factorial sketches. Evidence: `figure1-390-drag-sideways.png` here.
   - **Page:** `scrollWidth` 394 against 390.
   - **Tables:** at 768 and 1280, 18–20 `hmm-table-scroll` tables scroll sideways (for example the tagging table 1369 in 692, the log-space table 1114 in 745).
   - **Header clipping:** at 390 the stacked tables break header words mid-word ("Rain|y", "Sunn|y"), and `textclip` finds 60 header words clipped by `THEAD`.

   Fix: recompose the drawings for the narrow column (fewer time steps per row, or stacked rows). Reduce the tables' columns so that nothing scrolls. Keep words unbroken.
2. [E] Drawing labels are below 12 px.
   - **390:** seven figures go down to 10.0 px; between 13 and 24 labels per figure are under 12 px (state graph, trellises, constrained graph, count flow, profile HMM).
   - **768:** the same seven figures are still at 11.0 px (`minfont3`).
   - **Stroke through labels:** the state graph's node circles stroke through `start 0.6` and `start 0.4` at both 390 and 1280 (`labelcheck-fill`).

   Fix: enlarge the labels and move the start probabilities outside the circles.
3. [D/C] The labs contain graded tasks: "Construct it yourself … Submit this attempt — Nothing is checked until you submit: the task starts unsolved". They appear in the evidence lab, the legal-path lab, the boundary lab, and the real-tagging lab ("Check both positions … Both are checked against the recorded per-token outcomes").
   - **The skill's rule:** these are commitment/grading gates, and the skill forbids them "even optionally".
   - **Model locking:** the evidence lab also locks the model while the task is open ("Unlock the model").

   Fix: remove the construction tasks and their submit/check buttons. If the task is worth keeping, move it to practice with a hint and solution.
4. [D] Practice answers are on the page or reachable in a lab.

   | Task | Where the answer already is |
   | --- | --- |
   | 1 | §3: "collapsing the belief to Sunny first would give a Shop probability of 0.3 instead of 0.346" |
   | 2 | §5 paragraph computes exactly this predecessor comparison with the same scores |
   | 3 | The evidence lab's preset "Correct the final report to Walk" and its always-visible table "What changes when only the final report changes, from Clean to Walk" (filtered 0.531792 both, smoothed 0.433828 → 0.397624); the solution points there |
   | 4 | §5 and figure 5 give A→A = 0, the Viterbi path and both expected counts |
   | 5 | The boundary lab builds lengths 4, 1, 3 and reads the totals; the solution says "Build all three … and read the totals off" |
   | 6 | §7 "If every state assigns zero probability to an observed symbol … Neither scaling nor log-space should convert it" |
   | 7 | The duration lab's preset "a = 0.8" and its table row captioned "the value practice 7 asks for": 5, 0.128, 0.2 |
   | 9 | §8 "repairs 10 token decisions and breaks 6, for a net gain of 4", and the Checkpoint answer gives the tie band and the selection caveat |
   | 10 | §9 dwell means 3.333 and 20 at a = 0.7 and 0.95 |

   Only practice 8 (diagnose a decreasing EM curve) needs transfer.

   Fix: give each task changed operands and context (another report sequence, other recording lengths, another target mean duration, a different tagged sentence). Remove the practice-labelled lab row and the presets that load a task.
5. [B] Author, process and revision language reaches learners.
   - **About how the lesson was made:**
     - "**The content phase could not execute it**, because the dependency was unavailable; this implementation installed it in an isolated environment and ran it … other lessons' **recorded** outputs depend on the exact versions there" (§7);
     - "That file is the reference this page is checked against: every number above and below was recomputed independently and matched against it";
     - the callout title "One version-specific trap, now **executed** rather than asserted";
     - the hmmlearn programme's docstring "No stdout or native results from this file are claimed until it is **executed**";
     - "the draft fetched during authoring" and "were checked during authoring; the video was not watched and the spreadsheet was not executed" (resources).
   - **Banned words attached to outputs or data:**
     - the output caption "**Recorded** exact mechanisms, four EM fits…";
     - "These are **recorded** results read from saved predictions";
     - "Two independent two-step sessions were **recorded**";
     - "**the supplied** sequence data" (×2);
     - "**original** Rainy row", "original model", "filtered Rainy, original" (lab tables);
     - "the story is an **original** teaching construction";
     - "**drafted** a", "the drafted recording", "the drafted prior" (lab readouts);
     - "**historical** model guide".

   Fix: describe the subject: "the program prints…", "the given data", "the starting Rainy row", "current a", "the model guide".
6. [B] Internal IDs reach learners.
   - **File names:** `hidden-markov-models-hmm-example-03.py` through `-07.sh` as code-block names and in the file index.
   - **Readouts:** "applied path / draft path" state strips in the labs.
   - **Numbering:** "figure 7" / "figure 9" cross-references to numbered figure banners ("Figure 1 — …").

   Fix: name the files by content. Drop the draft/applied strips. Refer to figures by what they show.
7. [C] Every lab is a bordered card with an h3 title, a header Reset button and a preset wall.
   - **Preset walls:** 4 path presets; 6 report presets plus add/remove; 2 priors plus 2 selections; 4 recording presets plus 4 add/remove; 5 duration presets. Each lab also has "Use current values as comparison baseline".
   - **Frames:** `scan16` counts 6 investigation frames, 18 `hmm-panel` frames and 1 row editor.
   - **Figures:** they carry bold "Figure N —" banners, and there is a Callout box.
   - **Labs with no drawing:** three labs draw nothing at all and change only tables — the path-product, boundary and real-tagging labs (`ctrlnear`: 0 SVGs).
   - **Distance:** 61 of 76 controls are more than a screen from any drawing at 390 (the evidence lab's controls up to 12,662 px), and 54 of 76 at 1280.

   Fix: drop the chrome. Draw each lab's object (see gaps 1–3) with its one to three controls directly beneath it.
8. [C] Green/sage is painted in the topic.
   - **Painted marks:** the trellis edges `path.hmm-edge.is-carrying` stroke rgb(142,185,165) (44 edges); the filtered bars `rect.hmm-bar.is-filtered` fill the same sage (8); table header backgrounds rgb(31,42,38) (17); the tag-hit text rgb(169,216,191); the mint heading text rgb(208,221,213) (237 elements); the unknown-token border.

   Fix: use the section's declared hues.
9. [E] "The graph on the left is a conditional factorisation" (figure 1) and "as the right-hand drawing above sketches" (§10) are wrong at 390, where the panels stack.

## Diagram and illustration gaps
1. **One complete story through the model** — the path-product lab is a radio form and a factor table. Proposed drawing:
   - the unrolled chain of figure 1, with the chosen path's four state nodes highlighted;
   - each start, emission and transition edge labelled with its factor;
   - the running product written under each time;
   - radio choices replaced by clicking a state at each time.
2. **Recording boundaries** — the boundary lab is buttons and tables only. Proposed drawing:
   - two short chains drawn side by side with a visible gap where the boundary is;
   - the joined version with an extra dashed transition across the gap, labelled with its invented expected count;
   - event totals (starts / emissions / transitions) under each.
3. **The real tagging decision** — the tagging lab is a token table. Proposed drawing:
   - a three-row (Noun/Verb/Other) trellis over the selected sentence;
   - the lexical choices as isolated dots and the Viterbi path as a connected line;
   - repaired and broken tokens marked, and unknown-word columns shaded.
4. **The backward message** — β is only formulas and a belief bar chart. Proposed drawing:
   - the forward trellis with β values flowing right to left;
   - α and β meeting at time 1 (0.0552 × β₁ …) to give γ;
   - the "do not count the current emission twice" point marked.
5. **Gaussian emissions** — prose only. Proposed drawing:
   - two state densities (σ = 1 m and σ = 2 m) on one axis;
   - a reading at 0 with the density ratio 2 : 1 and posterior 2/3;
   - the same picture relabelled in centimetres to show the ratio unchanged.
6. **Factorial shared evidence** — a table inside a figure. Proposed drawing:
   - two device nodes feeding one meter node;
   - the four on/off configurations as cells, with the two excluded by "meter = 1" struck out;
   - posterior masses 1/2 and 1/2 written in.

## Minor findings
1. Literal `null` and `undefined` in lab text are intended words ("a useful exact null"; "the answer is undefined, not 1" at a = 0), not rendering faults.
2. EWT sentence IDs such as `weblog-blogspot.com_alaindewitt_…` appear in the provenance note. They are source identifiers, not internal IDs, but they are noise for a learner.
3. The intro paragraph ("You will multiply one complete story … join the two most probable states …") duplicates the first-pass route and the §1 opening.

## Verified clean
- No console errors; `labelcheck-fill` swept every lab state at 390 and 1280 with no further strokes, fills or overlaps.
- No raw `_`/`^`/TeX in rendered text outside code.
- No letter/digit or letter/minus run-ons (`runon.py` hits are file names, hashes and floats).
- No JSX comma damage.
- Every recomputed number agrees with the page, the figures and the practice solutions.
- Forward/Viterbi/backward definitions, the ξ formula, the boundary rules for the M-step and the hmmlearn MAP-score observation are correct as stated.

## Corrections

Fixed 2026-12-02 by the topic author in improve mode, against the source named above. The rework follows the closed Classical ML references (DBSCAN; bias–variance): every drawing is laid out in CSS pixels at its measured column width with labels at max(13 px, min(0.75 rem, width/24)), a dark halo on every label, inline labs with a lead question in the prose, and tables that wrap, then become labelled cards, with bounded excerpts beyond 14 rows. Files changed: `src/learn/data/topics/hidden-markov-models-hmm.jsx`, `src/learn/components/lesson-labs/HmmShared.jsx`, `HmmFigures.jsx`, `HmmLabs.jsx`, `hmm-labs.css`. The data, model and example modules (`hmm-models.js`, `hmm-data.js`, `hmm-examples.js`) and the served programs are unchanged.

### Material findings

1. **Sideways drawings, page overflow, scrolling tables, broken headers.** The fixed 420-unit `Diagram` scroll frame and its "Drag the drawing sideways" note are gone. The trellis picks its orientation from the measured width: time runs across when every column holds its widest node with edge room, otherwise time runs down the page with the states side by side (vertical at 390/32, 768/32 and 1280/32; across at ordinary desktop text). Bars are horizontal, with the label beside the bar when the track keeps six label widths and above it otherwise. The story, boundary and tagging drawings are vertical by design. Tables are the wrap → cards → excerpt pattern with `word-break: normal` and no `nowrap`, so header words never split. Measured in Edge with a 32 px default font (`html` 32 px at every width): `scrollWidth` equals the viewport at 390, 768 and 1280; 21 drawings, none scrolls; 20 topic tables, none overflows (cards: 20 at 390, 12 at 768, 9 at 1280); no "Drag the drawing" text.
2. **Labels below 12 px; stroke through the start labels.** Smallest rendered drawing label: 14.6 px at 390, 21.7 px at 768 and 1280, in all 21 drawings. The start probabilities sit below each circle with an amber arrow into it. `labelcheck-fill` (strokes, fills, overlaps, size, outside, literals) was run as a state grid (every select combination × each slider at 0, ¼, ½, ¾, 1, plus all sixteen stories): 87 states per width, 0 issues at 390, 768 and 1280, no page errors. The page-level `labelcheck-fill` run also reports 0 after two fixes found by it (EM axis title against tick labels; factorial cell lines).
3. **Graded tasks.** All four `Construction` gates (evidence, legal path, boundary, tagging), their submit/check buttons, the model lock, the reference-label concealment toggle and the "Only now" aggregate table are removed. The construction ideas reappear as practice tasks with hints and worked solutions (3, 4, 5 and 9), on new contexts.
4. **Answered practice.** Every leaked task has a new context and new numbers, recomputed in `practice-check.py` with exact fractions: 1, a forecast after Clean then Walk (Walk next 3301/9100 ≈ 0.362747; collapsed onto Sunny 0.4); 2, an Idle/Busy machine whose Idle cell stores Idle although Busy scored higher (Viterbi Busy → Busy, 0.096); 3, Clean, Clean, Shop with the last report corrected (filtered 0.908360 both times; smoothed 0.915160 → 0.861018); 4, a different constrained graph (modes A → B with joint 0; Viterbi A → C, 0.4; expected correct 1.0 against 0.9); 5, four recordings of lengths 3, 1, 6 and 2 with a kept missing report (4 starts, 11 emissions, 8 transitions; 11 transitions when joined); 6, a structural zero in a left-to-right model against 0.02³⁰⁰ (log −1173.607); 7, an 8-minute warm-up (a = 0.875, P(D = 4) = 0.0837402, a = 0.9375 at 30 s, 0.9375² = 0.87890625 ≠ 0.875); 9, another team's 1,200-token comparison (net 23, band 1,031–1,040); 10, σ = 1 and 3 with self-transitions 0.9 and 0.6 (dwell 10 and 2.5; posterior 0.75 at 0 and 0.002442 at 4). The presets and the duration-table row captioned for practice 7 are gone. No lab reaches any task's setup: the story lab is fixed to Walk, Shop, Walk, Clean; the evidence lab edits only t = 2 and t = 3 of that recording; the legal-path lab keeps its transition matrix; the boundary lab splits the four reports once; the duration slider and its typed twin take two decimals, so 0.875 and 0.9375 are unreachable. `leak-check.cjs` searched the rendered body, every drawing description and 194 lab states. Its only hits are short numerals inside unrelated quantities (0.0945 and 0.135 inside longer per-token beliefs, 0.096 = P(D = 3) at a = 0.4 and a Sunny contribution in the forward step, 0.02 inside longer values); none carries a task's setup. An earlier draft of practice 1 (a single Shop report, answer 0.34) was replaced because 0.34 is also the collapsed Shop forecast printed in section 3.
5. **Process and revision language.** Rewritten: the hmmlearn paragraph (now how to run it and which versions produced the output), the `RunnableExample` note, both callouts (now plain prose), the resource notes, "the supplied sequence data", the "original" UPOS labels and story, "historical model guide" (now the HMMER 2.3.1 user guide), "recorded results", the lab-table "original" columns and "drafted" readouts (gone with the labs), "retained" and "unchanged" in prose, and the excerpt guidance (now topic-local strings). The rendered-prose scan for original, supplied, retained, preserved, witness, accepted, unchanged, fixture, drafted, authoring, recorded, executed, figure numbers and left/right panel words finds 0.
6. **Internal IDs.** Every code block has a learner-facing file name: `hmm-inference.py`, `hmm-scaled-filtering.py`, `hmm-expected-counts.py` and `hmm-tagging.py` for the four excerpts, and `hmmlearn-setup.sh` for the setup commands; no `hidden-markov-models-hmm-example-NN` name remains. The applied/draft strips and the sentence-ID strip are gone. Cross-references name what a figure shows.
7. **Card chrome, presets, drawingless labs, control distance.** Labs use the shared inline `Investigation` (title visually hidden; a lead question in the prose before each). Each lab reads drawing → one or two controls → live readout → tables: story (click a state per time, or Enter/Space), evidence (report at t = 2, report at t = 3), legal path (start probability of A), boundary (boundary position), duration (a), tagging (development sentence). Figures have no banners, panels or `h4` headings. Per-control distance, measured by operating each control and diffing the drawings' markup in the same lab (`ctrl.cjs`): 12 controls, all within one screen, largest 288 px at 390 and 135 px at 1280; drawing-to-control gap 19 px (0.02 screens) for every lab at 390 and 1280.
8. **Sage/green.** No green or olive remains. State identity: Rainy blue, Sunny peach; A blue, B rose, C cyan; tags Noun blue, Verb rose, Other peach. Filtered cyan, smoothed violet, β violet dashed, decoded paths and focus amber, forbidden edges grey dotted; trellis edges are neutral grey; table headers and headings use the page's neutral text.
9. **Left/right wording.** "The graph on the left" and "the right-hand drawing" are gone; figures stack in reading order and the prose names them ("the second sketch above"). "Evidence from the left and the right" now reads "from the earlier reports … the later ones", and the β caption says "back in time".

### Diagram gaps

1. **One complete story** — `PathProductLab` draws the four reports with both states at each time. The chosen story is outlined and joined in amber, and beside each row are its start or move factor, its emission factor and the running product. Clicking a state changes the story; the readout gives the joint, its rank of 16 and its share, and the sixteen-story table follows.
2. **Recording boundaries** — `BoundaryCountLab` draws the split recordings beside the joined one: the boundary gap labelled, the invented transition dashed rose and labelled "invented", each node's smoothed P(Rainy), and starts, transitions and emissions under each column. The readout gives the invented transition's expected counts by pair.
3. **The real tagging decision** — `RealTaggingLab` draws each token as a row across Noun, Verb and Other: reference square, lexical ring, the HMM Viterbi path as an amber line, repaired and broken tokens marked in the margin, unknown-word rows shaded.
4. **The backward message** — `BackwardMessageFigure`: the trellis with α and β in each node, β edges as violet dashed arrows pointing back in time, time 1 outlined, and the Shop card outlined to mark that the current report is inside α₁ only; γ₁ = 0.433828 / 0.566172 is worked beneath.
5. **Gaussian emissions** — `GaussianEmissionFigure`: the σ = 1 m and σ = 2 m densities on one axis with the reading at 0, a per-metre left axis, a per-centimetre right axis and a centimetre scale under the metre scale. The caption gives 0.398942 and 0.199471 per metre, 0.00398942 and 0.00199471 per centimetre, ratio 2 : 1 and posterior 2/3 (all in `practice-check.py`).
6. **Factorial shared evidence** — `FactorialEvidenceFigure`: two device nodes feeding the meter; the four configurations as a 2 × 2 grid with prior 1/4 each; off/off and on/on struck out ("reads 0", "reads 2"); posterior 1/2 in the other two.

### Minor findings

1. The duration readout and the §9 prose no longer print the word "undefined" ("not defined at all"; "is not defined, rather than 1"), and §7 says "a not-a-number value". The grid scan finds no literal undefined, null, NaN or Infinity in any lab state.
2. The sentence identifiers no longer appear (the ID strip is gone); the provenance note says only that the attribution file records them.
3. The introduction now states outcomes and no longer repeats the first-pass route or the §1 opening.

### Other changes

- The tagging lab no longer has a smoothing select: at the default sentence it changed nothing, and the comparison across strengths is carried by the configuration table and the tie paragraph. Both rules use the selected fit, smoothing 1.0.
- 5.153775e-53 is printed as 5.153775 × 10⁻⁵³; library calls in the hmmlearn table are set as code.
- `wordbreak.cjs` reports only line breaks at hyphens ("highest-probability", "one-time", "on-probability"), not breaks inside a word; `boxedge.cjs` reports no text crossing a box edge; `textclip` finds no clipped words outside the shared visually hidden lab titles; every select option fits its control at 390, 768 and 1280.

### Still open

- **hmmlearn docstring.** `hmmlearn-examples.py` still opens with "dependency unavailable during authoring … No stdout or native results from this file are claimed until it is executed". The program needs hmmlearn 0.3.3 in an isolated environment that is not available here; editing it would break its run provenance and the pinned SHA in `scripts/verify-hmm-examples.py`. It needs a rerun in that environment with a corrected docstring.
- **Program output line.** `hmm-experiments.py` prints "Recorded exact mechanisms, four EM fits, and four supervised tagging configurations." That is the program's genuine output (it writes `calculated-inputs.json`) and is pinned by `verify-hmm-examples.py`; left unchanged.
- **Old browser verifier.** `scripts/verify-hmm-browser.cjs` targets the removed lab markup and will no longer pass; it is outside this topic's editable files.

Evidence in this folder: `practice-check.py` (every new number), `leak-check.cjs` (practice leaks, revision words, raw text), `fix-results.json` (measurements) and three screenshots, `fix-backward-390-32px.png`, `fix-tagging-1280-32px.png` and `fix-factorial-768-32px.png`.

## Closure

Closure review 2026-12-02, by an independent reviewer who did not write the fixes. Server: http://localhost:4794/learn/topic/hidden-markov-models-hmm (dist-review46, build started 06:32:24). Every topic source file is older than the build: the topic at 06:17:13, `HmmShared.jsx` at 06:09:15, `HmmFigures.jsx`/`HmmLabs.jsx` at 05:52, the CSS at 05:10, and the data modules from 2026-09-24. Edge used a persistent profile with `default_font_size` 32, and computed `html` was 32 px at 390, 768 and 1280. A second profile at 16 px was used to see the trellis lay out across the page. Scripts and outputs are in `scratchpad/closure/hmm/`.

**Verdict: not closed. One material defect remains (below). Everything else in the record is closed, apart from five minor items.**

### What I checked

- **Practice answers, recomputed independently.** I recomputed every answer with exact fractions in `mycheck.py` (Python -B), without using `practice-check.py`. All of them agree with the solutions:
  - task 1: 3301/9100 ≈ 0.362747, filtered [0.248352, 0.751648], collapsed answer 0.4;
  - task 2: candidates into Idle 0.135 against 0.06, δ₁ = 0.0945 / 0.096, path Busy → Busy;
  - task 3: filtered 0.908360 in both cases, smoothed 0.915160 → 0.861018;
  - task 4: marginals 0.1 / 0.5 / 0.4, A→B joint 0, Viterbi A→C 0.4, expected correct 1.0 against 0.9;
  - task 5: 4 starts, 11 emissions, 8 transitions (11 joined);
  - task 6: 300 ln 0.02 = −1173.607 and log₁₀ = −509.69;
  - task 7: 0.875, 0.0837402, 0.9375, 0.87890625;
  - task 9: 1,037, band 17–26;
  - task 10: ratio 3 at x = 0, posterior 0.75; ratio 0.0024480 at x = 4, posterior 0.0024420; dwell times 10 and 2.5.

  I opened and read all ten solutions and hints.
- **Other new numbers.** The β messages in the backward figure agree: 0.0734 / 0.1088 and 0.030344 / 0.031328. So do the Gaussian figure's 0.398942 / 0.199471 per metre, 0.00398942 / 0.00199471 per centimetre and 2/3. For the boundary lab, `bcheck.py` recomputed all three cuts. The split smoothed rows, the invented-transition pair masses, the Rainy→Rainy counts (0.454617 / 0.408329 / 0.242599 against 0.506913) and the log likelihoods all match the drawing and readout. The story lab's all-Rainy product is 0.0004116.
- **Leaks.** `grid.cjs` drove every lab state at each width, 216 states per width:
  - all 16 stories by clicking, plus keyboard Enter;
  - all 16 evidence-report combinations;
  - the legal-path slider at 0, ¼, ½, ¾ and 1, then every step;
  - every boundary option and all 40 tagging sentences;
  - the duration slider at five points and every 0.01 step;
  - typed 0.875, 0.9375 and 0.8, which the slider rejects with "Use at most 2 decimal places".

  `leaks.py` searched the body (labs and practice removed), every drawing label and description, the code blocks and every lab state for each task's setup and answer. The only hits are short numerals inside unrelated quantities, plus the item in minor 1 below. No lab reaches a task's report sequence, model, recording lengths, a = 0.875 or the tagging numbers. §3's collapsed Shop forecast (0.34 against 0.346) is the worked example; task 1 asks about another sequence.
- **Gates, lock, hidden labels and presets.** There are no construction tasks, Submit/Check buttons, model lock, reference-label toggle, "Only now" table, preset buttons or baseline buttons, in the source or in the rendered page. The only buttons are four Reset buttons and the table "Show all" toggle.
- **Trellis layout.**
  - **32 px:** every trellis runs down the page at 390, 768 and 1280.
  - **16 px:** it runs across at 1280 and down at 390 and 768.

  In both layouts the α/β pairs sit inside their nodes, and the β arrows point back in time without crossing a label. The Viterbi stored-predecessor edges and the decoded outline are clear. The start probabilities sit below the circles with arrows into them. `labelcheck-fill` found no overlap, stroke-through, fill-over, outside label or small label (21 drawings and 338 labels per width; the minimum is 14.6 px at 390/32 and 21.7 px at 768 and 1280).
- **The new drawings against the closure bar.** I looked at all of them in the screenshots under `shots/`, `shots16/`: the story lab, the boundary lab, the tagging trellis, the backward messages, the Gaussian densities with paired m/cm axes and a typographic minus, and the factorial grid. None scrolls, none has a line or fill over a label, and none uses green or olive (cyan is #7cc4d0).
- **Page measurements.**
  - **Width:** `scrollWidth` equals the viewport at every width, in both profiles. No drawing or table scrolls sideways; only `pre` blocks and KaTeX displays do, which is the shared follow-up.
  - **Errors:** none in the console or page.
  - **Select options:** `selects.cjs` checked 52 options at each width and none is clipped.
  - **Text clipping:** `textclip` hits only the shared visually hidden lab titles.
  - **Control distance:** `ctrl2.cjs` measured 12 controls, all within one screen of the drawing they change. The largest distance is 288 px at 390 and 135 px at 768 and 1280.
  - **Comma check:** `find-jsx-comma-text.mjs` reports nothing for the four files.
  - **Revision words:** apart from the items below, the rendered-text scan finds only plain meanings: "new probabilities", "πⁿᵉʷ", "reveal a verified hidden truth" and the textbook "draft".

### Remaining

**Material**

1. **The hmmlearn programme's docstring is shown to learners.** The file opens with "Optional hmmlearn 0.3.3 examples; dependency unavailable during authoring" and "No stdout or native results from this file are claimed until it is executed". Where it appears:
   - in full, in the rendered `hmmlearn-examples.py` code block in §7;
   - in that block's Copy/Download and the end-of-page file index;
   - in `public/learn-assets/hmm/hmmlearn-examples.py`.

   The page also shows the programme's complete output (`hmmlearn-examples-output.txt` under "Expected result") and quotes its values in prose and in the "In the run above" table: −4.673518, −5.773004, 2.940022, −1.386294 and the warning. So the docstring is author language, and it contradicts the output shown beneath it.

   The deterministic lines agree with exact computation: log 0.00933936, log 0.0031104, the smoothed rows, a MAP sum of 2.940022 and 2 log 0.5. The fitted EM and Gaussian lines cannot be checked without hmmlearn.

   Required fix: rewrite the docstring to describe the programme, for example "Optional hmmlearn 0.3.3 examples. Run in a separate virtual environment (see hmmlearn-setup.sh)." Then genuinely rerun the edited file in a fresh isolated environment with the stated versions (Python 3.12.14, hmmlearn 0.3.3, NumPy 2.5.3, SciPy 1.18.1, scikit-learn 1.9.1), capturing stdout and stderr. Confirm the output is byte-identical to the shown output and warning, or replace it and every quoted value with the new run. Update the SHA in `hmm-examples.js`, `scripts/verify-hmm-examples.py` and the served copy. Installing hmmlearn needs the user's approval. If that rerun cannot be done, the shown output may not be kept under an edited file. In that case remove the output block, the "In the run above" column and the run-derived sentences, and present the code as an unrun optional example. That would be a real teaching loss, so the rerun is the recommended route.

**Handled by the coordinator (classified as instructed)**

- `hmm-experiments.py` prints "Recorded exact mechanisms, …". The coordinator is rewording that line and genuinely rerunning the NumPy-only programme. The same edit should reword two more lines; both are minor, and the excerpt line ranges and SHAs must be regenerated after the rerun:
  - line 235, "# The retained extract is a flat list; split membership is preserved from EWT.", which learners see in the `hmm-tagging.py` excerpt. Suggested wording: "The extract is a flat list; each row keeps its EWT split.";
  - line 136, the error message "The executed exact-EM likelihood decreased.", which is in the download only. Suggested wording: "The exact-EM likelihood decreased."
- `scripts/verify-hmm-browser.cjs` targets the removed markup. This is the known shared follow-up.

**Minor**

1. **The duration lab gives part of task 10's working.** At a = 0.9 and a = 0.6 it prints "Mean duration 10 steps" and "2.5 steps", the dwell times in task 10's solution. The fixer made task 7's 0.875 unreachable but left task 10's self-transitions on the slider's 0.01 grid. Fix: give task 10 self-transitions off that grid, for example 0.925 and 0.625 (dwell 13.33 and 2.667 steps), and update its solution.
2. **The legal-path lab's key does not explain its amber edges.** The lab draws three amber stored-predecessor edges (A→B, A→C and B→A at the default), but its key names only the amber "Viterbi path" box. Fix: add "stored predecessor" (amber line) to the key, as the Viterbi figure's key has.
3. **The complete programme shows an empty code frame.** `hmm-experiments.py` renders with Copy and Download buttons and no code, because the `experiments` entry has no `code` field and Copy copies nothing. Fix: show a download link rather than an empty frame.
4. **The setup commands work on Windows only.** `hmmlearn-setup.sh` uses `hmm-optional/Scripts/python`. Fix: add the macOS/Linux form, `hmm-optional/bin/python`.
5. **Stale comments in `hmm-models.js`.** The fixtures still mention "Practice 5: three recordings of lengths 4, 1 and 3", "durationPractice" and the "construction target" entries. Learners cannot see them, but they describe removed content. Fix: delete them.

### Evidence

All of the following are under `scratchpad/closure/hmm/`:

- **Measurements:** `probe-{390,768,1280}.json` and `probe16-*.json`.
- **Screenshots:** `shots/<w>/svgNN.png` and `shots16/<w>/svgNN.png`.
- **Lab grid and leaks:** `grid-<w>.json`, `leaks.py` and `leaks-390.out`.
- **Recomputation:** `mycheck.py` and `bcheck.py`.
- **Tool outputs:** `labelcheck-<w>.json`, `ctrl2-<w>.json`, `selects.json`, `textclip-<w>.out` and `exp-block.png`.

### Coordinator follow-up (2026-12-02): programme print line

The complete offline programme printed "Recorded exact mechanisms, four EM fits, and four supervised tagging configurations.", revision wording attached to a run. Its print line now reads "Wrote exact mechanisms, four EM fits, and four supervised tagging configurations to calculated-inputs.json." in both `docs/teaching/drafts/hidden-markov-models-hmm/hmm-experiments.py` and the served copy `public/learn-assets/hmm/hmm-experiments.py` (byte-identical). No other line changed.

The programme is NumPy-only and runs in the local runtime (Python 3.12.8, NumPy 2.4.4). Before the edit a fresh run reproduced all 13,243 leaves it shares with the packet's `calculated-inputs.json` with 0 differences (the verifier's own oracle). After the edit it was rerun with one BLAS thread: exit 0, empty stderr, stdout exactly the new line, and `calculated-inputs.json` byte-identical to the pre-edit run. The shown output in `src/learn/data/hmm-examples.js` is that genuine stdout.

Pins updated from the LF-normalised file hash 25e7e401…2f77 to ac24ec66…97b8 in `src/learn/data/hmm-examples.js`, `scripts/verify-hmm-examples.py` (EXPERIMENTS_SHA and the expected printed line) and `scripts/verify-hmm-models.mjs` (hash and `includes('Wrote exact mechanisms')`). The four displayed excerpts are functions above `main`, so their segment hashes are unchanged. `docs/teaching/classical-ml-implementation-audit-progress.json` keeps the old hash as a dated audit record. Evidence: scratchpad/hmmrerun and hmmrerun2.
ATTRIBUTION.txt: size and SHA-256 updated to the new file (LF bytes). Generated evidence JSONs under docs/teaching/evidence still carry the old hash; they are regenerated by the stale HMM verifiers (shared follow-up).

### Coordinator follow-up (2026-12-02): closure items on the programmes

1. Material, hmmlearn docstring. `hmmlearn-examples.py` was executed for real in the isolated environment (Python 3.12.14, hmmlearn 0.3.3, NumPy 2.5.3, SciPy 1.18.1, scikit-learn 1.9.1); `docs/teaching/evidence/hmm-native.json` records `executed: true`, the stdout hash and the stderr warning, and the page shows that output. Only its module docstring was stale. The docstring now reads "Optional hmmlearn 0.3.3 examples: the four activity reports through a fixed CategoricalHMM, a fit on two recordings that keeps their boundaries, and a two-state GaussianHMM on a constructed sensor. / Run it in a separate environment with hmmlearn installed (hmmlearn-setup.sh)." The program never reads `__doc__`, and the ASTs of the old and new files with the module docstring removed are identical (`ast.dump`, checked in scratchpad/hmmrerun/edit2.py). So the shown output is still the genuine run of the same executable program, and no package download or rerun was needed.
2. Minor, `hmm-experiments.py` wording: the `real_tagging` comment now reads "# The extract is a flat list; each row keeps the split EWT assigns it." and the error message "The exact-EM likelihood decreased." Both are single-line replacements, so every excerpt's line range is unchanged. The `hmm-tagging.py` excerpt code and its segment hash were recomputed from the new file and asserted to be a contiguous slice of it. A rerun after these edits gave exit 0, empty stderr, the shown stdout line, and a `calculated-inputs.json` byte-identical to the earlier runs.
3. Minor, setup script: `hmmlearn-setup.sh` now starts with "# On macOS or Linux, use hmm-optional/bin/python in place of hmm-optional/Scripts/python.", in both `hmm-examples.js` and the verifier that generates it.
4. Pins (LF-normalised SHA-256): `hmm-experiments.py` is now 23850036…42f4 (15,370 bytes) and `hmmlearn-examples.py` 7ca83e41…6059 (2,686 bytes). They are updated in `src/learn/data/hmm-examples.js`, `scripts/verify-hmm-examples.py`, `scripts/verify-hmm-models.mjs` and `public/learn-assets/hmm/ATTRIBUTION.txt`, and the packet and served copies are byte-identical. Generated evidence JSONs keep the old hashes until the HMM verifiers are rerun (shared follow-up: the full verifier needs the isolated hmmlearn environment).

Lab-side minors 1, 2, 3 and 5 from the Closure were sent back to the fixer.

## Corrections (closure round 2)

2026-12-02, topic author. Lab-side items 1, 2, 3 and 5 of the Closure; the coordinator handled the programmes and item 4.

1. **Practice 10 off the slider grid.** The self-transitions are now 0.925 and 0.625, so the dwell times are 1/(1 − 0.925) = 40/3 ≈ 13.33 and 1/(1 − 0.625) = 8/3 ≈ 2.667 steps (exact fractions in `practice-check.py`). The posteriors depend only on the spreads, so 0.75 at 0 and 0.002442 at 4 are unchanged. The duration slider and its typed twin take two decimals, so neither value is reachable. A sweep of all 101 slider steps printed none of 13.33, 2.667, 0.925, 0.625, 40/3 or 8/3. `leak-check.cjs` (194 states) hits 0.925 and 0.625 only inside unrelated numbers (a 0.9257 token belief; the 0.625 expected-correct count at start A = 0.25).
2. **Legal-path key.** Added "stored predecessor" (amber line) before "Viterbi path". The constrained-graph figure, which draws the same edges, got the same entry.
3. **Complete programme.** The empty `RunnableExample` frame is gone. In its place are a `run-hmm-experiments.sh` block with the run command and a prose link, "download the complete hmm-experiments.py", that names the file it writes. A rendered check finds no empty `pre` block.
4. **Stale comments in `hmm-models.js`.** I deleted the "Practice 5: three recordings of lengths 4, 1 and 3" comment and both "construction target of investigation A/B" comments; this was a comment-only change. `durationPractice` had no comment of its own; it sits under "Declared duration settings of section 9", which still describes the remaining fields. The fixtures `practiceLengths`, `durationPractice`, `smoothedTarget` and `legalPathTarget` are no longer used by the lesson, but `scripts/verify-hmm-models.mjs` still reads three of them (`durationPractice`, `legalPathTarget`, `smoothedTarget`). I did not rename or remove any of them.

Rebuilt into `dist-fix-hmm` on port 7026, Edge with a 32 px default font.
- **`labelcheck-fill`:** page 81 SVGs and 338 labels, 0 issues at 390, 768 and 1280. Every lab's sweep had 0 issues, with no page errors.
- **`grid.cjs`:** 87 states per width, 0 issues.
- **`leak-check.cjs`:** 0 revision words. The remaining practice hits are only the short numerals listed in the first Corrections section, plus the two above.

The server is stopped and the dist is deleted.

## Closure recheck (2026-12-02)

Independent closure recheck; I did not write any of the fixes. Server: http://localhost:4794/learn/topic/hidden-markov-models-hmm (dist-review47, build started 07:06:31). Every changed source is older than the build. The newest are the programmes and served copies at 06:53:58, `hmm-examples.js` and the verifiers at 06:54:13, and the topic at 06:53:23. The four files served under `/learn-assets/hmm/` are byte-identical to `public/learn-assets/hmm/`. Edge ran with a persistent 32 px profile, and computed `html` was 32 px. Scripts and evidence are in `scratchpad/closure/hmm2/`.

**Verdict: ACCEPT.** The material item and all five minor items are closed. Two new minor notes follow; neither blocks closure.

### Items rechecked

- **Material: the hmmlearn docstring is closed.**
  - **AST check.** I redid it with `astcheck.py`, comparing `git show HEAD:…/hmmlearn-examples.py` with the working file. With the module docstring removed, `ast.dump` is equal, and neither version references `__doc__`. The diff touches only docstring lines.
  - **Run identity.** The HEAD file's LF SHA-256 is 991ccca1…033e, the hash `docs/teaching/evidence/hmm-native.json` records for the executed run. The shown output's SHA-256 is 997e2cdd…7f57, which equals the recorded `stdoutHash`. The recorded stderr warning contains no file line numbers, so the one-line growth of the docstring cannot change it.
  - **Judgement.** The edited file is the same executable programme as the one that was run, so the shown output is still that genuine run. The new docstring describes the programme and has no author or revision wording.
- **`hmm-experiments.py` rewording is closed.**
  - **The three reworded lines.** The print line, the `real_tagging` comment and the error message are reworded, and nothing else in the file changed.
  - **Rerun.** I copied the served file beside the served `ewt-sequences.json` in a temp dir and ran `python -I -B` with Python 3.12.8, NumPy 2.4.4 and one BLAS thread. It exited 0 with empty stderr. Stdout equals `hmmExamples.experiments.expected` exactly. The 13,243 leaves of its `calculated-inputs.json` all equal the packet's (`leaves.py`); the packet has four extra `additional_author_checks` leaves.
  - **Excerpts.** All four rendered excerpts are verbatim contiguous slices of the served file at their stated lines, and their segment hashes match. That includes `hmm-tagging`, which shows the new comment.
  - **Every rendered code block.** All 8 blocks equal their data-module text: setup, excerpts, hmmlearn code and hmmlearn output.
  - **Pins.** The LF-normalised SHA-256 pins match the files in `hmm-examples.js`, `verify-hmm-examples.py`, `verify-hmm-models.mjs` and `ATTRIBUTION.txt`:
    - `hmm-experiments.py`: 23850036…42f4, 15,370 bytes;
    - `hmmlearn-examples.py`: 7ca83e41…6059, 2,686 bytes.
- **Setup script line is closed.** `hmmlearn-setup.sh` renders "# On macOS or Linux, use hmm-optional/bin/python in place of hmm-optional/Scripts/python."
- **Practice 10 is closed.**
  - **Recompute.** 1/(1 − 0.925) = 40/3 ≈ 13.33 and 1/(1 − 0.625) = 8/3 ≈ 2.667. The ratio 3e^(−64/9) = 0.0024480 gives a posterior of 0.0024420, and the posterior at a reading of 0 is 0.75. The solution matches.
  - **Sweep.** `grid.cjs` swept the duration slider through every 0.01 step and typed 0.925 and 0.625; both are rejected by the two-decimal rule. The slider shows 12.5 and 14.285714 at 0.92 and 0.93, and 2.631579 and 2.702703 at 0.62 and 0.63.
  - **Leak scan.** `leaks.py`, with the new needles, finds none of 0.925, 13.33, 2.667, 40/3 or 8/3 in any state. 0.625 appears only as an unrelated expected-correct count (start A = 0.75).
- **Legal-path key is closed.** It now reads A / B / C / stored predecessor (amber line) / Viterbi path / pointwise modes / forbidden edge. The screenshots at 390 and 1280 show the amber line swatch.
- **Experiments download link is closed.** In place of the empty frame there is a `run-hmm-experiments.sh` block (`python hmm-experiments.py`) and the link "download the complete hmm-experiments.py", which is a `download` anchor to the served file. The page has no empty `pre` block.
- **Stale `hmm-models.js` comments are closed.** The three comments are deleted, and this was a comment-only diff. The fixtures that no longer have callers are not learner-visible.

### Regression pass (390 / 768 / 1280, 32 px)

- **`labelcheck-fill`:** 81 SVGs and 338 labels per width, 0 issues. Every lab sweep had 0 issues and 0 errors.
- **`grid.cjs`:** 220 states per width, 0 issues, 0 console or page errors.
- **Page width:** `scrollWidth` equals the viewport at every width. 21 drawings, none wider than the page. The minimum label size is 14.6 px at 390 and 21.7 px at 768 and 1280. Only `pre` blocks and KaTeX displays scroll, which is the shared follow-up.
- **Control distance (`ctrl2`):** 12 controls, none more than one screen from its drawing; the results are the same as the previous closure.
- **`selects`:** 52 options per width, none clipped.
- **`textclip`:** hits only the shared visually hidden lab titles.
- **`find-jsx-comma-text.mjs`:** clean on all four `.jsx` files.
- **Revision-word scan:** rendered text, code, lab states and the served files contain only plain meanings ("new probabilities", "retain it instead of inventing counts", the licence's "original authors").

### New minor notes (non-blocking)

1. **The complete programme's expected output is no longer shown.** The `RunnableExample` used to render its stdout under "Expected result". The replacement run block shows the command but not the one-line stdout that `hmmExamples.experiments.expected` holds. The domain playbook asks for expected results. Fix: render that line as an output block under `run-hmm-experiments.sh`. It is the genuine stdout verified above.
2. **The duration lab prints "Mean duration 1 steps" at a = 0.** Fix: use the singular "step" when the mean is 1.

### Evidence

All under `scratchpad/closure/hmm2/`:

- **Programme checks:** `astcheck.py`, `hmmlearn-old.py`, `outhash.mjs`, `precmp.mjs`, `leaves.py`, and `run/`, which holds the rerun's stdout, stderr and `calculated-inputs.json`.
- **Rendered page:** `sec7-*.json` and `pres-1280.txt`.
- **Grid and leaks:** `grid-<w>.json` and `leaks-<w>.out`.
- **Tool outputs:** `lcf-<w>.out`, `labelcheck-<w>.json`, `ctrl2-<w>.json`, `probe-<w>.json`, `textclip-<w>.out` and `selects.json`.
- **Screenshots:** `shots/<w>/`.

### Coordinator follow-up (2026-12-02): recheck minors

1. The complete program's expected result is shown again: a `hmm-experiments-output.txt` block titled "Expected result" under `run-hmm-experiments.sh` renders `hmmExamples.experiments.expected`, the line verified by the local reruns above ("Wrote exact mechanisms, four EM fits, and four supervised tagging configurations to calculated-inputs.json.").
2. The duration lab readout uses "step" when the mean duration is 1 (a = 0) and "steps" otherwise.

`find-jsx-comma-text` is clean on both files. Rebuilt as dist-review49 (build started 07:28:13); figure-reader reports 12 figures and 81 SVGs, 0 overflow, 0 empty drawings and no errors at 1280, 390 and 768 with a real 32 px font.
