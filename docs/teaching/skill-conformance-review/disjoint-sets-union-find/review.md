# Disjoint Sets & Union-Find — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified in the working tree:
- `src/learn/data/topics/disjoint-sets-union-find.jsx`;
- `UnionFindLabs.jsx` and `union-find-labs.css`;
- `union-find-models.js`, `union-find-examples.js`, `practice/disjoint-sets-union-find.js`.

Reviewer: independent.
Verdict: material improvements

The teaching is strong and correct:
- the partition/representative contract, and why only an equivalence relation fits;
- the quick-find baseline with its captured-label trap;
- "link roots, not arbitrary endpoints";
- an invariant proof for find and union, and the stale non-root size contract;
- the size-doubling height bound;
- full compression versus halving;
- size, height and rank distinguished, and the amortized α claim stated as a sequence bound and not over-proved;
- a failed union that still compresses;
- spanning forests and c − 1 relocations;
- two-pass equality constraints, an explicit equivalence *policy* for shared identifiers, and root metadata;
- island activation with successful-union counting, virtual-node backwash, the limits table, and a rollback log without compression.

All 10 programmes reproduce their displayed output.

The weaknesses:
- **Three of the four closing exercises are answered in the body or by a lab default:** A by §2, C by §4 and the compression lab's default, D by §6 and the ring preset. B's answer appears only in its own solution.
- **The union lab's forest scrolls sideways at 390 px** in its opening state: four of the eight singletons are off-screen, as is the long chain that teaches weighting. The parent table scrolls too.
- **Card-style labs**, with eyebrows, h3s, three to four button rows above the drawing, and an always-visible exact table that repeats the drawing.
- **Green-tinted marks** (open island cells, node fills, root-group labels), and island coordinate labels at 11 px.
- **"Link roots" is never drawn** as a wrong-versus-right pair, and the equivalence figure omits the input network it contrasts with.

Evidence: rendered page at http://localhost:4799/learn/topic/disjoint-sets-union-find.
- **Captures** (`scratchpad/review/gr/capture.cjs`, Edge persistent profile with `default_font_size` 32; computed `html` font size 32px at 1280×900, 390×844 and 768×1024): the figure and three labs inspected at each width.
- **Lab sweep at 390 px** (`scratchpad/review/gr/t3sweep.cjs`):
  - union lab: both policies × pairwise and consecutive constructions stepped to the end, and an 11-link sequence including the repeat (0,3), the self-link (7,7) and the invalid 9 and −1;
  - compression lab: find on every element 0–7 to the end, then the reset seed, find(7) and "Find again on result";
  - island lab: ring, ring plus centre, all 25 cells (1 island) and a 13-cell checkerboard (13 islands).

  Results: no console errors, no literal undefined/null/NaN/Infinity, no SVG text outside its drawing. Island counts are correct.
- **Narrow bar** (`minfont3.cjs`): forest labels 12 px or more (the "root" tags are exactly 12 px). Island cell coordinates are 11 px (buttons, which the script skips; measured directly).
- **Page overflow** (`textwide2.cjs`): 6 px at 390 px from `0→1→2→3→4→5→6→7.` (topic `:70`), and 34 px with practice solutions open from `broken_union(parent,1,2).` (`:161`). None at 768 or 1280.
- **Code** (CPython 3.12.8): 10/10 programmes match. Recomputed by hand:
  - the balanced seed's paths (7→6→4→0, 5→4→0) from `BALANCED_UNIONS` with first-argument tie-breaking;
  - the §5 forest (4 kept edges, 2 components);
  - exercise A's `[0,0,2] → [0,2,2]` and `[0,0,1]` counterexample;
  - exercise B's [9, 8, 4, 4, 0].
- **JSX:** `find-jsx-comma-text.mjs` on the topic file and `UnionFindLabs.jsx`: no findings. The sets render as `{0, 1}` and `{0,1,2,3}`.

