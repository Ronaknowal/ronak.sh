# Bayesian Networks & Causal Graphical Models — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/bayesian-networks-causal-graphical-models.jsx`;
- `src/learn/components/lesson-labs/BayesNetLabs.jsx`, `BayesNetFigures.jsx`, `BayesNetShared.jsx`, `BayesNetIntuition.jsx`, `bayesnet-*.css`;
- `src/learn/data/bayesnet-models.js`, `bayesnet-data.js`, `bayesnet-examples.js`.

Reviewer: independent.
Verdict: material improvements

The ledger records revision 3 with both phases complete under the older concept-intuition standard (record `docs/teaching/concept-intuition/bayesian-networks-causal-graphical-models/review.md`). `scope.json` marks it `implementation-stale`. The handoff's restart map has no entry for this topic. Its content packet in `docs/teaching/drafts/bayesian-networks-causal-graphical-models/` was consumed by that implementation; there is no unreleased design folder.

The page has 10 sections, 15 SVG drawings, 4 investigations, several programmes and 10 practice tasks. The content is broad and correct:
- the alarm network, enumeration and elimination;
- d-separation and the Markov blanket;
- Wine NB/TAN;
- intervention, backdoor and frontdoor;
- do-calculus and counterfactuals;
- equivalence classes and junction trees.

Several canonical pictures exist: the DAG, factor workbench, elimination geometry, graph surgery, the junction message and the frontdoor graph. The core d-separation picture, the NB/TAN structures and the adjustment graphs, however, are tables or prose.

Numbers I recomputed with Python -B agree:
- P(B | J, M) = 0.284172 with evidence 0.0020841;
- P(B | J) = 0.016284;
- P(B | A) = 0.373551 and P(B | A, E) = 0.003268;
- practice 4 = 0.296/0.452 = 0.654867.

Evidence: http://localhost:4798/learn/topic/bayesian-networks-causal-graphical-models (dist-review11). The Edge profile has `default_font_size` 32, and computed `html` is 32px at all three widths. Scripts and outputs are in `scratchpad/review/cml17/` (`bn/`); the tools are as in the AutoML record.
- **Console:** no console errors.
- **Comma check:** `find-jsx-comma-text.mjs` on the topic and the four BayesNet component files reports nothing.
- **Not counted (shared follow-ups):** NeuralTable, MathBlock panning at 390, the LessonTable threshold and code-filename headers.

