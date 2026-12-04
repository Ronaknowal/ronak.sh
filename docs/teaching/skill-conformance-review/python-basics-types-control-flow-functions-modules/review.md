# Python Basics: Types, Control Flow, Functions & Modules — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified; `git status` shows only this review folder untracked). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/python-basics-types-control-flow-functions-modules, Edge persistent profile with `default_font_size` 32 (computed `html` font size confirmed `32px` at every layout).
- Captured every `figure`, `[role=img]` and `.lesson-lab` at 1280×900, 390×844 and 768×1024 and looked at them. The page has 2 `figure` elements and 3 SVGs: the program-flow strip (HTML boxes), the two-panel reference figure, three labs and the module figure.
- Lab sweep (`labs.cjs`): every select option combination of all three labs, stepped to the final step, at all three widths (L1 4 combos × 5 steps, L2 3 × 21, L3 6 × 6). No console errors, no literal undefined/NaN/null, no element outside its lab, no SVG text overlaps. The only flags were the ↓/→ connector glyphs touching gate boxes in L2, which are intentional.
- No page-level overflow at any layout. At 390 px four tables scroll sideways (basic values, position/span, choose-a-collection, traceback table) along with most code blocks.
- Raw-text scan: the only hit is the prose word "NaN" in section 7, which is intended. `node scripts/find-jsx-comma-text.mjs` on the topic and its lab/figure files: no hits.
- All 23 example programs (`python-foundations-examples.js`, `python-core-examples.js`, including the readings.py/report.py/check_import.py/changed_report.py project) were run with Python 3.12.8 `-B`, and every displayed output matches.
- Scratch: `…/scratchpad/review/pyb/` (`text.txt`, `report.json`, `labs/labs.json`, screenshots, `run/`).

## Material findings
1. [C] All three labs open on an empty or pre-execution state instead of a live result, put their controls above the drawing, and sit in framed cards with eyebrow banners.
   - L1 "Which list actually changes?" opens at step 1/5 with both names "unbound" and no list drawn (`lab1-opens-blank-1280-32px.png`). L2 opens at 1/21 with every reading "waiting". L3 opens at 1/6 on the `def` line with an empty frame.
   - The learner has to press Next 4–20 times before seeing the consequence the prose asks about. This contradicts "opening the lab shows a useful current result".
   - In all three labs the selects sit above the code and drawing, so they are not "directly under the visual they change".
   - Each lab is a bordered, filled panel with an "INVESTIGATION · …" eyebrow, its own h3 title, a feedback bar and a boundary footnote (`python-foundations-labs.jsx`, `.lesson-lab.pyf-lab`, `.pyf-eyebrow`). The reference figure also has a bold title ("Two names can lead to one list—or to two lists."), and the module figure is a bordered card with a title (`module-figure-boxed-text-1280.png`).

   Fix:
   - Open each lab at its completed trace: L1 at step 5 with arrows and the printed output, L2 at 21/21 with `selected=[25, 31]`, L3 at the print line with result and console filled. Keep Back/Reset to replay from the start.
   - Move the selects into one compact row under the drawing, beside the step buttons.
   - Remove the panel border, fill, eyebrow and h3. Put the lab's question in the lead sentence before it, and the boundary note in ordinary prose once.
   - Replace the reference and module figure titles with lead sentences.
2. [E] Lab and figure text ignores the reader's text size. With a 32 px default font, prose renders at 23 px but lab text stays at fixed 9–14 px (eyebrows 9–10 px, gate notes 10 px, frame labels 11–12 px). The module figure is 9–15 px, and the reference-figure SVG labels are about 17 px tall. At default text the same lab text is still 9–14 px (`fonts.cjs` output), so the investigations become the smallest text on the page exactly when a reader has asked for large text (visuals-and-labs, "Plan label size for text zoom"; review §10).
   - The shared output block inside L3 does scale: at 390 px its "Output python-generator-output.txt Copy Download" header takes four lines and dwarfs the two printed values (`lab3-console-chrome-390-32px.png`).

   Fix:
   - Size lab and module-figure text in rem/em relative to the reader text, with a floor near the prose size.
   - In L3, render the console as a plain `<pre>` with no file chrome. Its filename "python-generator-output.txt" is also wrong for this lesson (`python-foundations-labs.jsx:87`).
