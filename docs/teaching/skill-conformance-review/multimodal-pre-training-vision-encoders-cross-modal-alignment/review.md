# Multimodal Pre-Training (Vision Encoders, Cross-Modal Alignment) — skill-conformance review

Reviewed: 2026-12-06, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/multimodal-pretraining.jsx`, `MultimodalPretrainingFlow.jsx`, `multimodal-pretraining-flow.css` unchanged since f5f36926). Rendered on http://localhost:4796 (build dist-review151) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. Labs are `section.flow-lab` wrapping `figure.mmp-figure` (controls sit outside the figure), so sweeps and control-distance runs used `.flow-lab, figure.mmp-figure`. Ledger: content/implementation complete, record `docs/teaching/llm-architecture-training/multimodal-pre-training-vision-encoders-cross-modal-alignment/delivery.md`. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED for leaks and layout; the dual-encoder anatomy needs one new drawing.

## Material findings

1. [D] Four practices are answered on the page.
   - P2 (swap caption columns 0 and 2, loss with unchanged diagonal labels): the DirectionalReduction lab has a "Swap caption columns only" button; after one click it prints "½ × 2.9267 + ½ × 2.9449 = 2.9358 nats", the solution's 2.935812159, and its readout says swapping captions alone changes the supplied pair identities.
   - P5 (add a second identical "digit seven" candidate; explain unchanged scores and changed probabilities): the CandidateClassifier lab has an "Add duplicate “digit seven”" button whose readout says "Duplicate captions have identical vectors and scores, but each occupies a denominator entry", and §5 (`multimodal-pretraining.jsx:79`) says the same.
   - P6 (two visual rows + two prompt tokens: which logit predicts the first answer; `no_grad`; 15 placeholders for 16): §7 `:131` states "two visual rows and two prompt tokens occupy positions 0–3 … logit position 3 predicts it", §8 `:139` states the `no_grad` failure, §7 `:132` the placeholder count error.
   - P7 (280×420 image, patch 14, 32 queries, 80 text positions, height 281): this is the DetailBudget lab's default state. It prints 600 patch positions, 680 LM positions with 462,400 pairs, 112 with 12,544, 360,000 vision pairs and "One query-to-image read adds 19,200 MN pairs", and offers a "Nondivisible height 281" button.
   - P9 (last-image indices, forbidden future-image edit, zero gate) is close to the VisualMemory lab (B-position slider, gate slider, readout "Gate zero preserves every original hidden value") and to §10 `:172–173`.
   Fix: P2 with a 4×4 fixture and a two-cycle column permutation; P5 with a duplicate of the top class and a request to compute the new top probability from given scores; P6 with three visual rows, one prompt token and 9 selected patches with CLS retained; P7 with 336×504, patch 16 (nondivisible width), 64 queries and 120 text positions, outside the lab's slider grid or with the lab defaults changed; P9 with three images and five text segments.

2. [E] Wide drawings cut at every width with the 32 px font. `multimodal-pretraining-flow.css:41` `.mmp-sequence{min-width:52rem}` (1,664 px), `:56` `.mmp-circle{min-width:25rem}` (800 px) and `:70` `.mmp-plot{min-width:34rem}` (1,088 px) exceed the 760 px column at 1280, so the figures sit in horizontal scrollers that show only part of the object:
   - figure 16 (prefix inputs and shifted answer targets) shows positions 0–3 at 1280, all "ignored"; the answer at position 6 and the logit at 5 that predicts it — the point of the figure — are off-screen (`prefix-targets-cut-1280.png`);
   - figure 11 (measured fit and held-out curves) shows steps 0–≈250 of 400 at 1280, so the step-300 peak (97%) and the reported final 94% are not visible; the P@5 values beside the bars are clipped (`study-plots-cut-1280.png`);
   - figure 24 (mixed stream) shows 4 of 9 positions at 1280; figure 21 (image-memory timeline) shows 1 of 6 text positions at 390;
   - the unit circle (figure 04) needs a scroller even at 1280 (800 > 760).
   Also at 390 the page itself scrolls sideways by 21 px: `ovfhunt.cjs` trail ends at `TABLE.mmp-matrix` in figure 02's "Draw" panel (the `.mmp-scroll` wrapper grows to 391 px inside the flex column instead of constraining the table). At 16 px the same figures still scroll (832–960 px in 758).
   Fix: remove the rem min-widths; lay the token rows out in wrapping rows (two or three lines of positions with the shift arcs per line) or stack them vertically at narrow widths; give the plots a CSS-pixel layout at the measured column width; constrain `.mmp-scroll` with `max-width:100%` in figure 02.

3. [E] Controls far from what they change (operated one at a time; distance from the control to the drawing/table it changed). At 390 (screen 844): unit-circle sliders and buttons 1,020–1,292 px below the circle; positive-set buttons 1,059–1,303 from the set table; logistic-pair controls 852–1,230 from the softplus table; projector controls 1,129–2,139 from the output table; learned-query controls up to 3,008 from the returned-state table and 1,410–1,497 for the permission cells; "Nondivisible height 281" 1,540 from the budget drawing; "Reset step" 866 from the updated weights. At 768 (screen 1,024): projector 1,122–1,794, learned queries up to 2,085, Q-Former ITC cell 1,114, height-281 button 1,539. At 1280 (screen 900): projector 1,122–1,709, learned-query sliders 2,085 and permission cells 987, Q-Former ITC cell 1,114, height-281 button 1,539. The cause is the same in each lab: two or three tables plus a caption sit between the drawing and its controls. Fix: put each lab's controls directly under the drawing they change (above secondary tables), or split the lab.

4. [C] The dual encoder is never drawn. The topic's basic object — image encoder → projection → L2 normalize and text encoder → projection → L2 normalize, both feeding the N×N score matrix whose diagonal is the pairing — appears only as text: figure 03 ends with the line "CLS / declared pool [dᵥ] → projection → shared [d]", figure 05 shows the matrix alone, and figure 08 ("Backward route into both towers") is a column of six tables joined by sentences. See diagram gap 1.

## Diagram and illustration gaps

1. Dual-encoder anatomy (material, §2 before `SharedDirections`). Draw two towers side by side: three digit images (A, B, C in their identity hues) → "image encoder" box → projection W_I → normalize → unit vectors u_A,u_B,u_C; three captions a,b,c → "text encoder" → W_T → normalize → v_a,v_b,v_c; arrows meet in the 3×3 S matrix with the diagonal outlined as the pairing and the scale s labelled; dashed gradient arrows back into both towers. Reuse the same hues in figures 04–08 and in the backward route (figure 08) so the tables hang off the drawn towers.
2. Patch grid on the image and the token matrix (material, §2 figure 03). The 4×4 patch buttons sit beside the pixel image instead of on it, and the feature rows are text ("h5: ▪▪▪▪ … dᵥ"). Outline the selected 2×2 patch on the pixel grid, draw the 16 rows as a 16×dᵥ slab with the selected row highlighted and an extra CLS row, and branch it to "pool → 1×dᵥ" versus "keep 16×dᵥ".
3. Q-Former block (minor; deeper §9). Figure 20's anatomy is a list of sentences in left-bordered strips; draw query rows and text rows as two token columns entering a shared self-attention box, with the cross-attention to image K/V drawn only on the query side and the FFN branches.
4. Visual projector (minor, §7 figure 15): "N × dᵥ → W → N × dLM" is three text boxes; draw the N×dᵥ slab, the dᵥ×dLM weight and the N×dLM result to scale with N unchanged.

## Minor findings

1. [E] DetailBudget formats counts with the browser locale (`toLocaleString()` without a locale): on this machine it prints "3,60,000" and "4,62,400" while the prose and solution say 360,000 and 462,400. Pass `'en-US'`.
2. [E] Unit-circle drawing: the horizontal axis line runs through the "A / a" and "C / c" labels; "optimizer steps" axis label in figure 11 extends outside its SVG (sweep `svgtext-outside`).
3. [E] Native checkboxes are unstyled ≈13 px boxes beside 32 px labels and sit above the label at 1280/32 (figures 15, 16, 17).
4. [C] Figures 05, 06 and 07 repeat the same S editor (matrix, "Score S[0,0]" slider, Reset/Equal) three times in a row; one editor with the three readouts beneath would remove two duplicate control sets. Figure 07's "signed gradient" bar strip draws only the selected cell's bar.
5. [A] `multimodal_interfaces.py` run offline here with Transformers 5.5.4 (pinned 5.17.0) gives the mini-LLaVA library loss 3.681256 = explicit loss and projector gradient norm 3.617127, not the quoted 3.665634394 / 2.720619. Parity (library = explicit) holds; the absolute values depend on the version's random initialization. Consider saying the two numbers are from the pinned version only.
6. [E] After "No positives" the positive-set readout prints "set-mass loss: undefined" in the value slot (the sentence below explains why). Print "—" there and keep the explanation. ("undefined" after "Zero vector" and "Empty candidates" is prose, not a value.)
7. [E] Figure 16's shift arcs run off to the right from the logit row without a visible end; label what each arc connects.

## Verified clean

- Numbers recomputed (Python -B): symmetric loss 0.269145492 (row .260078, column .278213); swapped columns 2.935812159; indexed restore 0.269145492; row A probabilities .681364/.306157/.012480; P1 ln 4, −3/16, 1/16; sigmoid total 0.896977198; P3 .105361/.857399; 256²→576² ×5.0625, 576 = 24²; P7 counts 600, 462,400, 12,544, 360,000, 19,200.
- Programs run offline (`HF_*_OFFLINE=1`): `alignment_mechanisms.py` (loss .269145492, step .257707874, set loss, sigmoid .896977198 — all match), `visual_prefix.py` (2.696484 → 2.696260, gradient norm .007499, frozen weights identical, logit 3, no_grad has no graph), `multimodal_interfaces.py` (mixed-target NumPy = Torch 2.679083; logit 17 for the first answer). `alignment_study.py` / `clip_library.py` (training runs) not rerun; saved reports are consistent with the prose (188/200, 185/200 baseline, 180/200, 12/200 same-class shuffles).
- Rendering: no raw TeX/`_`/`^`, no NaN/Infinity, no console errors at any width; `find-jsx-comma-text.mjs` clean; CSS braces balanced (129/129); 16 px pass styled normally; label sizes ≥22 px at 390.
- Practices 1, 3, 4, 8, 10, 11 require transfer and have hints and worked solutions.
- Colour: images/captions keep blue/rose/cyan identity across the archive, circle and matrices; query/text rows keep violet/amber through the Q-Former masks.
- Evidence: `prefix-targets-cut-1280.png`, `study-plots-cut-1280.png` in this folder; scratch runs in `scratchpad/review/b151/mmp/` (cap, sweep2, gap2-390/768/1280, mi.out).

## Corrections

Fixer pass 2026-12-06 (targeted). Files: `src/learn/data/topics/multimodal-pretraining.jsx`, `src/learn/components/lesson-labs/MultimodalPretrainingFlow.jsx`, `src/learn/components/lesson-labs/multimodal-pretraining-flow.css`, `public/learn-code/multimodal-pretraining/README.md`. Programmes and their recorded outputs are unchanged. Rendered on my own build (port 7122) with a real 32 px default font at 390, 768 and 1280.

### Material findings

1. Practice leaks.
   - P2 now uses a stated 4×4 score matrix and swaps caption columns 1 and 3 (a two-cycle). Recomputed (Python -B): symmetric loss 0.324154071 (row mean 0.332088402, column mean 0.316219740); diagonal labels after the swap give 1.824154071, a rise of exactly 6/4 = 1.5 in each direction; indexed targets [0,3,2,1] restore 0.324154071. The lab is 3×3, so the setup cannot be reproduced.
   - P5 now duplicates the winning candidate in a new context (product photo; “a red mug” 4.0, “a teapot” 2.5, “a spoon” 1.0) and asks for the probabilities. Recomputed: before 0.785597 / 0.175290 / 0.039113; after duplication 0.439963 per mug entry, 0.098169, 0.021904; summed mug mass 0.879926. No digit scores are involved.
   - P6 now uses three visual rows and two prompt tokens (answer label at position 5, logit 4 predicts it; the body uses 2+2 → logit 3, the lab 4+2 → logit 5, the mini-LLaVA logit 17). The `no_grad` case, stated in §8, is replaced by a `model.language_model.eval()` “freeze” (eval changes dropout/normalisation only; AdamW still updates the weights). The placeholder case is now nine selected patches plus a retained CLS row (ten rows, nine placeholders).
   - P7 now uses a 336×1000 receipt, patch 16 (nondivisible width), 44 queries and 103 text positions. Recomputed after cropping to 992: 1,302 patches; direct prefix 1,405 positions and 1,974,025 pairs; query prefix 147 and 21,609; vision 1,695,204; one query read 57,288; separate memory 10,609 + 4,532. An exhaustive enumeration of every DetailBudget state (all slider steps, plus the 281 button) confirms the lab cannot reach patch 16, T = 103 or M = 44, and never prints 1,302, 1,695,204, 1,405, 1,974,025, 57,288 or 4,532 (`scratchpad/fix-llm8/budgetsearch.py`).
   - P9 now has three images and five segments (indices [−1,0,1,1,2]); the lab has two images, so its states cannot reproduce it.
   - Every practice was rechecked: a static scan of the answers against body prose, lab source, programmes, README and saved study JSON found no learner-visible match (digit hits only inside long saved float weights; `eval()` appears in the programmes only as ordinary inference mode). P1, P3, P4, P8, P10, P11 unchanged.
2. Wide drawings. All rem `min-width`s are gone (`.mmp-sequence`, `.mmp-circle`, `.mmp-plot`), and the horizontal `Scroll` wrapper is removed from the lab file. The training plots, the patch drawing, the dual encoder, the projector, the prefix-target drawing and the Q-Former block are SVGs drawn at the measured column width (one unit = one CSS px; labels 14–24 px). The prefix, mixed-stream and memory timelines are now one row per position (no sideways layout). The unit circle scales to the column (max 480 px). Matrices that still do not fit switch to labelled row cards. `ovfhunt` reports no page overflow at 390, 768 or 1280; the smallest drawing text at 390 is 12.7 px (subscripts).
3. Control distance. Each lab now places its readout and controls next to the main drawing and its secondary tables after the controls, ordered by what each control changes; long control rows put the control that changes the topmost drawing first. Specific moves: candidate gallery (3 small thumbnails) and bars directly under the controls; pixel-edit vector strip between the images and the controls (colour-only cells in narrow columns; the full vector stays in its accessible label); positive-set equation next to the mask; projector input rows, then outputs; learned-query values, shares, outputs and permissions ordered so each slider and permission cell sits beside what it changes; budget sliders split into an image-shape group above the counts and an M/T group below them, with the query-read count as a fifth count block; evidence-control sliders above a three-across image row; the patch lab split into image → controls → encoder rows; the frozen-gradient controls under the chain. Narrow columns (container ≤ 560 px) use smaller readout, control and bar text. Measured by operating every control and diffing every drawing, table, card list, bar list, equation and readout in its lab (`scratchpad/fix-llm8/tools/ctrlall.cjs`, results `ctrl-390/768/1280.json`): 284 controls per width. Over one screen before this pass: dozens per width (review: up to 3,008 px). Second pass: the script now matches objects by identity (so a gallery that appears or disappears no longer marks every object changed) and measures “Remove last candidate” from a freshly loaded lab. Further reorders closed the last five real misses: the projector lab now runs drawing → controls → readout → input rows beside compact outputs (the horizontal X·Wᵀ = Z layout is used whenever cells stay ≥ 0.7 of the font size); the saved-model lab runs images → strip → readout → controls (row, pixel, Blank, Next image, Restore) → bars; the learned-query lab puts “Block every donor” directly after the keys and permission grid. Final, all 284 controls per width, screen heights 844/1024/900: 0 over at 390 (largest gap 830 px), 768 (819 px) and 1280 (825 px). Candidate artifacts measured against the elements that actually change: “Empty candidates” → the gallery paragraph it removes 677 / 745 / 707 px; “Remove last candidate” → gallery 534 / 537 / 484 px (390 / 768 / 1280).
4. Dual encoder drawn: new figure before the unit circle in §2 with two towers (digit images A, B, C and captions a, b, c in their identity hues → encoder → projection W<sub>I</sub>/W<sub>T</sub> → L2 normalize → u/v chips) meeting in the 3×3 score matrix with the outlined diagonal, the scale s, and dashed amber gradient routes back into both encoders. The backward-route lab (figure 08) now colours its image column blue and text column amber and its caption ties it to those routes.

### Diagram gaps

1. Dual encoder: done (above).
2. Patch grid and token matrix: the 4×4 patch grid is drawn on the 8×8 image with the selected patch outlined and clickable (keyboard too); the patch's four values are printed below; an encoder box feeds a 17×d<sub>v</sub> slab with CLS and h0–h15 labelled and the selected row outlined, branching to “pool or CLS → 1×dᵥ → projection” and “keep 16×dᵥ rows → connector”. The separate p0–p15 button grid is replaced by the on-image patches; the slider remains.
3. Q-Former block: drawn (query and text token columns → shared masked self-attention → cross-attention reading image keys/values on the query side only → query and text feed-forward branches → repeat / projection to frozen LM). The three objective masks became one mask with an ITC/ITM/ITG choice and a cell readout directly under it.
4. Visual projector: drawn to scale (one square per number): X (N×3) × Wᵀ (3×width) = Z (N×width), live with both sliders and the zero-weights toggle; N passes through unchanged.

### Minor findings

1. DetailBudget uses `toLocaleString('en-US')`.
2. Circle labels moved off the axes (the vertical axis now starts below “B”); the plot axis label sits inside its SVG.
3. Checkboxes styled (`.mmp-check`: 1 em amber box, label in one span, centred).
4. Figures 05 and 06 merged into one lab: one editor whose cells show each score with its row probability beneath, the readout, the controls (including swap/reverse), the symmetric-loss equation and both directional loss sets side by side. Figure 07 keeps its own editor (different section); each cell now shows its derivative ∂L/∂S beneath the score (replacing the second, separate gradient matrix), and the signed strip that drew one bar now shows all three derivatives of the selected row as signed bars.
5. Transformers version: §8 prose, the receipt in figure 18 and the README now say the loss 3.665634394 and gradient norm 2.720619 were recorded with the pinned Transformers 5.17.0 and that other versions print different absolute values; the library-equals-explicit check is what carries over. `multimodal_interfaces.py` and its claimed outputs are unchanged.
6. “No positives” prints “—” for the set-mass loss; the two prose “undefined” sentences were reworded too.
7. Figure 16 redrawn as one row per position with columns pos / input / label / logit scores; each rose arrow connects a scoring logit at position t to its label at t + 1, and the caption says so.

### Process words and mid-token splits (fix-brief notes)

- Process words removed from learner-facing text (topic file, lab labels, captions, readouts, programme titles on the page, bundle README): supplied → given (or dropped); fixture → example / test batch; recorded → saved / measured; retain → keep; “original LLaVA” → “the first LLaVA”; “original CLIP paper / formulation” → “the CLIP paper / the SigLIP formulation”; lab labels such as “Source image N”, “Kept image columns”, “Source assessment row”, “Mini-LLaVA run · measured with Transformers 5.17.0”. A final grep leaves only subject meanings: freezing parameters (“freeze those weights”, “Freeze receiver k”, “should freeze the same modules”), the receipt photo in P7 and receipt OCR, and the `original` variable name in code. Programme files and their identifiers are unchanged.
- Mid-token splits: P3 numbers now break after “≈ ” (`−ln 0.9 ≈ 0.105361`), programme download links and archive-card labels (“Prediction:”, “Swapped”) no longer use `overflow-wrap:anywhere`. Scan (`midsplit.cjs`, every visible text run, break allowed only after - – — /): 0 split words at 390/32 px, 768/32 px, 1280/16 px and 1280/32 px.

### Removed on purpose

- The separate p0–p15 patch button grid (replaced by clickable patches on the image).
- The text-only anatomy strips of figures 03, 15 and 20 (replaced by drawings carrying the same content).
- Two of three simultaneous Q-Former masks (one mask with an objective choice; all three remain reachable).
- The `DirectionalReduction` lab as a separate figure (merged into `PairMatrix`).
No prose explanation, caveat, definition or source link was removed; §3 gained a lead sentence for the merged lab and §2 a lead for the dual encoder.

### Checks run on the final build (port 7122, Edge, 32 px default font)

- `ovfhunt`: no page overflow at 390, 768 or 1280.
- Independent label/stroke checker (`labelcheck.cjs`, all labs at their default state and slider ends, plus every button): 0 issues at 390 and 1280. The only labels it ever flagged were fixed: slab row labels touching at 1280, the formula subscript under the dual-encoder matrix, and the “logit” header.
- `minfont` at 390/768/1280: smallest drawing text 12.7 px (subscripts); no text below 12 px.
- `textclip`: only the visually hidden screen-reader header cells are reported.
- `find-jsx-comma-text.mjs`: clean on both changed JSX files. No console errors.
- Evidence: `scratchpad/fix-llm8/` (ctrl-*.json, lc*.out, minfont.out, shots390/, shots1280/, budgetsearch.py, staticleak.py, p.py).

## Closure (round 1, 2026-12-07)

Independent closure reviewer. Server http://localhost:4795 (dist-review174, build start 21:29:45 on 2026-12-06). Topic sources (topic jsx, lab jsx, css 20:52:59; README 20:32:23; programmes Oct 7) are all older than the build start. Edge with a real 32 px default font (computed html 32px) at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Scratch: `scratchpad/closure/mmp174/`.

Verdict: **not accepted**. Three reset buttons sit more than one screen from something they change at 390. Everything else listed in the review is closed.

### Blocking (material)

1. Control distance at 390 (screen 844). The fixer's "0 over at 390" does not hold for these reachable states. Each was measured to the nearest edge of the changed element, after the click (`probe.cjs`, `probe.out`; the sweep `ctrlgap-c.cjs` gives the same results in `cc-390.out`):
   - "Change the candidate set": click Reverse candidate order or Empty candidates, then **Reset candidates**. The gallery heading paragraph ("Text query “digit …” → top three assessment images") changes 853 px above the button. At 768 it is 937 and at 1280 it is 803, both under the limit.
   - "Separate visual and language pair counts": click Nondivisible height 281 (or move any shape slider), then **Reset budget**. The resolution drawing changes 871 px above the button. At 768 it is 794 and at 1280 it is 698.
   - "Trace two learned queries into image memory": click Block every donor (or toggle any permission cell), then **Reset query read**. The permission grid changes 881 px above the button. At 768 it is 824 and at 1280 it is 770.
   Required fix: put each reset button first in its control row, directly under the drawing or grid it restores, or add a reset beside that drawing. Re-measure after operating the reset from a changed state.

### Verified closed

- Practice leaks (P2, P5, P6, P7, P9). The new setups were recomputed with Python -B (`calc.py`):
  - P2: 0.332088402 / 0.316219740 / 0.324154071; swapped 1.824154071 (each direction rises 1.5); indexed [0,3,2,1] restores 0.324154071. Rows fall 2.5 and 3.5, and captions each fall 3, as stated.
  - P5: 0.785597 / 0.175290 / 0.039113 before the duplicate; 0.439963 ×2, 0.098169 and 0.021904 after; summed mug mass 0.879926.
  - P6: logit 4 predicts the label at 5; ten placeholders.
  - P7: 21 × 62 = 1,302 patches; then 1,405, 1,974,025, 147, 21,609, 1,695,204, 57,288, 10,609 and 4,532.
  - P1 and P3 values also recomputed.
  None of these numbers or phrases appears in the topic, lab source, README or programmes. The labs cannot reach these setups: the score lab is 3×3, patch side steps by 7, width is at most 560, the prefix lab has 4 visual rows, and the memory lab has 2 images. Solutions were read.
- Wide drawings: no page overflow on a direct load at 390, 768 or 1280 at 32 px, or at 1280 at 16 px. No drawing or table scrolls sideways. Only the `.mmp-math` equation wrappers scroll; that is the shared KaTeX display follow-up and does not block. The one svg past the right edge is KaTeX's hidden `\sqrt` tail.
- Control distance otherwise: all 284 controls per width were operated (sliders at both ends, every button, checkbox, patch and permission cell), measured to every changed table, drawing, bar list, card list, readout or count panel. Apart from the three resets above, nothing is over a screen. The largest other gaps are 823 at 390, 819 at 768 and 723 at 1280.
- Dual encoder drawing, patch grid with token slab, Q-Former block and projector drawing: all present and looked at, at 390 and 1280. The patch-5 outline sits at pixel (2,2). The projector dimensions are X 4×3, Wᵀ 3×6, Z 4×6. In the prefix drawing each arrow runs from logit t to label t+1.
- Lab values spot-recomputed: row A probabilities .6814/.3062/.0125; losses .384/.339/.057 and .143/.549/.143; total 0.2691; ∂L/∂S[0,0] = −0.0753; set-mass loss 0.07 (mean of both directions); softplus 0.31326 and total 0.897; budget counts 600, 360,000, 462,400, 12,544, 6,400 + 2,560 and 19,200 (en-US commas); frozen-gradient w = 12.
- Minors 1–7 are closed. The run note now names Transformers 5.17.0. Here (Transformers 5.5.4) `multimodal_interfaces.py` prints 3.681256 = explicit and gradient norm 3.617127, which matches the caveat.
- Programmes rerun offline (`run/`): `alignment_mechanisms.py` gives 0.269145492, 0.257707874 and 0.896977198; `visual_prefix.py` gives 2.696484 → 2.696260, 0.007499, logit 3, frozen weights identical and no grad under no_grad. All match the prose. The two training programmes were not rerun; they are unchanged since the review.
- `find-jsx-comma-text.mjs` is clean. CSS braces balance (182/182). The page has no `<select>`, so there are no select options to clip. No raw TeX, no damaged TeX, no "undefined/NaN" values (only prose sentences), no console errors, and no green or olive. The 1280/16 px page is fully styled (tables, drawings, labs).
- Ledger proposal: the raw-byte SHA-256 of every `row.content.files` entry matches the working tree (172 hashes match). The 9 mismatches are all in `implementation.reviewedFiles` and `previousRevisions`, which are older records.

### Minor (do not block)

1. Mid-token splits in inline code at 390/32 px: `alignment_forward_backwa|rd`, `LlavaForConditionalGener|ation`, `model.language_model.eva|l()` (`ms-390-profile32.out`). The fixer's scan skipped `code`. These identifiers cannot fit the 350 px column, so add `<wbr>` after `_` and `.` or at a camel-case boundary. The P2 matrix literal breaks after "]," at every width, which is acceptable.
2. Process words still on the page. The fixer reported only freezing, the receipt and one variable. Also present:
   - "authored" in the prose ("captions are authored from the labels"), in the drawing label "authored caption" and in the README ("this lesson's authored transformations"). Suggest "written from".
   - In the further-reading list, "The inspected multimodal sequence provides a complementary visual treatment" is unclear wording.
   - In the displayed programmes, the `alignment_study.py` docstring "preserve original IDs" and the `clip_library.py` comment "exact checkpoint retained beside report". The identifiers `fixture` and `original_scores` stay as they are.
3. Clicking a score cell in the score lab updates the "Score S[i,j]" slider label 908 px below it at 390. That label belongs to the control row, not a drawing.
4. Projector output cards at 390 have no channel indices, so the wrapped pair "0 | 0.01" reads like the input cards' "index value" format. Show channel indices on the outputs as well.
5. The image-memory timeline table at 390 squeezes its caption into a narrow left column beside the header row.
6. The Patch side and Height sliders sit 1,212–1,308 px from the last block ("One query-to-image read") of the five-block count panel. The panel itself is 395–491 px away, so this passes as one readout. Consider a two-column count grid.

Evidence: `cc-390/768/1280.out|json`, `probe.out`, `scan-*.out`, `ms-*.out`, `s390/`, `s768/`, `s1280/`, `s1280-16/`, `calc.py`, `run/*.out` under `scratchpad/closure/mmp174/`.

## Corrections (closure round 1)

Fixer pass 2026-12-07, own build on port 7122, Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900.

### Blocking item: resets measured from a changed state

The control sweep (`scratchpad/fix-llm8/tools/ctrlall.cjs`) now measures every button whose label starts with "Reset" after first operating every other control in its lab once (sliders to the far end, buttons and checkboxes clicked). It then clicks the reset and measures the gap to every drawing, table, card list, bar list, count panel and readout that changed, including ones that appear or disappear.

- **Change the candidate set:** "Reset candidates" is now first in the control row, directly under the gallery and its "Text query … top three" heading. The readout moved below the control row.
- **Separate visual and language pair counts:** "Reset budget" is now first in the row, directly under the resolution drawing. The fixed explanatory readout moved to the end of the figure.
- **Trace two learned queries into image memory:** a "Reset permissions" button now sits beside "Block every donor", directly under the permission grid. The lower button, now "Reset query and value", restores q₀ and the m₃ value next to their own sliders and grids.
- **Projector and memory labs:** the stricter sweep found the same pattern in two more labs, so they were reordered too.
  - Projector: drawing → readout → controls (width, row count, reset, zero toggle, recipe choice) → input rows beside the outputs.
  - Memory: reset last in its row, then the timeline, then the permission grid. The two fixed sentences of the memory readout are now the figure caption.

Result, all 284 controls per width: 0 over one screen at 390 (largest gap 828 px), 768 (819 px) and 1280 (723 px). Reset gaps after changes, at 390 / 768 / 1280:

| Reset | 390 | 768 | 1280 |
|---|---|---|---|
| candidates | 702 | 701 | 648 |
| budget | 543 | 651 | 521 |
| permissions | 681 | 632 | 483 |
| query and value | 727 | 695 | 660 |
| projector | 650 | 610 | 556 |
| memory | 729 | 690 | 577 |

### Minors

1. **`<wbr>` added:** `alignment_<wbr>forward_<wbr>backward`, `Llava<wbr>For<wbr>Conditional<wbr>Generation`, `model.<wbr>language_model.<wbr>eval()`, and after each "]," of the P2 matrix literal. The split scan now includes inline `code`: 0 split words at 390/32 px, 768/32 px, 1280/16 px and 1280/32 px.
2. **Process words:**
   - "captions are authored from the labels" → "written from"; the drawing label is now "written caption".
   - README: "this lesson's captions, written from the dataset's class labels".
   - Further reading: "Its slides draw the same models from a different angle."
   - The hash-pinned programme docstrings and comments (`alignment_study.py`, `clip_library.py`) are unchanged.
   - The bundle has no zip; the README hash is in the ledger proposal.
3. **Score lab:** the "Score S[i,j]" slider is now first in its control row, directly under the clicked matrix (and its readout, where that comes first). The slider's largest gap is 780 / 508 / 412 px.
4. **Projector output cards:** the cards now show their channel index (0, 1, …) before each value, as the input cards do.
5. **Timeline table captions:** the caption is now a block heading above the table (linked with `aria-labelledby`) instead of a `<caption>`, so it no longer squeezes beside the header row.
6. **Two-column count grid:** not done. The panel already passes as one readout.

### Checks on the final build

- `ovfhunt`: no page overflow at 390, 768 or 1280.
- `labelcheck`: 0 issues at 390 and 1280.
- `minfont`: smallest text 12.7 px; nothing below 12 px.
- `find-jsx-comma-text.mjs`: clean.
- Evidence: `scratchpad/fix-llm8/` (ctrl.out, ctrl-*.json, midsplit.out, ovf.out, lc*.out, minfont.out).

## Closure recheck (round 2, 2026-12-07)

Scope: the round-1 blocker (three resets), the round-1 minors, and regressions, per "Scope of a RECHECK". Server http://localhost:4797 (dist-review183, build start 02:56:09). Topic sources are older: lab jsx 02:30, topic jsx 01:01, css 00:40, README 00:38; programmes unchanged. Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Scratch: `scratchpad/closure/mmp174/r2/` and `resetprobe.cjs`.

Verdict: **not accepted**. The round-1 blocker is closed, but the projector reorder introduced one control-distance regression at 390.

### Blocking (regression)

1. "Map continuous features into language width" (projector) at 390: the **GELU MLP** recipe button changes the drawing's middle label (Wᵀ "dᵥ × dₗₘ" → W₁ᵀ "first map"). After the click the drawing is **871 px** above the button (screen 844; `cc-390.out`, control [150]). The button now sits last in a five-control row: width, row count, reset, zero toggle, recipe. At 768 and 1280 it is within one screen. Required fix: put the recipe choice first in the row, directly under the drawing and readout. Alternatively, keep the drawing label unchanged and say "first map" only in the readout. Re-measure at 390.

### Round-1 blocker: closed

Every Reset button was measured from a changed state (`resetprobe.cjs`). The probe operated each other control in the lab one at a time (sliders to both ends, every button, checkbox and cell), clicked the reset after each change, and recorded the largest gap to any changed table, drawing, list, panel or readout, including elements that reappear:

| Reset | 390 | 768 | 1280 |
|---|---|---|---|
| Reset candidates | 702 | 701 | 648 |
| Reset budget | 502 | 537 | 395 |
| Reset permissions | 681 | 632 | 483 |
| Reset query and value | 727 | 695 | 660 |
| Reset projector | 504 | 450 | 396 |
| Reset memory | 729 | 690 | 577 |

The other 11 resets are all under the screen height at every width; the largest are 820 at 390, 701 at 768 and 648 at 1280 (`r2/reset-*.out`). Full sweep of 285 controls: the only gap over a screen is GELU MLP at 390, above. At 768 and 1280 the largest gaps are 857 and 872, both under the 1024 and 900 screens; the first is "Add duplicate “digit seven”", an unchanged control.

### Round-1 minors

1. Inline-code splits: closed. Split-word scan with `code` included finds 0 at 390/32, 768/32, 1280/32 and 1280/16.
2. Process words: closed in learner prose, drawing labels and README ("written caption", "written from"). Further reading now reads "Its slides draw the same models from a different angle". Still present only inside the unchanged, hash-pinned programme text shown on the page:
   - `alignment_study.py` docstrings "Captions are authored from class labels" and "preserve original IDs";
   - the `clip_library.py` comment "checkpoint retained beside report".
   These are recorded and do not block.
   "Summaries can be inspected" and "two inspected errors" are learner actions.
3. Score slider: now first in its row; the cell-to-slider distance is no longer flagged.
4. Projector output cards: now show channel indices 0–5 (seen at 390).
5. Timeline table caption: now a heading above the table, no longer squeezed (seen at 390).
6. Count grid: unchanged by choice; passes as one readout.

### Regression checks

- No page overflow at any width; no sideways-scrolling drawing or table (only the shared KaTeX `.mmp-math` follow-up).
- No `<select>`. No raw or damaged TeX, no run-on numbers, no console errors. The three "undefined" hits are prose.
- Smallest drawing text 15.9 px at 390. The 1280/16 px page is fully styled (screenshots `r2/s1280-16/`).
- `find-jsx-comma-text.mjs` clean; CSS braces 182/182.
- Ledger proposal (written 02:55:23): all 12 `row.content.files` raw-byte SHA-256 hashes match the working tree. Mismatches occur only in the `implementation.reviewedFiles` and `previousRevisions` records, as expected.

## Coordinator fix after closure recheck round 2 (2026-12-07)

Projector lab (`MultimodalPretrainingFlow.jsx`): the "Published connector recipe" choice (Linear / GELU MLP) is now first in its control row, directly under the drawing and readout it changes. The other controls keep their order after it.

## Closure recheck (round 3, 2026-12-07)

Scope: the GELU MLP gap, plus regressions in the projector lab. Server http://localhost:4795 (dist-review184, build start 08:08:39). `MultimodalPretrainingFlow.jsx` was saved at 08:07:34, before the build; the other sources are unchanged. Edge with a real 32 px default font. Script `scratchpad/closure/mmp174/projprobe.cjs`, output `r2/proj-r3.out`.

Verdict: **ACCEPT**.

The control row now reads: recipe (Linear / GELU MLP), Output feature width, Visual row count, Reset projector, Zero linear weights.

Each control was operated from its relevant state: sliders to both ends; the zero toggle on and off; Linear after GELU. Reset projector was clicked from a fully changed state (GELU, width 2, rows 6, zero on) and from width 8 / rows 1. Gaps run from the control to the nearest edge of every changed drawing, readout, table or card list, measured after operating it.

| Control | 390 (844) | 768 (1024) | 1280 (900) |
|---|---|---|---|
| GELU MLP | 429 | 358 | 273 |
| Linear (after GELU) | 226 | 167 | 113 |
| Output feature width (min/max) | 552 | 400 | 400 |
| Visual row count (min/max) | 491 | 535 | 396 |
| Zero linear weights (on / off) | 708 / 667 | 631 | 546 / 492 |
| Reset projector (fully changed) | 579 | 631 | 492 |

All gaps are under one screen. The round-2 blocker is closed.

Regressions: none.
- No page overflow at 390 or at 1280 / 16 px. The lab was looked at in the GELU state at 390: the drawing label reads W₁ᵀ "first map", the readout explains the two-layer connector, and the output cards keep their channel indices. No console errors.
- Ledger: every `row.content.files` hash matches the working tree except `MultimodalPretrainingFlow.jsx`, which is rehashed at integrate as stated. No other file mismatches.
