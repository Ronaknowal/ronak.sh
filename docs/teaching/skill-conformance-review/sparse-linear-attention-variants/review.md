# Sparse & Linear Attention Variants — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/sparse-linear-attention-variants.jsx`; `src/learn/components/lesson-labs/SparseAttentionFlowLabs.jsx`, `SparseAttentionFlowFigures.jsx`, `SparseAttentionSystemsFigures.jsx` and their CSS; `public/learn-code/` and `public/learn-assets/sparse-linear-attention-variants/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. All topic sources are older. Only the shared `Code.jsx`, `LessonCodeDownloads.jsx` and `FileName.jsx` are newer; they change how code file names wrap.

Ledger: revision 4, complete; every recorded hash matches. **No unfinished redesign, but one note is pending**: the ledger asks the next authorized revision to assess `docs/teaching/topic-notes/sparse-linear-attention-variants-kda-gated-delta.md` (gated corrective memory, KDA / Gated DeltaNet). The rework should decide this and record the decision.

Classification: **reading-flow rework.** The order of ideas and most prose can stay. The drawings and labs must be redesigned.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed. The page names Python 3.12.14, NumPy 2.3.5, torch 2.14.0+cpu.
- The inline streaming programme (412) prints `[2. 1. 2.]`, byte for byte as its comment says.
- `sparse-feature-memory.py`, `deterministic-product-features.py`, `attention_compression_bridges.py` and `mechanism-calculations.py` run. `mechanism-results.json` is byte-identical.
- `author-calculations.py` runs in 167 s. All three models select update 160, and every RMSE on the page reproduces. Saved files differ only in last digits and version strings.
- `author-checks.py` **fails here** (line 33 requires an exact zero difference) and also needs a missing `lesson.md`. The page does not show it, but it is public and line 421 names it.
- No shown output is hand-written or re-serialised.

## Material findings

1. [A] **The hand path is drawn upside down** (`SparseAttentionSystemsFigures.jsx:55`, `288 - …`), and line 72 states "y increases upward". In the Libras data y grows downwards. The drawn row (77) is class 4, "anti-clockwise arc", and appears as a clockwise one. Fix: put small y at the top in this plot and its zoom, name both axes, and say that y is measured from the top. Check every sentence that says which way the path moves. Model inputs and results stay the same.
2. [C] **The hand path is a speck.** On the 0–1 square the observed path, three forecasts and true point are one blob. Fix: zoom to the path with equal units and add a small inset for the full square.
3. [C] **Labs repeat drawings and change each other** (`SparseCaseProvider`). The selected-source read appears 5 times; the memory read, the length summary and the random-feature read 3–4 times each. 53 of 77 controls change drawings or readouts more than a screen away, up to 134,000 px at 1280 and 227,000 px at 390. Fix: one lab per question with its own state and only the controls it needs.
4. [C] **Tile lab**: "Remove every connection" is 1,343 px (1280) and 1,492 px (390) from something it changes; at 390 "Source column" (861) and "Keep this connection" (977) are also over one screen. Fix: put controls under the mask and the block summary beside it.
5. [E] **Drawings scroll sideways at every width**: 15 at 1280, 19 at 768, 63 scrolling drawings or tables at 390, up to 1,170 px wide. The scroll note appears above most drawings, even ones that fit. At 1280 this hides the third CSA2 mode, half of NSA, and the last columns of the Nyström and random-feature drawings. Fix: recompose for the column, stack panels, remove the note.
6. [C] **Wires imply wrong connections**:
   - Eviction: the old S wire runs through the key-feature box and joins the line feeding "outer"; arrows strike out "subtract", "×; sum" and "dot".
   - Landmarks: the query wire runs through the key table, and two operation boxes overlap.
   - Length summary: the dashed future routes pass the edge of the prefix Σ, so they seem to enter the sum they are excluded from.
   - Deterministic features: the traced key's wire runs through the key [−1, −1].
   - Gradient circuit: the credit line runs through the forward output and numerator boxes.
   Fix: give each wire its own track, with one arrowhead at its real target.
