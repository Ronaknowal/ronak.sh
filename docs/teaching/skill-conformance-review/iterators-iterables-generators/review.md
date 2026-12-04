# Iterators, Iterables & Generators — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/iterators-iterables-generators, Edge persistent profile with `default_font_size` 32 (computed `html` 32px at all layouts).
- The page has no `figure` elements and one SVG, the cursor lab's arrows. All three labs were captured at 1280×900, 390×844 and 768×1024 and inspected.
- Lab sweep (`labs.cjs`), every option combination stepped to the end at all three widths:
  - cursor lab: 4 combinations × 9 steps;
  - generator lab: 3 caller-action scripts;
  - pipeline lab: 4 combinations × 7–14 steps.

  No console errors, no literal undefined/NaN/null, no SVG text overlap and no page-level overflow.
- At 390 px, 13 internal scrollers: code blocks and the three tables.
- `find-jsx-comma-text.mjs` on the topic, `IteratorLabs.jsx` and `IteratorFigures.jsx`: no hits.
- All 24 programs (`iterator-examples.js`, `iterator-core-examples.js`) were run with Python 3.12.8 `-B`: 0 mismatches.
- Scratch: `…/scratchpad/review/it/`.

## Material findings
1. [E] The pipeline lab's source cells clip and overlap at phone width with large text (`pipeline-cells-clipped-390-32px.png`). At 390 px the four source cells are fixed narrow columns:
   - "blank" is cut to "blan" and runs into the next cell;
   - "bad" overflows its cell border;
   - "unread" overflows its cell;
   - "line 1 · read" wraps into four lines.

   The same lab stacks its four stage boxes vertically, each followed by the text "↓ data · ↑ next request", so the lab is about 4,000 px tall at 390 px.

   Fix: at narrow widths lay the source lines out as rows (line number, text, read state) rather than columns, and allow wrapping inside each row.
2. [C] The generator frame, the object this lesson is about, is never drawn. "Where does execution wait after yield?" (`GeneratorFrameLab`) shows the following, all as bordered text boxes (`generator-lab-text-boxes-768-32px.png`):
   - "Caller has received 2";
   - "Generator: CLOSED / No active local value to inspect";
   - a column of sentence boxes ("Caller requests an item ↓", "finally runs during close()", "↑ Yielded value or end signal returns control").

   The learner never sees the generator's code with a marker parked on the `yield` line, its local `remaining`, or the `try/finally` region the marker is inside. Those are exactly what "suspends, retaining local variables and its execution position" claims, and what blueprint visual 2 ("Suspended generator frame and caller") asks for. This is failure mode 15. See *Diagram gaps* 1.
3. [C] Every lab is a framed card with an eyebrow banner ("ONE COLLECTION · HOW MANY POSITIONS?", "CALLER ⇄ SUSPENDED FUNCTION", "DEMAND GOES UPSTREAM · DATA COMES BACK") and an h2-sized title. Each has two lead paragraphs, its selects above the drawing, and a boundary footnote. The cursor lab's "Returned so far" readout is fixed at about 10 px while the surrounding text is 32 px (`cursor-lab-end-1280-32px.png`).

   Fix:
   - Remove the chrome and keep one lead sentence before each lab.
   - Put the select(s) in one row with Back/Next/Reset under the drawing.
   - Size the readout in em.
4. [D] Five of the eight practice checkpoints are answered in the body just above them. They test recall of a sentence already on the page, not transfer (checklist 15):
   - `:127` "seven items and size is three. How many batches… when is size=0 rejected?" Example 13 prints `[(0, 1, 2), (3, 4, 5), (6,)]` for `range(7), 3`, and the next paragraph says the validation "runs on first consumption". The setup is identical.
   - `:130` "create stream from an open file, exit the with block, then call list(stream)". §5 says "Creating a generator inside the block and returning it to consume later can leave it trying to read a closed file".
   - `:133` "Does replacing every list with a generator guarantee less memory use…?" §4 answers this point by point ("wrapping it in a generator does not remove that list… not automatically faster", plus the tee/cycle buffering table).
   - `:97` "A consumes a million records while b stays at the start". The preceding tee paragraph says "A reader that never catches up can force growing storage".
   - `:46` "create readings() but never call next". Answered two paragraphs earlier ("constructing stream does not execute the generator body").

   Fix: change the inputs and contexts. For example:
   - batches of `range(10)` with size 4, and *when* `batches(src, -1)` raises if it is only passed to `zip`;
   - a generator that opens its own file inside a `with` and is abandoned after one `next` (when does the file close?);
   - two consumers via `zip(a, b)` of a tee pair versus `a` read fully first;
   - a generator expression whose leftmost iterable is `open(path)` with a missing file (raises at construction).

   Keep the current prompts as unmarked in-body questions if they are wanted.

