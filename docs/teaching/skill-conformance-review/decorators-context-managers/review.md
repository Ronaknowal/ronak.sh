# Decorators & Context Managers — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/decorators-context-managers, Edge persistent profile with `default_font_size` 32 (computed `html` 32px at all layouts).
- The page has one `figure` (`DecoratorBindingFigure`), one SVG (the context-route lab) and three labs. All were captured at 1280×900, 390×844 and 768×1024 and inspected.
- Lab sweep (`labs.cjs`), every option combination stepped to the end at all three widths:
  - order lab: 2 orders × 3 inputs × 7 steps;
  - context lab: 3 paths × 2 exit results;
  - ExitStack lab: 4 failure choices.

  No console errors, no literal undefined/NaN/null, no SVG text overlaps or out-of-box marks, and no page-level overflow.
- Tables scroll sideways at 390 px: "Choose the boundary" 475/350, "What with does" 646/350, contextlib helpers 723/350, "Checks for a temporary binding" 481/350. At 768 px the helpers table also scrolls (747/691).
- `find-jsx-comma-text.mjs` on the topic, `DecoratorContextLabs.jsx` and `DecoratorContextFigures.jsx`: no hits.
- All 19 programs (`decorator-examples.js`, `decorator-core-examples.js`) were run with Python 3.12.8 `-B`: 0 mismatches.
- Scratch: `…/scratchpad/review/dec/`.

## Material findings
1. [D] Two practice checkpoints are answered by a lab state or a body table:
   - `decorators-context-managers.jsx:106`, "Change TextResource.__exit__ to return True. What disappears from the output, and is the resource still closed?" The context lab's "Body raises ValueError" + "True · suppress body error" state shows exactly this (`context-lab-suppress-state-768-32px.png`): "File: closed · Exception: none active", "True suppresses the error. Continue AFTER with; never resume the interrupted body". The "What with does" table and the following paragraph say the same.
   - `:109`, "A file is opened inside __enter__, then a second setup operation raises… Can you rely on __exit__ to close the file?" The table row reads "If enter itself fails, this manager's exit is not called". The paragraph after it says "If setup partly acquires a resource and then enter raises, setup must clean up that partial acquisition itself". The lab's "Enter raises" path shows the same.

   Fix: move both into a changed context. For example:
   - a manager whose `__exit__` returns `error_type is KeyError`, run with a body that raises `ValueError` and then `KeyError`;
   - a `@contextmanager` that opens two StringIO objects before `yield` where the second constructor raises (which one leaks, and how does `ExitStack.callback` inside the generator fix it?).
2. [E/C] The decorator binding figure (§2, `DecoratorBindingFigure`) loses its key entities at large text (`binding-figure-768-32px.png`).
   - The two names `mean`, the subject of "the public name moves", render at about 10 px. The box titles render at about 32 px, and the arrows are text glyphs ("↓ refers to", "↓ now refers to", "→ enter wrapper → …") rather than drawn lines.
   - The retained reference inside `wrapper` is shown as a nested copy of the original box, labelled "same original mean". Its caption has to explain that it is "not copied source code". A drawn arrow to the one original function object would make that unnecessary.
   - The figure also has a bold title ("The public name moves; the original function stays reachable.") and a subtitle, i.e. card-style chrome.

   Fix: redraw it as one names → objects drawing in the module's reference-figure style.
   - Before: `mean` → function object `mean`.
   - After: `mean` → function object `wrapper`, whose closure cell `function` draws a real arrow to the *same* original function object, which stays where it was.
   - Size names in em, and put the call path `mean([18, 24])` as numbered arrows on the drawing. See also *Diagram gaps* 1.
3. [C] The labs are framed cards with eyebrow banners ("CALL INWARD · RETURN OUTWARD", "ACQUIRE → USE → RELEASE", "REGISTER SUCCESS · UNWIND IN REVERSE") and h2-sized titles. Each has two lead paragraphs, its selects above the drawing, and a long boundary footnote. Their readouts are fixed at about 10 px while the lab text is 32 px: "Observed events: enter → body → exit → after" in the context lab, and "acquire A → acquire B → release A →" in the ExitStack lab.

   In the order lab, the "Current returned value" readout is painted pale green (`rgb(182,211,179)`), outside the charcoal/amber theme. The lab never draws the return path: values change only in the readout, while the nested boxes stay static (`order-lab-end-768-32px.png`).

   Fix:
   - Remove the chrome and keep one lead sentence.
   - Put the controls in one row under the drawing, and size readouts in em.
   - In the order lab, label each wrapper's return edge with its value at the current step (body 8 → double 16 → cap 10) as outward arrows. Paint the current value amber.