3. [C] The lesson draws names → objects only for flat lists. The runtime objects behind its other core ideas are explained only in code and prose, so three of the lesson's own stated mechanisms have no picture. The brief and the domain playbook ("arrows between names and objects teach sharing and mutation") ask for these drawings; proposals are under *Diagram gaps* 1–3.
   - Nested sharing after `.copy()` (section 3 deeper). The L1 footnote explicitly says it "shows outer lists of numbers, not nested copying".
   - The parameter aliasing the caller's list across a function boundary (`add_marker`, section 5). The prose says "This is the first explorer's mechanism across a function boundary", but nothing draws two frames reaching one list.
   - The traceback as a path of calls (section 6).
4. [B] Code identifiers are capitalised at sentence starts in a lesson that has just taught "Names are case-sensitive". All of these are plain text, not `<Code>`. A beginner who copies `Type(value)` or `Readings[1:3]` gets a NameError.
   - `…modules.jsx:23` "First first refers to 18" and "Print displays".
   - `:39` "Strip returns".
   - `:40` "Repr makes", "Type(value).__name__ asks".
   - `:54` "Len counts", "Readings[1:3] contains".
   - `:93` "Enumerate provides", "Range excludes".
   - `:117` "Else runs".
   - `:132` "Parse_readings builds".
   - `:142` "Items() provides".

   Fix: recast each sentence so the identifier is not first, and wrap it in `<Code>` (e.g. "The call `repr(...)` makes…", "Here `first` refers to 18").
5. [D] Practice answers are printed in the body.
   - The Practise checkpoint "Change the report input to blank strings only. Then try ['0', '24']" (`…modules.jsx:148`) is answered by section 7's `check_import.py`. That program runs exactly `summarize(["0", "24"])` and prints `{'count': 2, 'mean': 12.0}`, and the next paragraph says "zero is retained, count is 2 and mean is 12.0". Its blank-input half is answered by `report.py`'s `[" "]` sample, which prints "no readings".
   - Practice 1 (`:141`) asks the learner to "Try "bad", "nan" and "inf" separately". `report.py` already prints `invalid reading: 'bad'` and `reading must be finite: 'nan'`.

   Fix:
   - Change the checkpoint to an input the body never runs (e.g. `["  -0.5", "", "3"]` and a tab-only string).
   - In practice 1, ask for `"1e400"`, `"-inf"` and `"twenty one"`, and explain why `float("1e400")` is rejected by `isfinite`.
6. [B] The L2 transfer prompt "explain why `if not value` would be the wrong missing-value test" comes before truthiness is taught. Truthiness ("None, zero and empty collections are false in a condition…") arrives two subsections later, after the accumulator example. Fix: move the truthiness paragraph before L2 (straight after "None marks missing data; zero is an actual measurement"), or move the transfer prompt after that paragraph.

## Diagram and illustration gaps
1. Shallow copy with nested lists (section 3, "Deeper: a shallow copy leaves nested objects shared") — currently code and prose only. Proposed drawing, the canonical Python Tutor picture in the reference-figure style: names `original` and `backup` → outer lists A and B, each with two slots. Slot 0 of both draws an arrow to the one inner list C `[18, 21]`, and slot 1 of both to inner list D `[24, 27]`. Show it in two states:
   - after `backup[0].append(30)`: C gains a 30 cell, highlighted, and is seen through both outer lists;
   - after `backup[1] = [0]`: only B's slot-1 arrow moves to the new list E `[0]`, and A still reaches D.

   Place it straight after the code, before "The outer lists have different identities…".