## Material findings
1. [D] Practice answers are printed in the body or loadable as "Practice N" presets.

   | Task | Where the answer already is |
   | --- | --- |
   | 1 | Investigation 1 preset "**Practice 1:** make both of Mary's rows .4"; the solution says so |
   | 2 | Investigation 2 preset "A collider with a chain below it" is exactly R→S←T, S→V→W ("This graph is a preset in investigation 2") |
   | 5 | §6 prose: "Add one arrow, E→Y, and that changes. **Practice 5 asks you to work it out; the answer is that {S} stops being valid while {E} and {E,S} remain so.**" Also Investigation 2's preset "**Practice 5's graph**: can status and training be separated?" |
   | 6 | §5 and figure 4 give the equal-count/different-log-loss explanation and the two losses; Investigation 3's text explains the hidden-edit null |
   | 7 | Investigation 4 preset "Make the low-load response harmless, .05 → .01" is the task's exact edit ("Investigation 4 has this exact edit as a suggested setup") |

   Fix: delete the §6 answer sentence and the two "Practice …" presets. Change practices 1, 2, 5 and 7 to operands and graphs no lab loads (another caller's rows, a different collider-descendant graph, another added arrow, another response cell).
2. [C/D] Answer masking and reveal gates in the labs.
   - **Investigation 3** hides every measurement: "An unrevealed measurement shows no value anywhere, including in the box that edits it — reading four numbers off the controls would answer the question below before it is asked". It asks "which reveal leaves less uncertainty?", and keeps the specimen's class behind "Reveal this specimen's recorded cultivar — The recorded label stays hidden until you ask for it".
   - **Investigation 2** grades its path list only after an apply step (`bn-graded`).

   This is the prediction/reveal pattern the skill forbids even optionally. Fix: show the values and the class. Let the learner change which measurements are observed and read the posterior immediately.
3. [E] At 390 the page overflows (`scrollWidth` 450 against 390). Each investigation's header Reset button sits at 415, and table headers reach 463–468.
   - **Wider widths:** at 768 and 1280, seven or eight `bn-table-scroll` tables scroll sideways (Wine specimen table 1248 in 758, the intervention table 1307 in 705, the frontdoor table 1192 in 758).

   Fix: remove the header Reset (see 5) and narrow the tables.
4. [E] Strokes and labels.
   - **Path lab:** its trail polylines run through the node letters B, A and E at default. They run through A, E, J, M and B for each endpoint choice, through K after "Add a second route", and through R and S in the collider preset (`labelcheck-fill`, 390 and 1280).
   - **Observed tags:** the "observed" tags under J and M sit outside their SVG and are 9 px at 390 and 768 (`minfont3`).
   - **Undersized alarm graph:** at 1280 the alarm graph is drawn at about 300 px wide, with 9–12 px node letters. The nodes are lettered and decoded by a sentence legend ("B = Burglary; E = …") instead of being labelled where they appear.

   Fix: draw trails under the node discs with a gap, or route them around the labels. Label the nodes with their names and draw the graph at reading width.
5. [C] The labs are bordered cards titled "Investigation N — …" with h3 headings, header Reset buttons and preset walls.
   - **Preset walls:** 8 presets in Investigation 1, 4 graph presets in 2, 4 in 4, and "Use current values as comparison baseline" in each.
   - **Frames:** `scan16` counts 4 investigation frames, 9 framed table scrollers, 4 framed specimen cards and 2 framed `bn-intuition` figures. There are also five Callout boxes ("Which numbers here are measurements", "An active path is not a correlation", "The protocol, fixed before any score was read", "A causal graph is an assumption…", "An unobserved common cause…").
   - **Distance:** Investigation 1 has 28 controls (18 inputs), against the vocabulary's one to three. Investigation 3 draws nothing (0 SVGs; 17 controls change bars and tables). 68 of 75 controls are more than a screen from any drawing in their lab at 390 (up to 7,400 px), and 45 of 75 at 1280 (`ctrlnear`).

   Fix: drop the chrome. Split Investigation 1 into one evidence figure with its evidence toggles; move CPT editing to a separate figure if needed. Draw Investigation 3's object (see gap 3).
6. [B] Author, process and revision language reaches learners.
   - **About how the lesson was made:**
     - the pgmpy programme's docstring "Optional documented library route; written, not **executed** in phase one";
     - "every **recorded** output in this curriculum depends on those exact versions";
     - "Documentation **inspected** September 2026; the version this page actually **executed** is named beside the program";
     - "The code follows the currently **inspected** DiscreteBayesianNetwork and VariableElimination APIs".
   - **Banned words attached to outputs or data:**
     - "reproduce the two **recorded** log losses exactly";
     - "Reveal this specimen's **recorded** cultivar / The **recorded** label";
     - "an **original** small experiment here";
     - "Section 8's **original** table".

   Fix: describe the subject. For example: "the program prints…", "the true cultivar", "the table in section 8".
7. [C] Green/sage is painted in the topic.
   - **Painted marks:** observed-node rings stroke rgb(142,185,165) and the "observed" tag text fills it; `bn-bar-fill` backgrounds use the same sage; the `(root)` bins and the role border too. The intervention lanes `is-load-0` / `is-load-1` are filled rgb(36,53,46) / rgb(74,95,84), a dark green pair that encodes load. Captions and labels use the mint text rgb(208–220, 221–228, 213–224) (83 elements).

   Fix: use the section's declared hues; load is a group, not a decoration.
8. [B] Internal references: labs are addressed by number ("investigation 3", "Investigation 4") and figures by number ("figure 4", "figure 5", "figure 6") in prose and solutions. The `alarm_enumeration.py` code-block header and the output file name are fine.

## Diagram and illustration gaps
1. **Chain, fork and collider** — the core d-separation picture is a table ("The three segment patterns…"). Proposed drawing:
   - three small three-node graphs side by side, each in an unobserved and an observed state;
   - the path drawn open (solid) or blocked (struck through);
   - the collider shown opening when its descendant J is shaded.
   Place it before Investigation 2.
2. **The Markov blanket** — prose only. Proposed drawing:
   - the alarm graph with A as focus;
   - its parents B and E, its children J and M, and the children's other parents shaded as the blanket;
   - every other node greyed.
3. **Naive Bayes against tree-augmented naive Bayes** — prose and tables; the two structures being compared are never drawn. Proposed drawing:
   - the cultivar node with arrows to the measurement nodes;
   - in the TAN panel, the added measurement-to-measurement tree edges (alcohol → … as selected from training);
   - parameter counts under each.
4. **Backdoor adjustment** — the candidate sets are a table. Proposed drawing:
   - the S, E, T, Y graph with the backdoor path T←E←S→Y highlighted;
   - each candidate set shaded, with the path shown blocked or open;
   - then the same graph with E→Y added, showing why {S} fails.
5. **CPTs attached to the graph** — CPTs are separate tables. Proposed drawing:
   - the alarm DAG with each node's small CPT placed beside it;
   - one world's five selected rows highlighted, multiplying to its joint (this could extend `WorldAssemblyFigure`).

## Minor findings
1. Readouts print "undefined" for genuinely undefined quantities: "an undefined posterior" when John is made impossible, and "Weighted risk: undefined" with no support. The meaning is correct; "no value (zero-probability evidence)" would read better.
2. The page opens with a "Which numbers here are measurements" callout before the learner has met any numbers.

## Verified clean
- No console errors; no raw `_`/`^`/TeX in rendered text; no run-ons; no JSX comma damage.
- Enumeration, explaining-away, elimination and practice-4 numbers recompute exactly.
- Causal statements keep their conditions: a DAG is not causal by default, the backdoor and frontdoor criteria are sufficient conditions, and the counterfactual non-identifiability example is correct.

## Corrections

Author fix, 2026-12-02. The lesson was reworked to the reading-flow bar rather than spot-fixed: every lab now uses the shared inline `Investigation` wrapper (title and kicker visually hidden, question stated in the prose before it), every drawing is laid out in CSS pixels at its measured column width with labels from 13 px upward that scale with the reader's font, and all drawings share one graph primitive (`GraphDrawing` in `BayesNetShared.jsx`) with a declared colour vocabulary. Evidence in this folder: `fix-results.json` (sweeps, control distances, selects, leak check, label checks), `sweep-bn.cjs` (the grid sweep, run against a `vite preview` of the build with a 32 px default-font Edge profile), `practice-leak-check.py`, `check-numbers.mjs` with its output, and three screenshots (`fix-*.png`).

### Material findings

1. **Practice answers on the page — fixed.**
   - The §6 sentence "Practice 5 asks you to work it out; the answer is…" is gone. §6 now shows the E → Y case itself in the new adjustment drawing (a "Graph: add E → Y" switch), and practice 5 asks about a different added arrow, **S → T** ("status also decides who is trained"); answer computed from `backdoorCriterion`: {S} and {E, S} valid, {E} not.
   - All "Practice N" and practice-graph presets are removed with the preset walls. Practice 1 is now a third caller, a **neighbour N** with equal rows .3 and evidence N = 0 (answers 0.284171835 and 0.001, computed with `queryPosterior` on the extended network). Practice 2 is a new graph with **two colliders**, D → F ← G → H ← K with F → L, at four observation sets (answers from `dSeparation`). Practice 7 now changes the **high-load** procedure response .20 → .14 (causal difference 0.04, observed difference 0.0775). No lab can reach N, the D–L graph, the S → T graph or an edited response table (the intervention lab no longer edits the failure table).
   - Practice 6's third part no longer cites an "edit a hidden value" lab case; the measurement drawing has no value editing.
   - `practice-leak-check.py` (this folder) scans the rendered body and the text of every swept lab state (1,406 states) for each practice's answers and setup phrases. Remaining hits are recorded under "Still open".
2. **Answer masking and reveal gates — removed.** The measurement lab shows all four values of the chosen specimen on number lines with the training median, and the specimen's cultivar is in the specimen readout and select; ticking a measurement on or off updates the posterior bars immediately. The "purchase" comparison is a plain table of what one more measurement would give. The path lab lists every path with its verdict at once; there is no apply step, `bn-graded` state or comparison-baseline button anywhere.
3. **Overflow and scrolling — fixed.** No header Reset buttons remain. The topic's tables are a wrap-then-cards table with a bounded excerpt (12 of 36 rows plus "Show all") for the validation table. Measured: page `scrollWidth` equals the viewport at 390, 768 and 1280 with a 32 px default font (`ovf`, `hscroll`); no table, drawing or array scrolls sideways; `textclip` finds no clipped text at any width other than the shared wrapper's visually hidden lab titles (screen-reader only, by design).
4. **Path lab strokes — fixed.** Trails are now drawn along the arrows between node boundaries (offset when two paths share an arrow), so no trail crosses a node name; nodes carry their letter and name inside the node; there are no "observed" tags outside the drawing. The alarm graph is drawn at reading width with named nodes. Label checks: a grid sweep of 461 lab states per width (`scratchpad/fixbn/sweep-bn.cjs`: every evidence setting, every path graph × endpoint pair × observation subset, every blanket focus, every specimen with 6 measurement subsets and all 16 on two specimens, both adjustment graphs × 4 sets, intervention sliders at 0, ¼, ½, ¾, 1 each, world toggles and elimination steps) at 390, 768 and 1280 finds 0 text–text, text–stroke or text–fill hits, 0 marks outside their SVG, 0 literal undefined/NaN/null/Infinity and 0 console errors; the smallest drawing label is 13 px at 390 and 24 px at 768 and 1280. The reviewer's `labelcheck-fill` at 390 and 1280: 0 issues in all 19 figures and labs.
5. **Lab layout — fixed.** Cards, h3 titles, preset walls and baseline buttons are gone. Controls per lab: world figure 5 ticks + reset; elimination 3 step buttons; evidence 4 selects + reset; path checker graph, endpoints, observed ticks; blanket 1 select; measurements specimen + 4 ticks; adjustment 2 segmented choices; intervention 2 sliders + reset. Distance: `ctrldiffg` (operate each control, diff each drawing): 39 controls, **0 more than one screen** from the drawing they change at 390 (largest 629 px) and at 1280 (was 68/75 and 45/75). The 7 controls that changed no drawing are disabled buttons, already-selected options, resets in their default state and the validation table's "Show all". `ctrlgap2`: the drawing-to-controls gap is 19 px (0.02 screen) in every lab at 390 and 1280. Select check: 59 options at three widths, none clipped.
6. **Author/process language — fixed** in prose, captions and the Sources list ("recorded", "inspected", "executed", "original", "content phase", "unchanged copy"). The pgmpy program's own docstring ("written, not executed in phase one") is **not** changed: the program cannot be rerun here in its stated isolated pgmpy environment (`scratch/bayesnet-optional` no longer exists), and the shown output is pinned to that run.
7. **Colour — fixed.** No sage/mint/green remains in the topic CSS or drawings: neutral charcoal and the vocabulary hues only (observed = blue, query/focus/do = amber, open path = rose, blocked = grey dashed, blanket = violet, cultivars cyan/rose/violet, load low/high = blue/peach). Each colour also has a word, value or dash pattern.
8. **Internal references — fixed.** No "investigation N" or "figure N" remains; references name the section and the drawing.

### Diagram gaps

1. **Chain, fork, collider** — drawn (`SegmentPatternsFigure`, before the path checker): seven panels, each pattern with Z unobserved and observed, and the collider with its child D observed; the path X–Z–Y is a rose (open) or grey dashed (blocked) trail.
2. **Markov blanket** — drawn (`MarkovBlanketFigure`) with a focus select; parents, children and co-parents in violet with their role written in the node, other variables greyed. Default B (blanket {A, E}); A shows the whole graph in its blanket.
3. **Naive Bayes vs TAN** — drawn (`ClassifierStructuresFigure`): cultivar with arrows to the four measurements, and the learned alcohol → malic acid / flavanoids / colour intensity tree arrows in violet; 14 and 23 free parameters under each.
4. **Backdoor adjustment** — drawn and interactive (`BackdoorFigure`): S, E, T, Y graph with each backdoor path as a trail, the adjustment set shaded, a switch adding E → Y, and the table of all candidate sets beneath.
5. **CPTs attached to the graph** — drawn (`CptGraphFigure`, replacing the variables and alarm CPT tables): every node's table inside its box on the alarm graph, the selected world's five cells outlined in amber, and the product in the readout.

Also redrawn on the measured primitive: the elimination workbench (graph with summed-out and new-factor nodes), the two chain orders, the service graphs (observation vs do, cut arrow), the frontdoor graph, the equivalence family and the three do-calculus panels.

### Minor findings

1. "undefined" readouts — replaced with "no value": the evidence lab prints "this evidence has probability 0 … the posterior has no value" (the impossible-caller case is now explained in §2 prose, with the evidence probability computed), and an empty treatment group prints "no value, because one group is empty".
2. The opening "Which numbers here are measurements" callout is gone; the constructed-numbers statement is a sentence in §1 where the alarm numbers first appear, and the Wine data are attributed in §5.

### Still open

- The pgmpy program's docstring still says "written, not executed in phase one" (see finding 6): it can only change with a rerun in an isolated pgmpy 1.1.2 environment, which no longer exists here.
- `scripts/verify-bayesnet-models.mjs` and `scripts/verify-bayesnet-browser.cjs` (outside this topic's editable files) assert the retired lab structure; the models verifier now stops at "number fields in the investigations: the subject set is empty" after its model assertions. They need rewriting to the new labs by their owner. The models themselves (`bayesnet-models.js`, `bayesnet-data.js`, `bayesnet-examples.js`) are unchanged.
- Practice leak check (`practice-leak-check.py` over the rendered body and 1,406 swept lab states): no setup phrase leaks; the only hits are numeric coincidences in the intervention lab, where an *observed failure rate* happens to print as .0775 or .14 at two slider settings. Those are different quantities from practice 7's answer (an observed *difference* with an edited response cell the lab cannot reach); every candidate replacement value had similar coincidences, so .14 stays.
- Control counts above the vocabulary's one to three: the evidence lab keeps one select per evidence variable (4) and the world figure one tick per variable (5), because each is a single variable of the same question and dropping one removes a case the prose teaches. The path checker's observed-variable ticks are one group.
- Shared follow-ups not counted: LessonTable (the evidence-set, g(B, A), failure, frontdoor-conditions, approximate-methods, query-mass and readiness tables still use it), MathBlock panning, code-filename headers.
- Numbers added or changed were recomputed from the lesson's own models: `check-numbers.mjs` / `check-numbers.out.json` in this folder (practices 1, 2, 5, 7; explaining away; the second route; the randomised-assignment claim; the claim that one extra measurement can raise uncertainty, 118 of 1,152 specimen/subset cases).

## Closure

Independent closure reviewer, 2026-12-02. Verdict: **not closed: 3 material, 2 minor.**

Server: http://localhost:4797 (`dist-review45`, build started 06:23:51). The newest topic source is `BayesNetLabs.jsx` at 06:11:05; the topic entry is 06:03:51, the other components 05:08–05:49 and the data modules 2026-09-24, so the build contains the fix. The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts, outputs and screenshots are in `scratchpad/closure/bn/` (session scratchpad).

### What I checked
- **Numbers, recomputed independently with Python -B** (`recompute.py`, `recompute.out.txt`):
  - practice 1: P(B | J, M, N=0) = 0.284172, equal to P(B | J, M), and N = 0 alone gives 0.001;
  - practice 2, path D–F–G–H–K: d-separated with {} and {L}, open with {L, H}, d-separated with {L, H, G};
  - practice 5: backdoor paths T–E–S–Y and T–S–Y; {S} and {E, S} are valid and {E} is not. The E → Y case keeps {E} and {E, S} and drops {S};
  - practice 7: do-risks .055 / .095, causal difference .04; observed risks .04 / .1175, observed difference .0775 (base .07 / .1225);
  - NB = 2 + 4·3 = 14 and TAN = 2 + 3 + 3·6 = 23 free parameters (3-state class, four binary median indicators, alcohol as tree root);
  - the CPT-graph world: .001·.998·.94·.9·.7 = 0.0005910156.
  The rendered solutions print these values, and practice 2's per-node reasons are correct.
- **Setups unreachable:** no lab reaches the neighbour N, the D–L graph, S → T or an edited response cell. The evidence lab has only E, A, J and M; the path lab has only the alarm and B → K → E graphs; the adjustment lab has only "as drawn" and "add E → Y"; the intervention lab edits assignment only. No "Practice N" presets and no check, reveal or baseline gates remain. The only buttons are resets, elimination steps, segmented choices and "Show all 36".
- **Intervention coincidences: not a leak.** At step .05 the intervention lab prints .04 in 11 slider states, .14 in 8, .0775 in 7, .095 in 3 and .1175 in 2. Each is a group's observed failure rate under the unedited response table, including the default "withheld: failure .04". None is labelled as, or computed as, practice 7's causal or observed difference with the .14 cell, so a reader cannot read the answer off the lab. Coincidences of this kind are unavoidable with two-decimal inputs. Accepted.
- **Control counts: accepted.** The evidence lab's four per-variable selects and the world figure's five per-variable ticks are each one control group for one question, like the path lab's observed ticks. Every control is within one screen of the drawing it changes: `ctrl2.cjs` measured 35 controls, 0 over a screen, with the largest distances 629 px at 390 and 597 px at 1280. The 3 controls that change no drawing are a reset and two buttons that are already selected in the default state.
- **Grid sweep** (`sweep-bn.cjs` pointed at 4797; 461 states at 390): 0 text–text, text–stroke or text–fill hits, 0 marks outside their SVG, 0 literal undefined/NaN/null/Infinity, 0 console errors, and the smallest label is 13 px.
- **Label checks** (`labelcheck-fill.cjs` with BN lab selectors, 390, 768 and 1280): 29 SVGs and 212 labels, every lab driven through options, slider ends, typed extremes and buttons; 0 issues and 0 errors at each width.
- **Path lab, every graph × endpoint pair × observed subset** (`pathcheck.cjs`, 96 states per width at 390, 768 and 1280): 0 trails cross any text box, counting trail stroke half-width, at any width. The trails never run through node names. See minor 1 for trail ends touching box outlines.
- **Overflow and selects:** page `scrollWidth` equals the viewport at all three widths. No drawing or table scrolls sideways; only KaTeX displays and two code `pre` blocks scroll (shared follow-up). Smallest label is 13 px at 390 and 24 px at 768 and 1280 (`probe.cjs`). `selects.cjs`: 59 options at each width, none clipped. `textclip.cjs`: only the shared wrapper's visually hidden lab titles.
- **Drawings examined in screenshots** (`svg-390/`, `svg-1280/`, `sheet-*.png`):
  - CPTs on the graph, with the five cells outlined;
  - the seven chain/fork/collider panels, each with a written open/blocked sentence;
  - the Markov blanket for each focus;
  - NB and TAN, with the violet alcohol → malic acid / flavanoids / colour intensity arrows and "14 / 23 free parameters" captions;
  - the backdoor graph with trails and the E → Y switch;
  - service observation/do, the intervention bars, frontdoor, do-calculus, equivalence and elimination.
  All are legible and correctly placed.
- **Colour:** no green, sage or olive in the topic CSS or drawings (hue scan of every literal colour).
- **Comma check and text:** `find-jsx-comma-text.mjs` on the topic and the five BayesNet component files reports nothing. The rendered-text scan (`textscan.py`, details open) finds no raw `_`, `^` or TeX outside code and KaTeX, no run-ons (one hit is a SHA-256 hash), no "investigation N" or "figure N", and no listed revision word except the items below. "Original model" in the do-calculus panels is plain meaning.

### Remaining defects
1. **Material — pgmpy programme docstring** (`src/learn/data/bayesnet-examples.js`, `pgmpy.code`, line 1; the source file is `docs/teaching/drafts/bayesian-networks-causal-graphical-models/pgmpy-example.py`).
   - **Problem:** "Optional documented library route; written, not executed in phase one." is process language on a programme. It is also false beside the shown output `[0.71582816 0.28417184]` (`executed: true`).
   - **Why a docstring-only edit is safe:** a module docstring is never printed. I ran the current and the edited code with the locally installed pgmpy 1.1.0, and both print `[0.71582816 0.28417184]` byte-identically (`pgmpy_docstring.py`). So the shown output stays a verbatim real run.
   - **Required change:** replace only that line, for example with `"""Optional library route: the alarm network through pgmpy.`, identically in the packet file and the `code` string. Keep `expected` and the environment unchanged, and re-pin the packet SHA-256 in `scripts/verify-bayesnet-examples.py`. Record in Corrections that the edit is docstring-only and that output identity was checked. A rerun in a recreated isolated pgmpy 1.1.2 venv is preferable if available but not required.
2. **Material — linked `public/learn-assets/bayesian-networks/ATTRIBUTION.txt`** (linked from §5 and Sources) carries process and revision wording attached to the served file:
   - "the unchanged bytes of the offline extract prepared for this curriculum";
   - "all thirteen original measurements are retained here";
   - "No fresh byte comparison against the original UCI archive is claimed; the recorded SHA-256 above pins exactly what this page serves".

   Rewrite to describe the file. For example: "wine.csv is an offline extract of the UCI Wine data, 12100 bytes, SHA-256 …"; "all thirteen measurements are kept"; "The SHA-256 above identifies exactly the file this page serves." This follows the regularization, bias–variance and feature-selection closures.
3. **Material — practice 6, part 1, repeats a §5 question the body answers.**
   - **Overlap:** §5 asks "How can two models get the same number of specimens right and still differ in log loss?" and answers it with the log-loss/accuracy definitions and the per-specimen true-class table. Practice 6 then asks "Explain how that can happen." This was in the original finding 1, and the Corrections changed only part 3 and give no reason for keeping part 1.
   - **Required fix:** replace part 1 with a transfer task the body does not answer. For example: model A gives the true class .95, .95 and .2 (another class .7) on three specimens, and model B gives .5, .5 and .5 (the largest each time). Which gets more right, and which has the lower log loss? Answer: A has 2/3 correct and log loss 0.570675; B has 3/3 correct and 0.693147, so more correct can mean a worse log loss.
4. **Minor — path lab trail ends touch node outlines.**
   - **Where:** in the "add B → K → E" graph, the two offset trails sharing A → M touch the outline of A (768 and 1280: B–M and E–J, 16 states each). At 390 they also touch the top-left corner of M (28 states).
   - **Fix:** trim each offset trail's ends by its offset, or enlarge the end gap, so trails stop short of every box.
   - **Evidence:** `path-*/route-B-M-*.png`, `zoom-*-BM.png`. Labels are never touched.
5. **Minor — practice 3's answers appear as the classifier drawing's captions.**
   - **Overlap:** practice 3's answers are 14 free parameters and 23 joint free parameters. The new NB/TAN drawing prints "14 free parameters" and "23 free parameters", the same quantity and digits for different networks.
   - **Fix:** change practice 3's network. For example, four binary features with F1 → F2 give 2 + 3 + 6 + 3 + 3 = 17 free parameters against a joint of 48 entries and 47 free.

Not counted:
- stale `scripts/verify-bayesnet-*.{mjs,cjs}` (shared follow-up);
- LessonTable;
- MathBlock/KaTeX and code `pre` panning;
- code-filename headers;
- visually hidden lab titles.

## Corrections (closure round 2)

Author fix, 2026-12-02, against the five items in `## Closure`. Rebuilt into `dist-fix-bn` and served on port 7027 (Edge, 32 px default font); results are under `closureRound2` in `fix-results.json`.

1. **pgmpy docstring — fixed (docstring only).** Line 1 of the program now reads `"""Optional library route: the alarm network through pgmpy.`, identically in `docs/teaching/drafts/bayesian-networks-causal-graphical-models/pgmpy-example.py` (CRLF kept) and in `pgmpy.code` in `src/learn/data/bayesnet-examples.js`; `expected` and the environment block are unchanged. Output identity: with the locally installed pgmpy 1.1.0, both the unedited and the edited program print exactly `[0.71582816 0.28417184]` (a deprecation warning goes to stderr only), matching the shown output. The old pin `65af22d0…f6f1` matched the LF-normalised hash of the unedited packet file; `scripts/verify-bayesnet-examples.py` now pins the LF-normalised hash of the edited file, `5f3420a1e2bd8d32e7356b35bf80b8cda36f50b9386e7a82f483a6162c02f779`. The packet file and the `code` string are identical after CRLF→LF. No served copy of this program exists under `public/`. The other places that still name the old hash are generated evidence and baseline JSONs under `docs/teaching/evidence/`, the ledger and this topic's earlier ledger proposal, and they were left alone as instructed. The isolated pgmpy 1.1.2 environment was not recreated.
2. **ATTRIBUTION.txt — rewritten** to describe the file: source and licence; `wine.csv` is 12100 bytes, SHA-256 `34ced17c…818be` (rechecked); what it holds (load_wine values written with %.8g in source row order, a `specimen_id` column and a `cultivar` column 0–2; every row and all thirteen measurements included); then the format, row and class counts (178 rows, 15 columns, 59/71/48, all distinct; rechecked), context and units, as before. The process sentences and the note about another lesson's extract are gone. CRLF line endings kept. Only evidence and baseline JSONs pin the old ATTRIBUTION hash; they were left alone.
3. **Practice 6 part 1 — replaced** with a transfer task: model A gives the true class .95, .95, .2 (with .7 on a wrong class in the third case), and model B gives .5 each time (with .25 on each other class). Answer, computed in the topic with JavaScript `Math.log` and checked with Python -B: A has 2/3 correct and log loss 0.570675, B has 3/3 correct and 0.693147. The question now leads into part 2 with "Back in the Wine comparison". The leak check finds none of `0.570675`, `0.693147` or `.95, .95, .2` in the body or in any lab state.
4. **Path-lab trail ends — fixed.** Every trail polyline now drops the points that fall within half its stroke width plus 4 px of either end node's box, after the shared-arrow offset is applied, so offset trails stop clear of node outlines. The sweep now also tests every trail point against every node box (expanded by half the stroke width plus 1 px): **0 touches in 461 states at each of 390, 768 and 1280**, including all 16 observation subsets of B–M and E–J on the "add B → K → E" graph.
5. **Practice 3 — changed network:** a three-state C with **four** binary features and F1 → F2. Answer 2 + 3 + 6 + 3 + 3 = **17** free parameters; the unrestricted joint has 48 entries and 47 free (computed with `freeParameters`). The leak check finds neither "17 free" nor "47 free", nor F4, in the body or any lab state. The classifier drawing still prints 14 and 23 for its own networks.

Re-run after the fix (final build): page `scrollWidth` equals the viewport at 390, 768 and 1280. The grid sweep (461 states per width) finds 0 text–text, text–stroke or text–fill hits, 0 trail–outline touches, 0 marks outside an SVG, 0 literal undefined/NaN/null/Infinity and 0 console errors. The smallest label is 13 px at 390 and 24 px at 768 and 1280. `find-jsx-comma-text.mjs` reports nothing on the topic entry. Practice leak check over the body and 1,406 lab states: only the three intervention-lab numeric coincidences the closure reviewer accepted (.0775 and .14 printed as observed failure rates).

## Closure recheck (2026-12-02)

Independent closure reviewer, 2026-12-02. Verdict: **not closed: 2 material (new, pre-existing run-ons), 0 minor.** All five items from `## Closure` are closed.

Server: http://localhost:4797 (`dist-review48`, build started 07:28:09). The newest topic sources are the topic entry at 07:02:39, `BayesNetShared.jsx` at 06:54:20, `bayesnet-examples.js` and the pgmpy packet at 06:50:35, and `ATTRIBUTION.txt` at 06:53:25. All are older than the build. The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts, outputs and screenshots are in `scratchpad/closure/bn2/` (session scratchpad).

### The five closure items
1. **pgmpy docstring: closed** (`item1.py`, `item1.out.txt`).
   - `git diff` shows one changed line in each of the packet file, `pgmpy.code` and the verifier pin.
   - An AST comparison with the module docstring removed shows `git show HEAD:` and the working packet file are identical. Only line 1 of the docstring differs. The program never reads `__doc__`.
   - The `code` string equals the LF-normalised packet file. `expected` is `[0.71582816 0.28417184]`, the same as at HEAD.
   - The working file is CRLF. Its LF-normalised SHA-256 is `5f3420a1…f779`, which is the pin in `scripts/verify-bayesnet-examples.py`. The HEAD file hashes to the old pin `65af22d0…f6f1`.
   - Rerun with the local pgmpy 1.1.0 (numpy 2.4.4): HEAD and working programs both print exactly `[0.71582816 0.28417184]`.
2. **ATTRIBUTION.txt: closed** (`item2.py`, `item2.out.txt`).
   - The file no longer has "prepared for this curriculum", "original", "retained" or "No fresh byte comparison … claimed". "Source record" and "UCI record" mean the dataset entry, which is plain meaning.
   - Recomputed from `wine.csv`: 12100 bytes, SHA-256 `34ced17c…818be`, CRLF throughout, 178 rows of 15 columns, ids 1–178, 178 distinct rows, cultivars 59/71/48. The stated column ranges match.
   - The values equal scikit-learn `load_wine` exactly, and `%.8g` reproduces every cell.
3. **Practice 6 part 1: closed.**
   - It is now a transfer task with new probabilities.
   - Recomputed values: A has log loss 0.570675 with 2/3 correct, and B has 0.693147 with 3/3 correct. The solution prints both, and its direction (less accurate, lower log loss) is right.
   - Neither number nor `.95, .95` appears in the rendered body outside the opened solution, or in any of 461 swept lab states. The lab-state `.95` hits are alarm CPT cells and 0.9503 classifier probabilities.
4. **Path-lab trail ends: closed.**
   - `pathcheck.cjs` was tightened to zero tolerance: any overlap of the trail, including its stroke half-width, with any node box counts.
   - It covers every graph × pair × observed subset, 96 states per width, at 390, 768 and 1280. Result: **0 trail–box touches and 0 trail–text touches** at each width.
   - Screenshots `path-*/route-B-M-*.png` and `route-E-J-*.png` show the offset A → M and A → J trails stopping clear of the A, M and J outlines.
   - The script also reports letter/subtitle line-box overlaps inside each node (for example "B" and "endpoint"). These are the two lines of one node label, not a defect, and the same as in the first closure.
5. **Practice 3: closed.**
   - Recomputed: 2 + 3 + 6 + 3 + 3 = 17, with a joint of 48 entries and 47 free.
   - "17 free", "47 free", "48 entries" and F4 appear only in the opened practice 3 solution. None is in the body, a caption or any lab state. The classifier drawing keeps 14 and 23.

### Regression pass (390 / 768 / 1280, 32 px profile)
- **`labelcheck-fill.cjs`:** every SVG plus the seven labs driven through every state (107–108 states per width). 0 issues, 0 errors.
- **`sweep-bn.cjs` at 390:** 461 states. 0 text–text, text–stroke or text–fill hits, 0 marks outside their SVG, 0 literal undefined/NaN/null/Infinity, 0 page overflow and 0 console errors. The smallest label is 13 px.
- **`probe.cjs`:** page `scrollWidth` equals the viewport at every width. Only KaTeX displays (390) and two code `pre` blocks scroll, which is a shared follow-up. The smallest label is 13 px at 390 and 24 px at 768 and 1280. No console errors.
- **`selects.cjs`:** 59 options per width, none clipped. The only flagged run-on is `float64` in code.
- **`textclip.cjs`:** only the shared wrapper's visually hidden lab titles and eyebrows (56 per width).
- **`ctrl2.cjs`:** 35 controls, 0 more than a screen from their drawing at 390 and 1280. The 3 controls that change no drawing are unchanged from the first closure.
- **Comma check:** `find-jsx-comma-text.mjs` on the topic and the four BayesNet component files reports nothing.
- **Text scan (`textscan.py`):** the revision words "executed" and "phase" are gone. The other hits are the same plain-meaning and numeric coincidences accepted in the first closure.

### Remaining defects
1. **Material: run-on "maximiseis"** (`src/learn/data/topics/bayesian-networks-causal-graphical-models.jsx` lines 786–787, §7 structure learning). `<strong>maximise</strong>` ends the line and "is" starts the next. JSX drops whitespace that contains a newline, so the page reads "a BIC score to maximiseis ℓ(θ̂)…". **Fix:** add `{' '}` after `</strong>`, or move "is" onto line 786.
2. **Material: run-on "C=0and"** (same file, lines 962–963, practice 4 solution). `<Math>{'C=0'}</Math>` ends the line and "and" starts the next, so the solution reads "…=0.26 for C=0and 0.2(0.1)…". **Fix:** add `{' '}` after the `</Math>`.

Both run-ons are pre-existing (also present in the first closure's `text-390.txt`) and were missed then. A source scan for a closing tag or `}` at a line end followed by a word on the next line finds no other cases in the topic or BayesNet component files.

### Coordinator follow-up (2026-12-02): recheck run-ons

Both run-on words from the Closure recheck are fixed in `src/learn/data/topics/bayesian-networks-causal-graphical-models.jsx`, by adding `{' '}` after the line-final `</strong>` (§7 BIC, formerly "maximiseis") and after `<Math>{'C=0'}</Math>` (practice 4 solution, formerly "C=0and"). A scan of the topic and every BayesNet*.jsx component finds no other line ending in a closing inline tag followed by a word on the next line, and no line ending in a word followed by an inline tag on the next line. `find-jsx-comma-text` is clean.
Rebuilt as dist-review50 (build started 08:22:11): the rendered text (all details opened) contains "maximise is" and "C=0 and" and neither run-on; figure-reader reports 10 figures and 29 SVGs, 0 overflow, 0 empty drawings and no errors at 1280, 390 and 768 with a real 32 px font.
