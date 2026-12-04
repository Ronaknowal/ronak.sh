# Hashing, Collision Resolution & Amortized Analysis — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified:
- `hashing-collision-resolution-amortized-analysis.jsx`;
- `HashingAmortizedLabs.jsx` and `hashing-amortized-labs.css`;
- `hashing-amortized-examples.js`, the models it imports and the practice dataset.

Reviewer: independent.
Verdict: material improvements

The teaching is strong:
- map identity, with a presence flag separating `(True, None)` from `(False, None)`;
- the EMPTY/DELETED stopping invariant, with tombstone reuse only after the duplicate search;
- rebuild-the-mapping versus copy-positions;
- the live α versus used β distinction;
- the exact 272-function family with a proof of the 7/34 pair bound;
- aggregate and potential proofs for doubling, and a two-piece potential for the quarter-shrink policy;
- dense set, consecutive runs and pair-sum frequency.

All 10 programmes reproduce their printed output. Every number I recomputed agrees.

The weaknesses:
- **Practice leaks.** Five of the seven closing tasks are answered on the page, either by a reachable lab state, a lab disclosure, a programme's output or body prose.
- **Labs below the narrow bar.** Two labs draw SVG labels at 10.6–10.8 px at both 390 and 768 px.
- **Figures that are formatted text.** Three of the four inline "figures" are text in boxes or a text table. The canonical chaining picture and the dense-set map↔array picture are never drawn.
- **Card-style labs.** All four labs are framed cards with headings and many controls above the drawing.
- **Green fills throughout.**

**No section visual vocabulary.** None exists for Algorithms & data structures. I judged against `references/visuals-and-labs.md` (data-structures colour row, reading flow, 12 px narrow bar) and, for consistency, the conventions proposed in `linked-lists-stacks-queues/review.md`:
- slot/node = box;
- reference = arrow;
- empty = ⊥ mark;
- active pointer = amber outlined tag;
- identity hue per key carried across views.

This lesson already draws slots as boxes. Its keys get no identity hue: the same key 17 appears in the collision figure, the probe lab and the rehash table with no shared hue.

Evidence: rendered page at http://localhost:4795/learn/topic/hashing-collision-resolution-amortized-analysis.
- **Captures** (`scratchpad/review/alg/capture.cjs`): Edge persistent profile with `default_font_size` 32. The computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. Every figure and lab was captured at each width and inspected.
- **Lab sweep** (`scratchpad/review/hash/sweep.cjs`, `probe2.cjs`, 390 and 768 px), with the sticky header made static:
  - probe lab: capacity 4/8/16 × faulty on/off, stepped to the end (28–37 states);
  - family lab: key sets "0, 16, 8, 4, 2, 1, 3, 5", "7" and the default, each at a ∈ {1, 16} × b ∈ {0, 16}, plus an invalid input;
  - resize lab: both comparisons and both shrink sequences, finished;
  - dense lab: all five removal options, finished.
  - Results: no console errors, no literal undefined/null/NaN/Infinity, and no SVG text outside its SVG.
- **Narrow bar** (`scratchpad/review/b2/minfont.cjs`): results in finding 2.
- **Code** (Windows CPython 3.12.8, `scratchpad/review/ex/run2.py`): all 10 programmes match their `expected` output. Independently recomputed:
  - the family distribution [(1,144),(2,98),(3,20),(4,10)] and mean 55/34;
  - the potential steps for growth, the C ≥ 8 shrink and the C = 4 shrink;
  - consecutive-run checks 2s + r = 12;
  - practice A slots and path;
  - practice C (31 + 17 = 48, Φ = 3);
  - practice G (10006 versus 500).
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file and the lab file: no findings.
- **Scratch:** `scratchpad/review/hash/`.

