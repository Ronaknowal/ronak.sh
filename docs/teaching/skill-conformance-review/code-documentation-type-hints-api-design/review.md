# Code Documentation, Type Hints & API Design — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/code-documentation-type-hints-api-design.
- **Captures:** Edge persistent profile with `default_font_size` 32; computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. Every figure and lab captured at all three widths and inspected. The lesson contains **no SVG** and one `<figure>` (`ApiCheckingPicture`); the three labs are HTML boxes.
- **Lab sweep:** every option of every select (ownership policy ×3, decoded data ×6, minimum ×3, library revision ×4), each stepped to its last step, at 390 px. No element outside its lab, no sideways scroll inside labs, no `undefined`/`null`/`Infinity`; the only `NaN` hits are the intended “Not a number (NaN)” option and value. No console errors at any width.
- **Code:** all eight Python programmes (`api-design-examples.js`, `api-practice-examples.js`) run with Python 3.12.8 `-B`; printed output equals the displayed output exactly. `mypy 2.3.1 --strict` rejects `double("ha")`; it accepts `load_scores`; it rejects the frozen-field assignment and the deliberately mistyped driver calls, as the prose says. Recomputed 18.0 ms, [0.0, 250.0, 2000.0], [1.0, 2.0].
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and its two component files: no findings.
- **Scratch:** `scratchpad/review/b2/api/` (capture report, sweep JSON, text dump, extracted programmes).

## Material findings
1. [D] Three of the four checkpoints in “10. Practise and review” are answered on the page (failure mode 16).
   - “A score equals the threshold, 0.85. Should the loader include it? What test would catch an accidental change?” (`…api-design.jsx:120`). `ApiBoundaryLab`'s “Exactly 0.85” option at minimum 0.85 returns `{"edge":0.85}`. `ApiCompatibilityLab`'s default state shows the same call and result, and its “Change ≥ to >” state shows the strict comparison dropping it. §8 (`:104`) states “changing the comparison to strict greater-than can still type-check but breaks inclusive-threshold behaviour”.
   - “The input contains {'ok': 0.9, 'bad': -0.1}, and minimum is 0.8. Should filtering hide bad?” (`:123`). The lab's “0.9 and −0.1” option is exactly this object, with names `ok` and `bad`. It ends in “ValueError; filtering never runs” at every minimum. The §7 checkpoint answer (`:90`) also says “a file containing -0.1 must fail even though that entry also would not pass”.
   - “A teammate asks for strict rejection of duplicate JSON score names…” (`:129`). §7 (`:99`) already gives the fix: “If duplicates must be an error, use an object_pairs_hook-based decoder before building the dictionary.”
   - Fix: give the practice different cases that the labs cannot reach. Examples: a threshold of 0.7 with a `>=`→`>` change in a different function (e.g. `durations_ms` rejecting zero); a file `{"a": 0.95, "b": 1.2}` at minimum 0.9; a duplicate-key question about rejecting blank-after-strip names instead. Or move the object_pairs_hook sentence into the solution and keep §7 to “the decoder keeps the last duplicate”.
2. [C] The basic object of the lesson, a function's contract as a caller and the tools see it, is never drawn (failure mode 3). The only representation is the §1 table “The public contract has several parts”. The learner never sees where in `mean_ms`'s source each promise lives, or which tool reads which part. See diagram gap 1.
3. [C] Name-to-object ownership (§5) is drawn as text, not as references (failure mode 15). `ApiOwnershipLab` lists “caller **→ input**” as a line of prose in a “Names” column and the objects as bordered boxes in a second column. No arrow connects a name to a box, so the aliasing it teaches (“two names, one object”) has to be read, not seen. At 390 px the two columns stack, and the names are a screen away from the objects. The playbook names this exact picture for Python: “arrows between names and objects teach sharing and mutation”. The shallow-copy case the section stresses (an outer copy still sharing an inner list) is not in the lab at all; it appears only in the printed output of `apiPracticeExamples.ownership`. The list contents, which are the point of each step, render in 13 px code beside 30 px headings. Evidence: `ownership-lab-1280-card-and-text-arrows.png`. Fix: see diagram gap 2.
4. [C] All three labs are cards with banners (failure mode 1). `Investigation` renders a bordered, filled panel (`.lesson-lab`: 1 px border, `#0d0d0d` background, 6 px radius) with an 11 px amber eyebrow (“Follow the object, not the variable name”, “Hints describe; checks decide”, “An unchanged caller meets a changed contract”) and its own h3 title. Controls sit **above** the drawing, not under it. Each lab is wrapped in an instruction note before it and an implementation note after it. §5 opens directly with the lab, with no question or lead sentence in the prose before it. Fix: drop the eyebrow, title and panel. Put the question as a lead sentence in the prose before each lab, move the select under the drawing, and fold the notes into the following prose (or delete them; see minor 3). `Investigation` is shared, so the fix may be component-wide.

