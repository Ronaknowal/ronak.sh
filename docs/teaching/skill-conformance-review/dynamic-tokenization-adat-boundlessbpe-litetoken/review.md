# Dynamic Tokenization (ADAT, BoundlessBPE, LiteToken) — skill-conformance review

Reviewed: 2026-12-06, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/dynamic-tokenization.jsx`, `DynamicTokenizationFlow.jsx`, `dynamic-tokenization-flow.css` unchanged since f5f36926). Rendered on http://localhost:4796 (build dist-review147) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus one 1280 pass at the normal 16 px font. Reviewer: independent. Ledger note: the inventory reports implementation `stale` against a recorded `complete`.
Verdict: material improvements. Repair kind: TARGETED (the mechanism coverage, programs and evidence discipline are strong; the defects are practice transfer, three drawings and one overloaded lab).

## Material findings

1. [D] Practice 1–6 (`dynamic-tokenization.jsx:194–199`) — every computational practice restates a worked example already solved in the body, a figure or a lab default, so none requires transfer.
   - P1: legal superpairs [␠of]/[␠the], partial [␠t,he], digit group 123, rank 0 merge then rank 1 delete → body `:49–50`, `:61` and the RankedReplay "Merge then delete" fixture.
   - P2: abab paths, .16, .2171, .7370, .0491, 1.4865 nats → body `:79–89` and the PathLattice default state (all seven weights/posteriors, Z=0.2171).
   - P3: A (4×loss 2) vs B (2×loss 4), 1.8205/.9102, momentum 4 then 4, λ rescaling → body `:101` and the AdaptivePriority default (count 4, sum 8, β .5; B fixed at a=2, b=8).
   - P4: F₁=2, F₂=30, R=.0625, two left/one right neighbours → S=0 exclude, four equal → stays, corruptions both/outer → body `:112–124`, ResidueTree and NeighborEntropy defaults, SplitAndRemerge "ruptions + ruption"/"Only ruptions" options; `residue_cleanup.py` prints the same corruption fixture.
   - P5: keep [0,2,4], [4,0,2]→[2,0,1], prefixes [0,2,4]/[0,1,4] → body `:133`, `:138`, RowCompaction and PrefixState defaults.
   - P6: L=4, B=8, T=2/4 → 7.389/2.718/.72135 → body `:151`, MetricsComparison default, and `vocabulary_contract.py` output `equal_nll_metrics`.
   Fix: change every task's inputs to values no figure, lab range combination or program prints (e.g. P2 on `aab` with a different dictionary; P3 with counts 6/3 and β=.8 — outside the B fixture; P4 with F₁=5, F₂=15 and three-way neighbours; P5 retaining [0,3,4] with prefix [3,0,4]; P6 with B=12, L=9 nats — above the lab's L ≤ 8 range — and T=3 vs 6). Then re-scan phrases against body, figures, labs and program output.

2. [E] Unigram lattice (`PathLattice`, `DynamicTokenizationFlow.jsx:126–134`) — the edge labels are crossed by other arcs and sit far from their own arcs: "a · 0.1" and "b · 0.1" are cut by the thick ab/aba/bab arcs, "ab · 0.4" appears twice with arcs running through both, and "aba · 0.2"/"bab · 0.19" are crossed by each other's arcs. This is the core picture of section 5 (which path has which weight). The drawing is also fixed at 425 px, so at 1280 with 32 px text its labels are ~14 px beside 32 px prose. Evidence: `lattice-labels-crossed-1280.png`; capture report flags 36 path/label intersections in this SVG at every width. Fix: stack arcs by length on separate levels (one row per piece length) with labels on a halo/background at each arc's apex, or draw the lattice as a node row with labelled edge boxes beneath; scale the SVG with the column and size labels in em.

3. [E] Cleanup strips (`SplitAndRemerge`, `:206–214`, `AlignedStrip` widths 2.3 rem/byte) — the eleven-byte strip is wider than the column at every layout (810 px vs 760/691/350), so the final `s` piece, the byte-10 ruler cell and the right end of `ruptions 3–11` are cut off even at desktop; the result the text walks through (`corruption | s`) shows only `corruption`. The residue tree (`dt-tree-scroll`, 805 px) likewise opens at 390/768 with the root `includes` and the right branches outside the visible area. Evidence: `cleanup-strip-cut-1280.png`, `residue-tree-root-hidden-390.png`; scan `scratchpad/review/b147/dyn/scan.json`. Fix: size byte cells from the column (`min(2.3rem, 100%/bytes)`) or wrap the strips at a byte boundary in narrow columns; draw the tree root-first (top-down, centred) or recompose it vertically at narrow widths.

4. [C] Merge-competition lab (`MergeCompetition`, `:89–103`) — five controls (two counts, consumed pairs, τ, constituent type) serve two separate questions (cross-kind count competition and IoS deletion). In the default state the superpair wins, so the IoS deletion specimen below it is irrelevant ("does not delete after a supermerge"), yet it is drawn with IoS .9 vs τ .9; and the decided piece is drawn as `uv` labelled "retain" although the decision is about the constituent `u`. Evidence: `competition-lab-390.png`. Fix: split into two small labs (count competition; IoS deletion for a regular merge with the constituent `u` drawn and its consumed/remaining occurrences), each with only its own controls.

## Diagram and illustration gaps

1. Forward/Viterbi dynamic programming and EM expected counts (section 5, `:83–87`) — currently equations and prose only. Proposed drawing: the same five-node abab lattice with D(j)/A(j) written under each node and B(j) above it, back-pointers drawn as heavier arrows for the Viterbi path, and the edge 0→2 (`ab`) annotated with exp[A(0)+ln p+B(2)−A(4)] so the 1.5108 expected count is visibly a sum of edge posteriors. Material: the section's "dynamic programming carries partial answers" step is the operation ADAT's Unigram stage relies on, and the learner never sees a partial answer stored at a position.
2. Minor: the ADAT probe loop is drawn only as a small skeleton inside the timeline; a cycle (candidate dictionary → fresh probe → per-piece a/b → priority/momentum → prune → next fresh probe) with the 384→352→320 vocabulary counts would tie section 6's text to the measured rounds.

## Minor findings

1. [C] Identity colours collide: `b`, `aba` and `abab` share one blue, and `ab`/`bab` one violet (dictionary, lattice, path list, row matrices), although section 1 says colours follow literal piece identity. Use distinct hues for the five dictionary pieces or drop the identity claim and rely on labels.
2. [C] Timeline LiteToken lane (`AdaptationTimeline`, `:71`) — the trained/compacted rows carry only row numbers and colours; the pieces `cor`, `ruptions`, `corruption` are never written, and the excluded row is only dimmed. Label each row with its piece and mark the excluded one dashed as section 1 promises.
3. [B] Space notation: prose uses ␠ ("where ␠ displays an actual space"), drawings render a small-caps "SP". Use one glyph.
4. [C] SplitAndRemerge surviving-rule strip: at every width "rank 10" sits at the end of the first rule's row, reading as a label of `cor + ru → corru`. Put each rank on its own row.
5. [D] AdaptivePriority readout labels momentum "m=β×4+score", assuming a previous score of 4 that is never stated in the drawing; state the previous round's score.

## Verified clean

- Blueprint outcomes taught: boundary-crossing supermerges with eligibility, ranked replay with deletion floor, Unigram path objectives/posterior/removal cost, shifted probe loss with sum vs mean, ADAT priority and unnormalized momentum, LiteToken final-use ratio and min-side entropy, split/re-merge, output masking and row gathering with tied weights, prefix-state invalidation, metrics with explicit denominators, and a hypothetical online-append protocol kept separate from the papers.
- Numbers recomputed (Python -B): seven abab paths, Z=.2171, .16/.2171=.7370, expected ab count 1.5108, removal .0491 and ln ratio 1.4865; −ln .5, −ln .1; 4/ln 9=1.8205, 2/ln 9=.9102; R=2/32=.0625; 35→21 and 20→12 parameters, 27 appended parameters; logits [.2, −.25, .25]; exp 2, exp 1, .72135 bits/byte; bytes/piece 1.5260/1.5250/1.9485/1.5569; probe PPLs agree with bits/byte, targets and 4,996 bytes; 13/512=2.54%.
- Programs run offline: `vocabulary_contract.py` (parity and equal-NLL metrics as stated) and `residue_cleanup.py` (13 exclusions, 2,581/2,584/2,584, corruption fixture, HF baseline exact). `boundless_library.py` needs a clone and `adaptive_unigram.py` trains a GRU; not run — their stated results match `measured-study.json`. No program downloads weights.
- Rendering: no raw TeX/`_`/`^` in learner text (only inside code), no undefined/NaN/Infinity, no page overflow at any width, no console errors; `find-jsx-comma-text.mjs` clean; CSS braces balanced (125/125); 16 px pass styled normally. Lab sweep at 390 (all choices, slider ends, buttons, text inputs) found no out-of-box marks, overlaps or literal non-numbers. Minimum figure text 14 px (lattice) at 390.
- Display equations scroll locally inside labelled `dt-math` regions at 390 (largest 719 px); acceptable.

## Corrections

Fixer pass 2026-12-06 (TARGETED). Files: `src/learn/data/topics/dynamic-tokenization.jsx`, `src/learn/components/lesson-labs/DynamicTokenizationFlow.jsx`, `dynamic-tokenization-flow.css`, `src/learn/data/dynamic-tokenization-models.js` (topic-only importers). Programs and `measured-study.json` unchanged. Verified on a production build (port 7111) in Edge with a real 32 px default font at 390, 768 and 1280.

Material findings
1. Practices 1–6 rewritten with new setups and objects, every answer recomputed by `practice-leak-check.mjs` (this folder) from the browser model plus independent enumeration. P1: `Rain, in the city` groups (punctuation partner, partial `␣ci|ty`, legal `␣in+␣the`), rank list c+d / delete cd / d+e on `cde`, IoS 281/300 and 281/390 at τ=.9. P2: new dictionary (a .25, b .1, aa .25, ab .34, aab .06) on `aab`: Z=.17625, fewest aab, best a|ab, posterior .4823, removal cost .6583. P3: counts 18/9 with sum 27 (outside the A sliders’ 12/24 range), momentum 3 then 5 at β=.8, λ=4. P4: F₁=7, F₂=68 (R=7/75, unreachable with F₁≤16, F₂≤40), 1.5-bit and .8113-bit sides and an exact S=s boundary case, plus a new `unfolds` rank list. P5: eight IDs, keep [1,4,6,7], [6,1,7,4]→[2,0,3,1], 104→52 parameters, four-ID prefixes. P6: B=37, L=26 nats (above the L≤8 range), T=5 vs 11. The script enumerates every lab’s full control grid (all combinations) at the precision each lab prints. Remaining numeric coincidences are unrelated quantities only (e.g. a priority-lab score .9367, a deletion-lab ratio 79/120=.6583, three-decimal lattice probabilities, small integers); no setup or phrase appears in the body, drawings, labs or programs.
2. Unigram lattice redrawn as an HTML grid: a node row, the bytes between nodes, and one lane of labelled edge boxes per piece length (overlapping same-length pieces get another lane). Labels sit inside opaque boxes, so no arc or guide crosses a label; it scales to the column with em text (min 23 px at 390/32). Selected path boxes are heavy.
3. Cleanup strips: one shared byte grid sized from the measured column (cell 1.3–2.3 em of a 0.75 em lane font); narrow columns wrap all three stages together at the same byte boundary. `corruption | s` is whole at every width; sweep of long and multibyte inputs found no clipping. Residue tree redrawn as a top-down SVG (root at top, leaves in byte order, parents centred) scaled to the column (min 13.5 px at 390/32); nodes stay keyboard/click selectable. No scroll containers remain in the topic’s drawings.
4. Merge-competition lab split: `MergeCompetition` (two counts; shows the competing a+b and ␣of+␣the candidates) and `ConstituentDeletion` (regular merge u+v→uv; f(u,v), τ, base/non-base; both u and v drawn with their consumed/lone occurrences and each decision; deleted pieces labelled `u`/`v`, with the lone occurrences rewritten as bytes). Default (95, τ .9) shows a deletion of u and v kept. Lead question sentences added before both.

Diagram gaps
1. New static drawing `ForwardViterbiDrawing` after the DP equations: the abab lattice with each edge’s posterior use, the Viterbi path heavy, and a card per position with D(j) and best product, its back-pointer piece, A(j) and B(j) with their totals; the two ab edges are written out as exp[A(i)+ln p+B(j)−A(4)]=.7554 each, summing to 1.5108.
2. New `ProbeCycle` drawing in section 6: five-step round (EM refit, fresh probe, feedback a/b, priority/momentum, prune 32 with unobserved first — checked against `adaptive_unigram.py`), return arrow and 384→352→320 rounds.

Minor findings
1. Explicit distinct hues for a, b, ab, aba, bab, abab; section 1 now says colour is a second cue and other pieces share a four-colour palette.
2. Timeline LiteToken rows labelled cor / ruptions · excluded / corruption; excluded row has dashed cells.
3. Space glyph unified to ␣ in prose and drawings (U+2420 rendered as a tiny “SP” in drawings). Prose notes that the downloadable programs print ␠; program files unchanged.
4. Surviving rules drawn one rank per row.
5. Priority lab states the previous-round momentum (4 for A, 0 for B, first observed) and writes m=β×4+s with the current score.

Also: lead question sentences before every lab that lacked one (supermerge, ranked replay, lattice, priority, entropy, prefix, metrics). Nothing correct was removed; the old colour-identity sentence was replaced by the accurate version above.

Checks: 428 lab states swept at 390 and 1280 (competition grid, deletion pair×τ×constituent, lattice input×coverage×objective×ab weight, every tree node in all three trees, cleanup exclusions×texts plus long/multibyte input, priority grid): no page overflow, clipping, boxes outside the figure, tree overlaps, labels below 12 px, or literal undefined/NaN/null. No console errors; page overflow 0 at all widths; tree line-over-label hits 0. `find-jsx-comma-text.mjs` clean.

Not done / for the reviewer: the historical verifiers `scripts/verify-dynamic-tokenization-*.cjs/.mjs` were not rerun (they write receipts into the delivery folder and target the old scroll panes; the model verifier’s `pieceLabel` comparison with the program’s ␠ pieces would now need ␣→␠ mapping). Control-distance tool (ctrldiffg) not rerun; all changed labs keep controls directly under their drawing. The lattice still has six controls (input, ab weight, objective, α, seed, coverage) as before.

## Closure (round 1, 2026-12-06)

Reviewer: independent closure reviewer. Build dist-review152 on http://localhost:4795 (build start 02:01:55); all four topic sources (jsx 01:54:32, flow 01:54:33, models 01:54:22, css 01:35:51) are older, programs and `measured-study.json` unchanged since 2026-10-07. Edge, persistent profiles with a real 32 px default font (html 32px) at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Evidence and scripts: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dyntok/` (`static-*.json`, `shots-*`, `sweep-390.json`, `sweep-1280.json`, `ctrl-*.json`, `ctrl2.cjs` output, `look-*.png`).

