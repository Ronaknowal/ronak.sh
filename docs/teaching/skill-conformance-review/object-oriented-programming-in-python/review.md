# Object-Oriented Programming in Python — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/object-oriented-programming-in-python, Edge persistent profile with `default_font_size` 32 (computed `html` 32px confirmed at all layouts).
- Every `figure` and `.oop-lab` was captured at 1280×900, 390×844 and 768×1024 and inspected.
- Lab sweep (`labs.cjs … .oop-lab`), covering every select-option combination at all three widths:
  - L1 receiver lab: 9 combinations, stepped to the end, then "Keep result" ×3;
  - L2 lookup lab: 4 combinations, each action button ×3;
  - L3 validation lab: 6 candidates;
  - L4 composition lab: 6 combinations stepped to the end.
- Sweep results: no console errors and no literal undefined/null/NaN. The only "NaN" is the option label "NaN · float".
- `document.scrollWidth` is 493 at 390 px, but the page cannot scroll sideways (`body{overflow-x:hidden}`, `scrollTo(300,0)` leaves `scrollX=0`). Four tables scroll inside their wrappers.
- `find-jsx-comma-text.mjs` on the topic and its lab/figure files: no hits.
- All 19 example programs (`oop-foundations-examples.js`, `oop-core-examples.js`) were run with Python 3.12.8 `-B`: 0 mismatches.
- Scratch: `…/scratchpad/review/oop/`.

## Material findings
1. [A] The validation contract prints a false error message for text. `ReadingLog.add` raises `TypeError("expected int or float, not bool")` for *every* rejected type (`src/learn/data/oop-foundations-examples.js:25`). The displayed output therefore shows "TypeError: expected int or float, not bool" for the string `"24"` (`:139–140`). The L3 model copies the same string for the `"24" · str` option (`src/learn/data/oop-foundations-model.js:61`; `lab3-str-says-bool-768-32px.png`). Directly beneath it, the prose says "True and the text "24" violate…", so the page tells a beginner that "24" was rejected as a bool.
   - Fix: `raise TypeError(f"expected int or float, not {type(value).__name__}")`. Update the expected output (`not bool` / `not str`), the L3 model error per candidate, and the `dataset_split` solution's analogous message if one is mirrored.
2. [C] Two labs still contain prediction-first prompts. The ledger record for this lesson says these should be replaced with exploration guidance, and the skill bans any prediction feature in a lab.
   - L1's opening feedback is titled **"Predict before calling"**: "Which list will morning.add(18) change? Follow the name's arrow before stepping" (`oop-foundations-model.js:14`; `lab1-predict-prompt-1280-32px.png`).
   - L4 opens on **"Predict the report"**: "Predict the text returned by CelsiusFormatter" (`:83`).
   - L2 and L4 also keep answers in "Check a changed case" / "Transfer" disclosures inside the lab.

   Fix:
   - Open L1 at the completed call, with list A showing `[18]`, and title the feedback for what happened ("morning.add supplied object A as self").
   - Open L4 at the returned "Reading: 20.0 C".
   - Move the changed-case text into prose after each lab.
3. [C/E] The labs and figures are cards with eyebrows and controls above the drawing. Their internal text ignores the reader's text size while their lead paragraphs do not, so at 32 px text the composition is broken. Specifics:
   - Every lab is a bordered panel with an "INVESTIGATE · …" eyebrow and an h3 title, with its selects above the drawing. The reference figures carry bold titles ("A saved method keeps its receiver when a name moves.", "Same field values, different objects").
   - Inside labs and figures, labels and inline code are fixed at 9–12 px while the lab's lead paragraph renders at about 32 px. For example, in L1's lead "The names `morning` and `alias` both point to A", the code names are about 9 px inside 32 px prose (`lab1-predict-prompt-1280-32px.png`). The dataclass figure's caption has the same problem with `a is b` / `a == b` (`dataclass-figure-768-32px.png`).
   - In the bound-method figure at 768 px, the names `add_to_morning`, `morning` and `evening` are about 10 px, next to 32 px "↓ refers to a bound method" text arrows and box titles (`bound-method-figure-768-32px.png`).
   - In L3 the gate numbers 1–4 render larger than their fixed-size circles and collide with the ↓ glyph below each circle (`lab3-str-says-bool-768-32px.png`).
   - The L4 `FahrenheitFormatter` label runs outside the lab box at 1280, 768 and 390 for every Fahrenheit state (sweep flag `outside:STRONG FahrenheitFormatter`).

   Fix:
   - Remove the card chrome, eyebrows and titles, and put the lab's question in a lead sentence.
   - Move the controls into one row under each drawing.
   - Size all lab and figure text, inline code and gate numbers in em, relative to the reader text.
   - Let the formatter label wrap, or shorten it to "Fahrenheit".