## Diagram and illustration gaps
1. **Anatomy of a contract (§1–§3, material).** Currently: a six-row table in §1, and the docstring shown as code in §3. Proposed drawing, placed in §3 directly before the contract programme: the `mean_ms` signature and docstring drawn as source lines. Each part is bracketed and labelled where it sits:
   - parameter name `values` and its annotation `Sequence[float]`;
   - the bare `*` (“after this, arguments must be named”);
   - `offset_ms: float = 0.0` (annotation and default);
   - `-> float` (return annotation);
   - docstring summary line, units/conditions lines, the `Raises` lines and the two `>>>` examples.
   
   To the right, four readers each connected by a line to the parts they read: **mypy** (annotations only), **Python at call time** (`*`, default, body checks), **doctest** (the `>>>` lines and expected output), **`help()` / editor** (docstring). Mark in a different stroke the promises that only the body enforces (finite, nonempty, not bool). This replaces the reader's job of assembling the §1 table, §2 picture and §3 code mentally, and it is the canonical “signature anatomy” view.
2. **Names and objects with arrows (§5, material).** Currently: `ApiOwnershipLab` text columns. Proposed: keep the three-step selector, but draw names as labels on the left and list objects as cell rows on the right (`["raw", "checked"]` as two cells), joined by arrows. Steps:
   - shared default: the `add_tag` function box owns a default-list object; after call 2, both `first` and `second` point to it;
   - alias: `caller` and `returned` arrows meet one object;
   - outer copy: two outer objects.
   
   Add a fourth option, “outer copy of a nested list”: `nested` and `outer_copy` are two outer boxes whose single cell each points to the **same** inner list `[1, 2]`. Hue follows object identity, and the active append is outlined. Put the selector and Back/Next under the drawing.
3. **Structural typing (§6).** Currently prose and one programme. Proposed small drawing: a `Reader` protocol outline listing `read() -> str`; `StringIO` and an open text file drawn as two classes, each with a `read()` slot matched to the outline by a dashed “has this method” line. There is no inheritance arrow to `Reader`, and `read_count(source: Reader)` accepts both. Place it directly before the `result` programme. This makes “without inheriting from Reader” visible.
4. **The loader boundary from bytes to return value (§7).** Currently the four-row table “Trace the boundary…”. `ApiBoundaryLab` draws only decoded → validate → filter, so the read and parse stages and their exceptions are never pictured. Proposed: extend the lab's gate row (or add a static strip above it) to five stages left to right: file bytes → UTF-8 text → Python object → validated scores → filtered dict. Under each stage, draw a downward failure exit labelled with its exception (`FileNotFoundError`/`OSError`, `UnicodeDecodeError`, `JSONDecodeError`, `ValueError`, none). Mark the last as “empty dict is success”. Stack the stages vertically at 390 px.

## Minor findings
1. [C] `ApiCheckingPicture` (§2) is formatted text. Its two “branches” are the text glyphs “↙ / ↘” above two columns of sentences, with no drawn fork from the source file. Draw the source block with two actual lines leading to the checker and interpreter, and keep the short labels.
2. [E] At 32 px default text, lab controls and code do not scale. Measured at 768 px:
   - select and button text 14 px, the eyebrow 11 px, the `<figcaption>` 13 px and lab code chips 13 px;
   - by comparison, prose is 23 px and table cells 28 px.
   
   The `{"edge":0.85}` return value and the list contents are the readouts that carry the lab's answer, and they are the smallest text in it. Use rem/em sizes for lab code, controls and captions.