## Material findings
1. [D] Five closing tasks (§10) are answered on the page (failure mode 16).
   - **A. "capacity 4, insert 3, 7, 11; delete 7; look up 11; replace 11; insert 15"** (`:149–150`). `ProbeChainLab` offers capacity 4 and an editable operation script (any put/get/del line, keys −999…999). Typing the task's script displays every slot, the visited path, tombstone reuse and the live size.
   - **B. "fill a four-slot map; get, replacement, new insertion, deletion and reinsertion with no EMPTY; a rebuild smaller than the live size"** (`:152–153`).
     - The probe lab's own disclosure "Try full-table and duplicate-update cases" walks through these cases in the same order. It ends "A rebuild to a capacity smaller than the live count is rejected without changing storage" (`HashingAmortizedLabs.jsx:100`).
     - The `probeMap` output prints "absent in full table: (False, None) / full insertion: no free slot … / reuse without EMPTY: True".
   - **C. "exact counted work for 17 appends; what does the last append cost; verify Φ"** (`:155–156`). `ResizeAccountingLab` at its default comparison, stepped to operation 17, prints "Length / capacity 17 / 32 · Copies / operation cost 16 / 17 · Cumulative work 48 · Charging 3 per append leaves 3 units". That is the whole solution (`resize-lab-step17-practice-c-390-32px.png`).
   - **D. "construct operations that defeat shrinking at half occupancy; propose a replacement policy"** (`:158–159`). §7 gives both:
     - "If the next pop shrinks whenever n≤C/2 … Alternating those two ordinary updates copies eight retained entries on nearly every operation";
     - "halve only after a removal leaves n≤C/4".

     The lab's "8 fills + 8 append/pop pairs" sequence shows it.
   - **E. "the table doubles, so every operation is O(1), even when all keys collide"** (`:162`). The last paragraph of §6 (`:116`) is the solution: "An adversarial deterministic modulo bucket can still make every key search linear. Amortizing resize work does not remove that cost", plus "expected amortized O(1) … under the stated hash/input assumptions".

   Fix:
   - **A:** move it outside the lab's reach. For example, use a step-3 probe or capacity 5 (the lab offers only 4/8/16 with step 1). Or ask for a contract the lab does not display, such as the probe count of a later absent lookup with a second tombstone.
   - **B:** remove the disclosure's walkthrough (keep only "try a full table") or move it after the practice. Cut the full-table lines from `probeMap`'s printed output, or change B to a five-slot map with two tombstones.
   - **C:** use a prefix beyond the lab's 24 operations (for example 33 appends, last cost 33, total 96, Φ = 3), or growth by ×1.5.
   - **D:** ask for a different separated pair, such as grow at full and shrink at n ≤ C/3. State the minimum capacity and require the learner's own potential.
   - **E:** rephrase it as a diagnosis of a new claim, such as "the table rebuilds at α = 1/2, so deletion is O(1) worst case", so the §6 paragraph is not its answer.
2. [E] Two labs fail the narrow bar. At 390 and at 768 px with a 32 px default font, labels are below 12 CSS px (`hash-family-grid-labels-390-32px.png`).
   - **`HashFamilyLab` outcome lattice:** a 330×248 viewBox shrunk into a half-column. 4 of 33 text items are below 12 px: "b = 0 … 16 across columns", "a=1", "16" and "White outline = selected function", at 10.6 px (390) and 10.8 px (768).
   - **`ResizeAccountingLab` plots** (`CostPlot`, 330×230 viewBox): 12 of 35 items below 12 px, at 10.6/10.8 px. These are "counted work per operation", the axis ticks 0/24/1/24, "operation number" and "selected cost: 17".
   - **Desktop:** at 1280 px the lattice is about 190 px wide beside 32 px prose.

   Fix: recompose for narrow columns.
   - **Lattice:** move the axis captions into HTML above and below the grid. Give the grid the full column (do not place it beside the frequency bars below 768 px), and label only "a = 1", "a = 16", "b = 0" and "b = 16" at ≥ 12 px.
   - **Cost plots:** stack the two plots full-width, move "counted work per operation" and "operation number" into HTML captions, and keep only the scale ticks inside the SVG, sized so they render ≥ 12 px at 390 px.