4. [C] Two core mechanisms are taught only in code and prose, with no picture. Proposals are in *Diagram gaps* 2–3.
   - The three-layer decorator factory: factory → decorator → wrapper, with the definition-time/call-time split. The blueprint sequence step "Separate factory configuration, decoration time and call time" and the misconception "Decoration time is different from later call time" have no picture.
   - The generator-based context manager suspended at its single `yield` while the with-body runs (§6). This is the bridge from the previous lesson's generator frame, and the outcome "Explain exactly-once contextmanager yield" depends on it.

## Diagram and illustration gaps
1. Closure cell (§2, "Translate the @ syntax") — currently prose ("This retained surrounding state is a closure"). Proposed: fold it into the redrawn binding figure (finding 2) by drawing the wrapper function object with a small `__closure__` cell labelled `function`, and an arrow from that cell to the original function object. Add a third, faded state showing that the `logged` call frame has finished while the cell keeps the original alive.
2. Decorator factory and the two times (§3, `tagged`) — code only. Proposed drawing with two bands:
   - **Definition time:** `tagged("inner")` returns `decorate₁` (closure: `label="inner"`); `decorate₁(report)` returns `wrapper₁` (closure: `label`, `function → report`). Then `tagged("outer")` → `decorate₂` → `wrapper₂` (closure: `function → wrapper₁`). Finally the name `report` is rebound to `wrapper₂`, with application drawn bottom-up.
   - **Call time:** `report()` enters `wrapper₂` → `wrapper₁` → body and returns outward, with the printed lines tagged on the arrows in output order.

   Reuse the nested-box layout of the order lab so the two pictures correspond.
3. `@contextmanager` as a suspended generator (§6) — prose. Proposed: the two-lane layout from the iterators lesson's generator frame.
   - **Left lane, the `with` statement:** `__enter__` → body → `__exit__`.
   - **Right lane, the generator `text_resource`:** its code with a ▶ marker.
   - `__enter__` sends `next()` across; the generator runs "acquire", stops at `yield file`, and `file` comes back as the `as` target.
   - The body runs on the left while the right lane shows SUSPENDED at `yield`.
   - `__exit__` resumes the generator: `next()` on success, or `throw(ValueError)` at the yield line on failure. The `finally` region runs "release".
   - A footnote state shows a second `yield` raising RuntimeError ("generator didn't stop").
4. Plugin registration (§3, `register`) — code only. Small drawing: a `handlers` dict with key `"celsius"` and an arrow to the function object, and the name `convert_celsius` with an arrow to the *same* object (`is` True). It contrasts with the binding figure, where the name moved to a wrapper. Minor.
5. LRU cache state (§4) — code and `cache_info()` output. Small drawing: a cache table with keys and results, and two calls `fahrenheit(20)`: the first is a miss (body runs, entry added), the second is a hit (arrow from the table back to the caller, body greyed). Show `maxsize=4` as four slots, with eviction of the least-recent entry when a fifth key arrives. Minor.

## Minor findings
1. [B] "checked with Python 3.12.14" is process language and conflicts with the 3.11.7 stated in Python Basics and OOP. Use one tested-range statement for the module.
2. [B] Repeated model disclaimers in each lab footer:
   - "Two synchronous result wrappers with no errors or side effects…";
   - "Nodes name operations on the selected route… Spacing does not measure time";
   - "Cleanup itself succeeds in this model…";
   - "A stack here means last entered, first exited… No suppression or failing cleanup callbacks are modeled".

   State the fixed-model boundary once.