4. [C] The canonical object model of the topic is never drawn. The lesson's central claims are written in prose and HTML boxes with "→" and "↓" text glyphs, with no drawn reference lines:
   - "the class does not need a separate copy of the function for every log";
   - an instance holds its own attribute dictionary and points to its class;
   - method lookup goes instance → class → bases.

   L1 draws each instance as a box titled "ReadingLog", which reads as if each instance *contained* the class. L2 is three text boxes saying "↓ not here: follow class lookup". Inheritance and MRO (§7) have no picture at all. This is failure mode 15 for exactly the object the lesson promises to teach (outcome 1: "Explain classes, instances, attributes, receivers and bound methods"). See *Diagram gaps* 1–3.

## Diagram and illustration gaps
1. Class object and instances (§1–2, before L1) — currently a table ("Keep the entities distinct") and prose. Proposed drawing, in the names/objects style from Python Basics so the module's picture recurs:
   - names `morning` and `evening` on the left, with drawn arrows to two instance objects A and B, each showing its `__dict__` (`name: 'morning'`, `values → list A []`);
   - from each instance, a dashed "`__class__`" arrow to one class object `ReadingLog` that holds the function objects `__init__`, `add` and `mean`;
   - a later state, after `alias = morning`, adds a third name arrow to A.

   Label once: "solid arrow = refers to; dashed = type/lookup link". Then reuse this exact drawing as the base layer of L1 and L2.
2. Attribute lookup chain and shadowing (§3) — currently L2's text boxes. Proposed drawing, using the same layout as gap 1, with class `SharedLog` holding `values → list C`. Show three states:
   - `a.values.append(18)` follows a highlighted path: A's dict (miss) → dashed `__class__` arrow → class dict (hit) → list C, and C gains 18;
   - `b.values = [99]` adds `values → list D [99]` inside B's dict;
   - `b.values` now stops at B, drawn as a highlighted path ending one level earlier.

   This makes "assignment writes to the instance; lookup may read the class" visible. Replace L2's sentence boxes with this drawing plus its two action buttons.
3. Inheritance and the MRO (§7) — currently code and prose only. Proposed drawing: a vertical chain `CalibratedSensor` → `Sensor` → `object`, with each class box listing its own methods (`__init__`, `correct`, `describe`; `__init__`, `correct`, `describe`; …), and the instance `sensor` with dashed `__class__` to the bottom class. Two traced lookups:
   - `sensor.correct(24)` stops at CalibratedSensor (override), returning 23.5;
   - `super().describe()` starts the search *after* CalibratedSensor and finds `Sensor.describe`, then returns outward to build "Sensor room (offset -0.5)".

   Place it before the `sensor_inheritance.py` code.
4. Bound method object (§2 deeper) — the existing figure is close but uses text arrows and sizes that break at large text. Redraw it with real arrows:
   - `add_to_morning` → a bound-method object with two slots, `__func__` → the `add` function inside the class object (the same class drawing as gap 1) and `__self__` → instance A;
   - `morning` and `evening` arrows both reaching instance B.
5. Composition (§5, L4) — currently report and formatter boxes containing sentences, plus a "↩" glyph. Proposed: draw `report` instance → (drawn arrow labelled `formatter`) → formatter instance, and a call/return lane in the Python-basics frame style: `render(20)` frame → `format(20)` frame → return `"20.0 C"` → return `"Reading: 20.0 C"`. Show the formatter swap as the only arrow that moves.
6. Identity versus equality for dataclasses (§6) — currently two text boxes. Proposed: names `a` and `b` → two Reading objects, each with a `tags` arrow to its own list. Add an equality bracket comparing field by field (`celsius` 20.0 = 20.0 ✓, `tags` [] = [] ✓ → `a == b` True), and a separate identity check (`a is b`: different objects). Second state: after `a.tags.append("reviewed")`, the tags comparison turns ✗.