3. [C] The basic objects of chaining and of the composite are not drawn, and two inline figures are formatted text (failure modes 3 and 15). See diagram gaps 1–3.
   - **`CollisionLayoutFigure` (§2).** The chaining half is a filled text box "Chaining · bucket 1 / 1 → 9 → 17". There is no bucket array, no chain nodes and no arrow from home 1. At 390 px the box wraps to "Chaining / · bucket / 1 / 1 → 9 → / 17" (`collision-figure-empty-overrun-390-32px.png`).
   - **`RehashLocationsFigure` (§4).** A three-column text table (key / home mod 8 / home mod 16). The failure it warns about, a key stranded behind an EMPTY after copying positions, is only in the caption.
   - **`HashCostAxesFigure` (§5).** Two boxes of sentences.
   - **`DenseSetLab` (§8).** The array is drawn, but the map is the text line "Reverse index: 10 → 0 · 20 → 2 …". No arrow links a map entry to its array cell, so the swap-delete "update that moved value's reverse index" is never visible.
4. [E] The probe slots overrun at large text, and the strip scrolls sideways (`collision-figure-empty-overrun-390-32px.png`).
   - **Overrun:** `.hash-slot` has a fixed `width: 68px` while its text is in rem. "EMPTY" overruns its cell border at 390 and at 768 px in every probe-lab state (sweep: `over: ["EMPTY"]` at all capacities). "slot 1" also wraps to two lines.
   - **Sideways scroll:** the strip scrolls at 390 px for capacity 8 (510/290 px) and 16 (1014/290), and at 768 px for capacity 16 (1173/632). With the default capacity 8 at 390 px, slots 5–7 are off-screen, including the wrapped part of any cluster.

   Fix:
   - size slots in em, or wrap the strip onto two rows (0–3, 4–7) with a wrap-around arrow;
   - write EMPTY as a ⊥ mark or "—" with an "EMPTY" key below the strip;
   - for capacity 16, use two rows of 8.
5. [C] All four labs and all three inline figures are bordered, filled cards (`.hash-lab, .hash-inline { border: 1px solid #575238; background: … }`), against the reading-flow rule (failure modes 1 and 4).
   - **Headings:** each lab has its own h3 ("Follow the evidence that lookup is allowed to stop", "Keep the keys fixed; vary the chosen hash function", "Place the expensive steps …" and "Delete one value without shifting the suffix"), plus a lead paragraph. Topic-owned card chrome; these labs do not use the shared wrappers.
   - **Probe lab:** a textarea, a capacity select, Apply, a faulty-delete checkbox, all above the drawing, then a three-row readout, two verdict panels, four step buttons, a disclosure and a caption.
   - **Family lab:** a key input, Apply, three selects and Reset above the drawing, plus a separate h4 bar chart.
   - **Resize lab:** each plot has an h4 heading.

   Fix:
   - drop the h3s and frames, and turn the lead paragraphs into the prose sentence before each lab;
   - keep one control row under each drawing;
   - in the probe lab, move the script editor into a "custom script" disclosure below the default trace;
   - in the family lab, replace the a/b selects with clicking a lattice cell (the lattice is already the selector).
6. [E] The probe lab's script textarea uses the bare `font-family: monospace` (`hashing-amortized-labs.css:15`). It renders at the browser's fixed 13 px monospace default instead of following the reader's 32 px setting (visible in `w390-02` capture: the script is far smaller than all surrounding text). Name a font first, for example `"JetBrains Mono", "Fira Code", monospace`.
7. [C] Green and olive fills are used throughout, against the theme rule:
   - occupied slots `#1f3c2b`;
   - bucket panel `#1b261f` with an olive `#adbd89` left rule;
   - lab background `#101510`;
   - completed cost bars `#99c1a1` and future bars `#4c6150`;
   - lattice length-1 cells `#a5d6b3`.

   The prose also refers to "The green checks in the correct trace" (`:56`). Move these to neutral/amber and give keys identity hues.

