# Learning Rate Schedules (Cosine, Warmup, OneCycleLR) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (topic and `LearningRate*` components unchanged in the working tree). Reviewer: independent.
Verdict: material improvements

Evidence: rendered production build at `http://localhost:4795/learn/topic/learning-rate-schedules-cosine-warmup-onecyclelr`. I captured full-page tiles at 1280×900 (85 tiles), 390×844 (127) and 768×1024 with `html{font-size:200%}` (272), plus extracted page text. I read contact sheets of every desktop tile, phone sheets for sections 1–4 and sampled 200% tiles in sections 2 and 8. Scratch: `scratchpad/conformance/batch03/lr/`, `lrs/`, `lr_check.py`, `eq.cjs`. The page has no horizontal overflow at any layout and no page errors.

## Material findings

1. [D] Practice 1, 2, 5 and 9 (`src/learn/data/topics/learning-rate-schedules-cosine-warmup-onecyclelr.jsx:487` onward). These exercises reuse the body's worked examples with the same numbers, so the full answers are already printed above them. The body does not just state the final number: it prints every intermediate value, and in one case even the same explanation the exercise asks for.
   - **P1** (T=6, W=2, M=.12, m=.02, "four decay updates but five points") repeats section 3 and L11. That section lists all six rates and gives the same "four later decay intervals … five boundary/sample points" explanation.
   - **P2** (h=4, e₀=2, rates [.1,.3], ε=±.5) repeats the section 4 tree (L14) and the variance bars. Those print the mean −.24, variance .0226 and expected squared error .0802.
   - **P5** (θ=3, λ=.2, [.1,.1] vs [.2,0]) repeats the section 5 deeper decay figure and table. They print 2.8812 versus 2.88.
   - **P9** (12 updates, pct_start=.30) repeats the L24 magnification. It prints the straddling samples 2 and 3 and the maximum .198884.
   - **P8** (second half) asks for the r=.5/.75/1/1.25 classification. The section 4 deeper table prints that classification exactly.

   This breaks the rubric's transfer requirement: the exercises do not change the numbers or the context. Fix: change the numbers in each, for example:
   - P1: T=7, W=3, M=.3, m=.03.
   - P2: h=3, e₀=1, rates [.2,.5], ε=±.4.
   - P5: λ=.25, rates [.15,.05] vs [.05,.15] vs [.2,0].
   - P9: T=20, pct_start=.33.
   - P8: r=.4, .6, 2.

   Recompute the solutions with the scratch programmes.
2. [C] L44 "Policy-only comparison: nine matched runs" (`LearningRateStateFigures.jsx:71`). The figure is a 3×3 grid in which every cell reads "120 updates", followed by a factor table. It shows no data and no structure; it is formatted text (failure mode 15). Meanwhile the experiment's actual result appears only as program stdout: constant [.076153, .189687, .08856], linear [.075919, .066271, .076825], warmup/cosine [.073893, .065025, .078241]. That result is the section's main lesson: policy means differ mostly because of one stream (constant, stream 7), and the ranking changes from stream to stream. Fix: see diagram gap 1.
3. [C] Several core state mechanisms are drawn as sentences joined by arrows rather than as the objects themselves:
   - L05: the three optimizer events and the rate field they consume.
   - L36: the plateau register transition.
   - L34: sequential probe versus restored copies.
   - The deeper suffix-proof block diagram (section 4).
   - L42: the checkpoint fields.

   Each is a column of bordered sentences with "↓" or "→" (desk tiles 006, 031, 055–058, 069). Section 2's foundational object, the optimizer–scheduler handshake, therefore first appears as prose boxes. It is drawn properly only later, in section 5, by the `param_groups` read/advance/write figure (L27/L28 area). Fix: see diagram gaps 2–4. Redraw L05 using the L27 anatomy: a `param_groups[0].lr` cell, an optimizer box that reads it, and a scheduler box that writes the next value. Then reuse that same drawing in section 5.

## Diagram and illustration gaps

1. **Policy comparison across streams** (section 9, replaces L44). Currently it is the grid of identical cells plus stdout. Proposed drawing: a strip plot with policies on x (constant grey squares, linear cyan triangles, warmup/cosine amber circles, matching the L09 policy encoding) and validation MSE on a zero-based y axis.
   - Plot three marks per policy, one per stream.
   - Join each stream's marks across the policies with thin neutral lines labelled "stream 2/7/19".
   - Annotate the constant stream-7 outlier (.1897) and each policy mean as a short tick.

   The caption should note that the ranking of linear versus warmup/cosine flips between streams 2/7 and 19, so no universal winner follows.