7. [E] **Lines cross labels in almost every drawing**: 195 cases at default. Examples: `Positive amounts`, `Normalized weights`, `Selected answer`, `New S`, `New z`, `Numerator`, `Denominator`, `This write to S`, `Old prediction`. Fix: route lines around labels and recheck every control value.
8. [C] **Attention graphs show almost no edges.** Permitted connections are dark grey on black, so only the traced path can be seen. The window, hub and path labs look the same until a route exists. Fix: draw permitted edges clearly and the traced path stronger.
9. [A] **Wrong notation**: the feature drawing says `÷ 8¼` (`SparseAttentionFlowFigures.jsx:432`), which reads as eight and a quarter; the calculation divides by the fourth root of 8. Use a real exponent or "⁴√8".
10. [A] **False point on the variance curve** (`SparseAttentionSystemsFigures.jsx:520`): at x = 0 the variance is exactly 0, so its logarithm does not exist. The code adds 1e-12 and draws a steep line down to −12. Start the curve above 0 and say what happens at 0.
11. [D] **Practice answers are on the page, in a lab or in a shown programme** (492–606). Give each task new numbers and a new situation:
    - 1, 2, 5: `mechanism-calculations.py`, shown in full, computes these exact cases under `practice` **and prints the answers**. Task 2 can also be set up in the memory lab.
    - 3: lines 100 and 294 state the error.
    - 4: the length-summary lab can be set to this case.
    - 6: lines 190–194 give the method and 393 the reporting advice.
    - 7: lines 220–222 state the whole answer.
    - 8: the graph lab accepts 15 positions, window 3 and two layers, and reports both routes.
    - 10: lines 317–322 state the answer.
    Remove the `practice` block from the programme and from `mechanism-results.json`.
12. [B] **Process words reach the learner**: "The packet includes", "retained study", "declared", "recorded", "frozen", "supplied", "stipulated", "owned by", "fixture", "fresh"; "The historical author-checks.py is a manuscript verifier that expects an extra lesson.md" (397–421, 435, drawing labels). `provenance.md` opens "Research/write phase… Preserve these offline inputs for later implementation". Rewrite for learners, rename the `author-…` files, and remove `author-checks.py` from the public folder.
13. [E] **Text run-ons and raw notation**: "0.4375].Editing only the query" and "0.4375].The available records" in lab readouts. `S_t`, `J_t`, `d_k`, `d_v` in prose; `x_query`, `id_a`, `g_comp`, `Ks0`, `x_L` in drawings. The score field opens on `1.0986122886681098`.
14. [E] **Internal file names** in code headers: `…-example-02.sh`, `…-example-05.py`.
15. [E] "on the left… on the right" (188): the two panels are stacked. Name them instead.

## Diagram and illustration gaps

1. [Material] The families side by side (§1–2) — currently only prose and a resource table. Proposed: the same sequence drawn as dense, window, global-hub, hashed/routed, feature-memory and length-summary attention, each showing which records a query reads and what is stored. The learner needs this map before 70 separate drawings.

## Minor findings

1. The six-position pair grid labels its columns and rows in captions instead of on the axes.
2. At 390 the "Source record…" options overrun their select by about 15 px.
3. Data tables and drawing labels stay at 14–15 px while body text doubles.
4. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: opening read, edge counts, score-tensor sizes, variance 6.188 and fixed-radius 1.384, payload bytes, practice answers.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no `[object Object]`, undefined or NaN, including attributes and CSS-generated text; no page overflow at 390, 768 or 1280 with a real 32 px font; no drawing label below 12 px.

Limit: the §7 drawings that appear after the saved models load were judged from some captures and from source, not one by one.

Evidence: session scratchpad, `review/dl2427/sp/`. No images are kept in this folder.

## Corrections

2026-12-04. The order of sections is unchanged. All drawings and labs are new and live in `src/learn/components/lesson-labs/sparse-attention-reading-flow/`. The `SparseAttentionFlow*` and `SparseAttentionSystemsFigures` files and their CSS are gone.

1. **Hand path.** Small y is now at the top, both axes are named, and the drawing and the text say that y is measured from the top. Model inputs are unchanged.
2. **Path size.** The plot zooms to the end of the path with equal units. A small inset shows the whole frame.
3. **Labs.** 16 labs replace the 29 linked ones. Each has its own drawing and state; no control changes another lab.
   - Reduced on purpose: typed scores up to 1010, appending records, changing the number of records in the length summary, and the mirror buttons. Sliders cover the same questions.
   - The eleven learned-map drawings became one lab with a strip of numbers per stage. One control prints every number of a strip. The text links to the Transformer Block lesson for the single steps.
4. **Tile lab.** You edit the mask by clicking it (or with the arrow keys and Space). The other controls sit right under it.
5. **Scrolling.** Drawings are laid out at the measured column width. Tables wrap and then become labelled cards. Long equations are split.
6. **Wires.** Eviction, landmarks, the length summary, the quadrant features and the gradient circuit are redrawn. No wire passes a box it does not belong to.
7. **Labels.** No line, arrowhead or fill touches a label in any swept lab state.
8. **Graphs.** Every allowed connection is visible, the ones the source can use are violet, and the traced route is white.
9. **Notation.** The feature drawing says ⁴√8.
10. **Variance curve.** It starts at 0.1. The text says why 0 cannot be shown.
11. **Practices.** All ten are new tasks with computed answers. Practice 9 was not listed, but its answer repeated the table in section 8. The `practice` block is gone from `mechanism-calculations.py` and from its results file.
12. **Process words.** Rewritten. `provenance.md` is now `data-provenance.md`, written for learners. `author-calculations.py` is now `forecast-study.py`. `author-checks.py` and `fresh-controls.json` are removed.
13. **Run-ons and raw notation.** Fixed. Scores open on short numbers.
14. **File names.** Every code block has a descriptive name.
15. **"Left" and "right".** The panels are named.