## Diagram and illustration gaps
1. Suspended generator frame (§3, replacing or redrawing `GeneratorFrameLab`) — currently text boxes. Proposed drawing in two lanes:
   - **Left lane, caller:** the calls `countdown(2)`, `next`, `next`, `next` or `close()`, and a "received" strip [2, 1].
   - **Right lane, the generator object:** a box holding the six-line `countdown` source with an amber ▶ marker on the current line, a locals box `start = 2`, `remaining = …` (greyed until the body starts), and a state tag (CREATED / SUSPENDED / CLOSED) matching `getgeneratorstate`. Shade the `try/finally` region.
   - Each step draws one arrow: a "next()" request rightward, and a "yield 2" value or "StopIteration" leftward. For close, "GeneratorExit" is injected at the marker, the finally line flashes, and the state becomes CLOSED.
   - The "close before first next" script shows the marker never entering the shaded region, which explains the missing "cleanup" line visually.
2. Eager versus lazy timing (§4) — currently code and output only. Proposed drawing: two horizontal timelines over the same input [1, 2].
   - List comprehension: "work 1", "work 2" ticks, then "ready", then a stored list object [2, 4].
   - Generator expression: "ready" first, then each `next` tick triggers one "work" tick, with an empty-list tick on the second `list(lazy)`.
   - Mark "leftmost iterable evaluated now" at construction on the lazy line.

   This is blueprint sequence step 5 ("Compare eager/lazy work, construction-time expressions…"), and the timing is the whole point.
3. tee replay buffer (§7, "Why two consumers can quietly turn a stream into stored history") — prose and code only. The blueprint sequence says "Investigate tee replay". Proposed drawing: a source generator feeds a shared buffer (a queue of cells), with cursors a and b as arrows into the buffer. After `a` reads 18 and 21, both cells are held because b's arrow still points at 18. Each `next(b)` releases the oldest cell. A third state, "a reads a million while b waits", draws the buffer growing off the right edge. A two-button stepper ("next(a)", "next(b)") would make this a real lab, with buffer length as the readout.
4. Reusable iterable versus single cursor (§8, `CountdownSource` / `Countdown`) — code only. Proposed: reuse the cursor-lab drawing. `CountdownSource(3)` is a source object holding `start = 3`; each `iter(source)` draws a *new* `Countdown` cursor box with `remaining = 3`, while `iter(cursor)` draws an arrow back to the same box. This ties §8 to the §2 picture the learner already knows.
5. for-loop desugaring (§2) — prose. A compact drawing would sit beside the paragraph "A for loop conceptually obtains iter(source)…": a loop `for value in readings:` with arrows labelled `iter()` (once) and `next()` (repeated), a ↺ arrow back to the body, and a "StopIteration → leave loop" exit edge. It is minor if gap 1 is done well.

## Minor findings
1. [A] §5 says the mean accumulator's state is constant-size "apart from growth in integer representation". `total` is initialised to `0.0`, a float, so there is no integer growth. Drop the clause or say "float total and int count".
2. [B] Process language: "All programs use the standard library and were checked with Python 3.12.14". Python Basics and OOP say 3.11.7, so the module is inconsistent. State one tested range once per module.
3. [B] Repeated model disclaimers in each lab footer: "Positions describe these fixed list iterators, not a universal iterator layout…", "This picture abstracts Python's execution frame; it is not a memory-address diagram", "A synchronous pull pipeline, with no background producer…". State it once.
4. [B] Two lab transfer prompts are prediction-phrased: "Transfer: add a third initial count and predict the extra suspension before running it". Rephrase as "add a third initial count and step it".
5. [C] Cursor B's identity colour is a grey-sage `rgb(167,195,188)`. Next to amber cursor A it reads close to the forbidden green family. A cool grey-blue or a dashed outline would keep the A/B distinction within the theme.
6. [D] The independent practice's success table prints all four expected results (including `(1, 21)` for the equality edge). That is acceptable as success criteria, but the changed-case checkpoint at `:120` is then the only true transfer. Consider hiding the result column behind the hint.
7. [A] Specialist depth: the iterator protocol section could note `__getitem__`-based iteration (old sequence protocol) and `iter(callable, sentinel)`, which is a canonical way to stream a file in chunks. Optional.