## Material findings
1. [D] Three of the four closing exercises are answered on the page or reproduced by a lab's opening state (failure mode 16).
   - **Exercise A** ("find a concrete input where `parent[a] = b` loses an old connection … is comparing immediate parents enough?", `:156`). §2 gives the exact counterexample: "Suppose 0 and 1 belong together, with parent[1] = 0, and 2 is alone. Setting parent[1] = 2 moves only the subtree under 1 away from 0. The old connection between 0 and 1 is lost" (`:51`). It also answers the second question: "Comparing `parent[a] == parent[b]` is therefore not a valid general connectivity test" (`:53`). The solution's `[0,0,2]`, `broken_union(parent,1,2)` is that example.
   - **Exercise C** ("Build the balanced eight-element seed … find(7). List exactly which parent entries change. Does find(5) become a one-hop lookup?", `:171`):
     - §4 answers it: "In the balanced eight-element seed, 7→6→4→0 becomes 7→0 and 6→0; 4 already pointed at 0" (`:74`), and "A different branch, 5→4→0, still has two hops because find(7) did not visit 5" (`:76`).
     - The compression lab opens on exactly this seed and find(7), and its status line states the rewrites.
   - **Exercise D** ("open the ring and then its center … explain what fails if you decrement for each neighbor, or if you count every allocated closed cell", `:177`):
     - §6 states the result and both failures: "The island count stays one. Subtracting once per open neighbor would incorrectly report a negative count" (`:124`), and "Allocating a DSU for all R × C possible positions does not make closed cells into islands" (`:125`).
     - The island lab has a "Load ring around center" preset, and its status line says "all four neighbors already connect".

   Fix:
   - **Exercise A:** keep §2's teaching and ask for a different failure, for example a `broken_union` that links `find(a)` to `b` (root to non-root). Find an input sequence where a later find returns a non-root-consistent answer, or where the size metadata becomes wrong.
   - **Exercise C:** use a different seed, for example unions (0,1), (1,2), (3,4), (2,4), (5,6), (4,6), (6,7) under size weighting. Ask for the rewrites of a find from its deepest element, and remove the answer sentences from §4 that name this exercise's elements. Or keep §4 and change the exercise's seed.
   - **Exercise D:** use an L-shaped or U-shaped region whose closing cell touches two cells of one island and one cell of another island (expected change +1 − 2 = −1). Keep §6's ring as the taught example.
2. [E] The union lab's forest scrolls sideways at 390 px, including in its opening state (`union-lab-singletons-cut-off-390-32px.png`).
   - `Forest` sets the SVG width to the layout width with `max-width: none` inside `.uf-forest { overflow-x: auto }`.
   - At 390 px the eight singletons need 757 px, so roots 4–7 are off-screen when the lab opens. The chain built by "Consecutive links" under "First root below second" (the depth-7 picture §4 asks the learner to compare) needs 500 px. The sweep recorded 370–757/350 px across the union sequence.
   - The compression forest is 376/350 px after some finds. The always-visible parent table is 609/350 px; its caption is cut mid-word ("hides stale non-root entr…").
   - The section vocabulary asks for drawings laid out from the measured column with no sideways scroll.

   Fix:
   - lay out from the column width: wrap singletons into two rows of four, and draw a deep chain vertically in a narrow band (as the trees lesson does);
   - keep keys at 18 px or more;
   - move the parent table into a collapsed disclosure and let it stack its four columns below 30em.
3. [C] The three labs are topic-owned cards whose controls sit above the drawing (failure modes 1 and 4).
   - Each has an eyebrow ("INVESTIGATION · LINKS BECOME GROUPS", "INVESTIGATION · A LOOKUP REPAIRS ITS ROUTE", "INVESTIGATION · CONNECTIONS HIDDEN IN A GRID"), an h3, a lead and a `border-block` frame. Each also has an h4 "Exact parent and component-size table" section that repeats the drawing.
   - **Union lab:** two inputs, a policy select, Apply union, then three preset buttons, then a three-sentence UI note and a status panel, all before the forest. The stepper sits under the group list, followed by the table. At 390 px the forest starts about 1,100 px below the lab heading.
   - The equivalence figure has h3 panel titles ("Same group, shallow forest").

   Fix:
   - drop eyebrows, h3/h4s and frames, and put each question in the prose (§2 and §4 already say what to try);
   - put the forest first, then one row: elements + Union + policy, and one row: Back/Next;
   - move the presets into the prose ("Load consecutive links") as a single select;
   - put the exact table in a collapsed disclosure.