3. [B] Process language reaches learners (failure mode 12):
   - “We verified rejection with mypy 2.3.1. The executable examples use Python 3.12.14; this is the recorded environment” (`:51`);
   - “The declarations themselves are checked separately in the lesson's verification suite” (`:85`);
   - “Static checking was run on the reusable API declarations…” (`:104`);
   - lab notes such as “Fixtures start after decoding; this does not simulate JSON parser behaviour…”, “Object labels are stable diagram IDs, not memory addresses” and “Concrete revisions of one small interface, not automatic compatibility analysis”.
   
   Rewrite these as learner instructions (“run mypy on the declarations without the demonstration driver”) or delete them.
4. [B] §4 opens with a programme and no question or lead sentence. Add the question (“how should a lookup say ‘missing’ without confusing it with a valid 0.0?”) before the code.
5. [B] The opening has the section index but no first-pass route. Add one sentence naming the core path (§§1–7, §9) and that §8 is a checking workflow.
6. [A] The `TypeError` messages in `mean_ms` and the practice solution say “…not bool” for every non-int/float type, so `mean_ms(["5"])` reports “must be built-in int or float, not bool”. Use “must be built-in int or float (bool is rejected)”.
7. [A/B] §9 asks for “a deprecation path” but never shows one. A short worked shim teaches the “take control” step that the compatibility section promises: accept `minimum=` and `min_score=`, warn with `DeprecationWarning` (`warnings.warn(..., stacklevel=2)`) and test both. Docstring conventions (PEP 257 one-line summary; the NumPy/Google “Parameters/Returns/Raises” sections common in scientific Python) are also never named. One sentence and a link in §3 would anchor the docstring shown.
8. [E] At 390 px with 32 px text, all four `LessonTable`s scroll sideways (scroll widths 514–656 px against a 350 px box). At 768 and 1280 none scroll. Consider a stacked row layout at narrow widths.
9. [A] The stated environment, Python 3.12.14, could not be reproduced here (3.12.8 was used). Outputs agree, so either state the minimum (3.12) or drop the patch number.

## Verified clean
- Python examples' printed outputs match the page exactly. The mypy behaviour described in §2, §6 and the practice matches mypy 2.3.1 `--strict`.
- Technical claims checked:
  - annotations are not enforced at runtime;
  - `JSONDecodeError` subclasses `ValueError`;
  - the default `json` decoder accepts `NaN`/`Infinity` tokens and keeps the last duplicate key;
  - default arguments are evaluated once at `def`;
  - `list(x)` is shallow;
  - frozen dataclasses do not deep-freeze;
  - Protocol matching is structural.
- Lab states agree with the loader code: validation precedes filtering, bool is rejected, NaN fails the finite/range check, and an empty dict at minimum 1 is legitimate.
- All six blueprint outcomes are taught, and the bridge to Git is present.
- No page-level overflow at any width; no console errors; no raw TeX; no JSX comma-text defects.
- Practice has a hint, a complete typed solution and a transfer case; the solution runs and its doctests pass.

## Corrections

Fixer, 2026-11-27 (mode: improve, scoped to this record).

Evidence:
- `check-api-fixes.mjs` and `check-api-fixes.results.json` (Python 3.12.8, mypy 2.3.1). The script:
  - runs all nine displayed programmes and compares their output with the page;
  - runs mypy `--strict` on every declaration, including the new deprecation shim and an open text file passed as a Reader;
  - confirms mypy rejects the bad `double` call;
  - computes the three new practice answers from the lesson's own code;
  - compares all four ownership cases, including the new nested one, with Python;
  - scans every reachable lab state, every programme output and the body text before section 10 for the new practice phrases. None appear.