## Minor findings
1. [C] Green/olive is painted in the labs: feedback panels have a green left rule and green titles ("Follow the lookup, then the operation", "TypeError: …", "4 · Return the finished report"), and the composition return text is `rgb(169,206,178)`. Use neutral charcoal with an amber cue.
2. [B] §4 says "The file-reading lesson taught parsing external text" (`…python.jsx:70`). No file-reading lesson precedes this one: the previous topic is Python Basics, whose `parse_readings` does this. Link that section instead.
3. [B] Repeated boundary disclaimers after every lab and several deeper paragraphs:
   - "Model boundary: these are the fixed methods…";
   - "This model covers plain data attributes…";
   - "Six fixed Python inputs are modelled…";
   - "The fixed formatters use modest exact inputs…";
   - "This is an illustrative correction model, not a calibration procedure…".

   Say once that the labs replay fixed examples, and drop the rest (failure mode 7). The section-1 run note "The examples here were checked with Python 3.11.7" is process language; reword it as "tested with Python 3.11 and 3.12".
4. [B] The table cell "All integer-like scientific scalar types are not automatically accepted" reads as "none are accepted". Write "Not every integer-like scalar type (NumPy, Decimal) is accepted".
5. [D] The §4 checkpoint (`old = log.values` then `add(float('nan'))`) is close to the printed `validated_log.py` output, where the snapshot is unchanged and the NaN rejection is printed, and to L3's NaN state. Consider asking instead about `add(10 ** 400)` after a snapshot taken *before* an accepted add, or about a batch `add_many`.
6. [D] There is no further-learning section; the references are unannotated documentation links. Add two or three annotated alternatives, e.g. the Python tutorial "Classes" chapter §9.3–9.5 for this lesson's §2–3, Raymond Hettinger's "Python's Class Development Toolkit" talk for properties and alternative constructors, and Python Tutor for drawing instances and classes.
7. [A] Specialist depth: `__eq__`/`__hash__` for an ordinary class is mentioned, but `__str__` versus `__repr__` is only named. Class attributes for constants (`unit = "C"`) have no example. Both are optional.

## Verified clean
- The blueprint outcomes, sequence and all five misconceptions are taught. Self as a supplied receiver, instance versus class lists, property/descriptor caveats, frozen not being recursive, and duck typing over inheritance each have code and explanation.
- Every displayed output reproduces under Python 3.12.8:
  - bound `__self__`/`__func__`;
  - class-list shadowing and `__dict__` checks;
  - `float(10**400)` raises OverflowError;
  - the dataclass is unhashable by default, and frozen blocks reassignment but not list mutation;
  - the MRO list;
  - `from_fahrenheit(68)` gives 20.0;
  - the dataset-split assertions.

  Arithmetic checked: (18+24+30)/3 = 24.0; (18+24+30+99)/4 = 42.75; 20 °C = 68 °F; 0 °C + 273.15 = 273.15 K.
- Practice: the dataset-split task is a genuine transfer (a different value type and different invariants), with a hint, a complete solution with output, and a transfer disclosure including the cross-split disjointness limit.
- No lab state throws or prints a non-finite readout. Reset and Undo work in every lab.
- No raw TeX/`_`/`^` in learner text, apart from the intended dunder names in code. No console errors at any layout.

## Corrections

Fixer, 2026-11-27.

Evidence:
- `fix-evidence/`: a results JSON and six screenshots at a 32 px default font.
- `check-oop-fixes.mjs`: checks the numbers and messages added or changed here.
- `scripts/verify-oop-foundations.mjs`: checks every displayed output (now 11 programmes). It passed under Python 3.10.0, 3.11.9 and 3.12.8.