## Diagram and illustration gaps
1. **Chaining versus probing as the canonical side-by-side (§2, material).** Currently: a text box beside an HTML slot strip. Proposed, for m = 8 and keys 1, 9 and 17, in two stacked panels sharing one per-key hue:
   - **Chaining:** a vertical bucket array 0–7. Bucket 1 holds an arrow to a chain of three node boxes [1 | ●] → [9 | ●] → [17 | ⊥]; the other buckets show ⊥.
   - **Linear probing:** the 8-slot row. A curved "home 1" arrow from each key lands on slot 1, and probe-step arrows go 1 → 2 → 3, with 9 and 17 placed at 2 and 3.
   - **Clusters:** a bracket over slots 1–3 labelled "cluster", which also prepares the cluster paragraph.
2. **Rebuild versus copy (§4, material).** Currently: a text table. Proposed:
   - **Rows:** old 8-slot array (keys 1, 9, 17 and 25 at slots 1–4 after probing) above a new 16-slot array, drawn as two rows of 8.
   - **Rebuild:** each key has an arrow to its new home (1 and 17 → 1, then 2 by probing; 9 and 25 → 9, then 10).
   - **Struck "copy positions" variant:** 9 sits at slot 2 of the new array while lookup starts at home 9 and stops at EMPTY. Mark the stop with ⊥ and "lookup for 9 stops here".
3. **Dense set: array + reverse map with arrows (§8, material).** Currently: an array of boxes plus a text line. Proposed:
   - **Before:** an items array [10, 30, 20, 40] with index labels. Below it, a map column of four key boxes, each with an arrow up to its array cell. Each value keeps one hue in both structures.
   - **Remove 30, three numbered frames:** (1) 40 copied into index 1, with a dashed arrow from index 3; (2) map arrow for 40 redrawn from index 3 to 1, with the old arrow struck; (3) the last cell is popped and 30's map entry is struck.

   This is the picture the invariant `positions[items[i]] == i` describes.
4. **Expected versus amortized axes (§5, minor).** Currently: two boxes of sentences. Proposed: two small linked drawings.
   - **Left:** one fixed query against a strip of hash choices, each with its bucket length, and an "average over choices" bracket.
   - **Right:** an operation timeline with a cost spike at each resize and a flat dashed "3 per operation" line.

   Both shapes already exist in the two labs; reuse them in miniature.
5. **The dynamic array itself (§6, minor).** The resize lab plots costs but never draws the array. Add a strip of capacity boxes 1, 2, 4, 8, 16 with filled length cells and copy arrows at each growth. That shows "copy C entries into 2C" as the event behind each spike.

## Minor findings
1. [B] Learner text contains process language (failure mode 12):
   - "The official page and accompanying written notes were inspected; full video playback was not part of this lesson's verification" (`:172`);
   - "The official resource page and notes identify the relevant sections" (`:173`);
   - "The finite keys, outcome lattice and complete programs here are original worked examples" (`:176`).
2. [C] The lattice colours encode an ordinal quantity (candidate length 1–4) with unrelated categorical hues: green, blue, olive and orange. Use a declared sequential scale with a legend in the grid itself. Today the frequency bars beside it double as the legend, and they stack below the grid at 390 px.
3. [C] `CollisionLayoutFigure` arrives after both the chaining and the probing paragraphs that describe it (failure mode 1). Place it after the one-line question, then walk through it.
4. [E] At 390 px the document is 404 px wide for a 390 px viewport (14 px of horizontal overflow). No unclipped element extends past the viewport in my scan, so the source is outside the lesson body or a transformed/absolute element. Recheck against the shared layout before attributing it to this topic.
5. [D] The Foundation/Core DSA practice set is curated per `dsa-practice.md`. The `focus` text of the lesson-mirroring problems should still say "reconstruct without looking", the same note as for linked lists.
6. [E] Shared items, not counted per topic: code renders at a fixed 12 px and scrolls sideways (17 code blocks at 390 px). `LessonTable` stacking is under separate review.