2. Parameter aliasing across a call (section 5, `add_marker`) — currently code only. Proposed drawing: two stacked frame boxes, "module frame" (`readings`, `result`) and "add_marker frame" (`values`), with arrows from `readings` and `values` to one list `[18, 21, 99]` (99 highlighted for the append). In a second state, `values` rebinds to a new list `[0]`, and after return that list is reached by `result` while the add_marker frame is greyed out as finished. Reuse L1's arrow and list styles so the learner recognises the first explorer.
3. Traceback as a call stack (section 6) — currently a table and one sentence ("A traceback is the path of calls…"). Proposed drawing: using the section-7 project, a vertical stack of three frames, `main()` → `summarize(raw)` → `parse_readings(raw_values)`. The `float("bad")` ValueError travels back down the stack, with each frame paired to the traceback line it produces (file, line, function), and the last line "ValueError: invalid reading: 'bad'" is highlighted as "read this first". It can sit in section 7 if section 6 lacks the project, with a forward reference from section 6.
4. try / except / else control flow (section 6) — prose only. Proposed drawing: a small flow with the `try` block and two exits. "raises ValueError" → `except` → after. "completes" → `else` → after. A third, dashed exit, "other exception", leaves the function to the caller. Label the example `raw = "twenty"` path in amber.
5. Import and `__name__` (section 7) — currently a card of sentences in two boxes (`module-figure-boxed-text-1280.png`), which is failure mode 15. Proposed drawing: two module objects drawn as namespaces.
   - The `report` module holds `__name__ = "__main__"`, `summarize` and `main`. The `readings` module holds `__name__ = "readings"`, `parse_readings` and `summarize`. An arrow runs from report's `summarize` name to the function object inside readings, labelled "from readings import summarize binds a name to the same function".
   - A second state shows `python check_import.py`: report's `__name__` becomes `"report"`, the guard's `if` is shown false, and `main` is not called. Optionally add a `sys.modules` cache box showing the module is executed once.
6. Indexing and slicing (section 3) — currently a table. Proposed drawing: the canonical slice picture. Four cells 18 21 24 27, with positive indexes under the cells, negative indexes below those, and slice boundaries drawn as ticks *between* cells numbered 0–4. `[1:3]` is a bracket spanning boundaries 1 to 3. The table can remain as the accessible companion.

## Minor findings
1. [C] Green/olive painted colour in the lesson's own drawings, contrary to the neutral charcoal/amber theme:
   - list-object fill `rgb(29,41,35)`/`rgb(36,54,43)` with stroke `rgb(116,137,119)` in the reference figure and L1;
   - the L2 "kept" cell is green;
   - L3 frame borders `rgb(78,96,77)` and console border `rgb(64,85,64)`;
   - module-figure borders `rgb(79,91,67)`/`rgb(82,96,71)`;
   - the program-flow strip border `rgb(79,84,63)`.

   Use neutral charcoal with an amber state/selection cue and labels.
2. [C] The section-1 program-flow strip is three sentence boxes joined by "→" (`role="img"`). It is acceptable as a route marker, but it is not a drawing. Consider replacing it, or following it, with the first names-to-objects drawing for `first = 18`, `second = 24`, `total = 42`, `mean = 21.0`: names on the left with arrows to typed objects (int 18, int 24, int 42, float 21.0). This would introduce the name/object picture at first use instead of in section 3.
3. [C] In L1 the orphaned list disappears. With "Make a shallow copy" + "Reassign it to [0]", list B vanishes once `backup` moves to C. Draw it greyed out as "no names refer to it" so the learner sees that rebinding does not destroy the old object immediately.
4. [B] Repeated cautions and process language:
   - every lab ends with a boundary disclaimer ("This fixed model shows…", "This models control flow, not the speed of Python", "It does not simulate recursive calls…");
   - L2 says "Colors are backed by labels; the input is never mutated";
   - section 1 has "These examples were independently run with Python 3.11.7; that is a tested snapshot".

   State the "fixed model, not a Python runtime" caution once in section 1 and drop the rest. Reword the version note as "Tested with Python 3.11 and 3.12".
5. [B] "A list holds an ordered sequence of object references" (section 3, first paragraph) uses "object reference" before names and objects are introduced in "Assignment is not copying". The reference figure then draws numbers inside the list cells. Either drop "references" from the first sentence, or say once that cells are drawn holding values for simplicity.
6. [B] The truthiness paragraph's "and stops at a false operand, or at a true operand; both return an operand" reads as broken English because the operators are not code-formatted. Wrap `and`/`or` in `<Code>`.
7. [A] Specialist coverage gaps worth a sentence or a deeper note:
   - `finally` in try statements: only `else` and `with` are taught, though `finally` is the standard cleanup clause;
   - the module search path (script directory first, which is why the shadowing warning matters) and `python -m`;
   - `match` statements (3.10+), as a one-line route to a later topic.