Verdict: **not accepted** — two blocking items below; the content findings themselves are closed.

### Verified closed
- Material 1 (practices): all six recomputed independently in Python -B (IoS 281/300=.9367 >.9, 281/390=.7205, 19 lone; Z=.17625, a|ab .085, posterior .4823, .09125, cost .6583; 18/ln28=5.4018, 9/ln28=2.7009, 7.4, /4 → 1.3505/.6752; R=7/75=.0933, H 1.5 and .8113, S=1.5 boundary; unfolds traces un|folds → un|fo|ld|s → unfold|s and un|fold|s; [2,0,3,1], 104→52, two shared positions; 181.2722, 10.6295, 1.0138). Leak check: ran `practice-leak-check.mjs` and judged every hit: .9367 (priority score), .6583 (deletion lab IoS 79/120), three-decimal lattice probabilities .176/.091/.085/.093/.0063, and integers 19/52/104 are unrelated quantities in labs whose controls cannot reproduce any practice setup (deletion lab fixes u=100, v=120; residue F₁≤16, F₂≤40; metrics L≤8, B≤16; priority count ≤12, sum ≤24; entropy offers only 0/1/2-bit sides; lattice has no aa and only abab/aba/ab/empty). Free-text labs checked: supermerge and replay rule sets only act on their own fixtures, the cleanup lab only on the corruption rules, so typing a practice input yields no answer. Phrase grep of body, drawings, all programs and `measured-study.json`: no setup phrase (only incidental digit substrings in long floats). Solutions read; hints do not give answers.
- Material 2 (lattice): HTML grid, labels in opaque boxes, no line through any label at any width or state (573 states swept at 390 and 1280); min 23.1 px at 390/32. Values match recomputation.
- Material 3: cleanup strips share one byte grid; `corruption | s` whole at all widths; residue tree top-down, root on top, all 15 nodes per tree selectable by click and Enter/Space (tabindex 0), min 12.0 px at 390 (`including`), 26 px at 1280.
- Material 4: split into `MergeCompetition` and `ConstituentDeletion`; default 95, τ .9: IoS(u)=.95 >.9 delete u, IoS(v)=.7917 keep v — matches the strict reference in the body; τ ties keep; base byte protected.
- Diagram gap 1: forward/Viterbi/EM drawing — D, best product, back-pointers, A, B for all five positions and both ab edge uses (.7554 each, sum 1.5108) recomputed exactly.
- Diagram gap 2: probe cycle matches `adaptive_unigram.py` (EM refit, fresh seeded probe, feedback a/b, s=a/ln(1+b), m=.5·prev+s, prune unobserved first then lowest m, single bytes protected; 384→352→320, third round removes none).
- Minors 1–5 closed. ␣ is used consistently in prose and drawings (4 prose uses plus practice); the one note that programs print ␠ is clear; programs show code only, no printed output on the page.
- `git diff HEAD`: no correct content lost (old competition readout's "no deletion after a supermerge" remains in the body; byte ranges kept, now inclusive and matching the ruler).
- No page overflow, no console errors, no raw TeX outside code, "undefined" only in prose about a zero denominator; `find-jsx-comma-text.mjs` clean; no JSX line-break run-ons; CSS braces 146/146; no rem `min-width` on drawing wrappers; 16 px pass styled. Ledger: all 79 current-revision SHA-256 hashes match; the 5 mismatches are `previousRevisions[0]` historical hashes (expected).

### Blocking
1. **Mid-number splits in the changed priority readout** (`AdaptivePriority`, `m={β}×4+{score}={momentum}` span): at 390 the default state renders `m=0.5×4+1.8205=3.820` / `5`; every A state splits its momentum the same way (`sweep-390.json`, `look-priority-390.png`). Same mechanism (`.dt-drawing{overflow-wrap:anywhere}`) splits `S=min(HL,HR)=unknow`/`n bits` in the entropy decision row (Unobserved side, `look-entropy-390.png`). Fix: give these equations break opportunities at the operators (spaces around = and +, or `<wbr>`), or `overflow-wrap:normal` on them; re-scan every state at 390.
2. **Control distance over one viewport** (nearest changed panel, figure-local, readouts excluded; `ctrl2.cjs`): lattice objective → selected-path strip 1270 px at 1280 and 2240 at 390 (the seven-row path list sits between); priority β/count/sum → A/B rows 1134 at 1280, 2135 at 390 (measured rounds sit between); residue-tree protection/F sliders → tree 1160 at 1280, 1825 at 390; deletion "u is" → u column 1206 at 390; cleanup "Empty"/text → strips 1316 at 390; plus the unchanged entropy (1223 at 390) and metrics (1135 at 390) labs, not recorded earlier. Fix: move the controls (or the selected-path strip/rows/tree) so each control sits within a screen of what it changes — e.g. path list and measured rounds after the controls or in a separate figure, a control row under the tree — without deleting content.
### Minors
1. Cleanup lab with non-ASCII text at 390: byte labels `\xc3` wrap inside their cells and the ruler reads `\x\x` over `c3af` (adjacent bytes run together); `look-cleanup-mb-390.png`. Show non-ASCII bytes as two hex digits with a note, or widen cells for them.
2. Round numbering: the probe cycle says rounds 1–3, the priority lab's measured rows say "fresh probe 0/1/2". Use one convention.
3. Deletion lab at f(u,v)=100: "The 0 lone u occurrences are rewritten as u's bytes." — say there are none.
4. Coverage limit: lab sweep run at 390 and 1280 (1,777 states each); 768 checked in the default state only.
5. Old `scripts/verify-dynamic-tokenization-*` verifiers are stale (old scroll panes, ␠ labels); not in CI; not run.

## Corrections (closure round 1)

Fixer, 2026-12-06. Only `DynamicTokenizationFlow.jsx` and `dynamic-tokenization-flow.css` changed. The manuscript, models, programs and `measured-study.json` are unchanged, so no practice answer moves. Build: `dist-fix-tok5`, port 7115, Edge with a real 32 px default font. Scripts and outputs are in the session scratchpad `fix-tok5r1/` (`ctrl3.cjs` = ctrl2 over every figure of a lab with the worst gap to each changed part, `final10.out`, `shot-*.png`, `cleanup-mb-390.png`).

Blocking 1 (numbers split across lines): the momentum equation is now `m = β × 4 + score = momentum`, the entropy row is `S = min(HL, HR) = … bits`, and both have `.dt-eq-span{overflow-wrap:break-word}`. The R equations got spaces too. Sweep at 390 and 1280 (1,777 states each, all labs): no mid-number or mid-word split. The only breaks left are at hyphens in prose (prior-score, tie-break, a-starting). No overflow and no console errors.

Blocking 2 (control distance): every lab was reordered so each control sits next to what it changes. Nothing was deleted.
- Lattice: Sampling α/seed (side by side) and Objective sit above the lattice. Input, Coverage and ab weight sit under the selected-path strip. Z and the full path list follow in their own figure, then the readout. Objective option labels are shortened.
- Priority: the B row is first; it does not change with the controls. The A row sits directly above the sliders. The survivor strip is below the controls. The measured rounds are a separate figure at the end.
- Residue tree: the control row is directly under the tree. Protection comes first, then F₁ and F₂. The R equation, the bars and the fixture text follow in a second figure.
- Deletion: the rule and IoS equation come first. Controls are in the order τ, u is, f. Then come the u/v decisions and one compact four-row bar chart.
- Cleanup: the static surviving-rule list is its own figure after the readout.
- Entropy: Left/Right sit under the neighbour bars, which are now compact one-line rows. The decision row has its own r/s controls.
- Metrics: the scored-position squares are next to a baseline/changed table. Controls are in the order T, L, B. The byte ruler and PPL bars follow; the measured library counts come last.

Remeasured by operating every control (ctrl2) at 390/768/1280: no failures in any lab. The worst nearest gaps are: entropy 808/844, lattice 714/844, residue 654/844, metrics 469/844 at 390; lattice 612/1024 at 768; and lattice 612/900 at 1280. With the stricter every-changed-part script (ctrl3), the flagged labs pass with two exceptions. The lattice ab slider is adjacent to the top of the path list, but the measurement reaches that tall list's lower rows. Cleanup "text → surviving rules" is an index-shift artefact: that list does not change.

Minors: (1) Non-ASCII bytes in the cleanup lab show as two hex digits (`c3`), with a note. They are drawn smaller with no wrapping inside cells and stay whole in the ruler and strips at 390. (2) Measured rows now read "round 1/2/3 · fresh probe", matching the probe cycle. (3) At f(u,v)=100 the lab says "No lone u occurrences remain, so nothing is rewritten." The ledger hashes were refreshed from raw bytes. A stash/restore by the coordinator rewrote the topic jsx and models.js with CRLF line endings; their LF-normalised hashes still equal the earlier ones.

## Closure recheck (round 2, 2026-12-06)

Reviewer: independent closure reviewer. Build dist-review158 on http://localhost:4795 (build start 09:53:08). Sources older than the build: lab jsx 09:30:22, css 09:17:02, topic jsx and models 08:44:46. Topic jsx and models.js differ from the round-1 state only by CRLF line endings. Their diff against HEAD, ignoring CR, is the round-0 revision already reviewed in round 1. The lab jsx was compared with the fixer's pre-change copy (`fix-tok5r1/DynamicTokenizationFlow.jsx`, the round-1 source), and the css diff was read too. Edge with persistent profiles and a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Evidence is in `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dyntok/r2/`: `sweep-*.out/json`, `rows-*.json`, `ctrl4-*.json/.out`, `look-390/`, `page-1280-*`.

Verdict: **not accepted**. The reorder moved readouts out of reach of their controls (below). Everything else listed is closed.

### Verified closed
- Blocking 1 (splits): an exhaustive sweep of the priority rows covered count 0–12 × loss sum 0–24 (step .5) × β 0–.95: 12,740 states. The entropy lab covered left × right × r × s (every step): 17,056 states. Both ran at 390, 768 and 1280 and found no word or number split and nothing outside its row. Examples: `m = 0.5 × 4 + 1.8205 = 3.8205` (= .5·4 + 4/ln 9) and `m = 0.95 × 4 + 29.5956 = 33.3956` (12/ln 1.5 = 29.5956). The full lab sweep (1,777 states per width at 390, 768 and 1280) leaves only line breaks at hyphens in prose and labels. It found no clipping, overflow or labels under 12 px, and no literal undefined or NaN. Direct-load page overflow is 0 at every width, and there are no console errors.
- Reordered labs lose no content against the previous build: deletion bars merged into one four-row chart, the priority arrow label became a sentence, the residue, entropy and metrics values are all present (metrics now in a table), and the lattice Z line moved above the path list. Nothing in the HEAD-to-round-1 content is lost.
- The fixer's two artefacts are accepted under the rule. (a) The ab slider is 514 px (390) and 264 px (1280) from the top of the path list. Input → the paths drawing (Z line) is 28–113 px. Input → the top edge of the path list alone is 986 px at 390, which is acceptable at drawing level. (b) Identity-matched parts confirm that the cleanup surviving-rules figure never changes.
- Every figure part passes the control-to-panel gap test in the reordered labs: lattice, priority, residue, deletion, cleanup, entropy and metrics, at all widths.
- Non-ASCII bytes in the cleanup lab show as two hex digits (`c3 af`, `e6 9d b1`) and stay whole in the ruler and strips at 390, at 18.7 px. The note sentence is shown.
- Measured rows read `round 1/2/3 · fresh probe · vocabulary 384/352/320` and match the probe cycle.
- At f=100 the lab reads "No lone u occurrences remain, so nothing is rewritten."
- Objective options read Max product / Fewest / Sample, and the strip labels keep the full names. Metrics headers read baseline/changed with scored targets T, L (nats), B (bytes), PPL exp(L/T) and bits per byte. Values are exp(2) = 7.3891, exp(1) = 2.7183 and 4/(8 ln 2) = .7213. At 390 the table stacks: row headers span the width and values sit in two columns.
- CSS braces 172/172. `find-jsx-comma-text.mjs` is clean. Ledger: all 13 current-revision SHA-256 hashes match the raw bytes.

### Blocking (regression from the reorder; the control-distance rule counts readouts)
1. **Readouts moved more than a screen from controls that change them** (`ctrl4.cjs`, identity-matched, every figure plus readout). In the round-1 build each readout sat directly under its controls.
   - Lattice: Objective → readout ("N complete paths; K selected pieces") is 3301/844 (390), 2384/1024 (768) and 2241/900 (1280). Input → readout is 1619 (390) and 936/900 (1280).
   - Deletion: τ → readout 1407/844 and "u is" → readout 1214 at 390.
   - Residue tree: Protection, F₁ and F₂ → readout 1524, 1346 and 1169 at 390.
   - Entropy: Left counts → readout 1204 and Right counts → readout 923 at 390.
   - Metrics: T, L and B → readout 1182, 1004 and 906 at 390.
   - Priority: count → readout 921 at 390.
   - Fix: put each FlowReadout directly after the control row(s) it reports on, before the secondary figure. For the lattice, also bring the selected-piece count within a screen of Objective, for example in the strip label or a short readout under the strip. Delete nothing.

### Minors
1. Residue-tree node clicks → readout 1262–2384 at every width. This predates the round and was measured in round 1. The same fix would help if the selected-node sentence sat with the tree.
2. Unchanged labs fail the strict per-part rule; these were not counted in round 1, and their parts were accepted there.
   - Rows: ID buttons and Tied → "Original E/W" matrices 1722–2483 px at 1280 and up to 3567 at 390.
   - Dictionary: ID cells → contract path 1101 and readout 1478 at 1280.
   - Supermerge: text → original-bytes panel 956 at 1280.
   - Ranked: event → rail 999 at 1280.
   - Fix in the same pass if cheap.
3. Entropy at 390: the slider name wraps as "Final-use threshold 0.2 / r", and the decision reads "= unknown bits" (say "unknown").
4. At 1280 with a 16 px font, the metrics table pushes the value columns to the far right edge, leaving a wide gap after the row headers.
5. Hyphen line breaks remain in prose (prior-score, a-starting, log-likelihood); acceptable.

## Corrections (closure round 2)

Fixer, 2026-12-06. Only `DynamicTokenizationFlow.jsx` and `dynamic-tokenization-flow.css` changed. The manuscript, models, programs and practices are unchanged, so no practice answer moves. Build `dist-fix-tok5`, port 7127, Edge with a real 32 px default font. Evidence is in the session scratchpad `fix-tok5r2/`: `ctrl4-{390,768,1280}.out/json` (the reviewer's ctrl4.cjs, operating every control), `sweep-{390,1280}.out`, `look-390/`, `look-1280/`.

Blocking 1 (readouts out of reach): each FlowReadout now sits directly after the control rows it reports on, before any secondary figure. Nothing was deleted; three static sentences moved out of readouts into figure captions so the readouts stay short.
- Deletion: readout after τ / u is / f. "A tie with τ keeps the piece in this strict reference." is now the caption of the decisions figure.
- Priority, residue tree: readout directly after the sliders.
- Entropy: readout after Left/Right counts and before the decision row. The r/s sliders are directly under the decision row.
- Metrics: readout after T/L/B. The PPL bars come next, then the byte label and ruler, which are grouped. "A changed token denominator alone…" is the caption.
- Lattice: the top row is Reset, α/seed, Coverage and Objective. The grid and strip come next, then the readout, which now also carries "Total weight Z = …; expected ab count = …". Input and ab weight follow, then the path list. "All complete paths" is the label, and the coverage and normalization sentence is the caption. The strip label is unchanged: the readout itself is within a screen of Objective.

ctrl4 worst gaps for these labs, 390 / 768 / 1280:
- lattice 794 / 860 / 775 (Objective → readout 775 at 390)
- deletion 718 / 518 / 433
- priority 431 / 357 / 357
- residue tree 1328 / 1282 / 1315 (node clicks → readout, minor 1, unchanged; Protection/F₁/F₂ pass)
- entropy 730 / 381 / 327
- metrics 754 / 678 / 678

One measurement note: with all a-starting pieces removed, the path list renders empty (height 0), so ctrl4 does not measure it. The readout, 750 px from Coverage, says that no complete segmentation exists.

The other remaining ctrl4 failures are the unchanged labs from minor 2 (dictionary, supermerge, ranked, rows, loss); they were not touched.

Minors: (3) The entropy slider names keep their wording whole. The name wraps as a unit and the value goes to the next line. The decision row reads "S = min(HL, HR) = unknown" with no "bits". The full sweep at 390 and 1280 (1,777 states each) found only hyphen breaks in prose and labels, no other issues, and no console errors. The ledger hashes were refreshed from raw bytes.

## Closure recheck (round 3, 2026-12-06)

Reviewer: independent closure reviewer. Build dist-review163 on http://localhost:4797 (build start 12:12:10). Sources are older than the build: lab jsx 11:51:27, css 10:56:53, topic jsx and models 08:44:46. The lab jsx diff against the round-2 source (`fix-tok5r2/DynamicTokenizationFlow.jsx`) is limited to the moves described in "Corrections (closure round 2)", plus the entropy "unknown" change. Edge persistent profile with a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Evidence is in `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dyntok/r3/`: `ctrl4-*.out/json`, `sweep-390.out`, `sweep-1280.out`, `look3-*.out`, `look-390/`, `look-1280/` and `p16-*.png`.

Verdict: **accepted**.

### Round-2 blocking item: closed
The round-2 `ctrl4.cjs` operated every control and checked every figure plus the readout. Worst gaps at 390 / 768 / 1280:
- Lattice: 794 / 860 / 775. Objective → readout is 775 (390), 860 (768) and 775 (1280). Coverage → readout is 750, 652 and 567.
- Deletion: 718 / 518 / 433.
- Priority: 431 / 357 / 357.
- Residue tree: Protection, F₁ and F₂ have a worst gap of 742 at 390.
- Entropy: 730 / 381 / 327.
- Metrics: 754 / 678 / 678.

None of these labs fails. The only failures left are residue node clicks → readout (minor 1) and the unchanged labs from minor 2 (dictionary, supermerge, ranked, rows, and loss at 916/844 at 390). Both were accepted as minors and are identical to round 2.

### Lattice restructure, captions, regressions
- Nothing was lost. The Z / expected-ab line moved into the readout, and the path-list label and normalization sentence became the caption. Reset, α/seed, Coverage and Objective are all still present. Recomputed: Z = 0.2171 (sum of the 7 path weights), the posteriors sum to 1, and E[ab] = 0.0184 + 0.0184 + 2 × 0.737 = 1.5108. The readout matches.
- The captions read correctly in place. "A tie with τ keeps the piece in this strict reference." sits under the deletion decisions and bars. "A changed token denominator alone does not establish better byte prediction." sits under the PPL bars and byte ruler. The lattice caption sits under the path list.
- Coverage "Remove all a-starting pieces": the readout reads "No complete segmentation: the initial a cannot be covered. No best path or posterior exists. Total weight Z = 0; expected ab count = unknown." The strip shows "∅ no ordinary pieces". This reads sensibly (see minor A). The Empty input gives "The empty path has weight 1. Total weight Z = 1; expected ab count = 0."
- Sweep, 1,777 states per width at 390 and 1280: results are identical to round 2. There are no mid-number or mid-word splits, only hyphen breaks in prose. There is no clipping or overflow, no labels under 12 px, no literal undefined or NaN, and no console errors. Page overflow is 0 at 1280/16 px. The 390 and 1280 screenshots, viewed directly, show no drawing gaps or overlaps. A "Skip to content" chip appears in tall element screenshots, but it is the site skip link (position fixed, top −100 when unfocused) and only an artefact of the capture.
- Entropy minors: the decision row reads "S = min(HL, HR) = unknown". The slider names keep their wording whole, and the value sits on the next line.
- CSS braces are 174/174. `find-jsx-comma-text.mjs` is clean. Ledger: all 13 current-revision SHA-256 hashes match the raw bytes. The mismatches in the October `reviewedFiles` block are the earlier revision, as expected.

### Minors (non-blocking)
A. Coverage removing the a-starting pieces leaves an empty space under "All complete paths". The readout above explains it, but a short "none" line in the list would read better.
B. The entropy bar labels still read "Left neighbors: H=unknown bits" when a side is unobserved. This is the same pattern as round-2 minor 3 and is present in HEAD; say "H unknown".
C. The Empty input reads "1 complete paths" (pluralisation; pre-existing).
D. Round-2 minors 1 and 2 (residue node clicks; unchanged labs including loss at 390) and the hyphen breaks remain as recorded.