2. **Optimizer–scheduler handshake at first use** (section 2, L05). Currently it is a sentence column. Proposed drawing: a two-lane timeline.
   - The top lane holds the stored `lr` cell, drawn as an actual cell whose value changes .2 → .1 → .05.
   - The bottom lane holds the events `optimizer.step()` (read arrow from the cell, solid) and `scheduler.step()` (write arrow into the cell, dashed).
   - Mark three update ticks u=0,1,2 under the lanes, plus a hollow "prepared .025" cell after the budget ends.

   Section 5's L27 anatomy should then extend this same drawing.
3. **Plateau state machine** (section 7, L36). Currently it is ◇/□ sentence rows. Proposed drawing: four register cells (best, bad, cooldown, rate) drawn as boxes, repeated for observations 2 and 3 side by side.
   - Arrows between the two copies are labelled with the test that fired: ".9 < .88? no → bad+1" and "bad 2 > patience 1 → rate ×.5, cooldown=1, bad=0".
   - Each changed cell gets an amber outline.

   This connects directly to the lab's ledger table.
4. **Sequential probe versus branched trials** (section 6, L34). Currently it is sentence boxes. Proposed drawing: a small parameter/loss sketch.
   - On the left, one path θ₀→θ₁→θ₂… with rate labels that grow and the loss read at each new point (solid arrows).
   - On the right, one saved state S with two dashed branches A and B, each running the same budget from S.

   Label the left side "observations not independent" and the right side "independent trials from the same saved state".

## Minor findings

1. [C] The same two-phase OneCycle rate/momentum plot is drawn three times in section 5: L22 (twelve used rates), the L23 lab default, and L25 (rate, momentum and weight). Fix: drop L22's separate plot, or start L25 directly from the lab state, so the reader does not see one curve three times.
2. [C] The plateau lab (section 7) has six inputs: sequence textarea, patience, threshold, cooldown, selected observation and reset. The skill's usual limit is 1–3 controls. Patience, threshold and cooldown are all taught just before the lab, so this is defensible, but "Selected observation" duplicates the ledger table below. Consider removing it, or making table rows selectable instead.
3. [C] L11 warmup lab: the "Minimum / peak ratio" field displays the raw float `0.16666666666666666` (desk tile 012). Fix: round the displayed default, e.g. 0.1667, or set the field to the floor m=.02 directly.
4. [B] The table caption at `…onecyclelr.jsx:61` repeats the section heading "2. Choose what the clock counts". Fix: use a caption such as "Four clocks and what one interval means".
5. [E] At 390 px, five display equations overflow inside `katex-display` scroll containers with no visible cue: q_u=1−η_u h, the moment recurrence, the unrolled variance, the warmup piecewise formula and the second-moment bound (scrollWidth 446–511 versus 350). The right-hand terms (`h`, `E[e²]=μ²+v`, the last product) look cut off. Fix: break these into stacked `aligned` lines below 480 px.
6. [E] At 768 px with 200% text, the site sidebar keeps about half the viewport, leaving a reading column of roughly 380 px. Code output and the continuation table scroll sideways. This is a site-shell issue, not specific to this lesson.
7. [B] L22 notes the post-budget prepared OneCycle rate .006225, which is larger than the final .0002, but the text never says why. PyTorch evaluates the last cosine phase at progress 10/9 > 1, so the curve turns back up. One sentence would remove the puzzle.
8. [C] The Iris "validation MSE after sixty updates" dot strip shows three nearly coincident dots on a 0–0.5 axis. The caption explains this honestly, and the comparison is intentionally null, but the table carries all the information. Acceptable as is; optionally replace it with the table alone.

## Verified clean

- **Coverage (A).** All eight blueprint outcomes are taught in order:
  - the scalar multiplier with the stable-constant counterexample;
  - finite warmup/cosine, stepped, geometric and one-cycle schedules with declared endpoints;
  - consumed versus prepared rates (L06, L27);
  - accumulation, skips and commits (L39–L41, `accumulation_skip.py`);
  - exact moments and noise contributions;
  - plateau state, patience, cooldown and floor/eps;
  - the native PyTorch plus full checkpoint resume;
  - controlled comparison with real (Iris) data.