3. [B] The ExitStack lab is titled "What closes if the third acquisition fails?", but its next sentence asks the learner to "Trigger failure while acquiring B". Make them agree, e.g. "Choose which acquisition fails". At the final step the stack drawing is empty ("No registered actions remain"), so the end state no longer shows what was released. Keep released actions drawn, crossed out in order.
4. [D] Checkpoint `:99` (initial `units = None`): the success-criteria table above the solution already lists "limit = None; temporarily 10 → limit present, None", and the hint names the sentinel. Acceptable, but the transfer would be stronger with a different key policy, e.g. a key whose original value is a mutable list the body mutates (which the shallow restore does *not* undo).
5. [E] Four tables scroll sideways at 390 px, and the contextlib helpers table also scrolls at 768 px with 32 px text. Consider stacked rows at narrow widths.
6. [A] Specialist depth worth a sentence each:
   - decorating methods, where the wrapper receives `self` through `*args`, works because functions are descriptors, which ties back to OOP's bound methods;
   - `functools.cache`;
   - class decorators (`@dataclass` was met in OOP);
   - `contextlib.ContextDecorator` / `@contextmanager` managers usable as decorators.

## Verified clean
- Blueprint outcomes and all nine misconceptions are addressed:
  - `@` translated to application;
  - noncommuting order shown with input 3 agreeing and inputs 8 and 12 differing;
  - `wraps` metadata limits;
  - generator timing;
  - truthy exit suppression continuing after `with`;
  - failed enter skipping exit;
  - exactly-once yield;
  - shallow single-threaded temporary rebinding.
- Every displayed output reproduces under Python 3.12.8. Values checked:
  - cap/double table 3→6/6, 8→10/16, 12→10/20;
  - fake-clock 0.250 s;
  - `CacheInfo(hits=1, misses=1, maxsize=4, currsize=1)`;
  - ExitStack release order B, A;
  - the temporary_value nested and absent-key output;
  - counted `36 1 report`.
- Claims checked against the language: wraps sets `__wrapped__`; failed `__enter__` skips `__exit__`; the multi-manager `with` is equivalent to nesting; contextmanager re-raise semantics; lru_cache needs hashable arguments.
- The context-route SVG lab is a real drawing: route nodes with drawn edges, the current node outlined, and file/exception state readouts. Every path/exit combination renders inside its box at all widths.
- The independent practice (temporary_value) is genuine transfer with a hint, criteria table and reasoned solution. The counted-decorator transfer has its own hint and solution.
- Further learning is present and annotated (Hjelle PyCon tutorial, Beazley, contextlib docs). No raw TeX/`_`/`^`, no page overflow and no console errors.

## Corrections

Fixer, 2026-11-27 (mode: improve, scoped to this record).

Evidence:
- `fix-evidence/browser-results.json` from `browser-check.cjs`, and eight screenshots.
- `fix-evidence/check-results.json` from `check-decorator-fixes.mjs`. Every displayed programme (14, three of them new) reproduces its output under Python 3.10.0, 3.11.9 and 3.12.8. The script also checks every number and trace the new drawings show against Python.
- `scripts/verify-programming-batch-two.mjs` (25 examples) and `scripts/verify-iteration-decorators.mjs` pass. `find-jsx-comma-text.mjs` finds nothing in the changed `.jsx` files.

Browser checks ran on a private production build in Edge:
- with a real 32 px default font at 1280, 768 and 390 px;
- with the default font at 1280 and 390 px.

At each layout the check opened every figure state, every select combination and every step of every lab (117 states). For each state it tested:
- every arrow's path against every box, name and arrow label other than its own two ends;
- labels against each other, and text against the drawing's edges;
- sideways scrolling of drawings and tables, and page overflow;
- literal undefined/NaN/null/Infinity, raw TeX, and console errors.

The final run found nothing. A leak scan compared the body before section 8, and the text of every reachable lab state, with 13 answer and setup phrases from the new checkpoints; none matched. The practice disclosures were opened in the rendered page and read. I looked at the captures at all three widths.

New topic-owned files:
- `decorator-drawing.jsx` and `.css`: the lesson's own names-and-objects primitive. Boxes, rows and arrow labels are HTML in em, so text follows the reader's font. Arrows are SVG measured from the boxes. Each drawing offers wide and stacked layouts and shrinks only if the narrowest still does not fit, counting arrow labels.
- `decorator-context.css`: figure, control and readout styles, and `StackTable`'s narrow layout.