- `fix-evidence/`: three sweep JSONs and eight screenshots.
  - Browser checks used a private production build in Edge with a real 32 px default font at 1280, 768 and 390 px, plus 16 px at 1280 and 390 px.
  - The sweep covered every option and every step of all three labs, and all four figures.
  - For each state it checked: elements outside the lab, sideways scrolling inside drawings, box overlaps, and every arrow sampled against every text element and every box other than its own endpoints.
  - It also scanned for literal `undefined`/`null`/`Infinity`/`NaN` and recorded font sizes.
  - Final result: 0 problems at every width, no page overflow and no console errors. Before the fix, one ownership state was 1 px too wide at 390 px; `sweep-32px-390-after-padding-fix.json` records the rerun.
- `node scripts/find-jsx-comma-text.mjs` on the topic and its three `.jsx` component files: no findings.

New topic-owned files:
- `src/learn/components/lesson-labs/api-design-drawing.jsx`: a copy of the OOP lesson's HTML-box/SVG-arrow primitive, prefixed `apid`. It is a copy, not an import, so the two topics stay independent.
- `src/learn/components/lesson-labs/api-design.css`.

The lesson no longer imports the shared `reliability.css`, `workflow-figures.css`, `LessonInvestigation` or `LabControls`. No shared file was edited.

`api-design-models.js` keeps the fixture keys and return shapes that `scripts/verify-reliability-native.py` reads. The nested ownership case is an addition; that verifier loops over the three original modes only.

### Material findings
1. **Practice leaks.** Three checkpoints were replaced with objects and settings that no lab, programme output or body sentence reaches:
   - **Equal threshold 0.85.** Now: in the learner's own `durations_ms`, `numeric < 0` becomes `numeric <= 0`. Will mypy notice, and which one-line test would?
     - Answer: mypy accepts it (checked: mypy passes on the edited code).
     - `durations_ms([0], input_unit="s") == [0.0]` fails, because the edited code raises ValueError (checked).
   - **`{'ok': 0.9, 'bad': -0.1}`.** Now: `{"recall": 0.95, "precision": 1.2}` at `minimum=0.9`. Here the invalid score would *survive* the filter.
     - Answer: ValueError "scores must be finite and in [0, 1]" (checked).
   - **Duplicate keys.** Now: `{"recall": 0.9, "recall ": 0.4}`. What does the loader return today, and what must change to reject names with surrounding spaces?
     - Answer: `{'recall': 0.9, 'recall ': 0.4}` (checked). Then a `name != name.strip()` check, a fixture, and a note that this is a contract change.
     - No practice asks about duplicates now, so the `object_pairs_hook` sentence in section 7 stays as teaching.
   - The labs still reach the equal-0.85 and `0.9 and −0.1` cases. That is now teaching, not an answer.
2. **Contract anatomy drawn.** New `ContractAnatomyFigure`, in section 3 before the contract programme, with a lead sentence before it and a walk-through after it.
   - It draws the real `mean_ms` source, with the signature one parameter per line.
   - Under each part is an italic label sitting at that part's column:
     - name and annotation (blue underlines), `*` and the default (amber), the return annotation;
     - the summary line;
     - "promises that only the body enforces".
   - Gutter brackets mark the docstring (white), the dashed promise lines (amber), the `>>>` examples (lavender) and the body checks (amber).
   - When the column is wide enough, five reader boxes sit at the right, with arrows from the line ends: mypy, Python binding a call, `help()`/editors, doctest, and Python running the body.
   - A dashed amber arrow joins the promise bracket to the body bracket.
   - In narrower columns the readers become a colour-keyed list above the code. Only the dashed promise arrow stays; no arrow crosses code.
   - The body's error messages are shortened to "…", and the walk-through says so.
   - To make this drawable, the displayed `mean_ms` source was reformatted: the signature now has one parameter per line, the docstring lines are shorter, and the summary now ends "in ms.". Its output was rerun and still matches.
