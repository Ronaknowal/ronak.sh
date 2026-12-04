# Complexity Analysis & Recursion — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (topic file, `ComplexityRecursionLabs.jsx`, `complexity-recursion-labs.css`, `complexity-recursion-models.js`, `complexity-recursion-examples.js` and `practice/complexity-analysis-recursion.js` unmodified). Reviewer: independent.
Verdict: material improvements

The prose is strong and technically careful. It covers:
- declared cost models and size parameters;
- O/Ω/Θ with explicit witnesses, case versus bound, expected versus amortized;
- frames, progress measures and induction;
- recurrence expansion, the Master Theorem's conditions, slice storage, memoization and measurement limits.

All ten programmes reproduce their printed output, and every number I recomputed agrees. The lattice lab is a real drawing of which loop bodies execute.

The weaknesses:
- **Canonical pictures.** The topic's canonical pictures are missing: the recursion tree (Fibonacci's repeated subtrees, the balanced split's 2n − 1 calls), the eventual-bound graph, and the amortized-append cost profile.
- **Recurrence lab.** It draws levels as bars plus a table that repeats them, not a tree.
- **Practice leaks.** The first practice checkpoint is answered by the body and by a recurrence-lab option.
- **Page overflow.** At 390 px with a 32 px font the page overflows by 7 px.

**No section visual vocabulary.** No visual vocabulary exists for Algorithms & data structures: none is under `docs/teaching/`, and `LESSON-USABILITY-REVIEW.md` and `LIVE-EXPLORATION-FOUNDATIONS.md` define none. Drawings were judged against `references/visuals-and-labs.md`:
- the data-structures colour row (same item, same hue across views; active operation as outline/arrow);
- the 12 px narrow-label bar.

Evidence: rendered page at http://localhost:4795/learn/topic/complexity-analysis-recursion.
- **Captures:** Edge persistent profile with `default_font_size` 32. Computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. All five visuals (lattice lab, return ladder, frames lab, recurrence lab, slice figure) were captured at each width and inspected.
- **Lab sweep at all three widths** (`scratchpad/review/alg/labs.cjs`):
  - lattice: 3 patterns × n ∈ {0, 8, 16}, each with every row button;
  - recurrence: 5 recurrences × 6 sizes, each with every level button;
  - frames: default stepped to the end, plus a targeted run with eight −99 values to depth 5 at 390 px (`frames-deep-390` in scratch).

  No console errors and no literal undefined/NaN/Infinity. At 390 px the n = 16 lattice scrolls sideways (`lattice-n16-390-32px.png`).
- **Narrow bar** (`minfont.cjs`, 390 and 768 px, 32 px default font): the smallest label in every visual is ≥ 12.0 px. The narrow bar passes.
- **Code** (Windows CPython 3.12.8): all 10 `complexityRecursionExamples` reproduce their `expected` output exactly. I independently checked:
  - 2F(9) − 1 = 67 naive calls;
  - the 2¹³ chain 13 → 6 → 3 → 1 → 0, giving (8192, 5 calls, 7 multiplications);
  - doubling-append totals 24 for 9 appends;
  - n·⌈log₂ n⌉ = 18 at n = 6;
  - the balanced sum's 2n − 1 calls and 4 peak frames for n = 5 and 8;
  - the threshold solution's result 2.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file and `ComplexityRecursionLabs.jsx`: no findings.
- **Scratch:** `scratchpad/review/alg/cx/`.

## Material findings
1. [D] The first practice checkpoint is answered on the page (failure mode 16). The task is "size = 8, 4, 2, 1 … exact total, tight growth … the error in saying nested loops means n log n" (`:132`).
   - **Body:** §5 states n + n/2 + n/4 + … + 1 = 2n − 1, "logarithmic depth but linear total work" (`:89`). The table row T(n/2) + n → 2n − 1 (`:95`) repeats it.
   - **Lab:** `RecurrenceLevelsLab` option "One half-size child, local work size" at starting size 8 shows level work 8, 4, 2, 1, "15 total work units" and Θ(n).
   - **Fourth checkpoint:** its suffix-copy slot count (`:141`) is §6's own argument and the slice figure with n = 5 instead of 4. Its halving-slice second half restates `:89`.

   Fix: give checkpoint 1 a case the lab cannot reach, for example:
   - an inner loop over `size*size` cells while size halves (geometric in n², Θ(n²));
   - or sizes shrinking by thirds;
   - or an n that is not a power of two, asking for the floor-based exact total.

   For checkpoint 4, ask about a two-child slice recursion (copies along every branch: Θ(n log n) total copied slots, Θ(n) at peak).