## Verified clean
- **Blueprint outcomes:** all seven are taught: identity under collisions, bounded probe and tombstone reuse, rehash with α/β, the four cost kinds, indicator and geometric bounds, separated thresholds, and the composite applications.
- **Necessary conditions retained:** fixed inputs independent of the hash choice; the pairwise bound not transferring to linear probing; the bounded scan of m probes; Θ(n²) worst-case probe rebuild versus the linear chained migration; Python's per-process `str` hash salting.
- **Labs:** no prediction gates, no NaN/undefined in any swept state, invalid key input reports an alert and keeps the previous state, and the faulty-delete toggle produces the promised invariant failure before the wrong answer.
- **Code:** all 10 programmes match, and the practice A, C and G answers recompute.
- **Bridge:** the next-lesson bridge to Shortest Paths is present.

## Corrections

Fixer: topic author (improve mode, scoped to this record), 2026-11-27.

Files changed:
- the topic entry;
- `HashingAmortizedLabs.jsx` and `hashing-amortized-labs.css`, rewritten whole;
- new `HashingAmortizedFigures.jsx`, holding the static drawings and shared drawing helpers;
- `hashing-amortized-examples.js`, in `probeMap` only;
- the practice dataset, in its `focus` text.

`hashing-amortized-models.js` is unchanged, so `scripts/verify-hashing-amortized.mjs` still applies. It passes, with all 10 programmes including the trimmed `probeMap`.

Drawing conventions are recorded in the header of `hashing-amortized-labs.css`. They follow the arrays-strings-hash-maps lesson and the conventions proposed in `linked-lists-stacks-queues/review.md`:
- a slot or bucket is a charcoal box with a sand outline;
- a chain node is a [key | next] box, with its reference arrow leaving the dot;
- ⊥ is None or an EMPTY slot, and a tombstone is a hatched slot labelled DEL;
- the hash step is drawn key → hash box (k mod 8) → bucket → chain, as in the earlier lesson;
- identity hues per key across §2, §3 and §4: 1 blue, 9 rose, 17 violet, 25 cream, and other keys sand;
- amber is the active operation (visited slots, current probe, selected bucket);
- blue is the second role (selected hash choice, newly written cell, guide lines);
- ordered quantities (candidate length) use one charcoal-to-amber sequential ramp, with its legend in the drawing.

No green or olive remains.

### Material findings
1. **Practice leaks.** All five tasks were rewritten with new numbers and new objects. Their solutions were recomputed in Python (`scratchpad/fix-hash/compute.py`).
   - **A** uses a seven-slot table with keys 6, 13, 20, 27 and an absent 34.
     - Slots: the keys take 6, 0 and 1. The lookup of 20 inspects 3 slots, 27 reuses slot 0 after reaching EMPTY slot 2, and the lookup of 34 inspects 4.
     - Reach: the lab starts at 8 slots and rebuilds only to 4, 8 or 16, so capacity 7 is unreachable.
   - **B** uses a five-slot table filled with 0, 5, 10, 15, 20.
     - Operations: insert 30 (table full); delete 5 and 15; look up 25; replace 20; insert 25 (reuses slot 1); rebuild to 3 (rejected); rebuild to 7, giving [0, ⊥, ⊥, 10, 25, ⊥, 20].
     - Sources removed: the "Try full-table" disclosure, and the full-table code and output lines in `probeMap`.
   - **C** is an event log with 33 appends: total 96, the last append costs 33 (33/96 ≈ 0.34), and Φ = 3. The lab stops at 24 appends.
   - **D** is a tripling table with capacities 9, 27, 81 ….
     - Failure: eight alternating operations cost 80 when it shrinks at n ≤ C/3.
     - Fix: shrink at n ≤ C/9 (C > 9), with the learner's own potential. The model answer is Φ = 3/2·(n − C/3) when n ≥ C/3, and 1/2·(C/3 − n) otherwise.
     - Check: amortized costs of 5/2 per append and 3/2 per pop held over 3000 random sequences, and the same eight operations cost 17.
     - §7 covers only doubling with C/4.
   - **E** asks the learner to diagnose "α never reaches 1/2, so lookups and deletions are O(1) worst case" for a 16-slot tombstone map.
     - It also asks for the minimum sequence: 25 operations, after which an absent lookup inspects all 16 slots (9 tombstones and 7 live keys).
     - §6's last paragraph does not answer it.
   - **Check script:** `leak-check.mjs` in this folder enumerates the reachable lab states from the models: probe capacities, every resize trace, dense removals and programme output. Given a URL, it also scans the rendered lesson body before the practice section for each task's answer phrases.