## Verified clean
- Blueprint outcomes and misconceptions are taught:
  - independent versus shared cursors and permanent exhaustion (lab 1 plus example 01);
  - generator lifecycle with `getgeneratorstate`, including close-before-start;
  - upstream reads and delayed errors (lab 3 plus example 09);
  - batches with an explicit final-batch policy;
  - the first-crossing consumer;
  - tee retention;
  - break not guaranteeing closure;
  - `yield from`, `send` and return value.
- Every displayed output reproduces under Python 3.12.8. Claims checked:
  - PEP 479 StopIteration→RuntimeError;
  - `itertools.batched` is 3.12+, `pairwise` 3.10+;
  - `zip(strict=True)` raises during consumption;
  - a generator expression's leftmost iterable is evaluated eagerly;
  - closing an unstarted generator skips `finally`.

  Running means 18/21/24 and the first-crossing cases recompute.
- Further learning is present and annotated (CS50 Python week 9, Beazley's generator workshop) with level and caveats, alongside the technical references.
- All lab states are finite and labelled. Back/Reset work. The cursor lab's empty-source option shows both setups returning END immediately, as its transfer prompt says.
- No raw TeX/`_`/`^` in learner text, no page overflow and no console errors at 1280, 390 or 768 with 32 px text.

## Corrections

Fixed 2026-11-27 by the topic author (mode: improve, scoped to this record).

Evidence (`fix-evidence/` in this folder):
- `browser-check.cjs` and its output `browser-check-results.json`;
- `check_fixes.py` and its results `check_fixes-3.12.8.json`;
- five screenshots, listed under "Screenshots" below.

Browser checks ran on a production build:
- at 1280, 768 and 390 px with a real 32 px default font (Edge persistent profile);
- at 1280 and 390 px with the default font size.

At every layout the sweep covered 146 lab states:
- every select combination and every step of the cursor, generator and pipeline labs;
- six button sequences of the tee lab (none; `a`×8; alternating; `b`×8 then `a`×8; `a`×8 then `b`×8; `aabb`).

Each state was checked for:
- text overlap, text outside the drawing, and text crossing a box edge;
- a straight line or sampled curve running through a label;
- elements outside the figure, and page overflow;
- console errors, and literal undefined, NaN, null or Infinity.

All 146 states passed at every layout with no findings: no overlaps, no line or curve through a label, nothing outside a drawing, page overflow 0, no console errors and no literal undefined, NaN, null or Infinity. I looked at the captures at all three widths.

Program checks:
- `node scripts/verify-iteration-decorators.mjs`, then `scripts/verify-iteration-decorators.py` under Python 3.10.0, 3.11.9 and 3.12.8. All 25 programs reproduce, and the 27 lab configurations agree with native Python.
- `check_fixes.py` (3.11 and 3.12):
  - reruns every displayed program;
  - runs the behaviour behind each new practice answer and each new prose claim;
  - replays the generator-frame and tee lab states natively;
  - scans the rendered body and every reachable lab state for the new answer phrases.

  It reports 0 failures.
- `node scripts/find-jsx-comma-text.mjs` on the three changed `.jsx` files: no hits.

Files:
- New: `src/learn/components/lesson-labs/iterators.css`, which only this topic imports.
- Rewritten: `IteratorFigures.jsx` and `IteratorLabs.jsx`. Only this topic imports them; checked with grep.
- Updated:
  - `src/learn/data/iterator-models.js`: added `countdownCode` and `teeState`; the trace signatures are unchanged;
  - the topic entry.

The topic no longer imports the shared `iteration-decorators.css`, `python-mechanism-figures.css` or the `Investigation` component. Decorators and other topics still import them themselves. No shared file was edited.

### Material findings
1. **Pipeline lab at 390 px.**
   - The lab is now one drawing (`PipelineDrawing`):
     - source lines as rows, each with its number, its text (or "blank") and its read/unread state;
     - beside them, the four stages, with solid arrows carrying values down and dashed arrows carrying `next()` requests up;
     - a "received" strip.
   - Nothing clips at any width or state: "bad", "blank" and "unread" sit inside their rows.
   - The lab is about 1.1× the column width tall at 390 px, down from about 4,000 px.
2. **The generator frame is drawn.** `GeneratorFrameDrawing` shows:
   - a caller lane with the current call and a "received" strip;
   - a request arrow (`next()` / `close()`) and a reply arrow (yields 2, StopIteration, returns None);
   - the generator object, holding the eight-line `countdown` source with an amber marker on the paused line, the shaded try/finally region, a CREATED/SUSPENDED/CLOSED tag and the frame locals (`start = 2`, `remaining` "not set yet" until the body starts, "frame discarded" when closed);
   - the printed output.

   How the scripts are drawn:
   - Close after start marks line 5 "raised here" (GeneratorExit) and line 8 "ran last".
   - Close before start leaves the marker outside the region, marked "never entered".

   `check_fixes.py` confirms each drawn state against native Python: the tag, the line number (5) and the locals. The lab opens on the key state: the last item 1 received, still SUSPENDED, nothing printed.
3. **Lab chrome and controls.**
   - All four labs are drawn on the page background, with no card, eyebrow, title, lead paragraphs or footnotes.
   - A lead sentence before each lab states what it shows and which state it opens on, and prose after it says what to try.
   - Controls (selects, Back / Next step / Replay from start, a step count) sit in one row directly under the drawing. One live sentence follows.
   - All text is in em of the prose size; the drawings' width is set as viewBox width / 15.5 em.
   - Measured label sizes with 32 px text: 22–29 px at 1280 and 768 px. At the default size: 11–14.5 px.
   - The cursor lab's "returned so far" readout is now a row of em-sized chips, `next(a) 18`, outlined in the cursor's colour.
   - Opening states:
     - cursor lab: after one call on each name;
     - generator lab: see 2;
     - pipeline lab: the finished trace;
     - tee lab: after `a` has read twice, as in the program.
4. **Practice leaks.** Each of the five leaked checkpoints got a new object and new numbers:
   - §3: a generator `load(path)` that opens a missing file inside its body. Does "created" print, and which line raises FileNotFoundError? It is the `for` line.
   - §7 tee: `a, b = tee(stream)`, then `sum(a)` and then a count over `b`, on 1,000,000 readings. Tee holds all of them at peak; the fix is one loop with two accumulators.
   - Batches: `list(batches(range(10), 4))` gives `[(0, 1, 2, 3), (4, 5, 6, 7), (8, 9)]`. `zip(batches(range(10), -1), "ab")` does not raise; ValueError appears at the first pair requested.
   - Files: `log_lines` owns its file in a `with` block and is abandoned after one `next`. The file stays open until the generator finishes, `close()` is called, or it is collected; the fix is `close()` or `contextlib.closing`.
   - Eager versus lazy: uploads from `["18", "x", "24"]`. The list version sends nothing; the generator version sends 18.0 before ValueError.

   Every answer is run in `check_fixes.py`. The leak scan of the rendered body (checkpoints and practice removed) plus all 146 reachable lab states finds none of these phrases:
   - `missing-readings`, `range(10)`, `(8, 9)`, `-1)`, `zip(batches`;
   - `log_lines`, `closing(`, `upload`, `"x"`;
   - `sum(a)`, `1,000,000`, `499500`.

   The old prompts were dropped, not kept as in-body questions: the body already answers each of them.

### Diagram and illustration gaps
1. Suspended generator frame: drawn. See material finding 2.
2. **Eager versus lazy timing.** `EagerLazyFigure` sits at the start of §4, before the program.
   - The statements run down the page in order, with a drawn time arrow.
   - One column is the eager list, one the lazy generator.
   - Amber dots mark each "work" call.
   - It shows "[1, 2] evaluated" and "no work yet" at construction, "gives 2", "gives [4]", and the empty second `list(lazy)`.
3. **tee replay buffer.** A new lab, `TeeBufferLab`:
   - a source of eight readings, 18 to 39;
   - a buffer of held cells;
   - `a` (amber) and `b` (blue-grey, dashed) names with arrows to the value each will get next, or to the source when at the front;
   - buttons next(a), next(b), Back and Start again, with a "held" count;
   - a live sentence saying whether the value was replayed or newly made.

   `check_fixes.py` confirms the held counts against `itertools.tee`: 2 at opening, at most 1 when alternating, 8 after `a`×8.
4. **Reusable source versus single cursor.** `ReusableSourceFigure` has two states, which stack at narrow widths. The prose says "first/second", not "left/right".
   - `source` → CountdownSource `start = 3`, with "a new one per iter()" arrows to two fresh Countdown objects, `remaining = 3`.
   - `cursor` → one Countdown with a self-loop: "iter() returns itself". Then `[3, 2, 1]` and `[]`.
5. **for-loop desugaring.** `ForLoopFigure` sits beside the protocol paragraph:
   - `cursor = iter(readings)` (once);
   - `value = next(cursor)`;
   - the loop body, with an amber "again" edge back to the start;
   - a StopIteration exit edge to "leave the loop".

### Minor findings
1. The mean-accumulator sentence now says "one float total and one int count, whatever the number of readings".
2. The version note now reads "tested with Python 3.11 and 3.12", matching Python Basics. Language features need 3.10+.
   - Run here with 3.10.0, 3.11.9 and 3.12.8.
   - The OOP topic is being revised separately, so its own note is that fixer's to align.
3. The model disclaimer is stated once, in §1: "The drawings and explorers are fixed models of these small programs, not pictures of memory addresses." All lab footers are gone.
4. Prediction phrasing is gone.
   - The generator transfer now reads "change `countdown(2)` to `countdown(3)` and run the program again".
   - The cursor lab's empty-list prompt reads "choose the empty list and compare what the two setups return".
5. Cursor B is now blue-grey `#9fb4cc` with a dashed outline and dashed arrow; cursor A is amber. No green or olive is used anywhere in the topic's CSS.
6. The success table now lists only the inputs and what to check. The expected results are behind a "Expected results for these cases" disclosure.
7. A §8 paragraph now covers the `__getitem__` sequence protocol and `iter(callable, sentinel)`, with `iter(partial(file.read, 4096), "")`. Both were run in `check_fixes.py`.

### Still open
- At 390 px with 32 px text, the drawings fill the column. Their labels render at 11–14.5 px against 32 px prose, the same limit recorded for Python Basics. A 300–340-unit drawing cannot be wider than the roughly 350 px column. Nothing overlaps, and the controls and live sentences scale with the font.
- The three `LessonTable`s still scroll inside their own frame at 390 px. That is the shared component; a stacked-row mode would be a shared change.
- Code blocks scroll horizontally at narrow widths, as elsewhere on the site.

### Screenshots
- `generator-frame-suspended-1280-32px.png`
- `generator-close-started-768-32px.png`
- `pipeline-bad-390-32px.png`
- `tee-a8-390-32px.png`
- `eager-lazy-768-32px.png`

## Closure

Closure reviewer (original reviewer), 2026-11-27. Verdict: **ACCEPT**. Every material finding and diagram gap is closed. Two minor items remain open, with acceptable recorded reasons.

What I checked:
- **Build:** a production build on http://localhost:4795. The new figures and labs render, so the build is fresh.
- **Profile:** Edge persistent profile with `default_font_size` 32; computed `html` is 32px at 1280, 390 and 768.
- **Capture:** every figure and lab, 15 at each width.
- **State sweep (`sweep.cjs`):**
  - roots: the four `.itg-lab` labs plus the button figures;
  - every select combination, walked Back to the first state and Next to the last, with every other button pressed;
  - checked for literal undefined/NaN/null/Infinity, elements outside the root, SVG text outside the drawing or overlapping, and line or path strokes sampled along their length through SVG labels.
- **HTML boxes (`arrowtext.cjs`, `boxedge.cjs`):** the same states, testing every stroked SVG path against every HTML or SVG text fragment, and every text fragment against the border of its box.
- **tee lab extremes (`tee.cjs`, 390 px):** `next(a)` ×10, then `next(b)` ×10.
  - The held count rises 2→8. `next(a)` disables when the source is exhausted at made 8/8.
  - `b` replays 18…39 and the count falls to "Both readers are level, so tee keeps nothing".
  - This matches `itertools.tee` on eight readings 18..39.

All of these came back clean, with no console errors and no page overflow at any width. The 390 px bounding-box flags in the capture scan ("again", "StopIteration", "a new one per iter()") are near misses: the sampled-stroke tests find no stroke through any label, and I checked the crops.
- **Colour and size:** `colors.cjs` finds no green or olive in lesson-owned marks; cursor B is blue-grey and dashed. `fonts.cjs` shows lab and figure text at 25–38 px glyph height against 23 px prose at 768 px with 32 px text.
- **Programs:** all 14 programs in `iterator-examples.js` were rerun with Python 3.12.8: 0 mismatches. I re-ran the new practice answers myself:
  - `list(batches(range(10), 4))` is `[(0, 1, 2, 3), (4, 5, 6, 7), (8, 9)]`;
  - `zip(batches(range(10), -1), "ab")` does not raise, and ValueError comes at `next`;
  - the generator upload sends `[18.0]` before failing.
- **Leak scan:** the rendered text was scanned for "range(10)", "(8, 9)", "zip(batches", "log_lines", "closing(", "upload", "sum(a)", "1,000,000" and "missing-readings". Each occurs only inside its own checkpoint prompt or solution.
- **Comma text:** `find-jsx-comma-text.mjs` on the topic, `IteratorLabs.jsx` and `IteratorFigures.jsx`: no hits.
- **Ligatures:** SVG text in the drawings sets `font-variant-ligatures: none`, and no lab or figure text contains a ligature-prone sequence.

Per finding:
- **M1 (pipeline clipping): closed.** Source lines are rows, and "blank", "bad" and "unread" stay inside them at 390 px. The lab is a single drawing with values flowing down and `next()` requests flowing up.
- **M2 (generator frame): closed.** The drawing shows the countdown source with a ▶ marker on the paused line, the shaded try/finally region, the CREATED/SUSPENDED/CLOSED tag and the locals.
  - "close after start" marks line 5 "raised here" and line 8 "ran last".
  - "close before start" never enters the region.
- **M3 (chrome, controls, readout size): closed.**
- **M4 (practice leaks): closed.** There are five new changed-context checkpoints, and their answers are verified.
- **Gaps 1–5: closed.**
  - the generator frame;
  - the eager/lazy timeline, with work dots and "[1, 2] evaluated / no work yet";
  - the tee buffer lab;
  - the reusable source versus a single cursor;
  - the for-loop desugaring, with an "again" loop and a StopIteration exit.
- **Minors 1–7: closed.** The float/int sentence and the version note are fixed, the single disclaimer and dropped prediction wording are done, cursor B is recoloured, the expected results sit behind a disclosure, and `__getitem__` / `iter(callable, sentinel)` are added.

Remaining (minor, non-blocking):
1. At 390 px with 32 px text, drawing labels are about 11–14.5 px. This is the same column-width limit recorded for Python Basics, and nothing overlaps.
2. The three `LessonTable`s and long code lines still scroll inside their own frames at 390 px; that is the shared component.
3. Shared, not topic-owned: the site's `CodeBlock` renders JetBrains Mono with ligatures on (`font-variant-ligatures: normal` on `pre`). So `==`, `>=` and `!=` in displayed programs draw as joined glyphs. For the programming module, a shared `pre code { font-variant-ligatures: none; }` would be worth considering.

Evidence: scratch in `…/scratchpad/closure/it/`: `report.json`, `sweep/sweep.json`, `arrow/`, `boxedge/`, `tee-after-a-390.png`, `tee-after-b-390.png`, `colors.json`, `run/`.