2. [C] The recursion tree, the canonical picture of this topic, is never drawn (failure modes 3 and 15).
   - **Recurrence lab** (`recurrence-lab-390-32px.png`): one horizontal bar per depth with "1 × size 8" text, a strip of "size 1 / 1 work" chips for the selected level, and a five-column "Exact level accounting" table. The table repeats the bars and becomes a very long stack of cards at 390 px.
   - **§5 "Two branches"** (`:100`): the claim that a full binary tree with n leaves has n − 1 internal calls, so 2n − 1 calls, is argued in prose only.
   - **§7 Fibonacci** (`:122–124`): the repeated F(3) subtree, exponential total calls beside linear depth, is only a programme tuple and prose.

   Learners are asked to "add work across the recursion tree" without seeing one. See diagram gaps 1 and 2. Fix:
   - replace the bars with a drawn tree (nodes labelled by size, one level per row, level sums at the right edge);
   - drop the duplicate table, or keep it only as an accessible companion;
   - draw the Fibonacci call tree.
3. [C] All four interactive visuals are cards, with controls above their drawings (failure modes 1 and 4).
   - **Chrome:** each lab is a bordered `lesson-lab` panel with its own h3 ("See which loop bodies actually execute", "Follow the waiting additions", "Count work across the whole recursion tree").
   - **Lattice:** its select, range and Reset sit above a code block, which sits above the lattice.
   - **Frames lab:** its input/Apply/Reset form and three step buttons sit above the frames.
   - **Recurrence lab:** its two selects and Reset sit above the bars.
   - **Figure titles:** `ReturnLadderFigure` and `SliceStorageFigure` open with a large amber figcaption sentence that acts as a title (`return-ladder-390-32px.png`). At 390 px it is set larger than the prose.

   Fix: drop the h3s and panel borders and state each question in the lead sentence. Put one compact control row directly under each drawing, and fold the lattice's code into the lead or caption.
4. [E] The page overflows sideways at 390 px with a 32 px default font: `scrollWidth` 397 against 390. The causes are two unbreakable runs:
   - `2[(n/2)log₂(n/2)+n/2]+n` in the Deeper section (`:107`), right edge 397;
   - `enter/call/base/combine` in the `suffixSum` caption (`:79`), right edge 394.

   Found by `textwide.cjs` and confirmed by hiding sections (`bisect2.cjs`). Fix: add spaces around operators in the formula, write "enter, call, base and combine", and re-check at 390 px.
5. [C] Green appears in two visuals (theme rule: no green/olive). The return ladder's "↑ 3 + 5 = 8" return values are mint `#b9d6be` (`complexity-recursion-labs.css:20`). Use amber, or a neutral with an arrow style, for returned values.

## Diagram and illustration gaps
1. **Recursion tree with level sums (§5, material).** Currently: level bars and a duplicate table. Proposed: for 2T(n/2) + n at n = 8, draw the call tree:
   - a root box "8", two children "4", four "2" and eight leaves "1", joined by edges;
   - at each level's right edge, "1 × 8 = 8", "2 × 4 = 8", "4 × 2 = 8" and "8 leaves × 1 = 8";
   - a bracket for depth log₂ 8 + 1 = 4 levels and a total of 32.

   The recurrence select reshapes the same tree:
   - T(n/2) + n becomes a single path with level sums 8, 4, 2, 1;
   - T(n − 1) + 1 becomes a chain.

   The selected level is outlined, not recoloured. Drop the table, or keep it visually hidden as an accessible companion. At 390 px, collapse the leaf row to "8 × [1]" when more than eight leaves would make labels shrink below 12 px.
2. **Fibonacci call tree with repeated subproblems (§7, material).** Currently: a tuple and prose. Proposed: the F(5) call tree (15 calls).
   - Each distinct index has its own hue (F(3) amber, F(2) another hue, and so on), so the two F(3) subtrees and three F(2) subtrees are visibly identical.
   - The deepest path is outlined as "live frames at most 5".
   - A second panel collapses the tree into the memo DAG: 6 nodes F(0) to F(5), each computed once, with arrows to its two cached inputs.

   Place it before the `fibonacci` programme.