2. **Narrow bar.**
   - **Lattice:** now a full-column, 360-wide drawing. Only "b = 0", "b = 16", "a = 1", "a = 16" and a length legend sit inside it; the caption is HTML.
   - **Cost plots:** stacked full width. The axis captions and "selected cost" moved to HTML, and only tick labels stay in the SVG.
   - **Measured:** the smallest rendered SVG label across all swept states at 390/32 is 12.6 px for the lattice (was 10.6) and 13.6 px for the cost plots. Every drawing is at least 12.6 px at 390 and at least 25 px at 768.
3. **Text instead of drawings.**
   - **§2, `CollisionLayoutFigure`:** two stacked drawings.
     - Chaining: key chips → hash box "k mod 8 = 1" → bucket column 0–7. Bucket 1 holds [1|●] → [9|●] → [17|⊥], and the empty buckets show ⊥, labelled at first use.
     - Linear probing: an 8-slot row with a "home 1" tag, probe-hop arcs in each key's hue, ⊥ in empty slots and a "cluster" bracket.
   - **§4, `RehashLocationsFigure`:**
     - Rebuild: the old 8-slot row (1, 9, 17, 25 in slots 1–4) has hue arrows into a 16-slot row: 1 → 1, 9 → 9, 17 → 2 and 25 → 10. Small arcs mark each probe on from a taken home.
     - Copy positions (wrong): the lookup for 9 starts at home 9 and meets an amber ⊥ labelled "EMPTY: lookup stops". Keys 9 and 25 are marked stranded.
     - The 16 slots are one row of narrow slots rather than two rows of 8, so the rebuild arrows never cross a row.
   - **§5 and §8:** see diagram gaps 3 and 4.
4. **Probe strip.**
   - **Drawing:** the HTML strip is replaced by an SVG slot table with at most 8 slots per row; capacity 16 uses two rows.
   - **Marks:** EMPTY is a ⊥ mark, and a tombstone is hatched and labelled DEL. Amber badges number the visit order. A dotted return arrow notes "after slot N, probing continues at slot 0".
   - **Sweep:** no text outside the SVG, no overlaps and no scrolling for the default script, the faulty rule, a full capacity-4 table, negative ±999 keys and the empty script.
5. **Card chrome.**
   - **Labs:** all four use the shared `Investigation` wrapper, which renders them inline with the title visually hidden.
   - **Figures:** plain `figure`s with no border, fill, h3 or h4.
   - **Lead sentences:** each lab has a question in the prose just before it (§3, §5, §6, §8).
   - **Controls:** one control row sits under each drawing.
   - **Probe lab:** the capacity select is removed (the table starts at 8), and the script editor moved into a "Write your own operation script" disclosure below the trace.
   - **Family lab:** the a/b selects are removed. Clicking a lattice cell, or using the arrow keys, selects the function.
6. **Fonts:** the textarea uses `"JetBrains Mono", "Fira Code", Consolas, "Courier New", monospace`. It renders at 28.8 px with a 32 px default font.
7. **Colour and wording.**
   - **Colour:** every green and olive fill is removed. The palette is charcoal, sand and amber, with blue as the second hue, plus the key identity hues.
   - **Wording:** "The green checks …" became "The ✓ line in the correct trace checks these particular states …".

### Diagram gaps
1. **Chaining versus probing:** drawn as proposed (finding 3). The figure follows a one-line question and precedes the chaining, probing and cluster walk-through.
2. **Rebuild versus copy:** drawn as proposed (finding 3), followed by a walk-through paragraph. That paragraph also notes that reinsertion order is not part of the contract.
3. **Dense set:** the lab draws the items array (values in hue, index inside each cell) above a `positions` row of map boxes. Each box has an arrow to the cell it names.
   - **Removing 30**, three frames:
     - (1) a dashed amber copy arc moves 40 into index 1, while 30's stale arrow still points there;
     - (2) 40's old arrow is struck with × and redrawn, dashed amber, to index 1;
     - (3) the last cell is marked "popped" and 30's entry is struck through.
   - **Other cases:** removing the last value (40) and an absent value (99) have their own frames.