8. [D] There is no further-learning section: the ending has only unannotated Python-tutorial links under Technical references. Iterators and Decorators use `LearningResources`. Add two or three annotated alternatives, e.g. Python Tutor (visualising frames and references), the official tutorial chapters 3–6 with the point in this lesson each one supports, and Ned Batchelder's "Facts and myths about Python names and values" for section 3.
9. [D] The section-3 checkpoint (`:56`) asks for `readings[2:]` on `[18, 21, 24, 27]`, which example 07 already prints as `[24, 27]`. Change it to `readings[-3:-1]`.
10. [E] At 390 px with 32 px text, four tables scroll sideways: basic values (468/350), position/span (363/350), choose-a-collection (506/330) and the traceback table (573/330). Consider stacked row cards at narrow widths, or shorter column text.
11. [E] In L3 the frame name "result" renders at 32 px while its value ("None", "68.0") is 11 px. The value is the point of the lab, so swap the emphasis.

## Verified clean
- Blueprint outcomes are taught:
  - run and modify a program (§1);
  - mutation versus rebinding (§3, L1, `add_marker`);
  - branches, loops and calls traced (L2, L3);
  - the two-file report with its contract (§7);
  - the four stated misconceptions are each addressed explicitly.
- Correctness: every displayed program output reproduces under Python 3.12.8. Spot-checked claims are correct:
  - floor division of negatives;
  - `isclose` defaults;
  - `zip(strict=True)` (3.10+);
  - mutable default evaluation time;
  - `raise … from None`;
  - first-import execution and caching;
  - LEGB order;
  - loop `else`;
  - `assert` removed under `-O`;
  - `len` counts code points.

  Practice numbers recompute: (−6+0+12)/3 = 2.0; the zero-dropping variant gives (−6+12)/2 = 3.0.
- All three labs work at every option and step at all three widths. Reset and Back work. There is no prediction gate, and no NaN, undefined or overflow.
- Deeper branches are visible headed sections, not disclosures. Practice uses hint and solution disclosures, includes a genuinely independent task (`best_model` with negatives and a tie policy) and a diagnosis task (`readings = readings.append(30)`).
- No raw TeX, `_` or `^` in rendered text. The JSX comma-text scan is clean. There is no page-level overflow and there are no console errors at 1280, 390 or 768 with 32 px text.

## Corrections

Fixed 2026-11-27 by the topic author (mode: improve, scoped to this record).

Evidence:
- `fix-evidence/`: `browser-check-results.json` (from `browser-check.cjs`) and seven screenshots;
- `check_fixes.py` and its output, `check_fixes.stdout.txt`;
- `node scripts/python-foundations-verify.mjs`: all 23 examples reproduce under Python 3.12.8, including the changed practice solution, and the 260 model comparisons pass.

Browser checks ran on a production build:
- at 1280, 768 and 390 px with a real 32 px default font (Edge profile);
- at 1280 and 390 px with the default font size.

At each layout I swept every select combination and every step of all three labs, plus both states of the module figure. The sweep found:
- no text overlaps, no straight line through a label and no text outside its drawing;
- no element outside its figure and no page overflow;
- no console errors, and no literal undefined, NaN, null or Infinity in figure or lab text.

I looked at the captures at all three widths.

New topic-owned file: `src/learn/components/lesson-labs/python-foundations-figures.jsx`. It holds the shared drawing vocabulary and the new figures. Only this topic imports `python-foundations-labs.jsx`, `PythonReferenceFigure.jsx` and `python-foundations.css` (checked with grep), so no other lesson changes. `PythonReferenceFigure.jsx` no longer imports the shared `python-mechanism-figures.css`; the other Python topics still import it themselves. No shared component or CSS was edited.