The topic no longer imports the shared `python-mechanism-figures.css`, `iteration-decorators.css`, `Investigation` or `Stepper`. No shared file was edited.

### Material findings
1. **Practice answered by a lab state or table.** Both checkpoints were replaced by tasks no lab state reaches; the context lab only offers `__exit__` returning True or False.
   - The suppression checkpoint is now `ConfigSection`, whose `__exit__` returns `error_type is KeyError`. One block reads a missing `config["port"]`, which is suppressed and continues after the with statement. The other runs `int("fast")`: the ValueError propagates, end still prints, and the outer handler catches it. The solution runs this as a programme (`selectiveExit`). It also explains None, subclasses, and why `issubclass(None, KeyError)` raises TypeError (checked).
   - The failed-setup checkpoint is now `pair_unsafe`: a `@contextmanager` that opens two sources before its try/yield, where the second open raises. The first source stays open (`first closed: False`). The rewrite `pair_safe` registers each close with `ExitStack.callback`, which gives `first closed: True`. The solution runs both (`pairSources`).
2. **Binding figure.** It was rebuilt as a names-and-objects drawing with drawn arrows and three states, opening after decoration:
   - Before: `mean` → the original function object.
   - After: `mean` → `function wrapper`, which shows `__name__ 'mean'` copied by wraps. Its row `closure cell: function` has an arrow to the same original object, which does not move. A muted, finished `frame logged(function)` also points to it.
   - During `mean([18, 24])`: amber call arrows run through the name and the cell, and a dotted return arrow is labelled "③ 21.0". Numbered rows give enter, leave (finally) and return 21.0 in output order.

   Names and labels are in em: 25.6 px against 32 px prose at 768 and 1280 px. The card title and caption are gone. A lead sentence comes before the figure and two walkthrough paragraphs follow it.
3. **Lab chrome, readouts, order lab return path.** All three labs are plain sections:
   - no frame, eyebrow or heading;
   - one lead sentence before each, and the follow-up in prose after it;
   - controls in one wrapping row under the drawing;
   - one live readout sentence in em, with an amber rule.

   Each lab opens on its finished state, and "Replay from the start" replays it. The order lab is now a call chain: caller → outer wrapper → inner wrapper → original. Call arrows go down, and dotted return arrows loop back up labelled with each value: 8 → 16 → 10 for cap outside. The newest label and the "Current returned value" are amber; the pale green is gone. The context lab's SVG route map became the same HTML/arrow drawing, with taken, exception and skipped routes drawn. The fixed-px "Observed events" readout is gone.
4. **Missing core pictures.** Both were drawn; see diagram gaps 2 and 3.

### Diagram and illustration gaps
1. **Closure cell.** Folded into the binding figure: the cell row with its arrow, and the finished logged frame. The prose names the cell as the closure.
2. **Decorator factory.** New `DecoratorFactoryFigure` after the `tagged` programme, before its walkthrough. It has two states.
   - Definition time: ① `tagged('outer')` and ② `tagged('inner')` make decorate objects (dashed, no longer referenced). ③ def makes the original. ④ the inner decorate makes wrapper 'inner', whose function cell → the original. ⑤ the outer decorate makes wrapper 'outer', whose cell → wrapper 'inner'. The name `report` → wrapper 'outer'.
   - The proposal had `tagged("inner")` evaluated first. Python evaluates decorator expressions top-down and applies them bottom-up (checked), so the figure and prose follow that order.
   - Call time: the order lab's chain layout, with the printed lines ①–⑥ in output order and returns labelled 21.
3. **`@contextmanager` as a suspended generator.** New `GeneratorManagerFigure` in section 6, after the programme. It draws two lanes: the with statement (`__enter__`, body, `__exit__`) and the generator's code, with the running lines highlighted.
   - Steps: `next()` runs setup; `yield file` hands back the file; the body runs while the generator is "suspended at yield" (the opening state); `__exit__` resumes it; then the outcome.
   - Cases: the body succeeds; the body raises ValueError (`throw()` at the yield line, finally runs, the error propagates); and a generator that yields twice (RuntimeError "generator didn't stop", and the file stays open).
   - The check script verifies each case's printed lines, exception and closed state against `contextmanager`. Three walkthrough paragraphs follow.