4. **Expected versus amortized axes:** two small stacked bar plots, with values computed in Python and a walk-through paragraph after them.
   - **First plot:** the candidate length of query 9 under 16 real hash choices (b = 0, a = 1…16: 4, 2, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 2, 4), with a dashed line at the mean, 1.625.
   - **Second plot:** 16 doubling appends (1, 2, 3, 1, 5, 1, 1, 1, 9, then seven 1s; total 31), with a dashed "3 per append" line.
5. **The dynamic array:** the resize lab now draws each policy's array before and after the current operation, above its cost plot.
   - **Cells:** filled cells hold items and dashed cells are spare. Copied cells are amber, the new write is blue and a popped cell is rose dashed.
   - **Arrow:** labelled "copy k retained items".

### Minor findings
1. **Process language:** the three cited sentences and the CMU "not needed for our examples" clause were removed. The Lecture 2 note now says the section 6 plots count copied references under the stated policy and are not measured runtimes.
2. **Lattice colour:** a declared sequential ramp for lengths 1–8, with the legend inside the SVG. Frequency bars directly below use the same swatches, and the selected choice has a blue outline.
3. **§2 order:** the figure now precedes its walk-through (gap 1).
4. **Overflow at 390:** with the new build, `scrollWidth` equals `clientWidth` at 390, 768 and 1280. The only elements past the viewport are `TH` cells inside the shared `LessonTable` scroll wrapper, which is a shared item.
5. **Practice focus:** the focus text for 705, 706, 380, 128 and 454 now begins "Reconstruct section 3’s / section 8’s … without looking".
6. **Shared items:** code-block sizing and `LessonTable` were not changed. They are shared components.

### Not changed, and open
- **Stale review script:** `scripts/review-hashing-amortized.cjs` is an old browser review script outside this topic's files. It targets the removed `.hash-lab` classes and old controls (the capacity select, "Finish trace", the a/b selects). It is stale and was not edited.
- **Arrow-through-text hits:** two remain, both expected. One is the intentional strike-through of the deleted map entry. The other is the copy arc passing the lab's visually hidden (clipped) title.

### Evidence
- **Build:** `dist-fix-hash` on port 5981, in an Edge persistent profile with `default_font_size` 32. The computed `html` font size was 32 px at 390, 768 and 1280.
- **Files** in the scratchpad `fix-hash/`:
  - `capture-results.json` and `capture.log`;
  - `closure/arrowtext.json`, `closure/boxedge.json` and `closure/wordbreak.json`;
  - `shots/`.
- **Leak check:** `node docs/teaching/skill-conformance-review/hashing-collision-resolution-amortized-analysis/leak-check.mjs <url>`.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the three changed .jsx files: no findings.
- **Word breaks:** two mid-word breaks the reviewers' check found during fixing (the "0–16," key label and "early-stop") were reworded; the final run reports no broken words.
- **Rendered practice:** the solutions for A–E were opened in the built page and read (`solutions-rendered.txt`). Prose outside code has no raw `_`, `^`, `{` or `}` apart from the link title `object.__hash__`.
- **Leak check:** passes, with the result saved in `leak-check-results.json`.

## Closure

Closure reviewer (independent of the fixer), 2026-11-27.
- **Build checked:** http://localhost:4796 (`dist-review2`, rebuilt after this fix). The new figures, labs and practice text render.
- **Font:** Edge persistent profile with `default_font_size` 32; computed `html` 32px at 1280, 390 and 768.

Verdict: **ACCEPT**. Every material finding and every diagram gap is closed. One minor item remains (below).