### Material findings
1. **Labs: opening state, control order, card chrome.**
   - Opening state: all three labs open on the completed trace.
     - L1 opens at 5/5 with arrows and the printed output.
     - L2 opens at 21/21 with `selected = [25, 31]`.
     - L3 opens at 6/6 with `result` and the console filled.
   - Replay: Back and "Replay from start" replay the trace, and changing a select jumps to the new completed result.
   - Controls: the selects and step buttons sit in one row under the drawing.
   - Chrome: the `.lesson-lab` card, eyebrows, h3 titles, feedback bar and boundary footnotes are gone. A lead sentence before each lab asks its question, and prose after it carries the follow-up.
   - The reference figure's bold title and the module figure's card title are now lead sentences.
2. **Text size.**
   - All lab and figure text is in em of the prose size. The figure's font-size uses the same expression as `Prose`.
   - Each SVG gets a width in em (viewBox width / 15.5), so its 14-unit labels render at about 0.9 em, capped by the column width.
   - Measured label sizes:
     - 768 px with 32 px text: 23–33 px, against 32 px prose (previously fixed at 9–15 px);
     - 1280 px at 16 px: 12–16.5 px.
   - Wide drawings were recomposed as narrow ones (280–340 units), whose states stack in a narrow column.
   - In L3 the console is a plain `<pre>`. The file chrome and the wrong filename `python-generator-output.txt` are gone.
3. **Core drawings added.** Each sits at its place in the reading flow, before its walk-through.
   - Nested sharing after `.copy()` (diagram gap 1): `NestedCopyFigure` shows two states, after line 4 and after line 6.
   - A parameter aliasing the caller's list across `add_marker` (gap 2): in `AliasCallFigure`, two frames reach one list. In the second state the finished frame is greyed and `result` reaches `[0]`.
   - The traceback as a call stack (gap 3): `TracebackStackFigure` is in section 7, with a forward reference from section 6.
     - It shows `<module>` → `main()` → `summarize` → `parse_readings`, with the error travelling back up.
     - The last line is highlighted as "read this first", and the real traceback is printed below the drawing.
     - `check_fixes.py` regenerates that traceback from the lesson's own files and checks every file, line and function against the drawing.
4. **Capitalised identifiers.**
   - Every listed sentence was recast so code names keep their case, with the names in `<Code>`: `first`, `print(...)`, `strip()`, `repr(raw)`, `type(value).__name__`, `len`, `readings[1:3]`, `enumerate`, `range`, `else`, `parse_readings` and `items()`.
   - The same fix was applied to "Continue/Break" (section 4), "Break is useful", "From math import", "Raise ... from None", "Total becomes" and "append mutates".
   - `check_fixes.py` confirms that none of the old capitalised strings render.
5. **Practice leaks.**
   - The Practise checkpoint now asks for:
     - `summarize([" -0.5", "", "3"])`: count 2, mean 1.25;
     - a tab-only list, `["\t"]`: "no readings", because `strip` removes tabs.
     The body never runs either input.
   - Practice item 2 now asks for `"1e400"`, `"-inf"` and `"twenty one"`.
     - The solution program, `changed_report.py`, runs all three.
     - The solution explains that `float("1e400")` overflows to infinity (the largest float is about 1.8 × 10³⁰⁸), so `isfinite` rejects it.
   - `check_fixes.py` scans the rendered body before section 8. None of these phrases appear: 1.25, 1e400, "twenty one", −inf, −0.5, [21, 24, 27], "steady", the mission's cleaned list and its mean.
   - No lab state reaches these inputs. L1 only uses the lists [18, 21], [18, 21, 24] and [0]. L2 has fixed readings. L3 only uses 0, 20 and 100 °C.
6. **Truthiness before L2.** The truthiness paragraph now comes before the loop explorer. After the explorer, the `if not value` question points back to those rules.

### Diagram and illustration gaps
1–3. Drawn; see material finding 3.
4. **try/except/else flow.** `TryFlowFigure` sits between the example's output and its walk-through.
   - From the try box, "raises ValueError" leads to except and "completes" leads to else. Both continue to the next statement.
   - A dashed third exit, "other errors / to the caller", leaves the statement.
   - The path for `raw = "twenty"` is amber.