3. **Ownership as text.** `ApiOwnershipLab` now uses the arrow drawing:
   - names are labels, lists are cell rows, and arrows run from each name to its list;
   - colour follows object identity;
   - the cell just appended is filled, and its list is outlined.
   - The four cases:
     - **Shared mutable default:** `def`, then `first = shared("first")`, then `second = shared("second")`. A "function shared" box holds a "default for tags" port, with a dashed arrow to the default list.
     - **Alias:** `original`, the parameter `tags` and `result` all point at one list.
     - **Copy:** `list(tags)` makes list B.
     - **New, "Copy a list of lists":** `nested = [[1]]`, `outer_copy = list(nested)`, `outer_copy[0].append(2)`. Two outer lists each have a port cell whose arrow reaches one inner list C, which becomes [1, 2].
   - Each step's code line is shown in the readout.
   - The names are those of the ownership programme, which now follows the lab as an ordinary example. The card-style `<section>` with its h3 is gone.
4. **Card labs.**
   - All three labs are inline `<section>`s with an `aria-label`. There is no border, panel, eyebrow or heading.
   - Selects, Back, Next and "Replay from start" sit in one wrapping row under the drawing, followed by one readout.
   - The instruction notes and implementation notes are gone. Each lab has a lead question in the prose before it (section 5 included), and follow-up prose after it.
   - The boundary lab opens on its completed trace. It is redrawn as boxes and arrows: decoded object → "validate every entry" (per-entry status) → "keep score ≥ m and return", with a dashed rose failure exit to "raise ValueError".
   - The compatibility lab is redrawn the same way. The path is unchanged caller → bind arguments (the signature shown) → run the body (the comparison and the unit) → caller receives. `scores.json` feeds the body, and a TypeError exit hangs from binding.

### Diagram and illustration gaps
1. Anatomy of a contract: drawn; see material 2. The section 1 table stays, because it also covers side effects and compatibility.
2. Names and objects with arrows, including the shallow copy: drawn; see material 3.
3. **Structural typing.** New `ProtocolFigure`, before the `result` programme.
   - It shows a dashed `class Reader(Protocol)` with `read(self) -> str`.
   - `io.StringIO` and `open(path)` gives `TextIOWrapper` each show `bases _TextIOBase` (checked with `__mro__`) and a `read() -> str` row. A dashed lavender "has a matching read() method" line runs from that row to Reader's row.
   - Solid arrows "accepted as source: Reader" lead to `read_count(source: Reader)`. There is no arrow from either class to Reader.
   - mypy accepting an open text file as a Reader is checked in `check-api-fixes.mjs`.
4. **Loader boundary.** New `LoaderStagesFigure` in section 7. It replaces the "Trace the boundary…" table, whose content it carries.
   - Five stages: file bytes → UTF-8 text → Python object → validated scores → filtered dict.
   - Each has a dashed rose exit to its exception: OSError family, UnicodeDecodeError, JSONDecodeError (a ValueError), ValueError.
   - The last stage has "no exit: {} is a valid no-matches result".
   - Layouts: a row when wide, then two columns, then a single column with indented exits (as at 390 px).

### Minor findings
1. **`ApiCheckingPicture`.** Redrawn with the same primitive. The source box has a blue arrow to "a type checker reads it" and an amber arrow to "Python runs it". The figcaption's content moved into the walk-through prose after it.
2. **Text size.**
   - All figure, lab, control, readout and code sizes are in em of the prose size (prose uses the same clamp as `Prose`).
   - Measured with a 32 px default font at 768 and 1280 px:
     - controls 28.2 px;
     - readout 32 px;
     - readout code 29.4 px;
     - drawing code 18–29 px;
     - box titles 16.5–23 px.
   - Ligatures are turned off in figures and labs. JetBrains Mono had been drawing `->` as an arrow and `>=` as a symbol.
3. **Process language.**
   - The three sentences now read as instructions to the learner, for example "run mypy on the Protocol, the dataclass and read_count without this demonstration driver".
   - All lab notes are deleted. The bool-subclass and "try zero with minimum 0" remarks, and the remark about changing a default, moved into prose after their labs.