Browser checks used a private build at 1280, 768 and 390 px, with real 16 px and 32 px default fonts. Every figure and lab was swept: each select option, and each button pressed up to four times. Arrow paths were sampled against every text box and every object box except the arrow's own endpoints. The final 32 px sweep found no console errors, no page overflow and no other problems.

New and rewritten files:
- `src/learn/components/lesson-labs/oop-drawing.jsx` and `oop-drawing.css`: a names-and-objects drawing primitive. Boxes are HTML, so their text follows the reader's text size; arrows are drawn in an SVG overlay measured from the boxes. A figure uses a names-left layout and falls back to a names-above column. Only that column shrinks, and only when it still does not fit.
- `oop-foundations-labs.jsx` and `oop-foundations.css`.
- `BoundMethodFigure.jsx`, which no longer imports the shared `python-mechanism-figures.css`.

No shared reader file, `lessons.css` or `LessonElements` was edited. No other topic imports these lab files.

### Material findings
1. **Validation message.**
   - `ReadingLog.add` now raises `TypeError(f"expected int or float, not {type(value).__name__}")`.
   - The displayed output of `validated_log.py` now reads `not bool`, then `not str`.
   - The lab model names each candidate's type. `check-oop-fixes.mjs` compares all six lab messages with Python.
   - The prose after the validation lab now says True and "24" are rejected with messages naming bool and str.
   - The dataset-split solution has no analogous message to mirror.
2. **Prediction prompts.**
   - "Predict before calling" and "Predict the report" are gone.
   - The receiver lab opens on the completed `morning.add(18)`: list A shows [18], and the readout is titled "morning.add supplied object A as self".
   - The composition lab opens on the returned "Reading: 20.0 C".
   - The "Transfer" and "Check a changed case" disclosures inside labs moved into prose after each lab.
   - Frame 0 of each trace is now "Before the call".
   - One prose sentence in the frozen-dataclass deeper section ("Predict all three outputs…") remains. It is an ordinary reading prompt beside a programme, not a lab feature.
3. **Card labs, controls above the drawing, fixed px.**
   - No lab has a border, panel, eyebrow or heading. Each lab's question is a lead sentence in the prose before it.
   - Controls sit in one wrapping row directly under each drawing, followed by one live readout sentence.
   - All lab and figure text, controls and inline code are sized in em.
   - Inline code in readouts was rendering at about 12 px: the bare generic `monospace` family triggers the browser's 13 px monospace default. The lesson's code now uses a named font stack, so it scales. At 768 and 1280 px with 32 px text, labels are 25.6 px and code about 29 px.
   - Gate numbers are now box titles ("check 1 · stops here"), so nothing can collide with an arrow glyph.
   - The formatter label sits in a box whose title wraps. No element leaves its lab at any width or state.
   - Each lab now offers only the controls its question needs:
     - receiver lab: dropped the reading selector; readings follow 18, 24, 30 as results are kept;
     - lookup lab: dropped the mode selector and the code block, because the first figure already shows the per-instance design;
     - validation lab: dropped its reset;
     - composition lab: dropped the input selector.
4. **Object model never drawn.** The drawings below were added. The receiver and lookup labs reuse the first drawing's layout as their base layer.

### Diagram and illustration gaps
1. **Class object and instances.** New `ClassInstanceFigure` in section 2, after `log_instances.py` and before the walkthrough.
   - Names have drawn arrows to instances A and B.
   - Each instance shows a `__class__` link row and its `__dict__`: name, and values with a port arrow to its list.
   - Dashed `__class__` arrows reach one `class ReadingLog` box holding `__init__`, `add` and `mean`.
   - Two states: after `morning.add(24)`, and after `alias = morning; alias.add(30)`, which adds the alias arrow and 30.
   - A key labels solid arrows "refers to" and dashed arrows `__class__`. Two new paragraphs walk through the figure.
   - The receiver lab uses the same drawing plus a call frame (a `self` arrow, a `runs` arrow to `ReadingLog.add`, and the value). Stage by stage it highlights the name, the `__class__` lookup, the frame and the new list cell.
