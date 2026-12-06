# Titans: a memory that learns while a sequence arrives — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/titans-multi-memory-architecture.jsx` ("the topic file"; bare line numbers refer to it), `src/learn/components/lesson-labs/TitansDrawings.jsx`, `TitansFlowLabs.jsx`, `TitansFlowStudy.jsx`, `titans-reading-flow.css`, `src/learn/data/titans-reading-flow-models.js`, and `public/learn-assets/titans-multi-memory-architecture/`. Lesson sources date from 5–6 October 2026; none is modified in the working tree.

Build checked: `dist-review138` on http://localhost:4794, started 2026-12-05 08:20:48, which is newer than every topic source. Viewed at 1280×900, 768×1024 and 390×844 in an Edge persistent profile with a real 32 px default font (computed html font size 32px at every width).

Ledger: revision 4, content and implementation complete (5 October 2026); every recorded file hash matches the current file.

Classification: **reading-flow rework.** The mechanism teaching and every number I recomputed are right, but the page fails the reading-flow contract almost everywhere: 71–119 drawings scroll sideways depending on width, four shared cases drive 18 lab views so most controls sit screens away from what they change, and three walk-through paragraphs describe pictures that are not drawn. Fixing this means recomposing most drawings and regrouping the labs, not a few line edits. The practice leaks and text defects are targeted fixes inside that work.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, run on scratch copies with the offline variables set; nothing installed or downloaded.
- `memory_write_walkthrough.py`: gradients, read .44466551, other query 3.52318831 → 3.84179335 — as on the page. It also prints `negative target read: [-0.35533449]` (see finding 3).
- `titans_learning_routes.py`: manual and functional reads agree; scalar rate 0.25 → prediction 1.5, loss .125, next rate .28, next loss .0512 — as on the page.
- `memory_mechanisms.py`: outer derivative −0.00249327930752 versus finite difference −0.00249327930749; memory-byte table 16 MiB, 1.5 GiB, 0.75 GiB, 48 GiB — as on the page.
- `rental_memory_study.py`: seed 3 MAEs match the table exactly (1334.04 / 925.34 / 1767.05 / 823.54). Seeds 7 and 19 differ in the second decimal or by under 4 rentals (for example seed 7 frozen development 1341.64 versus the page's 1342.21) under my torch 2.6; the page's figures are labelled with the recorded torch 2.14 environment and every comparison and conclusion is unchanged.
- Recomputed independently (Python `-B`): half-life 68.97 steps; MAG weights (0.248255, 0.248255, 0.503490), a=(0.496510, 0.503490), outputs 0.462117 and 0.232671, no-prefix 0.669762 and 0.309508; outer scalar (1.5, .125, −3); Huber .4/.1; every practice answer (2.3/−0.4 and +1.2; 0.2; 0.875/1.0; 2/0.5/−4; 96 MiB; n=7; .5/.75; −.35533449).

## Material findings

1. [E] **Drawings scroll sideways at every width.** `Drawing` (TitansDrawings.jsx:16–19) sets each SVG to `width: ${width/16}rem` and `titans-reading-flow.css` sets `max-width: none`, so with a 32 px font a 1,250-unit drawing is 2,500 px wide. Sideways-scrolling blocks: 81 at 1280, 83 at 768, 119 at 390 (71 of them Titans drawings even at 1280, typically 2,000–4,120 px inside a 760 px column). Each carries "Picture continues horizontally. Swipe or scroll…". First sight shows only the left part: at 390 the MAC/MAG/MAL drawing shows "MAC: current-query", one column of a grid and "MAG / x" (`junctions-390-cut.png`); the reverse-SiLU circuit cuts off its outputs; the q/k/v projection drawings (4,120 px) show one of three branches; the rental anatomy (3,420 px) hides the key, network and forecast. Fix: let drawings scale to the column (`max-width: 100%`) and recompose the wide ones into stacked parts at narrow widths, keeping labels at 12 px or more; remove the scroll hints.
2. [C] **Controls sit far from what they change, because four shared cases drive 18 views.** The associative case feeds seven `AssociativeFlow` views (§2–§3), the gated case four `GatedFlow` views (§5), the chunk case three (§8) and the rental case four (§7). Measured at 390 with a 32 px font, gap from each control to the nearest edge of each thing it changes: 40 of the 44 controls that produced a change exceed one screen (844 px); 25 of them are far even from a view inside their own section, because each section stacks several scrolling drawings and a table above its controls. Examples: "Nonlinear outer write rate" 5,805 px from its circuit; "Nonlinear target" 4,195 px; "Selected position"/"Token coordinate" 4,700–4,830 px; "Displayed association 1 target" 3,794 px; "Shared write rate", "Momentum retention η", "Weight decay α" 2,550–2,690 px. Copies of the shared state in other sections are up to 54,666 px away. Fix: give each investigation its own state, or keep the views of one question together with their controls directly under the drawing they change; split tall views so each control sits under its own panel.
3. [D] **Practice answers are printed or reachable.** Change numbers and contexts and recompute:
   - Practice 2 (decay versus reset): `ResetDrawing` (TitansFlowLabs.jsx:123), placed in §3, draws exactly w=3, S=.4, α=1, η=.5, g=0 → [.2,.2] and "full reset to configured initial w=.7". Line 144 also states the conceptual answer.
   - Practice 3 (chunk rule): the §8 chunk labs reach initial weight 1, targets 3 and −1, rate .25 and both chunk lengths (ranges −3..3, −5..5, 0..1), printing 0.875 and 1.0.
   - Practice 9 (negative nonlinear target): the §4 nonlinear lab accepts target −1 (range −2..2) and prints every gradient and updated array; `memory_write_walkthrough.py` (displayed on the page) prints `negative target read: [-0.35533449]`.
   - Practice 4 (seed 7 versus baseline): line 424 states "Seed 7's adaptive assessment error remains above the previous-day baseline" and line 418 draws the conclusion.
   - Practice 8 (memory-version error): lines 272–274 and 312 give the whole solution (read from the prescribed state, perturb a future input, compare whole-call and continuation, the mask cannot repair it).
   - Downloadable `check_author_packet.py` (in the file index) asserts the answers to practices 1 ([2.3,−0.4]), 3 ([0.875, 1.0]), 6 (96) and the momentum reversal, under the comment "Changed practice arithmetic".
4. [B/C] **Three walk-throughs describe drawings that are not on the page.** Line 38 ("Follow one sequence"): "The six-entry strip has a bracket under its last two entries… Earlier observations lead into a small weight grid. A separate prefix row enters from above with no incoming arrow" — `PlacesDrawing` (TitansDrawings.jsx:22–31) draws only four stacked grids, with no strip, bracket, arrows or seventh arrival (`places-1280.png`). Line 70 ("The write direction"): "The key arrow points along the first coordinate axis… the answer marker moves from 0 to 1 on a ruler whose target is 2" — the first associative view draws a read circuit and a write circuit, with no key arrow or ruler. Line 336 ("A gradient through a gradient"): "along the time axis… Slow parameters feed the key, value and rate from above… In the inference view…" — `OuterDrawing` has no time axis and no inference view. A learner reading these looks for parts that do not exist. Fix: draw the described pictures (see the gaps below) or rewrite the paragraphs to walk through what is drawn.
5. [C] **The canonical MAC/MAG/MAL picture is mostly sentences.** `JunctionsDrawing` (TitansDrawings.jsx:159) draws the MAC grid, then writes MAG as "P + local attention → a", "write x → Mφ′(x) → tanh(m)", "output a⊙tanh(m)" and MAL as one text line "[P | X] → memory layer → transformed rows → sliding-window attention → output". The paper's three-variant figure, which the prose (lines 260, 270) walks through as lanes, a gate and blocks in series, is not drawn. Fix: draw the three variants as block diagrams in the module vocabulary (top-to-bottom data flow, memory/attention as operation boxes, ⊗ gate for MAG, two blocks in series for MAL, persistent prefix as an amber row entering attention), one stacked panel each.
6. [E] **Select options are cut off at every width.** `.titans-controls > *` flexes to about 160 px, leaving 106 px of text room at 390, 159 at 768 and 182 at 1280 for each select. At 390, 380 options in 9 selects are clipped ("Carry W, S and recent rows" needs 412 px, "Keep differentiable write" 381, "Second association" 304, even "Present" 119 and every rental date); at 1280, five selects still clip ("Carry W, S and recent rows", "Keep differentiable write", "First/Second association"). The learner cannot read the current choice. Fix: let selects take the full row width, or use short option names.
7. [E/B] **Raw notation, run-ons and a learner-visible internal file name.** Raw markup: "*carried values*" (444), "*Titans: Learning to Memorize at Test Time*" in link text (526), "O(d_key d_value)" (444), "prediction_z×σ2011+μ2011" (368). Run-ons: "as(W₁,b₁,W₂,b₂)" (208), "Paper§4.4" (256), "yield−.5" (488), "At w0,key 1,target 4" (540), "known90°" (568), "zero-to 2000" (420), "remains0" (726), "b₂−.1 give z−.3" (732), "is(−2−6)/2" (748). Drawing labels write subscripts as digits: "arrival1 → gradient" (FrequencyDrawing), "card1", "h1", "z1", "gate1", "y1". A code block's file name renders as `titans-multi-memory-architecture-example-03.py` (the brief forbids `<topic>-example-NN` names). Fix: `InlineMath` or Unicode subscripts, the missing spaces, and a learner-facing file name.
8. [B] **Author and process language reaches the learner.** "The supplied neural_memory.py" (232), "The supplied memory_mechanisms.py… retains its actual arrays" (316), "The original functional tuple route below owns the saved rental-model format" (238), "owns the explicit linear… gradient" (440), "The two new programs" (454), "the original packet checker as a reproduction supplement, alongside all unchanged scientific data/protocol/result assets" (770), "The original experiment record is dated 13 September 2026" (776). The downloadable `check_author_packet.py` begins "Author numerical checks; independent browser/reviewer checks remain deferred." Fix: describe the subject and the files' contents only; rename the checker.

## Diagram and illustration gaps

1. **Lifetimes of the three stores (§1)** — currently four stacked grids and prose. Proposed drawing: a cyan strip of positions x₁…x₇ with a bracket "recent window" under x₅–x₆; grey arrows from x₁…x₄ into an amber 2×2 fast-weight grid φ with a violet S beside it; an amber prefix row P above attention with no incoming arrow, labelled "same for every request"; a second state at position 8 showing the bracket moved, φ changed, P unchanged. Place before line 32.
2. **Write direction (§2)** — currently prose only. Proposed drawing: key k=(1,0) as an arrow on fixed ±2 axes, the two weight cells with the one receiving gradient highlighted, and a number line with target 2, old answer 0 and new answer 1. Reuse `KeyGeometry`. Place beside line 70.
3. **Inner/outer loop on a time axis (§6)** — currently a two-row scalar circuit. Proposed drawing: positions t=1…3 left to right; at each, fast φₜ₋₁ → inner ∇ → φₜ → read; slow parameters (W_K, W_V, θ) above feeding every step; an orange dashed outer-gradient arrow running back from the task loss through every φ; a second panel "inference" with the slow row frozen (grey) and only fast states advancing.
4. **MAC/MAG/MAL** — see finding 5.

## Minor findings

1. The rental "Nine actual rental products" drawing stacks each W₁ value on its "W₁ first row coordinate n" label (8 overlaps at every width), and one drawing has a line through "0.01".
2. The query lab puts the "k" and "q" labels on top of each other when the query equals the key (sweep: Query y=2).
3. `.titans-flow { overflow-wrap: anywhere }` lets long words split mid-word in narrow cells.
4. Several practices are close to the body even where the numbers change: practice 1's overlap identity, practice 2's "not a complete reset" (line 144), practice 10's window objective (line 548 with targets 1/3). Acceptable once finding 3 is fixed, but worth a second look.
5. The opening "What you will understand." / "Before starting." / "Explore as you read." bold prefixes repeat the shared opening's own headings.
6. FixedFactorsDrawing labels "factor -0.5" etc. with a hyphen-minus.

## Verified clean

- No page-level horizontal overflow at 390, 768 or 1280; no console errors; no literal undefined/NaN/Infinity/null in rendered text or any of the 23 lab sections across the sweep (every number, select option and button driven at 390); no SVG mark or label outside its drawing at any swept state.
- `node scripts/find-jsx-comma-text.mjs` on the topic and its three lab files prints nothing.
- Every number listed under "Programme reruns" matches the page.
- Colour follows the module vocabulary (cyan data, amber parameters, violet computed, orange dashed gradients); no green. Labs open with a live result and no prediction gate.
- The stability lab keeps its curve inside the ±12 range at every rate up to 2.5.

Evidence kept here: `junctions-390-cut.png` (MAC/MAG/MAL at 390, first sight) and `places-1280.png` (the §1 drawing). Measurements, sweep and select logs are in the session scratchpad under `review/b3tm/ti/`.

## Corrections

Fixer pass, 2026-12-05 (reading-flow rework). Built to `dist-fix-dl40` and checked on port 7097 in an Edge profile with a real 32 px default font at 390, 768 and 1280.

### Material findings

1. **Drawings scroll sideways.** Every drawing was redrawn at most 420 units wide and now scales to the column (`max-width: 100%`, `height: auto`, width in rem); the scroll wrapper and the "Picture continues horizontally" hint are gone. Wide multi-part drawings were recomposed as stacked vertical layouts (q/k/v projection as matrix-equation rows; the nonlinear forward and backward passes as grids; rental key and network as row tables and a heat map; outer loop as forward/backward columns). Long sentences moved out of the SVGs into the prose. Labels have a dark halo. The six body tables now wrap and turn into labelled cards when too narrow, and the four long display equations are split over lines and sized to the column. Final check (`fix-check-results.json`): page overflow 0, no sideways scroller, no display equation overflow, no clipped word, no drawing label under 12 px, outside its drawing, overlapping another label or crossed by a line or fill, at 390, 768 and 1280 with the 32 px font.
2. **Controls far from what they change.** The four shared cases are gone. Each lab owns its state and draws only what its controls change: §2 first write and interference; §3 update history and stability; §4 nonlinear write; §5 projection branch, gated position and continuation; §6 scalar and nonlinear outer loops; §7 saved network and arrival edit; §8 chunk rule; §10 objective. Duplicate views (keys, targets, flags, extent, schedule, inspect) were merged into these labs. The interference lab draws its key/query plane and read change as one drawing; the rental replay was split into an edit lab (counts and forecasts around the edited day, then the edited-minus-real difference) and an inspect lab (key, forecast and write size for any real 2012 day). Measured control-to-change gaps (every control, figure-local, by diffing each drawing/readout/table): largest 824 px at 390, 819 at 768, 886 at 1280, all under one screen. Lab sweeps (each choice combination × every slider step, plus repeated button presses; 707 states per width at 390 and 1280), the full 5⁴ key/query grid and rental counts 0, 1 and 20000 on four dates: no geometry issue and no undefined/NaN/Infinity/null.
3. **Practice leaks.** New setups, recomputed:
   - P2 is now a three-weight "end the document with η = 0, α = 1" step: S′ = w′ = (−0.2, 0, 0.1); it adds the point that the fresh gradient was evaluated on the old document. The reset drawing now uses symbols only.
   - P3 uses key 2, w₀ = 0.5, targets 3, −1, rate 0.1: 0.34 sequential, 0.5 anchor (the chunk lab only has key 1).
   - P9 uses key (2, 1), target −1, rate .1 (the nonlinear lab only has key (1, 1)): read 1.462117 → −0.718947. `memory_write_walkthrough.py` no longer computes the negative-target read (rerun: stdout unchanged apart from that removed line).
   - P4 now compares seed 7 against the previous-day baseline by MAE and by RMSE (they disagree: 867.34 > 843.81, 1220.14 < 1222.25); the body no longer states the seed-7 comparison or the count of seeds that lose to the baseline.
   - P8 is a new chunk-boundary causality diagnosis (non-causal convolution, final-state reads, future-queried retrieval prefix, whole-sequence normalization), not the body's memory-version argument.
   - P7 now uses gradient 4 → −1, rate .05, retention .8: first positive at n = 8. `memory_mechanisms.py` stored the old P7 answer (`momentum_reversal_steps_eta_09`); that line was removed, the program rerun here, and `mechanism-results.json` replaced with its output (identical apart from the removed key).
   - P10 uses targets 3 and 7, rate .12: .6 window, .84 latest (the body's .5/.75 no longer coincide).
   - `check_author_packet.py`'s practice assertions are removed; the checker is now `check_results.py` (rerun here: all checks pass) and the downloads, run commands and provenance point to it.
4. **Walk-throughs describing absent pictures.** §1 now draws the strip, recent-window bracket, arrows into φ, prefix and the second state at position 8; §2 draws the key direction, weight cells and answer ruler (`WriteDirectionDrawing`); §6 draws inner/outer loops on a time axis with a training and an inference panel. Each paragraph walks through what is drawn.
5. **MAC/MAG/MAL.** Three block diagrams, one stacked panel each, in the module vocabulary (cyan inputs, amber prefix, operation boxes, ⊗ gate, two blocks in series for MAL).
6. **Cut-off select options.** Only one select remains (rental date); it takes the full row. Choices use button groups. The one remaining select (rental date) has 279 px of text room at 390 for its longest option of 180 px.
7. **Raw notation, run-ons, file name.** All listed instances fixed (InlineMath for O(d_key d_value) and ŷ_z σ₂₀₁₁ + μ₂₀₁₁; italics as `<em>`; spaces restored); drawing labels use Unicode subscripts; code blocks are named `use_neural_memory.py`, `run_programs.sh` and `replay_step.py`.
8. **Author/process language.** Rewritten in the prose, the ending, the checker docstring and output keys, and `data-provenance.md` (rewritten for learners).

### Diagram gaps
1–4 drawn as above.

### Minor findings
1. Rental W₁ products drawing replaced by a heat map with z, h and W₂ columns; no overlapping labels.
2. Key/query labels sit on opposite sides of each arrow; equal vectors get one "k = q" label; the full 5 × 5 × 5 × 5 grid was swept.
3. `overflow-wrap: anywhere` replaced by `break-word`.
4. Practices 1, 2 and 10 now differ in context or numbers from the body (see 3).
5. Opening bold prefixes removed.
6. Factor labels use a true minus.

### Removed on purpose
- The rental inspection no longer compares an edited history with the real one: the edit and the inspection became separate labs so each control sits near what it changes. The edit lab still shows the edited-minus-real forecast difference.
- The §3 note about repeating key (2, 2) with target 5 (growth is covered by the stability lab), the chunk lab's highlighted-step choice, and lab-navigation paragraphs such as "Change the targets separately…".
- `check_author_packet.py` is reduced to a stub that runs `check_results.py`; the coordinator will remove it. The draft copies under `docs/teaching/drafts/titans-multi-memory-architecture/` (not served) were not touched.

Evidence: `fix-check-results.json`, `fix-places-390.png`, `fix-mac-390.png`, `fix-interference-390.png`, and the check scripts `tcheck.cjs` and `extra.cjs` in this folder.

## Closure (round 1), 2026-12-05

Verdict: **not accepted: 4 material items, 7 minor.** Every original finding, diagram gap and minor is closed except where listed below. The rework itself is sound.

Build: `dist-review144` on http://localhost:4797, build started 15:22:42. Every topic source is older than that (newest is TitansDrawings.jsx/TitansFlowStudy.jsx at 14:47:44). Ledger proposal: all 24 raw-byte SHA-256 hashes recomputed and match.

### What I checked
- **Prose against HEAD** (`git show HEAD:…topic.jsx`, sentence diff): no correct explanation, caveat or source was lost beyond the stated removals. I also noticed one sentence that was removed to stop the P4 leak: "the previous-day baseline beats two adaptive runs in development and one in assessment". The body now says the comparison depends on the seed, the window and the measure, and the numbers stay in the result table. I accept that.
- **Practices** (Python `-B`, `closure/titans/recompute.py`): P1 (2.3, −0.4), +1.2; P2 S′ = w′ = (−0.2, 0, 0.1); P3 0.34 / 0.5; P4 MAE 867.34 > 843.81, RMSE 1220.14 < 1222.25, seed spread 1152.38–1220.14 (from rental-results.json); P5 2 / 0.5 / −4; P6 96 MiB; P7 old steady state −1, new 0.25, first positive at n = 8; P9 read 1.462117, gradients and updated arrays as stated, new read −0.718947; P10 0.6 / 0.84. All correct.
- **Leak check:** I checked the rendered body text, the drawing labels, every lab's reachable range (chunk key fixed at 1, history lab has 2 weights, nonlinear lab key fixed at (1, 1), objective targets up to ±4, outer lab setup fixed), the programmes and mechanism-results.json (P7 key gone; the programmes contain no practice numbers). No leaks found. P8 builds on two causes the body names (a future-written read and a future-queried prefix) but asks for further ones; that is acceptable.
- **Programmes** (offline, scratch copies): `memory_write_walkthrough.py` and `titans_learning_routes.py` print the page's numbers. `memory_mechanisms.py` rewrites mechanism-results.json byte-identically. `check_results.py` passes all checks. I did not rerun `rental_memory_study.py`; its hash is unchanged since September.
- **Page checks** (direct load, real 32 px font, 390/768/1280, plus 16 px at 1280):
  - page overflow 0 and no console errors;
  - the only sideways scrollers are code `pre` blocks (a known shared item);
  - no SVG label under 12 px, outside its drawing, overlapping or crossed by a stroke (40 drawings).
- **Labs:** I swept 1,102 states at 390 (every slider step × every choice, plus repeated buttons) and found no geometry issue and no undefined/NaN/null. I also checked rental counts 0, 1 and 20000 on 1 Jan, 2 Jul and 31 Dec.
- **Control distance:** largest gap 781 px at 390, 819 at 768 and 886 at 1280. All are under one screen.
- **Other scans:**
  - CSS braces are balanced in all four stylesheets.
  - `find-jsx-comma-text.mjs` is clean.
  - No JSX line-break run-ons.
- **Looking at the pages:** I looked at all 63 figures, labs and tables at 390, and the 16 px pass at 1280.

Evidence: session scratchpad `closure/titans/` (`tt.cjs`, `rental.cjs`, `splits.cjs`, `res-*.json`, `sheets/`, `shots/`).

### Material (blocks closure)
1. **Wrong arithmetic in BudgetDrawing** (TitansDrawings.jsx:365). The label "2 × 2,097,152 × 2 × 4 B = 16 MiB" multiplies out to 32 MiB, because 2,097,152 is already both slabs (2dH). Write "2,097,152 × 2 × 4 B" or "2 × 1,048,576 × 2 × 4 B".
2. **The stability lab's drawing hides what it teaches** (TitansFlowLabs.jsx:157–174). The axis is fixed at ±12 with 9 units per residual unit. For every rate from 0 to 2 the curve stays within ±9 units of zero and looks flat at every width, at 32 px and at 16 px. Those rates cover the shrinking, exact-fit, alternating and boundary cases the prose asks the learner to reach. Fix: scale the axis to the largest |r| shown and label that extent, or give the growth case its own extent as FixedFactorsDrawing does.
3. **MAG is drawn and described against the paper and the lesson's own table** (MagDrawing; topic line 270). In the paper's MAG, x̃ = [p ‖ x] feeds both the sliding-window attention and the memory (o = y ⊗ M(x̃)). The §5 table also says "Persistent prefix and sequence feed a local attention branch and a neural-memory branch". The drawing sends the prefix only to attention, and line 270 says "window attention (with the prefix) and the neural memory". Fix: add the prefix wire into the memory lane and reword line 270. The gated-block lab can stay a declared specialization.
4. **Process words attached to programmes, runs and linked files:**
   - the displayed programmes use a function named `fixture()` (memory_write_walkthrough.py:15/62, titans_learning_routes.py:7/17/64);
   - "The recorded run used Python 3.12.14…" (topic line 415 and data-provenance.md line 27);
   - "reproduce the recorded protocol" (477), "their recorded execution environment" (786), "its recorded results" (788);
   - the linked experiment-protocol.md contains "Author verification:", "forecasting packet" and "so this packet runs independently offline".

   Fix: rename the function (for example `starting_parameters`) and rerun both programmes to confirm identical stdout. Reword the sentences, for example "These results were produced with…". Reword the protocol's learner-facing labels without changing its decisions, keeping it identified as written before the run.

### Minor
1. File names split mid-word at 390 (`memory_write_w|alkthrough.py`, `titans_learning_r|outes.py`, `neural_memory.p|y`, …) in the "Read and run …" headings, in the shared code-block headers and in the download list. Fix: insert `<wbr>` after underscores in the topic headings. The shared header and download list are a shared follow-up.
2. In table card mode, every question heading prints with a doubled mark: "What is stored?:", "What changes during one sequence?:", "How is it used?:". The cause is `.titans-table dt::after { content: ':' }`. Fix: drop the colon after a "?".
3. The rental edit readout prints "2.00e4 rentals arrive" for 20000, and "1 rentals arrive" for a count of 1. Fix: print a grouped integer and handle the singular.
4. In the training panel of InnerOuterTimeDrawing, the dashed outer-gradient route runs along the bottom to φ₀ and separately to the slow row. It does not pass back through each φ, as its label "outer gradient, back through every φ" and line 346 say. Fix: draw backward arrows along the φ chain, or reword.
5. P4 says "using the table in §7", but the RMSE values are only in the complete result table under the bar chart. Fix: say "the complete result table in §7".
6. The `check_author_packet.py` stub is still served from public/learn-assets. It is not in the download list; the coordinator plans to remove it.
7. The credit bars in NonlinearOuterLab use e-notation (3.48e−5). This is readable, but a short note on the notation, or fixed-point values in units of 10⁻⁵, would help beginners.

## Corrections (closure round 1)

Material:
1. BudgetDrawing (TitansDrawings.jsx:365) now reads "2 × 1,048,576 × 2 × 4 B = 16 MiB" (two slabs × entries per slab × w and S × 4 bytes).
2. StabilityLab: the residual axis now scales to the largest |r| shown, rounded up to 1, 1.5, 2, 3, 5, 8 or 12, with five ticks and the label "axis fits the largest |r|: ±E". Rates 0 to 2 show ±1, so the shrinking, exact-fit, alternating and boundary cases use the full height; rate 2.5 shows ±12. The prose before the lab says the axis resizes and prints its extent.
3. MagDrawing now draws one row p₁ p₂ x₁ x₂ x₃ that splits into both window attention and neural memory M; the title says so. Line 270 now says "the prefix and the input together feed both lanes". The gated-block specialization paragraph now states that in this small example the prefix enters attention only, not the memory write.
4. Process words: `fixture()` renamed to `starting_parameters()` and `fast_fixture()` to `fast_starting_parameters()` in the public memory_write_walkthrough.py and titans_learning_routes.py (the line that called it twice now uses a local `start`). Both reruns (offline, scratch copies) print byte-identical stdout to the pre-change copies. Topic lines 415/435/477/786/788 and data-provenance.md line 27 reworded ("These results were produced with…", "reproduce the experiment", "the versions they were run with", "write its result files"). experiment-protocol.md: "packet" wording, "Author verification:" (now "Checks before reporting:") and "phase two" reworded; missing spaces before numbers restored ("all 731", "Seeds 3, 7, 19", …). Decisions, dates and the "declared before executing" statement unchanged. The drafts copies were not touched (the existing checker reads those).

Minors fixed: 1 (`<wbr>` after underscores in the five "Read and run …" headings; shared header/download list left as shared follow-up), 2 (dt headings ending in "?" or ":" get no extra colon), 3 (edit readout prints a grouped integer and "1 rental arrives"; 20000 → "20,000 rentals arrive"), 4 (training panel: the dashed outer gradient now enters φ₃ and runs back φ₃→φ₂→φ₁→φ₀ with an arrow in each gap; the slow-row route stays), 5 (P4 says "the complete result table in §7"; answer unchanged), 7 (prose before NonlinearOuterLab explains e-notation: 3.48e−5 = 3.48 × 10⁻⁵). Minor 6 (check_author_packet.py stub) left for the coordinator.

Checks: `dist-fix-dl40` on port 7097, Edge, real 32 px font, 390/768/1280: page overflow 0, no console errors; check-fn.js clean on the MAG, budget and training drawings and on the stability lab at all 51 rates × steps 1 and 6; the five headings break only at underscores (3 lines at 390); edit readout at 0/1/20000 as above. Screenshots looked at: scratchpad `fix-dl40/shots/` (mag, time, budget, stab-*, h3-*, table1-*). `npm run check:content` passes. Ledger proposal content hashes refreshed for the 9 changed files.

## Closure recheck (round 2), 2026-12-06

Verdict: **ACCEPT.** Every round-1 material item is closed, the listed minors are fixed (minor 6, the `check_author_packet.py` stub, stays with the coordinator), and I found no regressions.

Build: `dist-review147` on http://localhost:4796, build started 23:45:08 on 5 December. Every topic source is older than that; the newest is the topic file at 23:23:56. The served `memory_write_walkthrough.py`, `titans_learning_routes.py` and `experiment-protocol.md` are byte-identical to `public/`. Ledger proposal: all 24 raw-byte SHA-256 hashes recomputed and match.

Scope: the round-1 Closure items and "Corrections (closure round 1)", plus regressions. The drafts copies under `docs/teaching/drafts/` still use the old names; that is a known follow-up and was not checked.

- **Budget label:** the drawing now reads "2 × 1,048,576 × 2 × 4 B = 16 MiB", which is 16,777,216 B. Correct. I looked at it at 390 and 1280.
- **Stability lab:** I swept every rate (0 to 2.5 in steps of 0.05) against every step count (1 to 6) at 390 and 1280, 306 states per width.
  - The "±E" label always equals the smallest of 1, 1.5, 2, 3, 5, 8 or 12 that covers the largest |r|.
  - Every dot stays inside the axis, and the largest |r| fills at least 66 of the 108 half-height units, so no case looks flat.
  - check-fn found no issue in any state, and the labels are 13.3 px at 390.
  - I looked at the decay (0.05), exact-fit (1), alternating (2), boundary (1.5, 1 step) and growth (2.5, ±12) cases. Each shows its behaviour.
- **MAG:** one row p₁ p₂ x₁ x₂ x₃ now splits into window attention and neural memory M, and the two lanes meet at ⊗. The paragraph at line 270 says "the prefix and the input together feed both lanes". The gated-block paragraph says that in this small example the prefix enters attention only. This now agrees with the paper and with the §5 table.
- **Renamed functions:** the rendered code blocks contain `starting_parameters`/`fast_starting_parameters` and no `fixture`. I reran both programmes offline from scratch copies (Python 3.12.8). Their output matches what the page states: read .44466551; other query 3.523188 → 3.841793; prediction 1.5, loss .125, derivative −3, next rate .28, next loss .0512; manual and functional reads agree.
- **Process words:** none remain in the rendered text or in the linked protocol and provenance. The remaining hits are plain meanings ("retained momentum", "historical memory", "forecast is recorded before the target is revealed"). The protocol now says "Checks before reporting:" and keeps its "Declared … before executing" statement.
- **Minors:**
  - Minor 1: the "Read and run" headings break only at underscores.
  - Minor 2: card headings ending in "?" get no extra colon; "Component" still gets one.
  - Minor 3: the edit readout code pluralises correctly and prints grouped integers.
  - Minor 4: the training panel's dashed route now runs φ₃→φ₂→φ₁→φ₀, with no label collision at 1280 or 390.
  - Minor 5: P4 now names "the complete result table in §7".
  - Minor 7: there is an e-notation note before the lab.
- **Regressions:**
  - With the 32 px font at 390, 768 and 1280, and with the 16 px font at 1280: page overflow 0 and no console errors. The only sideways scrollers are code `pre` blocks (a known shared item). check-fn found no label issue in any of the 40 drawings.
  - `find-jsx-comma-text.mjs` is clean, and the CSS braces are balanced.
  - Words split across lines only at hyphens and at the inserted underscore breaks.

Evidence: session scratchpad `closure/titans2/` (`target.cjs`, `stab2.cjs`, `code.cjs`, `tt.cjs`, `res-*.json`, `code-1280.json`, `run/*.out`, `shots/`).