3. **Asymptotic bound picture (§2, material).** Currently: two tables. Proposed: a plot of T(n) = 3n + 7 against 3n and 10n for n from 0 to 12.
   - A vertical dashed line at the threshold n₀ = 1 is labelled "eventually: holds for every n ≥ n₀".
   - The sandwich region is shaded.
   - A second small panel shows n² leaving c·n behind for c = 10 at n = 10 ("no fixed c works").

   This is the canonical O/Θ figure and is currently absent.
4. **Amortized append cost profile (§3, material).** Currently: prose and programme output "[1, 2, 3, 1, 5, 1, 1, 1, 9]". Proposed: nine bars of those exact heights, each split into "1 write" (lower) and "copies" (upper). Add a running-total line against the 3m budget line (3, 6, …, 27), with the total 24 marked under it. This shows the expensive appends at 2, 3, 5 and 9 being paid by cheap ones.
5. **Halving steps for logarithms (§1, minor).** Currently: prose. Proposed: a strip of 8 cells halving to 4, 2 and 1, three arrows labelled "÷2", with the count "log₂ 8 = 3". Beside it, 6 reaching 8 after three doublings ("⌈log₂ 6⌉ = 3").
6. **Frames point at the shared array (§4, minor).** In `RecursiveFramesLab`, each frame's index is text only. Outline the array cell that the current frame reads, and draw the suffix it represents as a bracket under the array. This connects "suffix(i)" to the shared list the prose insists is not copied.

## Minor findings
1. [E] Missing spaces in the threshold solution: "at threshold4, only −2 and 0 qualify: result2" (`:149`).
2. [E] The Master Theorem paragraph prints raw caret notation: "Θ(n^(logᵦ a))" and "Θ(n^(logᵦ a) log n)" (`:108`). Use superscript markup.
3. [E] At 390 px the lattice at n ≥ 10 scrolls sideways inside the lab (30 px fixed columns, 48 px row header). The column header digits use the 32 px reader size while the cells stay 30 px wide. Shrink the cell width with the column, or cap n at a width-dependent maximum.
4. [C] The frames lab's lead tells the learner to "decide whether another call is needed … before advancing". This is a soft prediction instruction (no-prediction rule). Phrase it as what to watch.
5. [B] The frames lab readout says "1 calls entered so far" (pluralisation).
6. [D] Guided practice: Foundation 344 *Reverse String* and Core 509 *Fibonacci Number* are solved verbatim by the lesson's `reverse` and `fibonacci` programmes. That suits a reconstruction stage, but their `focus` text should say "reconstruct without looking at §6/§7" so they are not mistaken for transfer.
7. [E] Shared (not counted per topic): all code blocks render at a fixed 12 px "JetBrains Mono" regardless of the 32 px reader size. Ten code blocks scroll sideways at 390 px.

## Verified clean
- Blueprint coverage: cost models, O/Ω/Θ with witnesses, cases versus bounds, expected versus amortized, frames and progress, induction, recurrence expansion with Master Theorem limits, auxiliary space, slices, recursion limits, memoization and measurement limits. All are taught with worked numbers.
- Correctness spot-checks (Python `-B`): lattice counts (0/1/6/12 → square, triangle, doubling); the search-case mean (n + 1)/2; the amortized < 3m argument; the Θ(n²) slice copies; the 2F(n + 1) − 1 identity; the exact table of five toy recurrences on powers of two; the substitution proof.
- The labs never show NaN or undefined. The empty lattice (n = 0) and empty frames input are explained. Recurrence size 1 gives a single leaf.
- No console errors at any width. All labels are ≥ 12 px at 390 and 768 px.
- Cautions (bounds are not timings; constant-cost models) are stated once in §1/§7 and not repeated after each result.
- The next-lesson bridge to Binary Search, Sorting & Two-Pointer Patterns is present.

## Corrections

Fixed 2026-11-27 by the topic author (not independent). Files: the topic entry, `ComplexityRecursionLabs.jsx` (rewritten), new `ComplexityRecursionFigures.jsx` (all static drawings), `complexity-recursion-labs.css` (rewritten), `complexity-recursion-models.js` (added `inner` loop text and `fibonacciCallTree`; existing functions unchanged), `practice/complexity-analysis-recursion.js`. The examples file is unchanged.