- **Numbers (A).** I recomputed these independently with `python -B lr_check.py`, and every one matches the page:
  - warmup/cosine sequences (T=6; T=8 with W=0/1/3/7), cosine T=12, and T_max=4/3;
  - the two-step tree (mean −.24, variance .0226, .0802);
  - the 4-step moments (1.016064 / .033675 / 1.066061) and sixteen atoms (.5814 / .01227492 / second moment .35030088);
  - the suffix contributions, v∞=.015625, and the rate-sum partial sums;
  - OneCycle two- and three-phase rates and momenta, the .30 straddle (.177366/.198884) and the post-budget .006225/.00118;
  - constant-gradient weights −4.213121 / −1.570093 (mine gives −4.213122, a rounding difference);
  - restart weights −.725 / −1.45 / −1.03 and snapshot −.644772;
  - warmup fixtures [.4,.16,.064]/[.8,.48,.192] and [−1.4,1.96,−2.744]/[.2,−.12,.168];
  - decay 2.8812 / 2.88 / 2.882368, and 1.790857 / 1.795255.
- **Plateau semantics (A).** I traced every row of the plateau ledger by hand against PyTorch ReduceLROnPlateau semantics: strict `a < best − threshold` in abs mode, cooldown decrement clearing bad, reduction when bad > patience, and the eps rule. All rows match.
- **Necessary conditions retained (A).** The diminishing-rate argument states its full assumptions (independence, centered noise, bounded variance, deterministic rates, eventual 0≤q≤1) and is not over-generalised. The linear-scaling equality is shown with its frozen-gradient condition and a counterexample.
- **Foundational visuals (C).** Section 1 draws the actual object before anything else: the derivative ruler versus the parameter ruler with different units, 2-D displacement on equal axes with magnification, and the signed-error multiplier lab. Schedules are plotted as integer samples with interpolation guides, and consumed versus prepared points are visibly distinct.
- **Labs (C).** Labs are live on open, with no prediction gates.
- **Colour (C).** The policy encoding (constant grey square, linear cyan triangle, cosine amber circle, stepped lavender, geometric rose) is declared at L09 and kept afterwards. The noise views state their own role encoding locally, as the visual vocabulary allows. There is no green or olive decoration.
- **Code (D).** Scratch and library routes are both present: finite/moment scratch, native OneCycle/Cosine/WarmRestarts/Plateau/GradScaler/checkpoint, and Iris with LambdaLR. Recorded outputs agree with the prose. Hints and worked solutions exist for all ten exercises. P3, P4, P6, P7, P10 and the first half of P8 do change the numbers or the context.
- **Rendering (E).** There is no page-level overflow at 1280, 390, or 768 with 200% text, and no runtime errors. Inline-figure SVG labels I inspected at desktop and phone width show no overlaps.

## Corrections

Author: topic author, 2026-10-19 (improve mode, scoped to this record). This is an author record, not independent confirmation.

Files changed:
- `src/learn/data/topics/learning-rate-schedules-cosine-warmup-onecyclelr.jsx`
- `src/learn/components/lesson-labs/LearningRateFoundationFigures.jsx`, `LearningRateNoiseFigures.jsx`, `LearningRateCycleFigures.jsx`, `LearningRateStateFigures.jsx`, `LearningRateReadingPrimitives.jsx` (selectable ledger rows), `learning-rate-reading.css`
- New: `src/learn/components/lesson-labs/LearningRateMechanismDrawings.jsx` (handshake, plateau registers, probe/branch sketch, checkpoint fields, suffix proof, stream strip plot).

Models and programmes are unchanged. The topic entry's header still says it is generated from `content-prepared/lesson.md`; that manuscript is now stale, and the proposal names the entry as the manuscript.