4. **Plugin registration.** New `RegistryFigure`: `handlers` → dict, whose `'celsius'` key → function `convert_celsius`, and the name `convert_celsius` → the same object. The prose contrasts it with the binding figure.
5. **LRU cache.** New `CacheFigure`: caller → `lru_cache wrapper · maxsize=4` → original, with four slots (newest first) and hit/miss counters.
   - States: first `fahrenheit(20)` (miss), second (hit; the body and its arrows are greyed), then 0, 10 and 30 (full), then 40, which evicts 20 (struck through).
   - Counters and values were checked against `lru_cache`, including that 20 then recomputes.

### Minor findings
1. The run note now reads "tested with Python 3.10, 3.11 and 3.12", which the check script backs. This matches the OOP lesson.
2. The four lab footers were removed. One sentence in section 1 says the drawings and investigations replay the fixed examples and are not an interpreter.
3. The ExitStack lab's lead now reads "Choose which of three acquisitions fails"; the select is "Acquisition that fails". Released exits stay drawn, struck through, marked "ran 1st" / "ran 2nd", with dotted arrows to the closed resources.
4. The units = None checkpoint was replaced by a shallow-restore task. A body appends to `settings["skip"]` inside `temporary_value(settings, "units", "F")`, and the append persists. A temporary `skip` list is mutated and then discarded. The solution programme (`restoreShallow`) shows `['header', 'footer']` both times. The solution sentence that hinted at this ("not the objects referenced by other values") was removed from the investigation solution.
5. All five tables are now `StackTable`. Below a 34 em container they stack as label/value rows. No table scrolls at any tested layout.
6. Added one sentence each, all run in the check script:
   - decorated methods receive `self` through `*args`, because the stored function binds on lookup (linked to OOP);
   - `functools.cache` is the unbounded cache;
   - class decorators: `@dataclass` returns the same class;
   - `@contextmanager` managers also work as decorators (`ContextDecorator`).

Also fixed: two prose paragraphs with an unbreakable token (`contextlib.contextmanager`, `RuntimeError("generator didn't stop")`) caused 53 px of page overflow at 390 px with 32 px text. Both were reworded.

### Still open
- At 390 px with a 32 px default font the column is about 11 em. Stacked drawings shrink to fit, so labels are 15–18.5 px against 32 px prose. Nothing scrolls, and no text or arrow collides in any state. At 768 and 1280 px with 32 px text, labels are 23–25.6 px.
- In the generator figure's two-column layout (wide screens), the arrows carry no text labels: a label at the midpoint of a diagonal curve sat on the line. The rows say "calls next()", "calls throw()" and "hands back file" instead. The stacked layout keeps short labels beside the loops.

### Follow-up after closure (2026-11-27)
1. **Order lab, caller row overrun.** Row keys and values in every drawing now have `min-width: 0; overflow-wrap: anywhere` (`decorator-drawing.css`). In the narrow box layout, a long value such as `double_outside(12)` now wraps inside its box, and the return arrowhead lands on the box edge again.
2. **Generator figure, `__exit__(…)` row overrun.** The row now reads "calls throw()"; the walkthrough already names the ValueError passed to `throw()`. The same wrapping rule applies to this row as well.