Palette, since Algorithms & data structures has no vocabulary yet: neutral charcoal boxes for calls and cells, amber for the quantity being followed (writes, returned values, the bounded cost, level sums), blue as the second identity hue (copies, the comparison bound, F(2)). Outlines mark state (current cell, deepest path, selected row), never identity. Stacks are drawn as columns with the top marked, as proposed in the linked-lists review. No green.

Evidence is in `fix-evidence/`. It was gathered on a production build served on port 5978, with an Edge profile whose default font is 32 px; computed `html` font size was 32px at 1280, 390 and 768.
- **`check-cplx-fixes.cjs` → `check-cplx-fixes.results.json`.** No issues and no console errors at any width. The check covered:
  - page overflow and inner scrolling;
  - raw `_ ^ { }` and TeX, and the literal words undefined/null/NaN/Infinity;
  - 15 answer/setup phrases of the four checkpoints, scanned in the body text and in every reachable lab state;
  - SVG text against text, boxes, circles and the drawing edge.

  Lab sweep: 51 lattice states (3 patterns × n 0–16, last row selected), 25 tree states (5 recurrences × 5 sizes) and 42 frame states (default, eight −99 values and the empty list, each stepped to the end), plus an invalid nine-value input.
- **`minfont.txt`:** the smallest label in every drawing is ≥ 12.3 px at 390 and ≥ 24.3 px at 768.
- **`wordbreak.json` and `boxedge.json`:** clean.
- **`arrowtext.json`:** its only hits are the lab wrapper's visually hidden kicker/title (a 1 px clipped heading from the shared `Investigation`), not visible text.
- **Screenshots:** `recursion-tree-390`, `fibonacci-tree-390`, `eventual-bound-1280`, `append-cost-390`, `return-ladder-390` and `lattice-390`, all at 32 px. Every figure and lab default state was inspected at all three widths.
- **Model and programme checks:** `node scripts/verify-complexity-recursion-examples.mjs` (with `LESSON_PYTHON` set) passes all 10 programmes and the models. `find-jsx-comma-text.mjs` on the three JSX files reports nothing.

### Material findings
1. **Checkpoint 1 and checkpoint 4 leaks: fixed.**
   - **Checkpoint 1** is now a shrinking square grid at n = 20 (sizes 20, 10, 5, 2, 1, each with size × size calls). The answer is 530, which is Θ(n²) with 530 < (4/3)·400. The tempting wrong conclusion it addresses is Θ(n² log n).
   - **Checkpoint 4** is now the two-slice recursion at n = 16: 64 copied slots in total (n log₂ n), and 30 = 2(n − 1) live at a leaf, so Θ(n log n) total copying and Θ(n) at peak.
   - **Verification:** both answers were recomputed in Python `-B`, by simulating the live slots. No lab can reach a size² local cost.
   - **Incidental numbers.** The square lattice shows 400 at n = 20 (doubled readout) and 64 at n = 8, and the power chain prints 64. These are incidental squares and powers, not the answers or setups.
2. **Recursion tree: fixed.** `RecursionTreeLab` draws the call tree:
   - size-labelled boxes, one row per depth;
   - "calls × local work = level work" at each row's right edge;
   - a depth bracket, with "k levels" and "total" under it.

   Its controls are the recurrence (5) and n ∈ {1, 2, 4, 8, 16}. A row of 16 leaves is collapsed into one labelled band, so labels stay ≥ 12 px. The duplicate table and the level-selection buttons were removed; the SVG's accessible name lists every level sum. Size 32 was dropped from the lab, but the model still supports it.

   The prose walks through the n = 8 tree (8 per row, 4 rows, 32 in total). The "Two branches" paragraph now points at the tree's 8 leaves and 7 internal calls. The Fibonacci tree is drawn (gap 2).
3. **Card labs: fixed.** All three labs use the shared inline `Investigation` wrapper: no border or fill, and the title survives only as an accessible name. Each has a lead sentence in the prose, and its controls sit in one row directly under the drawing.
   - **Lattice:** its code block is replaced by the live readout "Inner loop `for j in range(i)` …", and the Reset button was dropped.
   - **Frames lab:** Reset was merged into Restart plus the values field.
   - **Figures:** the amber figcaption titles were removed; stacked panels carry small, normal-weight panel names.
4. **390 px page overflow: fixed.** The formula is now spaced (`2[(n/2) log₂(n/2) + n/2] + n`) and the caption reads "enter, call, base and combine". Measured page overflow is 0 at all three widths, including every lab state.
5. **Mint green: fixed.** The return ladder is redrawn as an SVG with amber return arrows and values. No green remains in the topic's CSS.