2. **Attribute lookup and shadowing.** The lookup lab is now this drawing, with class `SharedLog` holding `values → list C`.
   - The traced lookup is highlighted in order: the name; the instance `__dict__`, marked "no 'values' key"; the dashed `__class__` link; the class's values row; list C.
   - Assigning `[99]` adds a `values` key and a new list inside that instance (D for b, E for a). The highlighted lookup then stops one level earlier.
   - Controls: name, `append(18)`, `= [99]`, Undo, Reset.
3. **Inheritance and MRO.** New `InheritanceFigure` in section 7, before `sensor_inheritance.py`.
   - The instance holds `name 'room'` and `offset -0.5`, with a dashed `__class__` link to "MRO 1 · class CalibratedSensor".
   - `__bases__` links lead to "MRO 2 · class Sensor" and "MRO 3 · class object". Each class lists its own functions.
   - Two traces: `sensor.correct(24)` stops at MRO 1 and returns 23.5; `sensor.describe()` runs MRO 1's describe, whose super call continues at MRO 2 and builds "Sensor room (offset -0.5)".
   - A paragraph after the figure states the search order.
4. **Bound method.** `BoundMethodRetentionFigure` is redrawn with real arrows on the same class drawing.
   - `add_to_morning` → a bound method object. Its `__func__` → the `add` row of class ReadingLog; its `__self__` → instance A, whose list holds [18].
   - `morning` and `evening` both → instance B, whose list is empty.
   - The text-glyph arrows are gone, and a walkthrough paragraph follows the figure.
5. **Composition.** The composition lab now draws `report` → a Report instance whose `formatter` port arrow reaches the CelsiusFormatter or FahrenheitFormatter instance.
   - Switching the formatter moves only that arrow.
   - Two frame boxes, `render(self, celsius)` and `format(self, celsius)`, show their `self` arrows, a solid call arrow, a dotted return arrow (with a key) and the returned text filling in.
   - The "↩" glyph and the green return text are gone.
6. **Identity versus equality.** `OopRecordDiagram` is redrawn.
   - Names a and b → Reading objects A and B. Each `tags` port → its own list.
   - Two states: "Just created" and "After a.tags.append("reviewed")".
   - A field-by-field comparison sits under the drawing: `a == b` is True, then False; `a is b` is False in both states.

### Minor findings
1. **Green tints.** Removed. Readouts use neutral text with an amber rule, and highlights use a warm white outline. Identities use amber (A), blue (B) and lavender (classes).
2. **"File-reading lesson".** Replaced with a link to the two-file `parse_readings` programme in section 7 of Python Basics.
3. **Repeated disclaimers.**
   - The four lab boundary notes and the sensor "illustrative correction model" sentence were removed.
   - The binding lab's lead says once that the investigations replay the fixed examples and are not an interpreter.
   - The run note now says "tested with Python 3.10, 3.11 and 3.12". The verifier runs above back this.
4. **Table cell.** Now reads "Not every integer-like scalar type (NumPy, Decimal) is accepted."
5. **Section 4 checkpoint.** It now asks about `old = log.values`, then `log.add(30)`, then a rejected `log.add(10 ** 400)`.
   - Answer: old is (18.0, 24.0), current is (18.0, 24.0, 30.0), len is 3, and ValueError is raised before append. `check-oop-fixes.mjs` checks this.
   - No printed output or lab state shows a snapshot taken before an accepted add.
6. **Further learning.** Added an annotated list:
   - the Python tutorial "Classes", sections 9.3–9.5 (anchor checked);
   - Python Tutor;
   - Raymond Hettinger's "Python's Class Development Toolkit" (video title checked).
7. **`__str__`/`__repr__` and class constants.** Added `reading_display.py` to section 4: a Reading with `unit = "C"` and both methods. Its output shows:
   - repr in a list;
   - str in an f-string;
   - `unit` found through the instance although absent from its `__dict__`.

   The verifier checks this output.

### Still open
- At 390 px with a 32 px default font, the column is only about 11 em wide, so the stacked drawings shrink to fit. Labels are 15–24 px against 32 px prose, smallest in the composition and validation labs. Nothing scrolls sideways, and text and arrows were checked in every state. At 768 and 1280 px with 32 px text, labels are 25.6 px.
- Some arrow loops in the right margin cross each other, for example A's dashed `__class__` link passing B's loops in the lookup lab. They never cross text or other boxes, and dash and colour keep the arrow kinds distinguishable.

