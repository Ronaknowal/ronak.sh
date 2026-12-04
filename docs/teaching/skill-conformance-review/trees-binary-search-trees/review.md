# Trees & Binary Search Trees — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified:
- `trees-binary-search-trees.jsx`;
- `TreeLabs.jsx`, `ExpressionTreeFigure.jsx`, `TreeLibraryBridge.jsx` and `tree-labs.css`;
- `tree-examples.js`, `tree-models.js`, `tree-library-output.json`;
- `public/learn-assets/trees-binary-search-trees/*.py` and the practice dataset.

Reviewer: independent.
Verdict: material improvements

This is the strongest of the four lessons visually. It draws the field's canonical pictures:
- a labelled sample tree with L/R reference arrows;
- a search lab that carries the strict ancestor interval;
- a traversal lab that separates the pending call stack/queue from emitted output;
- a key-copy deletion lab with stable node identities n1…;
- an invalid-bounds figure;
- a before/after rotation;
- an expression tree.

The prose is accurate on:
- edge-height convention, with an empty tree at −1;
- duplicate policy;
- the search invariant;
- the successor's right child;
- O(h) versus balanced guarantees;
- the AVL minimum-size recurrence;
- recursion limits;
- the diameter/LCA return contracts.

All 10 programmes reproduce their printed output, and the bridge programme's displayed output matches its assertions.

The weaknesses:
- **Practice leaks.** Two of the three closing tasks, and the in-body deletion checkpoint, are answered on the page. Practice A's solution function is in a download linked before the practice.
- **Lab labels below the bar.** The lab trees shrink with their viewBox, so node identities fall to 6.8 px and keys to about 9 px at 390 px. A 12-node chain becomes unreadable.
- **Fixed-pixel text.** All lab text is in fixed pixels (11–14 px), not following the reader's text size.
- **Card-style labs.** The labs are cards with eyebrows, h3s, presets and form rows above the drawing.
- **Green fills on nodes and output.**

**No section visual vocabulary.** None exists for Algorithms & data structures. I judged against `references/visuals-and-labs.md` and, for consistency, the conventions proposed in `linked-lists-stacks-queues/review.md`:
- node = shape with value plus a separate identity;
- reference = arrow;
- empty = ⊥;
- active = amber outline;
- identity hue carried across views.

This lesson matches the proposal better than its neighbours: reference arrows with L/R labels, amber outline for the active node, and n-identities as text under nodes. Two gaps remain:
- **Empty children** are not drawn (no ⊥ stubs), although "Either position can be empty" and "empty height −1" are taught.
- **Identity** is a text label only, with no hue. In the deletion lab, the key-copy policy (n1 now holds 10) would be clearer if n1 kept one hue while its key changed.

Evidence: rendered page at http://localhost:4795/learn/topic/trees-binary-search-trees.
- **Captures** (`scratchpad/review/alg/capture.cjs`): Edge persistent profile with `default_font_size` 32. The computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. All 7 figures and labs were captured and inspected at each width.
- **Lab sweep at 390 px** (`scratchpad/review/tree/sweep.cjs`, checker `scratchpad/review/ex/labcheck.cjs`, sticky header made static):
  - search lab: four key lists (sample, 12 alternating ±9x, ascending 1–12, empty) × five operations (search 7, −99, 50; insert 5, 99), all stepped to the end;
  - traversal lab: all four orders to the end;
  - deletion lab: five presets × default/3/14/1/99.

  Results: no console errors, no literal undefined/null/NaN/Infinity, no SVG text outside its SVG, no label crossed by an edge, and no sideways scrolling (the lab SVGs shrink instead; see finding 2). Edge-through-text flags on the expression tree are false positives: the filled circles are painted over the lines.