### Diagram gaps
1. **Recursion tree: drawn** (see finding 2). The selected level is not outlined because level selection was removed: the row sums are always visible.
2. **Fibonacci call tree and memo DAG: drawn** (`FibonacciTreeFigure`, placed before the programme).
   - **Call tree:** F(5) with 15 calls and one hue per index. F(3) is amber and F(2) blue; F(5)/F(4) are neutral, F(1) grey and F(0) dashed. The deepest path F(5)…F(1) is outlined and labelled "5 live frames at most".
   - **Memo DAG:** 6 nodes, each with arrows to its two inputs, and its values shown.
   - **Programme caption:** now ties n = 5 to (15 calls, 4 computed states).
3. **Eventual-bound graph: drawn** (`EventualBoundFigure`), as two stacked panels.
   - **Upper panel:** 3n + 7 between 3n and 10n, with a shaded band, a dashed n₀ = 1 and "every n ≥ n₀".
   - **Lower panel:** n² against 10n, crossing at n = 10.

   The walk-through prose follows the figure.
4. **Amortized append profile: drawn** (`AppendCostFigure`).
   - Nine bars [1, 2, 3, 1, 5, 1, 1, 1, 9], each split into an amber write and blue copies.
   - The running total 1 … 24 against a dashed 3m line reaching 27, with "1 + 8 copies" and "1 + 4" labelled.
   - It is placed before the programme, with the model stated in the lead.
5. **Halving steps (minor): drawn** (`HalvingStepsFigure`). 8 halving to 1 with ÷2 arrows gives log₂ 8 = 3. 1 doubling to 8 against a dashed target 6 gives ⌈log₂ 6⌉ = 3. The prose now uses ⌈ ⌉ and ⌊ ⌋ consistently.
6. **Frames point at the array (minor): done.** The shared list is drawn as cells plus an "end" slot. The cell the current call reads is outlined, and an amber bracket under the list spans the current suffix, captioned "suffix(i) covers indices i to n − 1". Frames form a column with "top of the call stack" marked.

### Minor findings
1. **Threshold solution spacing: fixed** ("threshold 4 … the result is 2").
2. **Master Theorem notation: fixed.** It now uses `n<sup>log<sub>b</sub> a</sup>`, and the rendered-text scan finds no `^`.
3. **Lattice sideways scroll: fixed.**
   - **Layout:** the lattice is a subgrid whose columns shrink with the container (`cqi`), and its font is clamped at 12 px or above. Each row is a full-width button.
   - **Result:** no inner scroll at any n from 0 to 16 at 390, 768 or 1280.
4. **Prediction wording: fixed.** The lead now says what to watch: when a frame is pushed and when the top frame hands its value down.
5. **Pluralisation: fixed** ("1 call entered so far").
6. **Guided practice focus text: fixed.** The `focus` of 344 and 509 now begins "Reconstruct … without looking at the … programme in §6/§7".
7. **Shared 12 px code blocks: not fixed.** This needs a change to the shared `CodeBlock`/`RunnableExample` styles, outside this topic's files.

### Known side effects
`scripts/review-complexity-recursion-lesson.cjs`, an older stateful review script outside this topic's file scope, will fail as written:
- it expects the Reset buttons and the `.complexity-readout` class;
- it targets the dev server on 5173.

It was not edited.

## Closure

Closure reviewer (independent; also wrote the original findings), 2026-11-27. Checked on the closure server http://localhost:4796 (`dist-review2`, built 18:06). The last topic source edit was at 17:51.

**Verdict: ACCEPT.** Every material finding, every material diagram gap and every minor finding is closed. The exception is minor 7 (shared code-block size), which is a shared item outside the topic and acceptable as recorded. I found no regressions.

### What was checked
- **Captures.** Edge persistent profile with `default_font_size` 32 (fresh profile under `scratchpad/closure/cx/profile32`). Computed html font was 32px at 1280, 390 and 768.
  - All 18 figure and lab captures were made at each width.
  - At 390 px each drawing was re-shot with the site header hidden and inspected by eye: halving steps, lattice, eventual-bound pair, append profile, return ladder, frames, recursion tree, slice copies, and the Fibonacci tree with its memo DAG.