5. **Import and `__name__`.** The boxed-sentence module card is gone.
   - `ModuleNamespaceFigure` draws both modules as namespaces. An amber arrow from report's `summarize` reaches the one function object in readings.
   - Two buttons switch between `python report.py` and `python check_import.py`. The second changes `__name__` to `"report"`, and a live line says whether the guard is true or false.
   - The optional `sys.modules` cache box was not added. The prose already says that a module runs on first import and is then cached.
6. **Slicing.** `SliceFigure` draws:
   - cells 18, 21, 24 and 27, with an index row and a from-end row;
   - boundaries 0–4 between the cells;
   - an amber bracket for `[1:3]`.
   The table remains as the accessible companion.

### Minor findings
1. **Green/olive colours.** All fills and strokes now use the neutral charcoal and amber palette. This covers:
   - list objects and cells;
   - the L2 "kept" cell, now an amber border and label;
   - the L3 frames and console;
   - the module figure;
   - the practice-mission panels;
   - the program-flow strip, which was removed (see minor 2).
   Greyed or finished objects use grey dashes.
2. **Program-flow strip.** The strip of sentence boxes is removed. In its place, `NamesObjectsFigure` comes straight after the first program's output. It draws `first`, `second`, `total` and `mean`, each with an arrow to its object: int 18, int 24, int 42 and float 21.0.
3. **L1 orphan.** With "making a shallow copy" and "reassign backup to [0]", list B stays drawn in grey dashes, labelled "no name refers to it". The step explanation says Python can reclaim it.
4. **Repeated cautions and process language.**
   - Section 1's environment note now states, once, that the explorers are fixed models and not a Python runtime, and what the A/B labels mean.
   - All lab footnotes and the "Colors are backed by labels" line are gone.
   - The version note now reads "tested with Python 3.11 and 3.12". The 3.11 run is from the previous revision's record; the 3.12.8 runs are the reviewer's and mine.
5. **"Object references" before names.** The list sentence now says "values". The "Assignment is not copying" section explains once that the drawings show values inside the cells for simplicity.
6. **`and`/`or` sentence.** Reworded: "The operator `and` stops at the first false operand and `or` stops at the first true operand; both return that operand…".
7. **Specialist coverage gaps.** Added sentences on:
   - `finally` (section 6 deeper). Checked with Python 3.12.8: it runs after a handled error, after success, and before an unhandled error propagates.
   - the module search path and `python -m` (section 7);
   - the `match` statement (section 4 deeper).
   The shadowing example now uses `statistics.py` instead of `math.py`. In this CPython, `math` is a built-in module, so a local `math.py` does not shadow it (checked). A local `statistics.py` does.
8. **Further learning.** Added a `LearningResources` block with three annotated entries, each mapped to this lesson's sections:
   - Python Tutor;
   - Ned Batchelder's names-and-values article;
   - chapters 3–6 of the official tutorial.
9. **Section 3 checkpoint.** It now asks for `readings[-3:]`, which gives `[21, 24, 27]`. No example prints that value. I did not use the suggested `[-3:-1]`, because its value, `[21, 24]`, is printed by example 07.
10. **Tables scrolling at 390 px.** Partly fixed.
    - The position/span table's row labels are shorter: "From the end" and "In [1:3]?".
    - The other three tables use the shared `LessonTable`, which has no stacked-card mode. Changing that is a shared reader change, outside this fix.
    - Proposed shared change: a stacked-row layout for `LessonTable` at narrow widths.
11. **L3 emphasis.** The value is now the larger, bold text (16-unit, about 1.05 em) beside a normal-weight name box. It turns amber in the step that assigns it.

### Still open
- At 390 px with 32 px text, the drawings fill the column. Their labels render at 11–17.5 px against 32 px prose, because a 280–340-unit drawing cannot be wider than about 330 px there. They stay legible and nothing overlaps. Larger labels at that width would need a different, taller layout for every figure.
- The traceback `<pre>` and long code lines scroll inside their own blocks at 768 and 390 px, as code blocks do elsewhere on the site.
- Minor 10, for the three tables that use the shared component (see above).