What I checked:
- **Practice and leaks (finding 1).** I opened and read all seven solutions, and recomputed with Python `-B`:
  - **A:** homes 6 mod 7 give slots 6, 0, 1; the lookup of 20 inspects 3 slots; 34 inspects 4.
  - **B:** after the deletions, the rebuild to 7 gives [0, ⊥, ⊥, 10, 25, ⊥, 20].
  - **C:** 63 copies + 33 writes = 96, the last append costs 33, and Φ = 3.
  - **D:** the C/3 tripling policy costs 80 for the eight operations and the C/9 policy costs 17. The stated potential gives amortized ≤ 5/2 per append and ≤ 3/2 per pop, with zero excess over 3000 random 200-operation sequences. I also checked the growth and shrink steps by hand.
  - **E:** the 25-operation argument holds.
  - **New figure data:** the expected-axis bars [4, 2, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 2, 4] (mean 1.625) and the doubling costs (total 31) recompute.
  - **Programmes:** all 10 still match their output.

  The fixer's `leak-check.mjs` passes against this build (reachable lab states plus a rendered-body scan, with no hits for A–E). My own scan of the rendered body before §10 for the new setups (6, 13, 20; 0, 5, 10; 33 appends; tripling; C/9; 25 operations; α never reaching 1/2) found no hits. The resize lab still reaches the old 17-append state, but it no longer answers any task.
- **Narrow bar (finding 2).** Every SVG label in all 14 drawings measures at least 12.6 px at 390 px and 25 px at 768 px, with 0 labels below 12 px. The lab sweep's per-state minimum matches.
- **Lab sweep at 1280, 390 and 768 px** (`closure-evidence/sweep-arrowtext-boxedge-svgfont.txt`, `scratchpad/closure/hash/sweep.cjs`):
  - probe lab: default script with the correct and the faulty rule; a full capacity-4 script; a 19-line ±99x script that rebuilds to 16 and then requests an impossible rebuild to 4; the empty script; each stepped to the end;
  - family lab: three key sets × every query option × lattice keyboard moves to all four corners, plus an invalid key list (alert, previous keys kept);
  - resize lab: every comparison and sequence to the end;
  - dense lab: every removal option to the end.

  Results: no undefined/null/NaN/Infinity, no SVG text outside its drawing, no text overlap, no line through text, no sideways scrolling, no page overflow and no console errors.
- **Boxedge and arrowtext, rerun on this build.** My copies skip buttons hidden inside closed disclosures.
  - Boxedge: "no text crossing box edges".
  - Arrowtext: only the two expected hits. One is the strike-through of the removed map entry in the dense lab (step 2, or step 1 for 40). The other is the blue arrow passing the lab's visually hidden title at step 0.
- **Captures** (`scratchpad/closure/hash/cap/`; contact sheets in `closure-evidence/`). The figures match their walk-throughs and captions:
  - the chaining figure: hash box → buckets → [key | ●] chain with ⊥;
  - the probing figure: home tag, probe arcs, cluster bracket;
  - rebuild versus copy positions, with 9 and 25 stranded and a "lookup stops" ⊥;
  - the expected-versus-amortized bar plots;
  - the resize lab's before/after array;
  - the dense set's positions → items arrows.

  There are no card frames or visible lab headings, and no green.
- **Other checks.**
  - The page overflow is 0 at every width.
  - The only elements past the viewport are `TH` cells inside the shared `LessonTable` wrappers.
  - The textarea now uses a named monospace font at 28.8 px.
  - `node scripts/find-jsx-comma-text.mjs` on the three `.jsx` files: no findings.

Remaining (minor, does not block closure): the four inline `<code>` elements in the probe lab's "Write your own operation script" disclosure (put key value, get key, del key, rebuild capacity) compute to `13px | monospace` at a 32 px default font. They use the bare `monospace` family, which `references/review.md` item 16 forbids, so they render at about half the surrounding 23 px text. Give `.hs-note code` (or the lab's code style) a named font first, as for the textarea, and size it in em.

### Coordinator follow-up (2026-11-27)

Applied the closure minor item: inline code in the probe lab's script disclosure now uses the named code font at 0.9em with ligatures off (hashing-amortized-labs.css, `.hs-note code`).