4. **Section 4 lead.** Section 4 now opens with the question about representing "missing" without confusing it with a valid 0.0.
5. **First-pass route.** The opening now says: "On a first pass, read sections 1–7 and 9 in order, then practise in section 10; section 8 is the checking workflow…".
6. **TypeError messages.** These now read "…must be built-in int or float (bool is rejected)" in `mean_ms` and in the practice solution. Displayed outputs were rerun.
7. **Deprecation path and docstring conventions.**
   - New programme `apiExamples.deprecation` in section 9. `select_scores` accepts `min_score=` and the old `minimum=`.
     - The old name triggers `warnings.warn(..., DeprecationWarning, stacklevel=2)`.
     - Passing both raises TypeError.
     - The driver records the warning and tests both spellings.
     - The output is checked, and so is mypy `--strict`.
   - The note that DeprecationWarning is hidden by default except in code run as `__main__` was checked with Python 3.12.8: a warning attributed to `__main__` showed, and one attributed to another module did not.
   - Section 3 now names PEP 257 and the NumPy docstring style, with links.
8. **Tables at 390 px.**
   - The remaining three tables use a topic-owned `ApiTable`. It renders a real table while the table fits.
   - When the table would scroll, it switches to labelled rows: each cell is prefixed with its column header, and the header row remains for screen readers.
   - No table scrolls at any width. At 32 px text, the section 1 table stacks at all three widths and the other two stack only at 390 px.
9. **Environment.** "Python 3.12.14" is gone. The page says "Python 3.12 or later", and mypy 2.3.1 rejects the bad call.

### Still open
- **Anatomy drawing at 390 px with a 32 px default font.** The drawing shrinks to fit the column, which is about 11 em wide. Its code renders at about 9.3 px and its title at 8.3 px.
  - This drawing is the real source, and its longest lines are 52 characters, so it cannot be legible at that width without wrapping the code. Wrapping would break the column-aligned labels.
  - The reader list above it stays at full size.
  - The other figures at that width render at 12–18 px, and the lab readouts and controls at full size.
  - The sibling lessons record the same limit.
- **Arrow crossings.** In the anatomy's side layout, the two arrows from the `offset_ms` line (to mypy and to Python binding) cross the `*` line's arrow near the reader column. No arrow crosses text or another box. The sweep found none in any state.
- `scripts/verify-programming-batch-three.mjs` and `scripts/verify-reliability-lessons.mjs` were not rerun.
  - They need `scratch/lesson-tools`, which is absent here, and the batch-three script writes under `public/`.
  - `check-api-fixes.mjs` covers the same programme outputs, declaration type checks and boundary cases for this topic.
  - Both scripts' API inputs remain compatible: same example keys plus `deprecation`, same fixture keys, and same model shapes.

## Closure

Closure reviewer (original reviewer), 2026-11-27. Production build on http://localhost:4795 (dist-review, 13:27). It is newer than the topic, figure, lab and model sources (latest 13:00 and 13:11); no topic file changed after the build. Edge with a real 32 px default font (`html` 32px confirmed) at 1280, 768 and 390 px.

**Verdict: not closed. One material item remains: the contract-anatomy drawing at 390 px.**

Checked:
- **Rendered page.** Text dump with all disclosures open. 13 SVGs and 4 figures. 0 px page overflow at all widths, no console errors. No table scrolls; only code blocks scroll at 390 px.
- **Labs.** My select/step sweep at 390 px covered all ownership cases (including "Copy a list of lists"), all decoded-data × minimum pairs, and all four revisions. No `undefined`/`null`/`Infinity`. The only `NaN` is the intended option and value.
- **Drawings.** `closure/b2-arrowtext.cjs` and `closure/b2-boxedge.cjs` (the reviewer checks, run on my own profile) over every figure and lab at three widths: no arrow through text, and no text crossing a box edge.
- **Rendered text size.** `closure/minfont.cjs` measured the rendered size of every text run in every figure and lab; output in `closure/api2/minfont.txt`.
- **JSX.** `node scripts/find-jsx-comma-text.mjs` on the topic and all its `.jsx` components: clean.
- **Practice.** I opened and read all four checkpoints and the solution. The new answers recompute in Python 3.12.8: `json.loads` keeps `'recall'` and `'recall '` as separate keys, 1.2 fails the range check, and `<=` rejects `[0]`. No new answer phrase appears in the body, captions, labs or programme output.
  - §7 still says the loader "does not silently strip or case-normalise names". The "recall " checkpoint asks the learner to apply that rule to new data, which is transfer, not a leak.
  - The 1.2 case is not reachable in the boundary lab, which has only low invalid values.