4. [C] Colour and size against the section vocabulary.
   - Open island cells are green-filled (`#32412c`, border `#9aaf82`), and the green tint carries the "open" state.
   - Forest nodes are filled `#1b211b` with a green-grey stroke `#a7b29f`, and root-group labels are `#c5d6b7`.
   - Island coordinates are fixed 11 px and keys 18 px; forest node text is fixed 18 px and "root" tags 12 px. All are fixed pixels against 23 px prose, so at 390 px the coordinates are below the 12 px bar.

   Fix: open cells as a light neutral fill with a sand outline, and closed cells charcoal. Use neutral node fills, and an amber outline for the active path (already used). Show each component in an identity hue (blue, rose, violet, cream) carried from the grid into the membership list, instead of the "label = smallest ID" number alone. Size the cell labels in em, at 12 px or more, or drop the coordinates and label the rows and columns outside the grid.

## Diagram and illustration gaps
1. **Link roots, not endpoints (§2, material).**
   - **Currently:** prose plus the lab, which only performs correct root links.
   - **Proposed:** a before/after pair placed before the bolded rule, using a fresh example (not exercise A's): a 3-node tree {4 ← 5 ← 6} and singleton 7.
     - The wrong panel redirects parent[5] to 7. The arrow 5→4 is struck with × and 5 and 6 move under 7, so 4 is left alone. The caption reads "4 and 6 no longer share a root".
     - The right panel links find(5) = 4 under 7, and the whole tree moves.
2. **Network versus forest (§2, material).**
   - **Currently:** `UnionFindEquivalenceFigure` draws two forests and says "the first forest contains a parent link 2→0 even though 2—0 was never an input edge". The input network 0—1—2—3 is not drawn, so the contrast is in words only.
   - **Proposed:** add the input path as a third panel above the forests, with the same vertex positions, input edges as plain lines and parent pointers as arrows. Put the non-input pointer 2→0 in amber and label it "not an input edge".
3. **Doubling argument (§4, minor).** Draw one element x through four attachments: component sizes 1 → 2 → 4 → 8 under it, with its depth 0 → 1 → 2 → 3 beside each. Caption: "each depth increase at least doubles x's component".
4. **Backwash (§6 checkpoint, minor).** Draw a 4×4 percolating grid with virtual top and bottom nodes. Show an isolated open bottom cell that appears "full" only through the virtual bottom, and the two-structure fix.
5. **Rollback log (Deeper §7, minor).** Draw a stack of log records (child root, new parent, old size) beside the forest, with the top record undone and its arrow removed.

## Minor findings
1. [B] Process or interface language reaches learners: "The public course listing was reviewed on 10 September 2026" (Sources); "The browser also records snapshots, enumerates groups and draws SVG; its display cost is not the data structure's operation bound" (`:96`); and the compression lab note "Recording snapshots and drawing the forest are extra teaching-interface work".
2. [E] Page overflow of 6 px at 390 px from `0→1→2→3→4→5→6→7.` (`:70`), and 34 px with solutions open from `broken_union(parent,1,2).` (`:161`). Add spaces or break opportunities.
3. [C] The union lab's opening status says "Add a link and inspect both root searches before the merge", but the default inputs 0 and 1 have not been applied, so the opening state is eight singletons. Consider opening on the §2 sequence (0,1), (2,3), (1,2) already applied, with Back available.
4. [E] Shared, not counted: code blocks at a fixed 12 px that scroll sideways; `LessonTable` stacking.

## Verified clean
- **Blueprint coverage:** contract, quick-find, quick-union, root linking, invariant proof, size weighting with height bound, compression, rank, the amortized claim, applications (redundant links, equalities, identifiers, metadata), incremental islands, limits and rollback.
- **Necessary conditions retained:** undirected or equivalence relations only; loop and multiedge conventions for "cycle"; "treat as an established bound, not proved by the lab"; rollback without compression; a policy before transitive closure.
- **Programmes:** 10/10 match. Exercise B's numbers and every prose path and count recompute.
- **Labs:** live with no prediction gates. Invalid IDs are rejected with an alert and the state is kept. Repeated and self links report "already connected" with no count change. No NaN/undefined and no console errors.
- **Narrow bar:** forest SVG labels are 12 px or more at 390 and 768 px.

## Corrections

Fixed 2026-11-28 by the topic author (improve mode, scoped to this record). Files changed: `src/learn/data/topics/disjoint-sets-union-find.jsx`, `src/learn/components/lesson-labs/UnionFindLabs.jsx` and `union-find-labs.css`. The model, examples and practice-list files are unchanged. Evidence: `fix-results.json`, `practice-check.json` (from `check-practice.mjs`) and four 390 px / 32 px captures (`fix-*.png`).

### Material findings
1. **Practice leaks:** fixed. Each leaked exercise now has new numbers and a new context.
   - **A** asks about a half-correct `broken_union(parent, size, a, b)` that links `find(a)` to a possibly non-root `b`. The learner finds one input where the root size goes stale (`[0, 0, 2, 2]`, call `(0, 3)`) and one where find loops (`[0, 0]`, call `(0, 1)`). The immediate-parents question is dropped, because §2 teaches it.
   - **C** uses ten sensors and the links (0,1), (2,3), (0,2), (4,5), (6,7), (4,6), (8,9), (4,0), (9,3). The answer: parent = [4, 0, 0, 2, 4, 4, 4, 6, 4, 8]; find(3) rewrites parent[3] and parent[2]; 1 → 0 → 4 is untouched; the representative is 4, not the minimum 0. Elements 8 and 9 put this outside both 8-element labs.
   - **D** uses a 3 × 8 field map with ten openings, including a diagonal touch, a repeated opening and a cell with three neighbours in two islands. The answer: counts [1, 1, 1, 2, 2, 3, 4, 4, 3, 2]; the per-neighbour rule ends at 1; counting allocated positions gives 17. Columns 5–7 put it outside the 5 × 5 lab.
   - §2, §4 and §6 keep their taught examples, and the ring preset stays as §6's example.
   - `check-practice.mjs` recomputes every answer, with a flood-fill oracle for D. It finds no answer or setup phrase in the body, the lab sources or the programme output.
2. **Union-lab forest scrolling:** fixed.
   - Forests are now laid out in CSS pixels from the measured column width and the reader's font size. Keys are 18–22 px and tags 12–15 px.
   - Each tree is laid out by leaf order, and trees flow into rows. A tree wider than the column tightens its own spacing.
   - At 390 / 32 the eight singletons wrap into two rows, and the first-under-second chain is drawn as a vertical column.
   - The parent table moved into a collapsed "Exact parent table" disclosure. Below 30em it stacks, with a labelled line per element.
   - The sweep shows no SVG, row, grid or table wider than the column in any of 49 states at 390, 768 and 1280.
3. **Card labs:** fixed. The three labs are now inline: no eyebrow, no visible h3 (the question stays as the accessible name), no h4 section and no frame.
   - Each lab shows the drawing first, then one control row, then the stepper, then one live sentence. Each question is a lead sentence in the prose before the lab.
   - **Union lab:**
     - The controls are the link inputs, Union, the attach rule (by size / first under second) and a "Start from" select. The select replaces the three preset buttons.
     - The lab's state is its link list replayed under the chosen rule, so switching the rule redraws the same links.
     - The UI note and the separate group list are gone.
   - **Compression lab:** a "Find" select traces immediately, followed by "Find again on the result" and "Reset the seed". The interface-cost note is removed.
   - **Equivalence figure:** its h3 titles are now plain panel labels.
4. **Colour and size:** fixed.
   - No green remains. Forest nodes are charcoal with sand outlines. A traced path is outlined in blue and the current step in amber. A newly written pointer is a dashed amber arrow.
   - Open island cells use light identity tints (blue, rose, violet, cream), with dark text and a sand outline; further islands are light neutral, and closed cells are charcoal. A hue follows its island through merges (the larger old island keeps its hue) and carries into the island list as a swatch.
   - Cell coordinates moved out of the cells to row and column numbers beside the grid, in rem. Cell labels are in em (26 px at 390 / 32).
   - The smallest drawing label anywhere is now 15 px.

### Diagram and illustration gaps
1. **Link roots (material):** added `LinkRootsFigure`, placed before the bolded rule.
   - It has three stacked panels on fixed positions: before (6 → 5 → 4, singleton 7); wrong, parent[5] = 7, with 5 → 4 struck by × and the new pointer dashed amber; and right, parent[find(5)] = 7.
   - Captions name the lost connection between 4 and 6. The rule paragraph now walks through this figure.
2. **Network versus forest (material):** `UnionFindEquivalenceFigure` now draws the input path 0—1—2—3 first, as plain lines.
   - Below it come the size-weighted star and the first-under-second staircase. Every vertex keeps its column in all three drawings.
   - The non-input pointers 2 → 0 and 3 → 0 are amber and labelled "not input edges". (The record named only 2 → 0, but 3 → 0 is also not an input edge.) The prose names both.
3. **Doubling (minor):** added `DoublingFigure` in §4 before the doubling argument. It shows four panels in which x (blue ring) sits in components of size 1, 2, 4 and 8 at depths 0 to 3.
4. **Backwash (minor):** added `BackwashFigure` inside the §6 checkpoint answer, so it does not answer the checkpoint in advance.
   - It shows a 4 × 4 grid with virtual T and B. An isolated open cell in the bottom-right corner (rose) reaches T only through B.
   - Below it, the second structure keeps T only.
5. **Rollback (minor):** added `RollbackFigure` in Deeper §7. It shows the programme's sequence with the forest and its log stack, before and after rollback(1): the top record is undone, and the pointer 2 → 0 is struck.

### Minor findings
1. **Process language:** removed the course-listing review date, the browser-cost sentence and the compression lab's interface note.
2. **Overflow:** the chain is written `0 → 1 → … → 7` with spaces, and the new solutions use spaced lists in `Code`. The sweep shows no page overflow at 390, 768 or 1280 with every disclosure open.
3. **Opening state:** the union lab now opens on (0,1), (2,3), (1,2) already applied, at the last trace step with Back available. The prose after the lab reads that state: 1 and 3 have parents 0 and 2 but share root 0.
4. **Shared code-block and `LessonTable` styling:** not changed. These are shared components outside this topic's files.

### Verification
- **Builds and browser checks:** built to `dist-fix-dsu` and served on 5991. Checked at 1280, 768 and 390 with a real 32 px default font (computed `html` 32px).
- **Lab sweep:** 49 states per width, with no issues and no console errors. Island counts are correct: checkerboard 13, all open 1.
- **minfont:** smallest drawing label 15 px.
- **Closure scripts:** wordbreak, boxedge and arrowtext all clean. Wordbreak first flagged two hyphenated panel titles, which were reworded.
- **Code checks:** `verify-union-find-models.mjs` passed, and `find-jsx-comma-text` is clean.
- **Rendered text:** the only underscores are code identifiers, and no literal undefined, null, NaN or Infinity appears.
- **Captures inspected:** the equivalence, link-roots, union-lab (opening and chain), islands, backwash and rollback captures. The rollback figure's first state was then redrawn on the same positions as its second.

## Closure

Closure reviewer: independent (the original reviewer), 2026-11-28.

**Verdict: ACCEPT.** All 4 material findings, both material diagram gaps, the 3 minor gaps and the minor findings are closed. One cosmetic note remains (below).

**Build and environment.** Closure build `dist-review2`, served at http://localhost:4796. Its `index.html` is dated 02:06, after the last change to the topic sources (01:58). Edge persistent profile with `default_font_size` 32; computed `html` font size 32px at 390, 768 and 1280.

**Scripts.** All in `scratchpad/closure/dsu/`:
- `capture.cjs`, `textwide2.cjs`, `minfont3.cjs`;
- `c3sweep.cjs`, which adds a stroke-through-text test and opens every disclosure;
- `chk.py`, which recomputes the practice.

**The fixer's notes**
- **3 → 0 is also a non-input pointer: correct.** Under size weighting with first-argument ties, (0,1) sets 1→0, which is input edge 0—1. Then (1,2) sets 2→0, because root 0 has size 2 against 1. Then (2,3) sets 3→0, because root 0 has size 3 against 1. Neither 0—2 nor 0—3 is an input link. The figure draws both in amber under "not input edges", and the first-under-second staircase uses only input pairs (`closure-network-vs-forest-390-32px.png`).
- **The backwash figure inside the §6 checkpoint answer: acceptable.** It shows the checkpoint's answer, so it belongs behind the answer disclosure rather than before the question. It still sits next to the explanation it illustrates.

**Checked**
- **Practice.** All four exercises were read with solutions open, and the new answers were recomputed with Python -B:
  - **A:** `[0,0,2,2]` with `(0,3)` gives parent `[3,0,2,2]`, every element reaches root 2, and size[2] stays 2. `[0,0]` with `(0,1)` cycles.
  - **C:** parent `[4,0,0,2,4,4,4,6,4,8]` with size 10. Sensor 3 is the unique deepest sensor (depth 3), and 1 → 0 → 4 is untouched.
  - **D:** counts `[1,1,1,2,2,3,4,4,3,2]`; the per-neighbour total is 1; the allocated-positions total is 17.

  No setup phrase appears outside §8. The ten-sensor and 3×8 inputs exceed both 8-element labs and the 5×5 grid.
- **Lab sweep at 390 px** (`c3sweep.cjs`):
  - union lab: its opening state; every "Start from" option × both attach rules, stepped to the end; an 11-link sequence including the repeat, the self-link and invalid 9 and −1;
  - compression lab: find on 0–7, each followed by "Find again on the result", then the seed reset;
  - island lab: ring and ring plus centre (1 island), all 25 open (1 island), checkerboard (13 islands).

  Results: no stroke through any label, no text outside its SVG, no sideways scroll (including the opened parent tables, which stack), no literal undefined/null/NaN/Infinity, no console errors, page overflow 0.
- **Narrow bar** (`minfont3.cjs`): no label below 12 px at any width. The smallest are the "root" tags at 15 px; keys are 22–28 px and island labels 26 px.
- **Overflow** (`textwide2.cjs`, all disclosures open): 0 px at 390 and 768.
- **Rendered text:** no raw TeX. `find-jsx-comma-text.mjs` on the topic file and `UnionFindLabs.jsx`: no findings. No green in `union-find-labs.css`. The process sentences are gone.
- **Looked at, 390/32:**
  - **Equivalence figure:** three rows on fixed columns.
  - **`LinkRootsFigure`:** the wrong panel strikes 5 → 4 with ×, and the right panel moves root 4.
  - **Doubling:** depth 0–3 at sizes 1, 2, 4, 8.
  - **Backwash:** the rose corner cell reaches T only through B.
  - **Rollback:** log records "child 2 → 0, old size 2" and "child 1 → 0, old size 1"; after rollback(1), size[0] is 2. This matches the programme's union(0,1), snapshot, union(1,2), union(0,2) sequence.
  - **Union lab chain:** drawn as a vertical column 0 → … → 7.
  - **Island checkerboard:** hue swatches carry into the island list.

**Remaining (minor, not blocking)**
1. The union lab's status reads "1 components remain" when the count is 1 (`union-find-models.js:142`). Pluralise on the count.

### Coordinator follow-up (2026-11-28)

Applied the closure minor item: the union lab now says "1 component remains" (union-find-models.js). verify-union-find-models.mjs still passes.