- **Narrow bar** (`scratchpad/review/ex/minfont2.cjs`): results in finding 2.
- **Code** (Windows CPython 3.12.8, `scratchpad/review/ex/run2.py`): all 10 programmes match their `expected` output. Independently recomputed:
  - depths;
  - insert-12 and insert-5 paths;
  - the delete-20 checkpoint [10, 30, 35, 40, 50];
  - search counts 3 versus 9;
  - all four traversal sequences (the sweep's final output strips match the lab disclosure);
  - sample diameter 6;
  - practice C (diameter 6, height of 20 = 4);
  - the reservation transfer [5, 8, None, 2] → [11], then [5, 11].
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file and the three component files: no findings.
- **Scratch:** `scratchpad/review/tree/`.

## Material findings
1. [D] Closing tasks and an in-body checkpoint are answered on the page (failure mode 16).
   - **A. "Implement ceiling_key; queries 0, 5, 6 and 15 → 1, 6, 6, None"** (`:135`). `TreeLibraryBridge` sits in §6, before the practice. It links `tree_mechanisms.py` for download, and that file contains `def ceiling_key` (`public/learn-assets/trees-binary-search-trees/tree_mechanisms.py:83`), which is the practice solution.
     - The bridge's displayed programme prints "floor / ceiling 0 (None, 1) … 6 (6, 6)", two of the four acceptance answers.
     - Its "reserve a free slot" solution says "In the tree route, call ceiling_key".
     - The bridge prose claims the download "is derived from the earlier displayed programs", but `ceiling_key` is displayed only inside the practice solution.
   - **B. "Construct the smallest tree a parent-only validator incorrectly accepts"** (`:139`). §5 gives it verbatim: "Consider root 10, its left child 5 and 5's right child 12" (`:87`). `TreeBoundsFigure` draws exactly that tree under "A parent-only check can miss a broken ancestor rule".
   - **In-body checkpoint (§4, `:82`)** "Delete 20 from the tree built by [20, 10, 40, 30, 50, 35]". It is a `TreeDeletionLab` preset ("Deeper successor with right child") placed immediately above. The lab's "Transfer" disclosure states the answer: "deleting 20 copies 30 into n1 and reconnects the successor's right child 35 as the left child of 40".

   Fix:
   - **A:** remove `ceiling_key` from the pre-practice download and from the bridge programme (keep floor), or move the bridge after the practice. Drop "call ceiling_key" from the reserve solution.
   - **B:** ask for a different failure, such as a right-side violation at depth 3, a validator that checks only the grandparent, or the bounds for a given node in a 7-node tree. Or replace the §5 example with a mirror case (root 10, right child 15, its left child 8).
   - **Checkpoint:** change its tree (for example [50, 30, 70, 60, 80, 65] deleting 50) or drop the preset's disclosure text.
2. [E] The lab trees fail the narrow bar, and every lab's text ignores the reader's text size (`search-lab-chain-labels-shrunk-390-32px.png`, `traversal-lab-node-ids-7px-390-32px.png`).
   - **Shrinking SVG:** `TreeDiagram` uses a `viewBox` with no minimum size unless "Enlarge tree labels" is pressed (`TreeLabs.jsx:23`). At 390 px with a 32 px default font:
     - node identities ("n4") render at 6.8 px;
     - edge letters and keys fall below 12 px;
     - 27–28 labels per lab are below 12 px in the search, traversal and deletion labs.
   - **Chains:** for a 12-key ascending chain, which the lab offers as a preset to teach degeneration, keys render at about 5 px.
   - **Desktop:** at 768 px the rotation figure has 10 of 26 labels below 12 px.
   - **Fixed-pixel CSS:** `tree-labs.css` sets lab text in fixed pixels:
     - body 14 px;
     - notes and legends 12 px (figure legend 11 px);
     - eyebrows 11 px;
     - frontier and output sublabels 10–11 px.

     The labs read at about half the 23 px prose.

   Fix:
   - size lab text in rem;
   - give the tree SVG a minimum label scale, so it never renders node text below 12 px, and wrap or recompose deep shapes (draw a chain diagonally in a narrow tall band, or collapse long chains with "…");
   - put node identities in a hue (see the vocabulary note) rather than tiny text;
   - stack the rotation pair vertically below 900 px.
3. [C] All three labs are topic-owned cards with more controls than their question needs (failure modes 1 and 4). `TreePanel` adds an eyebrow ("COMPARE → CHOOSE ONE SUBTREE", "PENDING WORK IS DIFFERENT FROM OUTPUT", "RECONNECT THE STRUCTURE, KEEP THE ORDER") and an h3. The inline figures open with bold `figcaption` titles above bordered blocks.
   - **Search lab:** before the drawing it has a 12-key input, Build, three presets, an operation select, a target input, Trace and a two-sentence "Edits apply only …" note.
   - **Inspection tables:** every lab tree also has an "Enlarge tree labels" toggle and an "Inspect exact keys, links and depths" table under a heading that renders larger than the lab's own h3 at 390 px. The table repeats the drawing.

   Fix:
   - drop eyebrows and h3s, and put the question in the prose;
   - keep one row under each drawing (target + search/insert + step; preset select + step);
   - move the insertion-order editor into a disclosure;
   - replace the enlarge toggle with a drawing that is legible by default (finding 2);
   - keep the exact table only as a collapsed accessible companion without the large heading.
4. [B] A learner download and the bridge contain process language (failure mode 12):
   - `tree_mechanisms.py` opens "# Generated by scripts/build-dsa-library-bridges.mjs / # Owner: src/learn/data/tree-examples.js; examples: deletion, orderedQueries, ceilingPractice / # Rebuild; do not maintain a second hand-edited implementation here";
   - `TreeLibraryBridge` says "The mechanism download is derived from the earlier displayed programs".

   Strip the authoring header from the public file, and describe what the file contains instead.
5. [C] Green carries state: node fill `#17221a`, path `#263126`, emitted `#29432f`, output cells `#19271c`/`#8ba48a`, feedback panel `#192019` with a `#92ab87` rule, and green edges `#a3b39d`. The expression tree's leaves are `#152720`/`#82b99d`. Move "emitted" to a neutral fill with an amber tick, and use neutral edges.

## Diagram and illustration gaps
1. **Diameter not through the root (§7, material).** Currently: prose, a programme and practice C. The blueprint's practice is "a one-pass diameter computation". Proposed:
   - the sample tree with each node annotated "h = …" (edge height);
   - the longest path 4 → 6 → 3 → 8 → 10 → 14 → 13 drawn as a thick amber band;
   - at node 8, a callout "left h 2 + right h 2 + 2 = 6".
   - A second small tree, like practice C's shape but with chains of 2, shows the best path inside a subtree with the root's path dashed and shorter.

   This makes "return (height, diameter)" visible.
2. **Empty children and height −1 (§1, minor).** Draw ⊥ stubs on the empty child positions of the anatomy figure's leaves (or of a smaller 3-node tree). Label one "None · height −1" so the convention in the shape table has a picture.
3. **Degenerate versus rebuilt (§6, minor).** The §6 prose says "the seven sorted keys produce a chain of height 6 … and a rebuilt tree of height 2", but shows only a table and programme output. Place the 7-key chain and the balanced rebuild side by side, each labelled with its height, in the reading flow. Today the learner must find the search lab's ascending preset back in §2.
4. **Floor walk (§5, minor).** The worked walk "At 8 move left … at 3 remember 3 … at 4 update … return 4" has no drawing. Reuse `TreeDiagram` with the path highlighted and a "candidate" tag moving 3 → 4.

## Minor findings
1. [C] `ExpressionTreeFigure` comes after the paragraph that already walks through it (`:120–121`, failure mode 1). Its leaf/operator distinction uses colour (green versus amber) without a label.
2. [D] Readiness and the Guided LeetCode set follow `dsa-practice.md`. As in the sibling records, the mirror problems' `focus` text should say "reconstruct without looking".
3. [E] The tree labs carry an "Enlarge tree labels" toggle, which is a control unrelated to the lab's question. It exists only to work around finding 2.
4. [E] Shared items, not counted per topic: code renders at a fixed 12 px and scrolls sideways; `LessonTable` stacking is under separate review.

## Verified clean
- **Blueprint coverage:** global bounds, the duplicate/set policy, the height-in-edges convention, successor identity and the lost-subtree trap, recursion limits, O(h) versus balanced guarantees, ordered queries, validation, rotations, the AVL recurrence and augmented size.
- **Necessary conditions:** retained, including "inorder is sorted only under the BST rule", "an explicit stack still uses O(h)/O(n)", "key-copy deletion changes node identity behaviour", "a single rotation is not a balancing algorithm" and "LCA assumes both targets present".
- **Programmes:** all 10 match, and the bridge programme's output matches its assertions.
- **Labs:** no prediction gates. Every swept state is free of NaN/undefined, overlaps and overflow. Invalid or over-limit input keeps the displayed tree with an alert. The deletion lab exposes the transient duplicate state honestly.
- **Bridges:** to Heaps, Priority Queues & Tries (next) are present.

## Corrections

Fixer: topic author, 2026-11-27, working tree on top of 3f426dcd. Files changed: the topic entry, `TreeLabs.jsx`, `tree-labs.css`, `ExpressionTreeFigure.jsx`, `TreeLibraryBridge.jsx`, `tree-models.js`, `tree-examples.js`, the practice set, and the two public `.py` files. `tree-library-output.json` is unchanged because the bridge programme prints the same output.

Algorithms vocabulary used, following the proposal in `linked-lists-stacks-queues/review.md`:
- node = circle holding its key;
- reference = arrow, with left links drawn down-left and right links down-right;
- empty link = ⊥ stub, labelled None;
- active = amber outline;
- on the path, or pending on the stack or queue = blue outline;
- emitted output = light neutral fill;
- tracked node identity = blue ring and tag.

No green or olive anywhere. The vocabulary is written in a comment at the top of `TreeLabs.jsx`. A section vocabulary file is a shared record, so I did not create one.

### Material findings
1. **Practice leaks (closed).**
   - **A:**
     - `ceiling_key` was removed from the download `tree_mechanisms.py` and from the import and assertion in `ordered_set_library.py`. The bridge now checks only the floor against the tree; its printed output is unchanged.
     - The reserve-a-slot solution now says "use the ceiling search you wrote for Independent task A" instead of naming `ceiling_key`.
     - Practice A has a new context and new numbers: cable offcuts in cm, inserted as [45, 20, 70, 10, 30, 60, 90, 25, 80], with jobs needing 22, 30, 61 and 95 → 25, 30, 70 and None. The solution programme was recomputed (`ceilingPractice` in `tree-examples.js`).
   - **B:** new task. A validator compares each node with its parent and grandparent; find the smallest tree it wrongly accepts, and say why no smaller tree works. The answer is 4 nodes with a depth-3 violation, for example 40 → L 20 → R 30 → R 45. A hint was added. §5's 10/5/12 example stays as teaching, because it is no longer the answer. Exhaustive check: no tree of 1–3 nodes fools this validator.
   - **Checkpoint:** new tree [50, 30, 80, 60, 90, 70, 65], deleting 50. The answer is that 60 replaces 50, 80.left → 70 (with 65 still under 70), and inorder becomes [30, 60, 65, 70, 80, 90]. That tree is not a deletion-lab preset, and the lab can only delete keys from its presets. The lab's old answer-stating "Transfer" disclosure is gone; its suggestions are now prose after the lab.
   - **Practice C**, which shared the number 6 with the sample's diameter: new shape. Root 50 has leaf 60 on its right; its left child 30 has two 4-edge chains. The result is diameter 8, height 5, and 6 through the root.
   - **Check:** `check-fixes.mjs` (this folder) recomputes every corrected number. It scans the body, the bridge, the labs, the model, the programme output, both downloads and every non-practice programme for 11 answer and setup phrases, and checks that the checkpoint tree is not a preset. Result: `check-fixes-results.json`, no leaks.
2. **Narrow bar and fixed-pixel text (closed).**
   - `TreeDiagram` no longer scales a viewBox. It measures its column width and the reader's text size (ResizeObserver) and lays the tree out in CSS pixels:
     - keys are 1.1× the lab text (13–24 px);
     - small labels are 0.8× (never below 12 px);
     - the horizontal step shrinks to fit the column. Same-depth nodes are always at least two inorder ranks apart, so a step of r + 5 px cannot overlap circles. Keys shrink only if a 12-key tree still does not fit, and never below 12 px.
   - The 12-key ascending chain now renders at 390/32 as a diagonal band, with keys at 18 px or more and no sideways scroll (`shots/search-chain-390.png`).
   - All lab and figure text in `tree-labs.css` is in rem/em. The rotation, shape-contrast and diameter pairs use an auto-fit grid, so they stack whenever a panel would be narrower than 15em; this happens at 390 and at 768 with 32 px text. Their prose says "before and after" and names panels by their labels, never left/right.
   - Measurements are under "Verification" below.
3. **Card-style labs (closed).**
   - Labs are inline `section`s. The question is kept only as a visually hidden h3, and lead sentences stating each question were added to the prose. There are no eyebrows or figcaption titles.
   - Each lab has one control row directly under its drawing:
     - search: key + Search + Insert + Back/Step/Next;
     - traversal: order + Back/Step/Next/Restart;
     - deletion: tree + key + Trace + Back/Step/Next.
   - The insertion-order editor and its presets moved into a "Change the insertion order" disclosure. The "Enlarge tree labels" toggle was removed (minor 3).
   - The links table is now a collapsed "Exact links as a table" disclosure with no heading, rendered only when opened. A closed `<details>` still laid out the wide table and caused 109 px of page overflow at 390.
   - The "Check the four destinations" panel and the transfer disclosures became prose after the labs, which avoids duplication.
   - The traversal definitions table moved before the traversal lab, so preorder, postorder and level order are defined before the control offers them.
4. **Process language (closed in the learner files; one shared follow-up open).**
   - `tree_mechanisms.py` now opens with a docstring describing its contents. The "Generated/Owner/Rebuild" header was removed.
   - The bridge sentence now lists the functions the file contains.
   - **Open (shared script):** `scripts/build-dsa-library-bridges.mjs` still lists `ceilingPractice` for the tree bridge and writes the authoring header. Its `--check` mode (used only by `scripts/verify-dsa-library-bridges.mjs`, not by the npm checks) will therefore report the hand-edited download as stale. Two changes are needed: change the tree entry's keys to `['deletion', 'orderedQueries']`, and replace the header with a learner-facing docstring. I did not edit the shared script.
5. **Green (closed).** Every green fill, stroke and text colour was removed from `tree-labs.css` and `ExpressionTreeFigure.jsx`. Emitted is now a light neutral fill (#e3d8c3) in both the drawing and the output strip. Edges are neutral (#8f8676) and the status rule is neutral; amber and blue are as listed above.

### Diagram gaps
1. **Diameter (closed).** `TreeDiameterFigure` in §7 sits before the walkthrough and has two panels:
   - **The sample:** every node labelled with its edge height h, the 6-edge path 4 → 6 → 3 → 8 → 10 → 14 → 13 shaded amber, root 8 outlined, and "At 8: left height 2 + right height 2 + 2 = 6" in HTML under the panel.
   - **A second tree [9, 4, 2, 6, 1, 7]:** the longest path 1 → 2 → 4 → 6 → 7 (4 edges) is shaded and joins at 4. The best path through root 9 (9 → 4 → 2 → 1, 3 edges, using the empty right height −1) is dashed blue.

   Its shape differs from Practice C's.
2. **Empty children (closed).** The anatomy figure draws a ⊥ stub on all 10 empty links. Under 7's right stub is the label "None / height −1". The figure also labels the root edges "left" and "right" and the root "root". The search lab draws the amber ⊥ stub where an unsuccessful search stops.
3. **Degenerate versus rebuilt (closed).** `TreeShapeContrastFigure` opens "Rebuilding and rotating…". It shows keys 1–7 as an inserted chain (height 6) and as a middle-key rebuild (height 2). A note gives the same inorder and 7 versus 3 comparisons to find 7.
4. **Floor walk (closed).** `TreeFloorFigure` in §5 shows the path 8 → 3 → 6 → 4 shaded and outlined, with 4 amber. Under it, an HTML step list gives each move and the candidate (3, then 4), so the walkthrough paragraph now follows the picture.

### Minor findings
1. **Expression figure (closed).** It now comes after a one-line lead and before the walkthrough paragraph; the old figcaption walkthrough was merged into that paragraph. Operations are amber circles and leaves are neutral rounded squares, and a legend line says so. Its maximum width is 16rem, so glyphs stay about prose size.
2. **Mirror problems (closed).** The focus text of 104, 94, 700, 102, 98, 701 and 450 now begins "Reconstruct this without looking at the lesson's … programme, then compare."
3. **Enlarge toggle (closed).** Removed, as part of finding 2.
4. **Shared items (not changed).** Code-block size and `LessonTable` stacking are outside this topic.

Also changed:
- The search and traversal notes in `tree-models.js` name nodes by key, because node IDs are now drawn only in the deletion lab.
- The deletion lab's "Starting tree" option labels were shortened so the select fits a 390 px column (it caused page overflow).
- The deletion lab names the object n1 that keeps its identity, and the prose says that deleting 8 removes n3.
- The deletion lab no longer draws the empty-link stub for an absent key, because it crossed the identity tag at 390.

### Verification
All browser checks ran on a production build (`vite build --outDir dist-fix-bst`) served at port 5983, in Edge with a persistent profile whose default font size is 32 px (computed `html` 32 px; column 760 / 350 / 691 px at 1280 / 390 / 768).
- **Lab sweep** (`fix-sweep-results.json`): 484 lab states per width.
  - Search lab: 6 insertion orders × 5 operations (search 7, −99 and 50; insert 5 and 99), each stepped to the end. The orders were the sample, ±99 alternating, ascending 1–12, descending negatives, a balanced 12-key tree and empty. Invalid key and 13-key input were also tried.
  - Traversal lab: all 4 orders stepped to the end.
  - Deletion lab: 5 trees × default/3/14/1/99/−99, each stepped to the end.
  - Results: smallest label 16.9 px at 390 and 18 px at 768 and 1280; no SVG text overlaps, circle overlaps or marks outside the SVG; no literal undefined/null/NaN/Infinity; no page overflow; no console errors.
- **Figures:** smallest label 12 px (the diameter figure's "h" labels at 390); all others 18 px or more.
- **Stroke-through text:** the only hits are node keys and operator glyphs sitting inside opaque circles or squares that are painted over the shaded path or the expression lines. These are false positives, as the review also noted.
- **Reviewer scripts:** `wordbreak`, `boxedge` and `arrowtext` from `scratchpad/closure/` (pointed at port 5983, skipping hidden buttons inside closed disclosures): no broken words, no text crossing box edges, and no stroke-through hits other than the keys and glyphs above.
- **Rendered text** with every disclosure open: no caret, brace or TeX; underscores appear only in code identifiers; no page overflow. I read the practice solutions in the rendered page.
- **Screenshots in this folder:**
  - `fix-search-chain-390-32px.png`: the 12-key chain;
  - `fix-anatomy-empty-links-390-32px.png`: ⊥ stubs;
  - `fix-diameter-figure-390-32px.png`;
  - `fix-deletion-identity-390-32px.png`: n1 keeps its identity while its key becomes 30;
  - `fix-traversal-emitted-390-32px.png`: stack versus emitted output.
- **Code:**
  - `node scripts/verify-tree-models.mjs`: 2190 cases passed;
  - `node scripts/verify-tree-examples.mjs` with Python 3.12.8: all 10 programmes match their displayed output, plus the native oracle;
  - `ordered_set_library.py` output still equals `tree-library-output.json`;
  - `check-fixes.mjs` passed;
  - `node scripts/find-jsx-comma-text.mjs` on all four changed `.jsx` files: no findings.

## Closure

Closure reviewer (independent of the fixer), 2026-11-27.
- **Build checked:** http://localhost:4796 (`dist-review2`, rebuilt after this fix). The new offcut, validator and diameter practice, and the new figures, render.
- **Font:** Edge persistent profile with `default_font_size` 32; computed `html` 32px at 1280, 390 and 768.

Verdict: **ACCEPT**. Every material finding, every diagram gap and every minor finding is closed. The shared bridge-header follow-up is recorded by the coordinator as a shared item, not a topic defect.

What I checked:
- **Practice and leaks (finding 1).** I opened and read all three solutions and the §4 checkpoint, and recomputed:
  - **Ceilings:** 22, 30, 61, 95 → 25, 30, 70, None on the offcut tree. The solution programme runs; all 10 programmes match.
  - **Grandparent validator (B):** an exhaustive check over every shape and key order up to 4 nodes (Python `-B`). Trees of 1–3 nodes cannot fool it; 2 four-node trees do, including 40 → L 20 → R 30 → R 45.
  - **Practice C:** diameter 8, height 5, 6 through the root.
  - **Checkpoint:** [50, 30, 80, 60, 90, 70, 65] deleting 50 gives 60 as replacement, 80.left → 70, inorder [30, 60, 65, 70, 80, 90].
  - **Downloads:** neither `.py` file contains `ceiling_key`. `ordered_set_library.py` runs and its output still equals `tree-library-output.json`. That output still prints sample-tree ceilings from the sorted-list route, but practice A now uses a different tree and numbers, so this is no longer a leak. `scripts/build-dsa-library-bridges.mjs` lists only `['deletion', 'orderedQueries']` for this topic.
  - **Rendered-body scan** before §8, with disclosures open: no hits for offcut/cable, the offcut keys or answers, grandparent, the 40-20-30-45 tree, 4-edge chains / diameter 8, or `ceiling_key`. The checkpoint tree appears only in its own checkpoint, and it is not a deletion-lab preset.
- **Narrow bar (finding 2).** Every SVG label in all 13 drawings measures at least 12.0 px at 390 px (the diameter figure's "h 0"; every other drawing ≥ 16.9 px) and ≥ 18 px at 768. The lab sweep's per-state minimum is 16.9 px.
  - **12-key ascending chain:** at 390 px it renders as a diagonal band inside the column. The keys are legible, there is no scroll, and the ⊥ stop stub is visible (`closure-evidence/search-lab-12-key-chain-390-32px.png`).
  - **Rotation and shape-contrast pairs:** they stack at 390 and 768.
- **Lab sweep at 1280, 390 and 768 px** (`closure-evidence/sweep-svgfont-arrowtext-boxedge.txt`, `scratchpad/closure/tree/sweep.cjs`):
  - search lab: six insertion orders (sample, ±99 alternating, ascending 1–12, descending 12–1, a balanced 12-key tree, empty) × search 7, −99, 50 and insert 5, 99, each stepped to the end; plus a 13-key order (rejected with an alert, tree kept);
  - traversal lab: all four orders to the end;
  - deletion lab: every preset × default/3/14/1/99/−99 to the end.

  Results: no undefined/null/NaN/Infinity, no SVG text outside its drawing, no text overlap, no line through text, no overlapping node circles, no sideways scrolling, no page overflow and no console errors.
- **Boxedge and arrowtext, rerun on this build** (skipping buttons inside closed disclosures):
  - boxedge: "no text crossing box edges";
  - arrowtext: hits only for node keys and operator glyphs painted inside opaque circles or squares over the shaded floor/diameter bands and the expression-tree lines. These are false positives, confirmed in the captures (`figures-*.png`).
- **Captures** (`scratchpad/closure/tree/cap/`):
  - the anatomy figure has ⊥ stubs on all empty links and "None / height −1" (gap 2);
  - the floor walk is drawn before its step list (gap 4);
  - the chain versus rebuild figure is present (gap 3);
  - the diameter figure shows the amber 6-edge path, edge heights and the second tree with its dashed root path (gap 1);
  - the expression tree follows its lead sentence (minor 1);
  - the labs are inline with no eyebrows or visible headings, one control row each, the links table collapsed, and no enlarge toggle (findings 3 and minor 3);
  - no green anywhere (finding 5).
- **Other checks.**
  - The public download opens with a learner docstring (finding 4).
  - Code font: body inline code uses a named monospace at 24 px; no bare `monospace` in this topic.
  - `node scripts/find-jsx-comma-text.mjs` on the four `.jsx` files: no findings.

Remaining (cosmetic, does not block closure): practice A's solution programme still carries the shared setup line `KEYS = [8, 3, 10, 1, 6, 14, 4, 7, 13]`, which it never uses.