## Closure

Closure reviewer (original reviewer), 2026-11-27. Verdict: **ACCEPT**. Every material finding and diagram gap is closed. Two minor items remain open, with acceptable recorded reasons.

What I checked:
- **Build:** a production build on http://localhost:4795. The rendered text contains the new figures and prose, so the build is fresh.
- **Profile:** Edge persistent profile with `default_font_size` 32; computed `html` is 32px at 1280, 390 and 768.
- **Capture:** every figure and lab, 25 at 1280 and 768 px.
- **Sweep:** a new sweep, `sweep.cjs`. For every select combination of L1, L2 and L3 it walks Back to the first state, then Next to the last state, then presses Replay. It also presses both buttons of the module figure. This makes 4 + 3 + 6 combinations and 7 module states, at all three widths.
  - Each state is tested for literal undefined/NaN/null/Infinity, elements outside the root, SVG text outside the drawing or overlapping, and line or path strokes sampled along their length against every SVG label.
  - Results: no flags and no console errors. The only overlap flags are an inline code span wrapping across a line in the module figure's guard sentence, which is a false positive.
- **Colour and size:** `colors.cjs` finds no green or olive left in lesson-owned marks; the remaining hits are only the shared reader badges. `fonts.cjs` shows figure and lab text now at 23–33 px against 23 px prose at 768 px with 32 px text, where it was 9–14 px before.
- **Examples:** all 14 programs in `python-foundations-examples.js` were rerun with Python 3.12.8: 0 mismatches. The new numbers recompute:
  - `summarize([" -0.5", "", "3"])` gives count 2 and mean 1.25;
  - `"\t".strip()` is empty, so a tab-only input raises "no readings";
  - `float("1e400")` is `inf` and `isfinite` is False.
- **Comma text:** `find-jsx-comma-text.mjs` on the topic, `python-foundations-labs.jsx`, `python-foundations-figures.jsx` and `PythonReferenceFigure.jsx`: no hits.

Per finding:
- **M1 (labs: opening state, controls, chrome): closed.** All three labs open on their completed trace (5/5, 21/21, 6/6). Controls sit in one row under each drawing, and there are no cards, eyebrows or titles. The orphaned list B is drawn dashed with "no name refers to it" (`closure-lab1-open-768-32px.png`).
- **M2 (text size; L3 console chrome): closed.** Text is in em and the L3 console is a plain `<pre>`.
- **M3 (missing core drawings): closed.** Nested copy (`closure-nested-copy-390-32px.png`), alias across a call and the traceback stack are real drawings with drawn arrows. The labels, states and printed traceback agree with the code.
- **M4 (capitalised identifiers): closed.** None of the old capitalised strings render.
- **M5 (practice leaks): closed.** The new inputs (1.25, 1e400, "twenty one", tab-only) appear only in practice and solutions. No lab state reaches them.
- **M6 (truthiness order): closed.** The truthiness paragraph now precedes L2.
- **Gaps 1–6: closed.** `TryFlowFigure` has three exits with the amber "twenty" path. The module namespaces draw an arrow to the single function object, and the `__name__` toggle shows the guard True/False. The slice figure has boundaries 0–4 with `[1:3]` bracketed.
- **Minors 1–9 and 11: closed.**
- **Minor 10: partly open, accepted as recorded.** Three `LessonTable` tables still scroll at 390 px; fixing them needs a shared-component change.

Remaining (minor, non-blocking):
1. At 390 px with 32 px text, drawing labels are 11–17 px against 32 px prose. The fixer records this as a column-width limit, and nothing overlaps.
2. At 390 and 768 px, select labels are cut inside their boxes, e.g. "append 24 through bac…", "making a shallow cop…". Shorter option text would help, e.g. "append 24", "shallow copy".
3. Lab code panels and the console scroll inside their own blocks at 390 px, the same as ordinary code blocks.

Evidence:
- `closure-nested-copy-390-32px.png`, `closure-lab1-open-768-32px.png`;
- scratch in `…/scratchpad/closure/pyb/`: `report.json`, `sweep/sweep.json`, screenshots, `colors.json`, `run/`.