- **Page overflow:** 0 at every width. Down from 7 px at 390; both formerly unbreakable runs are now spaced.
- **Inner scrollers:** none outside code blocks. The lattice no longer scrolls at n = 16.
- **Lab sweep** (`labs2.cjs` at all three widths: 3 patterns × n ∈ {0, 8, 16}, 5 recurrences × 5 sizes, frames stepped to the end):
  - 0 console errors; no literal undefined/NaN/Infinity; nothing outside its lab.
  - The only flags were 25 `html-overlap` hits at 768 px between the bold recurrence name and the bold "N work units" in the tree readout. These are bounding boxes of inline text wrapping onto two lines: the rendered readout is clean (`closure-evidence/recursion-tree-n16-768-32px.png`).
  - The 16-leaf row collapses to a "16 leaves of size 1" band. The 16-level chain fits at 390 px.
- **Capture geometry scan.** Its hits are bounding-box proximity between plot lines and the labels "10n", "3n", "n₀ = 1", "every n ≥ n₀", "n = 10", "1 + 8 copies" and "1 + 4", plus "call" in the ladder. I inspected each at 390 px, zoomed for the append profile. No stroke runs through a label.
- **Narrow bar** (`minfont.cjs`, 390 px with a 32 px default font). Every drawing is ≥ 12 px:
  - halving 12.3;
  - eventual bound 12.6;
  - append 12.3;
  - ladder 12.6;
  - tree 13.6;
  - slices 13.6;
  - Fibonacci 12.6;
  - frames 20.8;
  - lattice 24.1.

  At 768 px every drawing is ≥ 24.
- **Practice, recomputed with Python `-B`:**
  - checkpoint 1 gives 400 + 100 + 25 + 4 + 1 = 530 < (4/3)·400 ≈ 533;
  - checkpoint 4, simulated, gives 64 copied slots in total and 30 live at the first leaf (16 + 8 + 4 + 2);
  - the threshold solution gives 2.
- **Leak scan.** None of "530", "533", "n² log n", "values[:mid]", "2(n − 1)" or " 30 " appears in the rendered body before §8. The one " 64" is the 2¹³ return chain, which is incidental.
  - No lab reaches a size² local cost or n = 20. The lattice tops out at 16, and the tree offers only the five original recurrences.
  - The tree lab's 2T(n/2) + n at n = 16 shows 80 work units (16 per level including leaves). Checkpoint 4 asks for slot copies (64, non-leaf levels only) plus a separate peak-live count. That is a transfer of the level-sum idea, not a displayed answer.
- **Programmes:** `LESSON_PYTHON=<CPython 3.12.8> node scripts/verify-complexity-recursion-examples.mjs` passes 10 exact displayed programmes plus 99 loop shapes, 30 recurrence configurations and 279 frame traces.
- **Rendered text:** no `^` anywhere (the Master Theorem now uses superscripts) and no raw TeX. "threshold 4 … the result is 2" and "1 call entered" render correctly.
- **Colour:** no green or olive in the topic's CSS or JSX. Amber marks the followed quantity, blue the second identity, and outlines mark state.
- **Figures checked against their claims:**
  - F(5) has 15 calls, its deepest outlined path is 5 frames, and the memo DAG's arrows and values match the definition;
  - the append bars [1, 2, 3, 1, 5, 1, 1, 1, 9] total 24 against 3m = 27;
  - the halving figure reads log₂ 8 = 3 and ⌈log₂ 6⌉ = 3;
  - the eventual-bound pair has 3n ≤ 3n + 7 ≤ 10n from n₀ = 1, with n² crossing 10n at 10.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file, `ComplexityRecursionLabs.jsx` and `ComplexityRecursionFigures.jsx`: no findings.

### Item dispositions
- **Material findings 1–5:** closed.
- **Material gaps 1–4:** closed (recursion tree, Fibonacci tree with memo DAG, eventual-bound graph, append cost profile).
- **Minor gaps 5–6:** closed.
- **Minor findings 1–6:** closed.
- **Minor finding 7:** a shared item.

The fixer also notes that `scripts/review-complexity-recursion-lesson.cjs` is now stale (it expects the removed Reset buttons and `.complexity-readout`). This is an out-of-topic maintenance item, not a learner defect.

Evidence: `closure-evidence/` (eventual bound, append profile and Fibonacci figures at 390 px; tree at n = 16 at 768 px; all with a 32 px default font). Scratch: `scratchpad/closure/cx/`.