**New check.** `browser-check.cjs` now tests every text fragment in every figure and lab against the border of its own box (the reviewer's `boxedge` logic). It also tests every port dot against its box.

**Result.** The check ran on a rebuilt private build at 1280, 768 and 390 px with a 32 px default font, and at 1280 and 390 px with the default font. It covered 117 states at each layout, including both orders × three inputs × seven steps, and all three generator cases × every step. It found 0 problems, 0 leaks and no console errors (`fix-evidence/browser-results.json`, replaced). `ledger-row-proposal.json` was regenerated with new file hashes; it is still revision 3.

### Follow-up after the closure recheck (2026-11-27)
The `overflow-wrap: anywhere` rule from the previous follow-up split short words mid-word. It was replaced as follows (`decorator-drawing.css`):
- **Keys:** row keys never break (`flex: none; white-space: nowrap; overflow-wrap: normal`), so the key column takes its content width.
- **Values:** row values use `overflow-wrap: break-word`. They wrap at spaces and break inside a word only when the word cannot fit on a line alone.
- **Box limit:** the stack/chain box limit is now 19em, up from 15em. `double_outside(12)`, `__enter__()` and `__exit__(…)` each fit on one line.
- **Other rules:** the remaining `anywhere` rules (box titles, readouts, figure code, table cells, buttons) also became `break-word`.

Two readout notes had a single token too wide for the 390 px readout line. Both were reworded:
- the order lab's opening note, from `cap(double(reading))` to "the cap wrapper, which wraps the double wrapper around reading";
- the generator's second-yield note, to "RuntimeError with the message ‘generator didn't stop’".

**New checks.** `browser-check.cjs` now also runs, over every text node in each figure and lab:
- the reviewer's word-break scan: no token of two or more characters may span two lines;
- an arrow-through-text scan: arrow paths are sampled against every visible text fragment's line boxes. Text hidden with `visibility: hidden`, such as the wrapper in the binding figure's "Before" state, is skipped.

**Result.** The checks ran on a rebuilt private build at 1280, 768 and 390 px with a 32 px default font, and at 1280 and 390 px with the default font. Each layout covered 117 states. Box edge, word break, arrow through text and the earlier tests all report 0, with no leaks and no console errors (`fix-evidence/browser-results.json`, replaced). `check-decorator-fixes.mjs` still passes, and `ledger-row-proposal.json` was regenerated (still revision 3).

**Cost of the wider boxes.** At 390 px with 32 px text the stacked drawings now shrink further: drawing text is 13–18.5 px, down from 15–18.5 px. Text is unchanged at 768 and 1280 px (23–25.6 px).

## Closure

Closure reviewer (original reviewer), 2026-11-27. Verdict: **not yet closed**. Two rendering defects remain, both text running across a box border. Everything else is closed.

What I checked:
- **Build:** a production build on http://localhost:4795. The new drawings and checkpoints render, so the build is fresh.
- **Profile:** Edge persistent profile with `default_font_size` 32; computed `html` is 32px at 1280, 390 and 768.
- **Capture:** every figure and lab.
- **State sweep (`sweep.cjs`), at all three widths:**
  - roots: the 3 `.dcl-lab` labs plus 4 `.dcl-figure`s with buttons;
  - every select combination, walked Back to the first state and Step forward to the last, with every other button pressed;
  - checked for literal undefined/NaN/null/Infinity, elements outside the root, SVG text overlap, and SVG-label strokes.
- **HTML boxes:** these drawings are HTML boxes with an SVG arrow layer, so two further checks ran over the same states.
  - `arrowtext.cjs` samples every arrow path against every HTML text fragment.
  - `boxedge.cjs` tests every text fragment against the border of its own box.
- **Colour and size:** `colors.cjs` finds no green or olive. `fonts.cjs` shows lab and figure text at 23.5–32 px against 23 px prose at 768 px with 32 px text.
- **Programs:** all 14 programs in `decorator-examples.js` were rerun with Python 3.12.8: 0 mismatches.
- **Comma text:** `find-jsx-comma-text.mjs` on the topic, `DecoratorContextLabs.jsx` and `DecoratorContextFigures.jsx`: no hits.
- **Leak scan:** the new checkpoint phrases ("ConfigSection", "error_type is KeyError", "pair_unsafe", "pair_safe", "first closed", the `skip`/"footer" task) occur only inside their own prompts and solutions. No lab state offers anything but True/False exits.
- **Ligatures:** lab and figure text contains no ligature-prone sequence. Only the shared `pre` code blocks and one prose `**kwargs` render JetBrains Mono with ligatures on, as on every topic; that is the shared component.

**Disputed proposal (factory order).** The fixer is right. I ran a `tagged` that prints in both the factory and the decorator. Python 3.12.8 prints `factory outer`, `factory inner`, `apply inner`, `apply outer`: decorator expressions are evaluated top to bottom and applied bottom up. My gap-2 proposal listed `tagged("inner")` first, which was wrong. The figure's numbering — ① `tagged('outer')`, ② `tagged('inner')`, ③ def, ④ inner wrapper, ⑤ outer wrapper — follows Python (`closure-factory-figure-768-32px.png`).

Per finding:
- **M1 (practice reachable by lab or table): closed.** There are two new tasks: the `ConfigSection` selective exit, and the `pair_unsafe`/`pair_safe` partial setup. Their solutions are programs whose output matches.
- **M2 (binding figure): closed.** The figure is a names/objects drawing with real arrows. It shows the wrapper's `__name__` 'mean' copied by `wraps` and a closure-cell arrow to the unmoved original. The finished `logged` frame is greyed, and the call path is numbered.
- **M3 (chrome, readouts, return path): closed**, apart from remaining defect 1. The labs are inline, controls sit under the drawings, readouts are in em, and the order lab draws dotted return arrows labelled 8 → 16 → 10.
- **M4 and gaps 1–5: closed**, apart from remaining defect 2:
  - the closure cell;
  - the factory with definition time and call time;
  - the generator-manager lanes, including the second-yield case;
  - the registry, where `handlers['celsius']` and `convert_celsius` reach one object;
  - the LRU cache slots with hit/miss and eviction of 20.
- **Minors 1–6: closed.** The version note and single disclaimer are done. The ExitStack lead and struck-through released exits are fixed. There is a new shallow-restore task. The tables now stack as `StackTable` and none scrolls. The extra sentences on methods, `cache`, class decorators and `ContextDecorator` are added.

Remaining defects (both material, as text with a border or arrow running through it; small fixes):
1. **Order lab, "double outside cap": the caller row overruns its box at every width.** The value cell `double_outside(N)` runs past the caller box's right border. It overruns by 18 px for input 12 at 1280 and 768 (12 px at 390), and by 2 px for inputs 3 and 8. The dotted return arrowhead lands on its closing ")" (`closure-order-lab-caller-overrun-768-32px.png`; `boxedge.json`, `arrowtext.json`). "cap outside double" fits.
   - Fix: let the value cell wrap (`min-width: 0; overflow-wrap: anywhere`) or widen the caller box. Alternatively, show the call as `reading(12)`, which is what the original lab showed and is shorter. Then re-run a box-edge check over both orders and all three inputs.
2. **Generator-manager figure, case "Body raises ValueError": the `__exit__(…)` row overruns the with-statement box at every width.** Its value "calls throw(error)" crosses the right border by 18 px at 1280 and 768 and by 10–12 px at 390. The border line runs through "calls" and "error)", and the port dot sits outside the box (`closure-generator-exit-row-overrun-390-32px.png`).
   - Fix: the same wrapping rule for the row value cell, or shorter text, e.g. "throw()" with the error named in the walkthrough. Check all three cases and every step.

Remaining (minor, non-blocking):
- At 390 px with 32 px text, the stacked drawings' labels are 15–18.5 px. The fixer recorded this as a column-width limit.
- The shared `CodeBlock` ligature setting, noted above.

Evidence:
- `closure-order-lab-caller-overrun-768-32px.png`, `closure-generator-exit-row-overrun-390-32px.png`, `closure-factory-figure-768-32px.png`;
- scratch in `…/scratchpad/closure/dec/`: `sweep/`, `arrow/arrowtext.json`, `boxedge/boxedge.json`, `colors.json`, `run/`, plus `../order.py` for the decorator evaluation order.

### Closure recheck, 2026-11-27

Verdict: **not yet closed.** Both overruns are fixed, but the fix introduced a regression across the lesson's drawings.

What I ran, on the fresh build at 1280, 390 and 768 px with the real 32 px profile:
- `boxedge.cjs` and `arrowtext.cjs` over every root and state:
  - both orders × inputs 3, 8 and 12 × every step of the order lab;
  - all three generator-manager cases × every step;
  - every other figure state and lab step.
- Result: no text crosses its box border, and no arrow runs through any label. The two defects in the earlier Closure section are closed: the caller row now stays inside its box, and the generator row reads "calls throw()" inside its box.

**New material regression: words broken mid-word.**

The rule `.dcd-row__key, .dcd-row__value { min-width: 0; overflow-wrap: anywhere; }` (`decorator-drawing.css:75`) lets *every* row key and value break between any two characters. The boxes are narrow (`max-width: 15em` in the stack/chain layouts, `decorator-drawing.css:71`), so short single words split across two lines in almost every drawing.

A new scan, `wordbreak.cjs`, flags any whitespace-free token whose letters sit on more than one line, over every state. It found these at 1280, 768 and 390 unless noted:
- binding figure: `__nam|e__`, `bo|dy` (`recheck-binding-midword-1280-32px.png`);
- order lab: `call|s`, `retur|ns`, `double_outside(1|2)`, also for inputs 3 and 8, and `min(result,|10)` (`recheck-order-lab-midword-768-32px.png`);
- registry figure: `body`;
- cache figure: `calls`, `miss`, `prints`, `returns`;
- context lab: `ValueError`, `returns`;
- generator-manager figure: `__enter_|_()`, `__exit__(…)`, `bod|y`, `outcome` (`recheck-generator-exit-midword-390-32px.png`);
- ExitStack lab: `state`.

The readout sentences break `cap(double(reading)).` and `RuntimeError("generator…` only at 390 px. Those are long code tokens in a narrow column, and acceptable.

This is failure mode 9: a label "breaks mid-word". The keys are what the reader uses to name each part of the drawing.

Required fix:
- **Keys:** make the row keys unbreakable (`white-space: nowrap; overflow-wrap: normal`) and size the key column to its content.
- **Values:** let a value wrap only at ordinary break opportunities: `overflow-wrap: break-word`, not `anywhere`, so a single token breaks only if it cannot fit on a line alone.
- **Box width:** widen the stack/chain box limit (for example `max-width: 19em` like `.dcd-box--wrap`), or shorten the longest values, so that `double_outside(12)`, `__enter__()` and `__exit__(…)` fit on one line. Showing `reading(12)` is still an option for the caller row.
- **Re-run:** `boxedge.cjs`, `arrowtext.cjs` and `wordbreak.cjs` over all states at the three widths. All three must come back clean, because widening boxes can bring the overruns back.

Evidence:
- `recheck-binding-midword-1280-32px.png`, `recheck-order-lab-midword-768-32px.png`, `recheck-generator-exit-midword-390-32px.png`;
- scratch in `…/scratchpad/closure/dec/`: `recheck-boxedge/`, `recheck-arrow/`, `wordbreak/wordbreak.json`, `recheck-*.png`;
- scripts in `…/scratchpad/closure/`: `wordbreak.cjs`, `dec-shots.cjs`.

### Closure recheck 2, 2026-11-27

Verdict: **ACCEPT.**

Re-ran on the fresh build at 1280, 390 and 768 px with the real 32 px profile, over every root and state: all three order-lab steppers for both orders × inputs 3, 8 and 12, all three generator cases × every step, and every figure state.
- `boxedge.cjs`: no text crosses its box border.
- `arrowtext.cjs`: no arrow stroke runs through any label.
- `wordbreak.cjs`: no word is broken across lines.

**Narrow floor (`minfont.cjs`, minimum rendered text size per drawing over all states):**
- 390 px: 12.3–16.5 px, and nothing is below 12 px. The smallest is the generator figure's title, "with text_resource(…) as file:", at 12.3 px.
- 768 and 1280 px: 23.0 px everywhere.

**Visual check:** the wrapped rows read whole at 390 and 768 px:
- the caller row reads "calls double_outside(12)";
- the generator figure's `__enter__()`, body and `__exit__(…)` rows each sit on one line, with "calls throw()" inside the box.

Remaining (minor, non-blocking): the 12.3–18.5 px labels at 390 px with 32 px text, the column-width limit already recorded, and the shared `CodeBlock` ligature note from the Closure section.

Evidence: scratch in `…/scratchpad/closure/dec/`: `r2.txt`, `r2-boxedge/`, `r2-arrow/`, `r2-wordbreak/`, `r2-minfont/minfont.json`, `r2top-recheck-*.png`.