- **Original findings.** Material 1–4, diagram gaps 1–4 and minor 1–9 are each closed, as the Corrections describe. Each was confirmed on the rendered page:
  - the ownership lab draws arrows from names to cell rows, including the shared inner list;
  - the labs are inline, with controls under the drawing;
  - the Protocol, loader-stage and checking figures are drawn;
  - the tables stack at 390 px;
  - the deprecation programme and the PEP 257 / NumPy-style references are present.

Remaining:
1. **Material. `ContractAnatomyFigure` at 390 px must be recomposed** (evidence: `closure-anatomy-390-32px.png`). It is the lesson's core "basic object" drawing. At 390 px with a 32 px default font:
   - the code renders at a median 9.3 px and the title at 8.3 px, against 23 px prose (40%);
   - every other figure on the page stays at 12–18 px;
   - at 768 and 1280 px it is fine (16.5–20 px).
   
   The skill's text-zoom rule asks for wide drawings to be recomposed into stacked panels at narrow widths, not shrunk, and a reader who has chosen large text cannot read this one. Required fix, under the existing reader key:
   - below about 34 em, render the drawing as four stacked fragments: signature, docstring promises, `>>>` examples and body;
   - each fragment keeps its coloured gutter bracket and its labels directly under the parts they name;
   - code stays at the size used by the other figures, at least 0.6 em of prose (≈14 px);
   - the signature already fits one parameter per line;
   - re-wrap the docstring lines at that width (they are prose inside the string);
   - let only the body fragment's longest lines scroll inside their own box, as code blocks do, rather than shrinking the whole drawing;
   - keep the dashed promise→body connector as the bracket colour plus a one-line note ("enforced by the body below") instead of a long curve.
2. **Minor.** In the compatibility lab's "Return percentages" state, the muted dashed TypeError exit curve bulges 3–4 px left of the lab's box at all widths (`closure-compat-units-390.png`). There is no page overflow and no text is crossed. Pull the curve in.
3. **Minor.** Reader-key punctuation: "enforces the dashed promises; (nonempty, finite, int or float)". Drop the semicolon.

Scratch: `scratchpad/closure/api2/` (capture report, text dump, sweep, minfont, arrow/box output, `units.cjs`).

## Corrections follow-up (after closure, 2026-11-27)

1. **Material: contract anatomy at 390 px.**
   - `ContractAnatomyFigure` now measures its own width. Below 34 em it renders the reader key, then four stacked fragments:
     - signature;
     - docstring summary and promises;
     - docstring examples (what doctest runs);
     - body.
   - Each fragment keeps its gutter bracket: white for the docstring, lavender for the examples, amber for the body. Inside the docstring, the promise lines keep a dashed amber inner bracket.
   - Labels sit directly under the parts they name.
   - The long dashed curve from the promises to the body is gone in this layout. In its place is a one-line amber note: "dashed: enforced by the body below".
   - Code size is `clamp(.6em, 5.6cqi, .8em)`: as large as the longest signature line allows, never below 0.6 of the prose.
   - Docstring lines re-wrap as prose. Only the body fragment's longest lines scroll inside their own box.
   - To keep the examples within the column, the displayed docstring example is now `>>> mean_ms([10, 20, 30],` / `...         offset_ms=2)`. This is a valid doctest continuation. The page's displayed output still matches, and doctest still reports 2 examples, 0 failures.
   - Two label rows were shortened: "after *: by name only" and "default".
   - The walk-through prose now describes the bracket instead of an arrow, and mentions the four-part layout.
   - The wide drawing (side and stacked layouts) is unchanged otherwise.
   - Measured with the closure reviewer's `minfont.cjs` (32 px default font): anatomy text is now a minimum and median of 19.6 px at 390 px (was 9.3/8.3), and 25.6 px at 768 and 1280 px.