Checks (scripts in the local topic folder `docs/teaching/math-foundations-reading-flow/learning-rate-schedules-cosine-warmup-onecyclelr/`):
- `check-conformance-practice.py` (`python -B`) recomputes every new practice number from scratch. Practice 9 is also checked against `torch.optim.lr_scheduler.OneCycleLR` (local torch 2.6.0; two and three phases, max error 0).
- `check-practice-leaks-conformance.mjs`: 57 answer and setup needles for all ten tasks, searched in the lesson body before practice, every `LearningRate*` figure/lab source, both model files and every programme and recorded output in `public/learn-code/learning-rate-schedules/`. Four lab-reach checks compare changed inputs with fixed lab values and ranges. Result: 0 failures.
- `check-conformance-browser.cjs` against a private production build on port 5870, at 1280 px, 390 px and 768 px with 200% root text. It found: page overflow 0 at all three; 0 labels outside or overlapping and 0 marks outside any drawing; 0 page errors. A 62-state sweep at 390 px drove L03, L09 (T 4/24, W 0/max, floor 0/.12), L11 (all policies × u 0/11), L15 (η 0/1.25, σ 0/1), L23 (2 variants × 3 budgets × 3 fractions), L27, L32, L37 (patience, threshold and cooldown extremes, plus row selection) and L41 (3 × 3). Result: 0 states with issues. Rendered-text raw `_ ^ { } \` hits are only code identifiers and filenames (`param_groups[0]`, `T_max`, `initial_lr`, programme names). Output and screenshots are in `conformance-corrections/`.
- Screenshots inspected: L05 at 1280 and 390; L28 at 390 and 768/200%; L36, L34, L42 and L44 at 390; L44 at 1280; L21 at 768/200%.
- Also passing: `npm run check:content` and `npm run check:repository`.

Material findings:
1. Practice leaks. Each listed task now has new numbers and a new context:
   - P1: a nine-update fine-tune with W=4, peak .3 and floor .03. The explanation part now asks for the repeated-peak convention: .3 consumed twice, last rate .055783.
   - P2: a sensor offset with h=3, e₀=1, rates .2/.5 and ε=±.4. Leaves −.36/.04/−.44/−.04, mean −.2, variance .0416, E[e²] .0816.
   - P5: an embedding weight with θ₀=4, λ=.25 and splits [.15,.05], [.05,.15], [.2,0]. Results 3.801875, 3.801875 and 3.8; the order is irrelevant but the split matters. Exponential approximation 3.804918.
   - P8: the rate pair is now asked at r=.4, .6 and 2.
   - P9: a twenty-update adapter with pct_start=.33. Boundary 5.6; samples .194949 (rise) and .199561 (descent, maximum); prepared .002933 and .000992.

   Two further leaks the review did not list were also removed:
   - L43 printed P6's .066142/.057201 answer; that branch and its table row are gone.
   - The L44 factor table printed P7's selection design (peaks .1/.2, 2,160/1,080 updates); the table is gone.
2. L44: the formatted grid is replaced by `PolicyStreams`. It is a zero-based strip plot with policy identities, stream lines labelled 2/7/19, mean ticks and the annotated stream-7 outlier .1897. A second magnification panel (.06–.08) shows linear versus warmup/cosine flipping at stream 19. The figure now follows the programme output, and a new paragraph walks through it.
3. Sentence-box mechanisms are redrawn:
   - L05: a `Handshake` drawing. A stored `lr` cell holds .2 → .1 → .05 for u=0,1,2. Solid read arrows go to `optimizer.step()`, dashed write arrows come from `scheduler.step()`, and a hollow .025 cell is never read. L28 reuses the same drawing with a second (momentum) field, replacing its text list.
   - L36: `PlateauRegisters` draws the four registers three times. Changed cells have amber outlines, and the arrows are labelled with the comparison and patience tests.
   - L34: `ProbeSketch` puts both panels on loss θ²: a sequential path with η .1/.3/.9, and saved state S with dashed branches A (η .1) and B (η .4).
   - L42: `CheckpointFields` draws five field cells, each wired to the part of the next transition it determines, merging into "same update 5".
   - L21: `SuffixProof` is an index-cell strip split at J. An early injection has a bracket over its later factors, and the late tail has its ≤S²Σ η² bracket. This replaces the two text flows.

Minor findings:
1. The one-cycle plot is no longer drawn three times:
   - L22 is now the single static two-phase rate and momentum plot.
   - The L23 lab shows one selected variant and opens on three phases.
   - L25 keeps only the weight path.
2. The plateau lab's "Selected observation" input is removed; ledger rows are now selectable buttons (checked: row 3 → aria-pressed true, readout updates).
3. The L09 floor field is now "Floor m (peak M = .12)" with value .02, so no raw float is shown.
4. The table caption now reads "Four clocks and what one interval means".
5. Five display equations are stacked with `aligned`/`gathered`, and the product bound was split too. The result is 0 KaTeX overflows at 390 px.
6. Left open (site shell): at 768 px with 200% text, six display equations still scroll inside `katex-display`. The cause is the roughly 380 px reading column beside the site sidebar, and it needs a shared layout change. Drawings fit, with a minimum SVG text of 11.7 px at that layout (10.8 px at 390).
7. L22's prose now explains .006225: progress 10/9 > 1 past the end of the half cosine.
8. The Iris dot strip is kept as is (optional finding). The comparison is intentionally null and shown at a zero-based scale.

Notation: real sub/superscripts replace θ_T, 2^T, e^(−x), γ^⌊u/K⌋, (m/M)^(1/(T−1)), (u+1)^r, L21's q_T₋₁, and the L11 readout's `^floor`/`^(…)`. `min_lr` and `eps` in prose are now code.

Also fixed: L02's y-axis labels were clipped outside the SVG. The L44 caption's unbreakable filename caused page overflow at 768/200%.

Pending: independent reviewer confirmation.

Ledger: `ledger-row-proposal.json` (revision 5) is written by `write-ledger-row-proposal-conformance.mjs`.

## Closure

Reviewer: independent (same reviewer as the original record), 2026-10-19. Checked against the working-tree source and the fresh production build at http://localhost:4795. Evidence is in scratchpad `conformance/batch03/closure/`: `elem.cjs` element shots `lr/{desk,phone,tab200}-L*.png`, `lr/text-open.txt` (rendered text with all disclosures open), `lrp.py`, `lrext.cjs` with `ext-L09/L23/L37.png`, and `l17.cjs`.

Verdict: **accepted**. Every material finding, diagram gap and minor finding is closed, or is open only as a site-shell item.

Material findings:
1. **Practice leaks: closed.** I recomputed P1, P2, P5, P8 and P9 independently in `lrp.py` and every value matches:
   - P1: [.075,.15,.225,.3,.274217,.206717,.123283,.055783,.03]; the colleague's convention repeats .3 and ends at .055783.
   - P2: leaves −.36/.04/−.44/−.04, mean −.2, variance .0416, expected squared error .0816.
   - P5: 3.801875 / 3.801875 / 3.8; exponential approximation 3.804918.
   - P8: contributions .000576/.0256/.01, sum .036176, mean .432, second moment .2228.
   - P9: .194949/.199561, final .0002, prepared .002933/.000992.

   I searched the rendered body before practice for 28 answer and setup needles. There are no hits apart from coincidental substrings inside unrelated numbers. The .066142/.057201 and 2,160/.112672 values now appear only inside the P6 and P7 solutions (topic lines 515 and 521). No lab can reach the new setups:
   - L09 has peak fixed at .12.
   - L15 has h fixed at 2 and one constant rate.
   - L23 offers T ∈ {12,24,48} and fractions {.25,.30,.50}.
   - The decay lab uses θ₀=3 and λ=.2.
2. **L44: closed.** It is now a real strip plot. Marks match the recorded stdout per stream: constant .0762/.1897/.0886; linear .0759/.0663/.0768; warmup/cosine .0739/.0650/.0782. The magnification panel shows the stream-19 flip, means .118/.073/.072 are labelled, and the prose walk-through follows. I looked at it at 1280, 390 and 768 with 200% text.
3. **Sentence-box mechanisms: closed.**
   - L05 is now a handshake drawing with stored-cell, read and write arrows, and L28 reuses it with the momentum field.
   - L36 shows the register boxes three times, with amber outlines on changed cells and the tests labelled on the arrows.
   - L34 is a loss-curve sketch. The sequential path (η .1/.3/.9) is consistent with θ←(1−2η)θ, and the branches A and B start from S.
   - L42 shows field cells wired to their consequences.
   - The L21 index strip has the early-injection bracket and the late-tail bound.

   All five render legibly at the three layouts.

Diagram gaps 1–4: closed by the drawings above.

Minor findings:
1. The one-cycle plot is no longer repeated: L22 is static, L23 opens on three phases, and L25 shows the weight only.
2. The plateau lab has no observation input; ledger rows are buttons.
3. The floor field reads "Floor m (peak M = .12)".
4. The new table caption is present.
5. Equations at 390 are stacked.
6. The 768/200% narrow column remains open as a shared site-shell item.
7. The .006225 explanation is present and correct: progress 10/9.
8. Kept, as accepted.

Lab extremes at 390 px: L09 at T=24, W=5, m=0; L23 at three phases, T=48, fraction .5; L37 at a 24-value edited sequence (values 0–2), patience 0, threshold .2, cooldown 3. No SVG mark falls outside its drawing, and there is no page overflow.

Regressions: none material. One residue: the L17 tick "0.82" extends 1.3 px past its SVG edge at every width, which is not visible. The phone-L34 shot crops θ₀ only because the sticky site header overlaps the element screenshot.