## Closure

Closure reviewer (original reviewer), 2026-11-27. Verdict: **ACCEPT**. Every material finding and diagram gap is closed, and one new minor item is raised.

What I checked:
- **Build:** a production build on http://localhost:4795. The rendered text has the new figures and messages, so the build is fresh.
- **Profile:** Edge persistent profile with `default_font_size` 32; computed `html` is 32px at 1280, 390 and 768.
- **Sweep:** `sweep.cjs` ran over all `.oop-lab` and `.oop-figure` roots (8 roots) at all three widths. It covered every select option, Back to the first state then Step forward to the last, and every other button pressed up to 3 times. Checks:
  - literal undefined/NaN/null/Infinity;
  - elements outside the root;
  - SVG text overlap;
  - arrow strokes sampled along their length against labels.

  Results: no flags and no console errors. The html-overlap flags in the receiver and composition readouts are inline `<code>` wrapping inside one sentence, which is a false positive I confirmed in the screenshots.
- **Colour and size:** `colors.cjs` finds no green or olive in lesson-owned marks. `fonts.cjs` shows lab and figure text at 23.5–32 px against 23 px prose at 768 px with 32 px text.
- **Examples:** all 12 programs in `oop-foundations-examples.js` (including the new `reading_display.py`) were rerun with Python 3.12.8: 0 mismatches.
- **Comma text:** `find-jsx-comma-text.mjs` on the topic and the oop lab/figure files: no hits.
- **Overflow:** document `scrollWidth` at 390 px is still 493, from the four `LessonTable` wrappers. The page cannot scroll sideways, as before.

Per finding:
- **M1 (validation message): closed.** The output reads `not bool` then `not str`. The lab's `"24" · str` state shows "TypeError: expected int or float, not str".
- **M2 (prediction prompts): closed.** No "Predict" remains in any lab. The receiver lab opens on `morning.add(18)` done, and the composition lab opens on "Reading: 20.0 C". The prose "Predict all three outputs" beside the frozen-dataclass program is an ordinary reading prompt, which is acceptable.
- **M3 (cards, control placement, fixed px): closed.** Labs are inline with controls under the drawing, and code is sized in em. Gate numbers are now box titles, and no element leaves its lab.
- **M4 and gaps 1–6: closed.** Each new drawing uses drawn arrows, labels each part and agrees with its code (`closure-receiver-lab-1280-32px.png`):
  - class/instance with `__dict__` and dashed `__class__` arrows;
  - receiver frame with `self` and `runs` arrows;
  - lookup and shadowing (C, D, E);
  - MRO 1–3 with `__bases__` and traces giving 23.5 and "Sensor room (offset -0.5)";
  - bound method `__func__`/`__self__`;
  - composition frames with call and return arrows;
  - the field-by-field `==` versus `is` record.
- **Minors 1–7: closed.**
  - The "file-reading lesson" now links to Python Basics.
  - The disclaimers are cut to one.
  - The table cell is reworded.
  - The checkpoint answer `(18.0, 24.0, 30.0)` appears only in its solution.
  - Further learning has three annotated entries.
  - `__str__`/`__repr__` and the class constant are added.

Remaining (minor, non-blocking):
1. **New:** the lab and figure code font is JetBrains Mono with ligatures on, so `a == b` renders `==` as one long joined glyph (`closure-record-ligature-768-32px.png`, "a ══ b"). In a beginner module that has just contrasted `=` with `==`, add `font-variant-ligatures: none` to the code rules in `oop-drawing.css` and `oop-foundations.css`.
2. At 390 px with 32 px text, the stacked drawings' labels are 15–24 px. This is recorded by the fixer as a column-width limit.
3. Some long right-margin arrow loops cross each other. Dash style and colour keep them distinct, and none crosses text.

Evidence:
- `closure-receiver-lab-1280-32px.png`, `closure-record-ligature-768-32px.png`;
- scratch in `…/scratchpad/closure/oop/`: `report.json`, `sweep/sweep.json`, screenshots, `colors.json`, `run/`.