2. **Minor: compatibility exit curve.** The left-loop failure exits in the boundary and compatibility labs are tighter (loop 0.6), and those labs have 2.8 em of left padding. The reviewer's `units.cjs` now finds no element beyond the lab box at 390, 768 or 1280 px.
3. **Minor: reader-key punctuation.** The body reader now reads "enforces the dashed promises (nonempty, finite, int or float)".
4. **Small extras found by the word-break check.**
   - The ownership readout's code line is now its own `<pre>` line; it scrolls instead of breaking mid-token.
   - The read stage says `read_text()` "reads the file and decodes it as UTF-8".
   - The model's error and note text no longer use the hyphenated "non-numeric" and "equal-threshold". `verify-reliability-native.py` checks only whether an error exists, not its wording.
   - The CSS colour variables moved to the lesson root, so the reader key and fragments outside a drawing keep their colours.

Rerun on a fresh private build, with Edge and a real 32 px default font at 1280, 768 and 390 px (and 16 px at 1280 and 390 px):
- My sweep: 0 problems, no page overflow, no console errors, and no fragment other than the body scrolls.
- The reviewer's `b2-arrowtext`: no stroke through text.
- `b2-boxedge`: no text crossing a box edge.
- `wordbreak`: one remaining hit. "built-in" breaks at its hyphen inside the re-wrapped docstring prose at 1280 px with 32 px text. That is ordinary hyphen wrapping, not a broken word.
- `check-api-fixes.mjs`: passes.
- `find-jsx-comma-text`: clean.
- Outputs are in `fix-evidence/closure-checks-followup.txt`, `sweep-32px-closure-followup.json`, `anatomy-fragments-390-32px.png` and `compatibility-units-390-32px.png`.
- `ledger-row-proposal.json` is regenerated with new hashes; the revision stays 3.

## Closure recheck (2026-11-27)

Closure reviewer, on the fresh build at http://localhost:4795 (dist-review, 15:43). No source file of this topic changed after the build. Edge with a real 32 px default font at 390, 768 and 1280 px.

**Verdict: ACCEPT.** All three items from the Closure section are closed, with no regressions.

Checked:
1. **Contract anatomy at 390 px** (`closure/api3/w390-02-api_figure.png`). Below 34 em the figure is the reader key followed by four stacked fragments: signature, docstring summary and promises, docstring examples, and body.
   - Each fragment keeps its gutter bracket, and labels sit under their parts.
   - The dashed curve is replaced by the amber note "dashed: enforced by the body below".
   - `review/b2/minfont.cjs` measured anatomy text at 19.6 px minimum and median at 390 px, and 25.6 px at 768 and 1280 px. Nothing in any figure or lab is below 12 px at any layout; the smallest is 12.0 px in `ApiCheckingPicture` at 390 px.
   - Only the body fragment's longest source lines, and the ownership readout's code line, scroll inside their own boxes. Both are literal source code, treated like the lesson's code blocks, and this was the layout I asked for, so I accept it under the "nothing may scroll" bar.
   - The doctest continuation line (`...         offset_ms=2)`) is valid. I extracted the displayed programme and ran it: its output matches the page, and `python -m doctest -v` reports 2 passed, 0 failed. All seven `apiExamples` programmes match their displayed output.
2. **Compatibility exit curve.** `closure/api2/units.cjs` finds no element outside the lab box in the "Return percentages" state at 390, 768 or 1280 px.
3. **Punctuation.** The reader key now reads "enforces the dashed promises (nonempty, finite, int or float)".

Regression checks:
- capture report: 0 page overflow and no console errors at every width; no tables scroll;
- `b2-arrowtext`: no stroke through text;
- `b2-boxedge`: no text crossing a box edge;
- lab sweep at 390 px (all options and steps): no element outside a lab, and no `undefined`/`null`/`Infinity`. The only `NaN` is the intended option.

**Wordbreak.** There is one hit: "built-in" wraps at its hyphen inside the re-wrapped docstring prose at 1280 px with 32 px text. I judge it legitimate. The break falls at the word's own hyphen, not inside a word, and those docstring lines are explicitly shown re-wrapped as prose; the walk-through says so.

Scratch: `scratchpad/closure/api3/` (capture report, `minfont.txt`, `arrowtext/`, `boxedge/`, `wordbreak/`, sweep, `py/`).