Diagram gap: section 1 ends with six panels of the same eight records (dense, window, hub, hashed or routed, feature memory, length summary). They show what the newest query reads and what must stay stored.

Minors: the pair grid has axis names; the one remaining select takes the full row; tables and labels grow with the text.

Also fixed: the text named a method `remove_known`, but the program calls it `evict_known`.

**KDA / Gated DeltaNet note:** added, in a short form, after the delta example in section 8, from the Kimi Linear paper and the Qwen3-Next model card. The reasons are in the topic note.

**Programs:** all five ran here on Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0. The training run was repeated, and its models, results and runtime weights replace the older ones so that the page, the downloads and the stated environment agree. Every error in the tables is the same to the printed digits.

## Closure

2026-12-04, round 1. Reviewer: independent. Build `dist-review132` on http://localhost:4798, started 21:02:50; every topic source is older. **Verdict: not closed, one blocking defect.** All 15 material findings, the diagram gap and the minors above are closed.

### Blocking

1. **The NSA block selection is described and drawn wrongly (section 6, `NsaFigure` and the paragraph after it).** The text says "the importance of each summary must be split among the smaller blocks it covers". In the cited paper (section 3, Eq. 9) nothing is split: a selected block's importance is the **sum** of the scores of the summaries that overlap it, and in the paper's settings the selected blocks (64) are larger than the summarized ones (32). The drawing disagrees with that rule too. Summaries 0 and 1 are both strong, so block 2–3, which overlaps both, would score highest, but the drawing skips it and takes 0–1 and 4–5. Fix: correct the sentence, and choose blocks that follow from the drawn shares (for example, give both reads the same block boundaries and drop the remark about misalignment).

### Minor

1. `ModelStripsLab`: the bracket into "three head answers of 8" starts only at the newest row's own query, key and value. The keys and values of earlier positions also enter there, and it is the only step that mixes positions. Say so in the text or on the bracket.
2. `ForecastLab`: when a moved point leaves the large view, its two path segments vanish instead of being cut at the edge, so a lone dot can remain.
3. The candidate pool belongs to the V4.1 decoder only; the text does not say so.
4. `sparse-feature-memory.py` line 102 prints "The supplied write…" in an error message.

### Fixer's reports, checked

- **DSA, CSA2 and FlashMLA text:** agrees with the V3.2 and V4.1 papers (arXiv HTML) and the FlashMLA readme. Not read: the two linked PDFs themselves.
- **KDA / Gated DeltaNet:** the equations, normalization, gate range, 3:1 layouts and both links agree with the sources. The example (3 and 2.22) was recomputed.
- **Retrained forecasters:** `forecast-study.py` rerun here gives the shown output, and its three files are byte-identical to the published ones. The runtime weights equal the published models. Both forecast tables, the random-feature table and the byte counts agree.
- **One lab for eleven drawings:** nothing essential is lost, apart from minor 1.
- **Hand path:** small y is at the top, both axes are named, and the sliders move the right way.

### Also checked

- All five programmes and the shown outputs; `mechanism-results.json` is byte-identical.
- All ten practice answers recomputed. No answer found in the body, labels, lab ranges, programmes or results.
- 16 labs swept at 390, 768 and 1280 with a 32 px default font: no label crossed, overlapped, cut or below 12 px, and no console errors. Largest control gaps: 755 of 844, 702 of 1024, 702 of 900.
- No page overflow on a direct load, no sideways drawing or table, no mid-word split in prose. Code blocks still scroll (known shared follow-up).
- The page at 1280 with a 16 px font is styled correctly. CSS braces balance.
- All 25 hashes under `content.files` in `ledger-row-proposal.json` match.

Limits: each lab sweep was time-limited. Single sliders were stepped first, then random joint states, so not every combination was visited, least of all in the forecast lab. Drawings were looked at for every figure at 390 (32 px) and 1280 (16 px), and for most of the page at 1280 (32 px) and part of it at 768; the rest was checked by script.

Evidence: session scratchpad, `closure/sparselin/`.

## Coordinator follow-up (2026-12-04)

The NSA text and drawing are corrected: both reads use the same blocks, the summary with the largest share chooses records 3 to 5, and the text says that a block's importance is the sum of the shares of the summaries that overlap it. Minors 1 and 3 are corrected; 2 and 4 are left as they are. Checked on `dist-review134` at 390 and 1280 with a 32 px default font: no overlaps, page overflow or page errors.
