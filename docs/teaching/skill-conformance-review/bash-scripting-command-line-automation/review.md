# Bash Scripting & Command-Line Automation — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

The teaching text is careful and correct. Every programme reproduces its printed output, and the independent task is well specified. The gaps are against the current skill's drawing, lab and leak rules: the lesson's three mechanisms (argv construction, descriptors and pipes, process boundaries) are never drawn as objects. Its two "figures" are formatted text inside lab cards.

Evidence: rendered page at http://localhost:4795/learn/topic/bash-scripting-command-line-automation.
- **Captures:** Edge persistent profile with `default_font_size` 32; computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. The page has **no SVG**. Its two `<figure>`s (`BashArgumentPicture`, `BashPipelinePicture`) sit inside two of the three `MechanismLab` cards; all three labs were captured at each width and inspected.
- **Lab sweep (390 px):** every select option combination, the pipefail checkbox on and off, and every stepper position to the end (argument lab 6 combinations × 4 steps; status lab 8 states; publication lab 2 outcomes × 4 steps). No `undefined`/`null`/`NaN`/`Infinity` in lab text, nothing outside a lab box, no page overflow, no console errors.
- **Code:** all five complete scripts, the report project (`report.py`, `run-report.sh`, three fixtures) and the practice solution `collect-reports.sh` were run in WSL Ubuntu Bash. All five expected-stdout blocks match exactly. Report job statuses: success 0, invalid input 4 with the old report kept, empty input count 0 / mean null, missing argument 2, missing input 2, directory destination 2. The collector gives the printed array. Reversed order reverses it. No inputs gives 2; `count: true`, `count 0/mean 0` and `count 2/mean null` give 4 with the old collection unchanged; a path with a space is preserved.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `BashWorkflowLabs.jsx` and `BashFigures.jsx`: no findings.
- **Scratch:** `scratchpad/review/sys4/` (`runbash.mjs`, `sweep.cjs`, `bash/`).

Shared observation (not counted here): the shared Investigation component's card frame, banner heading and fixed-px field text are being fixed centrally. This lesson does not use that component. Its labs use `MechanismLab` (`MechanismLab.jsx` plus `workflow-labs.css`), which has its own card and topic-owned styling. Those are recorded below.

## Material findings
1. [C] The basic objects are never drawn (failure modes 3 and 15).
   - **Argument vector.** §1 says the shell "builds those arguments before launching the command" and the program "receives arguments, not your original source-code quotes". That translation, from source text through expansion and splitting/globbing to a numbered argv handed to a new process, is the lesson's central object. Its only picture is `BashArgumentPicture` (`arguments-lab-opening-1280.png`), which is stacked text: a "Written command" line, a "One stored string" box, a sentence with a text "↓", then a list.
   - **Pipeline.** `BashPipelinePicture` (`status-lab-1280.png`) is two text boxes joined by the glyphs "→ → →". No descriptors are drawn, so stdout, stderr and stdin are never seen as numbered channels. stderr is absent, even though §4's table is about routing `2>` and `2>&1`.
   - **Process boundaries.** §3 (exported variable copied into a child; `$(...)` and `( )` subshells cannot change the parent) and §5 (the piped `while` loop runs in a subshell, so the counter stays 0) are prose only.
   - **Publication.** §6's staging-and-rename picture is three text panels ("Staging file / Public destination / Command status") with words such as "absent" and "previous complete report" (`publication-lab-390.png`).

   See diagram gaps 1–4.
2. [C] The argument lab's opening state hides the result (playable immediately; no reveal gate). It opens at "Step 1 of 4". The receiver area says "Advance to expansion to reveal the words", so the learner must click "Next step" twice before seeing any received argument (`BashFigures.jsx:9`). The publication lab also opens on step 1 of 4, with nothing yet produced. Fix:
   - Open the argument lab on its completed state: one received argument for the quoted space fixture. Keep the stepper as an optional replay of the intermediate stages.
   - Open the publication lab with the failure outcome already traced, so the kept old report is visible at once.
3. [C] Lab chrome, control order and green/olive styling (failure modes 1 and 4; theme rule). All three labs are bordered `wc-lab` cards with their own `<h3>` titles ("Where does one argument end?", "Data can arrive even when a producer fails", "Which version can a reader see?").
   - **Control order.** The controls sit above the visual they change: two selects and the stepper above the argument picture; two selects and a checkbox above the pipeline picture.
   - **Explanation inside the box.** Each lab ends with a "Bounded model…/Transfer:" paragraph inside the card.
   - **Status lab answers itself.** Its transfer question is answered in the same sentence: "Transfer: if both commands fail, why is the result 2 rather than 4? pipefail selects the rightmost failure…".
   - **Green/olive styling.** `workflow-labs.css` gives the card `#101410`, buttons and selects `#22291f` with an olive `#5c634a` border, a feedback bar with border `#afbf80` on `#1c2319`, and timeline rules `#69754e`. `workflow-figures.css` uses green values (`#b7d5ac`, `#b2cca5`, `#aeb9a6`).

   Fix:
   - remove the card, title and in-box model paragraph; put the question in the lead sentence and the "bounded model" note in prose after the figure;
   - move each control row under its drawing;
   - recolour to the charcoal/amber palette, keeping identity colours for stdout/stderr and for the two processes.
4. [E] Figure labels do not grow with text size (failure mode 9). At 768 px with 32 px default text, lab prose and controls are 32 px, but `workflow-figures.css` fixes the figure text at 12–14 px. Affected: "Written command", the argument values, "argument 1", "Producer exits", "Parent chooses pipeline status" and the captions. The stepper buttons are 14 px. These received strings and exit codes are the entities each figure is about, and at large text they are less than half the size of the prose. Use rem/em sizes.
5. [D] Three checks are answered on the page before they are asked (failure mode 16).
   - **Dash checkpoint (`…automation.jsx:74`).** "A path starts with a dash. Does quoting alone guarantee…?" The quoting table directly above it has the row `-- | … | Protect a following filename beginning with a dash`. The argument lab note (`BashWorkflowLabs.jsx:25`) says "Quoting prevents splitting/globbing, but a leading dash can still be interpreted as a command option."
   - **Export checkpoint (`:98`).** "Does adding export to the counter fix the process boundary?" §3's scope example already says "The child changes its own environment copy; that does not reassign the parent's variable", and §5's files example explains the piped-loop subshell.
   - **Practice checkpoint (`:139`).** "One input has count 0 and mean 0. Another has count 2 and mean null. Should either be accepted? …" It restates the task's own specification at `:132`: "mean null exactly when count is zero… Publish nothing if any input fails".

   Fix:
   - Ask the dash question with a command the table does not cover. Example: `rm "$f"` where f is `-rf`, or a tool that does not support `--`; what does it receive and how do you protect it?
   - Replace the export checkpoint with one where the learner must restructure: `find … | while read` counting matches, with the result needed in the parent.
   - Replace the practice checkpoint with a case the spec does not name. Examples: a report whose count is 2.0 (a JSON float), or a duplicated input path.

## Diagram and illustration gaps
1. **Command line → argv (§1–§2, material).** Proposed drawing beside §1's "the shell… builds those arguments" paragraph, reused as the argument lab's picture:
   - left, the source line `show_args $value` with its characters;
   - centre, the shell's stages drawn as a short pipeline: parameter expansion, then field splitting at IFS (cut marks drawn between characters), then globbing (pattern matched against a drawn directory listing `a.csv`, `run alpha.csv`);
   - right, the new process's argv drawn as numbered cells: `argv[0]=show_args`, `argv[1]="run"`, `argv[2]="alpha.csv"`.

   Quoted and unquoted are two rows on the same layout, so the only change is the cut marks. The empty-string case shows a zero-cell argv against one empty cell.
2. **Descriptors, pipes and redirection (§4, material).** Proposed: each process drawn as a box with numbered descriptor ports 0, 1 and 2, with stdout and stderr each in one colour throughout.
   - `producer | consumer`: producer's 1 is wired through a drawn pipe to consumer's 0; both 2s go to the terminal.
   - `> result.txt`: port 1 is wired to a file, drawn truncated to empty before the producer runs.
   - `> all.txt 2>&1` against `2>&1 > all.txt`: two small panels showing the descriptor table after each redirection, read left to right. This is the canonical picture of why order matters.

   The status channel is drawn as a separate small arrow from each process to the parent shell, with the pipefail rule at the junction. This replaces the "→ → →" box in the status lab.
3. **Which process owns the variable (§3 and §5, material).** Proposed: a parent shell box holding `label=parent`, `count=0` and `cwd=/work`. Below it, three children:
   - an exported child holding a copied `label`, with its change to `child` staying inside its box;
   - a `$(...)` subshell whose stdout arrow returns "two lines" (newlines trimmed);
   - the piped `while` loop drawn as a subshell whose `count` reaches 2 but whose arrow back to the parent carries nothing.

   A second state shows the here-document loop drawn inside the parent box, where `count` becomes 2. This gives both §5 checkpoints a picture and replaces three paragraphs of process-ownership prose.
4. **Staging and atomic rename (§6, material).** Proposed: the `outputs/` directory drawn as a name table with `report.json → [complete old report]`. Beside it, the wrapper's private staging directory `.report.XXXXXX/` holds `result.json → [partial bytes]`.
   - Success panel: `mv` renames `result.json` onto the name `report.json`, and the old file's block is released.
   - Failure panel: there is no rename, the EXIT trap deletes the staging directory, and `report.json` still points to the old block.
   - A side panel shows `> report.json` truncating the old block to zero before the producer writes. This is the failure the section warns about.

   This replaces the three text panels in the publication lab and ties in Linux Basics' directory-entry picture.

## Minor findings
1. [B] Process language reaches learners:
   - "The complete scripts were verified in Ubuntu on WSL using Bash 5.2.21 and Python 3.12.3" (`:60`);
   - "Browser labs model the specific examples; they do not execute arbitrary shell commands";
   - each lab's "Model assumes…/Bounded model…" sentence.

   Keep the version requirement as an instruction ("tested with Bash 5.2") and drop the browser-model disclaimers.
2. [B] Inconsistent lab setup: the status lab's lead says "A producer prints two rows, then fails" while its producer select offers "0 · success". The figure caption then says the example emits two rows "before returning either selected producer status". Reword the lead to "A producer prints two rows, then exits with the status you choose."
3. [E] At 390 px with 32 px text, four tables scroll sideways (quoting 566/350, parameter policy 512/350, channels 566/350, diagnosis 511/350). Most code blocks scroll too, which is expected for code. At 1280 and 768 one output block scrolls (the collection JSON, 880/758). At 390 the publication lab's "Producer outcome" select clips its option text ("…ete succes").
4. [B] In §7, `(( ))`, `[[ ]]` and the test operators are explained before `run-report.sh`, which is good. `script_dir=$(CDPATH= cd …)` is explained only after the listing. The INT/TERM traps' statuses 130 and 143 are never explained; §6 only says the traps turn interruptions into "nonzero exits".
5. [C] The two `lesson-teaching-section` boxes ("Early consumers and expected broken pipes", "Transfer the publication mechanism…") render as headed side panels. Fold them into the flow as ordinary "Deeper:" paragraphs.
6. [D] The blueprint's practice success criterion includes "cleanup after an owned TERM interruption". The solution traps INT/TERM, but neither the task nor the acceptance table asks the learner to test an interruption.

## Verified clean
- All five Bash examples and the full report/collector project reproduce their printed outputs and statuses in WSL Ubuntu Bash (see Evidence).
- The argument lab's six states match Bash semantics: an unquoted empty expansion disappears, a quoted empty expansion is one argument, and a glob result containing a space is not re-split. The status lab's eight states match `pipefail` (rightmost nonzero) and default last-command status.
- Statements on `set -e` exceptions, `PIPESTATUS`, grep status 1 versus 2, `$(...)` newline trimming, `nullglob`, `IFS= read -r`, quoted here-document delimiters and same-filesystem `rename` visibility are correct.
- Every blueprint outcome is taught; the bridges to Linux Basics, OS and Threads are present. No raw TeX, no page-level overflow at any width, no console errors, no JSX comma-text defects.

## Corrections

Fixer, 2026-11-27.

Evidence (in this folder):
- `fix-checks/check-bash-fixes.mjs` → `fix-evidence/check-bash-fixes.results.json`. In WSL Ubuntu (Bash 5.2.21) it runs the five complete examples and `fix-checks/new-claims.sh`, then asserts 39 observations.
  - The five examples: each stdout equals its printed block, with status 0.
  - `new-claims.sh` executes every new or changed claim:
    - §1 figure: argv is `<grep> <-c> <two words> <my file.txt>`.
    - Dash checkpoint, with `-n`: `echo "$f"` prints 0 bytes; `echo -- "$f"` prints `-- -n`; `printf '%s\n'` prints `-n`.
    - Loop checkpoint: piped `find | while` leaves count 0. The `$( … | { …; printf; })` capture and `< <(find …)` both give 3, and the NUL variant gives 3.
    - run-report.sh: the first run exits 0 with `{"count": 3, "mean": 4.0}`. A staged failure exits 4, keeps the old report and leaves no staging directory. A staged success exits 0 with `{"count": 0, "mean": null}`.
    - Direct write: `python3 report.py invalid.csv > outputs/report.json` exits 4 and leaves 0 bytes. The file is already 0 bytes while the worker runs.
    - Rename: a reader holding the old file open still reads the count 3 report after the rename.
    - CDPATH: a nonempty CDPATH makes the captured `cd && pwd` hold two lines from the other directory; `CDPATH=` gives the local one.
    - Signals: a process killed by TERM exits 143, by INT 130 (`kill -l` gives 2 and 15).
    - Collector TERM case: staging exists during the run; status 143; no staging left afterwards; collection unchanged.
    - Collector, count 2.0: status 4, "collection failed: count must be a nonnegative integer", nothing published.
    - Collector, `outputs/report.json` + `./outputs/report.json`: status 0, two entries; `os.path.samefile` is True.
  - It also asserts every lab model state, and that no checkpoint answer phrase appears in the body, drawings, labs, model states, programmes or outputs.
- `fix-checks/browser-check.cjs` → `fix-evidence/browser-results.json`, against a private build in Edge. Layouts: 1280, 768 and 390 px with a real 32 px default font, and 1280 and 390 px with the 16 px default. At each layout it visits all 26 lab states (6 argument, 8 status, 12 publication).
  - Drawing checks: smallest label in CSS px; text against text; text against every drawn path (wires, arrowheads, brackets, cuts); text crossing box edges; marks outside the drawing.
  - Page and lab checks: page overflow, scrolling tables, select clipping, and literal undefined/NaN/null/Infinity or raw notation in labs.
  - Leak check: checkpoint answers outside their disclosures.
  - Final run: 0 problems and 0 console errors at all five layouts. The smallest drawing label is 14.0 px at 390 px with 32 px text (column 10.94 em) and 25.6 px at 768 and 1280 px with 32 px text.
- Eight screenshots in `fix-evidence/`, all with a 32 px default font:
  - at 390 px: the four static figures, the argument lab (unquoted `*.csv`) and the publication lab (staged success, step 4);
  - at 768 px: the status lab (both fail, pipefail) and the publication lab (direct write, step 1).
- `node scripts/find-jsx-comma-text.mjs` on the topic, `BashDrawings.jsx` and `BashWorkflowLabs.jsx`: no findings.

Files changed:
- The topic entry.
- `BashWorkflowLabs.jsx`, rewritten.
- `bash-workflow-models.js`: the argument trace gains `fields`, `globbed` and `directory`, and the file gains `pipelineStatusSource` and `publicationScenes`. Existing exports and their values are unchanged, so `scripts/verify-workflow-visuals.mjs` and `export-bash-completion.mjs` still work.
- New `BashDrawings.jsx` and `bash-drawing.css`.

Not edited or still present:
- The shared `workflow-labs.css` and `workflow-figures.css` are not edited (notebooks and threads also use them).
- The lesson no longer imports `BashFigures.jsx` or `workflow-figures.css`. `BashFigures.jsx` stays on disk because `scripts/reorganize-runtime-sources.mjs` still names it.

### Material findings
1. **Basic objects never drawn.** Four drawings now carry the mechanisms (see diagram gaps below).
   - Each is an SVG whose user unit is 1 em, at most 20 em wide, with every label at least 0.8 em. At 390 px with 32 px text the drawing shrinks to the column while labels stay at 14 px or more.
   - Colours, stated in `bash-drawing.css`: amber = data handed to a program (argument values, stdout, a new report); rose = stderr, cuts and lost data; blue = the parent shell and what it owns; violet = child processes and subshells; neutral = structure, stdin and files. No green or olive.
2. **Argument lab opened gated.**
   - The stepper and the "Advance to expansion" gate are gone. The drawing shows all three stages at once and opens on the quoted space fixture with its one received argument.
   - The publication lab opens on the staged failure at its final step, with report.json still pointing at the old report.
3. **Lab chrome, control order, in-box notes, green/olive.**
   - The labs use the shared `MechanismLab`, which is now inline with its title visually hidden.
   - Each lab has a lead question in the prose before it and a walk-through paragraph after it.
   - The controls form one row directly under the drawing, sized in em, followed by one live sentence.
   - The "Bounded model…/Transfer:" paragraphs are removed. The fixture limits now sit in the walk-through prose: default IFS and the two-file directory, and the same-filesystem rename.
   - The status lab's self-answering transfer sentence is gone. "Rightmost, not earliest" is now a walk-through instruction ("set both to fail…"), and the statuses example no longer repeats it.
4. **Figure text did not scale.** All drawing text is sized in em-based user units. Lab controls, the stepper and the readout inherit the reader's font size: 32 px at a 32 px default.
5. **Checks answered before asked.** All three checks now use new objects:
   - **Dash.** The variable is `f='-n'`, printed with Bash's `echo`. `echo "$f"` prints nothing, `echo -- "$f"` prints `-- -n`, and a fixed printf format prints it reliably. The quoting table's `--` row does not answer this, and the old lab note is deleted.
   - **Export.** The learner counts `.log` files from `find … | while read` and needs the result in the parent; a here-document cannot supply the names. The answer: capture a grouped subshell's printf with `$(...)`, or feed the parent's loop with `< <(find …)`. Process substitution is explained in the answer, along with `-print0` and `read -d ''` for names containing newlines.
   - **Practice.** Two cases the specification does not name:
     - a count written as 2.0, which is rejected with status 4; the answer notes how to accept whole floats;
     - the same report given twice under two spellings, which is accepted twice; rejecting it needs a check such as `os.path.samefile`.

### Diagram and illustration gaps
1. **Command line → argv.**
   - `ArgvAnatomyFigure` sits in §1, before its walk-through. It shows `grep -c "two words" 'my file.txt'` with word brackets numbered 0–3, the quote marks in rose ("shell syntax: removed"), and the new process's argv[0..3] as numbered cells.
   - The §2 lab (`ArgumentStagesDrawing`) follows one value through three stages:
     1. Expansion: the value as character cells, with a mark for the space.
     2. Field splitting: a rose cut at the space with a bracket per field, or "one field: quoted, so no cut".
     3. Globbing: `*.csv` points into a drawn directory holding both matches.
   - It ends with "show_args receives `$# = n`" and numbered `$1`, `$2` cells. An empty value shows no field when unquoted and one dashed empty cell when quoted.
   - The lab numbers `$1…` rather than argv because show_args is a function, not a new process.
2. **Descriptors, pipes, redirection.** `DescriptorFigure` sits in §4, before the channel table.
   - Upper panel: producer and consumer boxes with sockets "0 in", "1 out" and "2 err". An amber pipe runs from producer 1 to consumer 0. The producer's stdin, both rose stderr wires and the consumer's stdout go to the terminal.
   - Lower panel: the descriptor table after each redirection for `cmd > all.txt 2>&1` and for `cmd 2>&1 > all.txt`, with the changed row highlighted. The results read "stderr → all.txt" and "stderr → terminal".
   - The status lab draws the same boxes with blue status arrows to a parent-shell box showing the rule and `$?`; the status the parent reports is highlighted. The "→ → →" box is gone.
3. **Which process owns the variable.**
   - `ProcessScopeFigure` sits in §3, before the scope example. The blue parent shell holds `label=parent` and `captured=two lines`.
     - The `bash -c` child receives an exported copy and changes it to child ("change stays here").
     - The `$(…)` subshell prints "two lines" plus two crossed NL cells, and its stdout arrow returns to `captured`.
   - `LoopScopeFigure` sits in §5.
     - Upper panel: printf pipes into a loop in a violet subshell; its count goes 0→1→2 and the copy is discarded, so the parent's count stays 0.
     - Lower panel: a here-doc feeds a loop drawn inside the blue parent, whose count becomes 2.
     - The new loop checkpoint refers to the upper panel.
4. **Staging and atomic rename.** `PublicationDrawing` draws `outputs/` as a name table.
   - It holds report.json and, when present, the `.report.XXXXXX/` staging directory with result.json.
   - Each name has an arrow to a block of bytes: "old report / "count": 3", "new report / "count": 0" or "staged file / 0 bytes".
   - Three runs, four steps each:
     - Staged failure: no rename; the trap removes staging; report.json still points to the old block.
     - Staged success: mv moves the name report.json to the new block, and the old block becomes "unnamed: freed".
     - Direct `>` write (the review's side panel): the old file is truncated to 0 bytes before python3 starts and stays empty.
   - The scenes follow report.py's real behaviour, as checked natively: it prints only after reading every row, so a failed run writes 0 bytes rather than "partial bytes".

### Minor findings
1. **Process language.** The "verified in Ubuntu on WSL…" line and the browser-model disclaimer become "The outputs printed below come from Bash 5.2 and Python 3.12 on Ubuntu. Check your versions first:". Every "Bounded model…/Model assumes…" sentence is removed.
2. **Status lab setup.** The lead now reads "A producer prints two rows, then exits with the status you choose; the consumer reads both rows." The selects offer 0 or 4 and 0 or 2, and the pipe is labelled "2 rows" in every state.
3. **Narrow tables and the clipped select.**
   - The four tables no longer scroll at any tested layout. That comes from the shared `LessonTable` reflow already in the tree, not from a topic change.
   - The publication select's options are now short ("staged, fails", "staged, succeeds", "direct >, fails"), and no select clips.
   - Still open: code blocks scroll sideways at 390 px (14 blocks, at both 32 px and 16 px text), and the one-line collection JSON scrolls at 1280 and 768 px. These are exact programme text, and code may scroll.
4. **CDPATH and 130/143.**
   - `script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)` is now explained, inside out, before the `run-report.sh` listing. The later duplicate sentence is removed.
   - §6 now explains the 128 + n convention for a command killed by signal n: INT is 2, so 130; TERM is 15, so 143.
5. **Side panels.** Both `lesson-teaching-section` boxes are now ordinary "Deeper: …" paragraphs in the flow.
6. **Interruption criterion.** The acceptance table has a new row: "TERM while an input blocks → status 143; no `.collection.*` staging directory left; preexisting collection unchanged". A test recipe follows it: `mkfifo stuck.json`, `setsid bash collect-reports.sh … &`, `kill -TERM -- "-$pid"`, `wait "$pid"`. The recipe is verified natively.

Not changed: the five example programmes, the report project and the practice solution; all were re-run and their outputs are unchanged. Section numbers, anchors, the topic ID and the URL are also unchanged.

## Closure

Closure reviewer (independent; also the original reviewer), 2026-11-27. Verdict: **ACCEPT**. Every material finding and gap is closed; one minor item remains (below), and it does not block.

### Checks run
- **Build freshness.** http://localhost:4795 serves the fix: the four new figures (`bash-argv-anatomy`, `bash-process-scope`, `bash-descriptors`, `bash-loop-scope`) and the rewritten labs render. Source files are dated 13:48–13:59 and the build after them.
- **Large-text captures.** Edge persistent profile with `default_font_size` 32; `html` font size confirmed 32px at 1280, 390 and 768.
  - All 4 figures and 3 labs were captured and inspected at each width.
  - The publication lab was inspected at all 12 states (3 runs × 4 steps).
  - Further states inspected: the argument lab at unquoted `*.csv`, unquoted and quoted empty, and unquoted space; the status lab with both commands failing under pipefail.
- **Narrow bar** (`minfont.cjs`, extended to `[data-investigation]` roots). Smallest drawing label: 14.0 px at 390 px and 25.6 px at 768 and 1280 px. No drawing label is under 12 px.
- **Drawing geometry** (`arrowtext.cjs`, `boxedge.cjs`, `wordbreak.cjs`): every select combination and every stepper state at 1280, 390 and 768.
  - No text crosses a box edge, and no word breaks.
  - The only stroke-through hits are the two deliberate rose cuts through the "NL" cells in `ProcessScopeFigure`. These are the drawn "removed newline" marks the prose describes, not defects.
- **Lab sweep** (`sweep.cjs`) at 390 and 768: all argument combinations, all status combinations with pipefail on and off, and all publication runs. No `undefined`/`NaN`/`Infinity`, nothing outside a lab box, no page overflow, no console errors. Every readout was read and checked against Bash semantics.
- **Page.** No page-level overflow at any width, and no tables scroll. Only code blocks scroll (12 at 390 px; 2 at 768 and 1280 px), which is accepted for code. The out-of-viewport `<th>` cells at 390 are the shared reflow's hidden header row and cause no overflow. No raw TeX; the 14 null/NaN text hits are all JSON `null` or prose about NaN.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `BashDrawings.jsx` and `BashWorkflowLabs.jsx`: no findings.
- **Leaks.** Every practice and check disclosure was opened and read. The distinctive answer phrases (`echo --` output `-- -n`, `< <(`, "process substitution", `-print0`, `is_integer`, `samefile`) appear only inside their own answers.
- **Native re-run in WSL Ubuntu Bash 5.2.21 / Python 3.12.3:**
  - all five examples equal their printed blocks;
  - the report job: statuses 0/4/0/2/2/2, and the old report is kept on failure;
  - the collector: order, reverse order, empty report, `count: true`, `0/0` and `2/null` all behave as stated, and a path containing a space is preserved.
  - The new claims were re-checked independently:
    - `echo "$f"` with `f=-n` prints 0 bytes; `echo -- "$f"` prints `-- -n`; printf prints `-n`.
    - The piped loop count stays 0; the capture and process-substitution versions give 3 on a.log, `b c.log` and old/d.log.
    - TERM gives 143 and INT gives 130.
    - JSON `2.0` loads as a float with `is_integer()` True; the collector rejects it with "collection failed: count must be a nonnegative integer", status 4, nothing published.
    - `outputs/report.json` and `./outputs/report.json` are accepted as two entries, and `samefile` is True.

### Findings
1. **Basic objects drawn** (material 1; gaps 1–4) — closed.
   - **argv.** `ArgvAnatomyFigure` draws word brackets, rose quotes and argv cells. The argument lab draws three stages (character cells, cut or no-cut, a directory glob) ending in `$1…`.
   - **Descriptors.** `DescriptorFigure` draws 0/1/2 sockets, the pipe, both stderr wires to the terminal, and the two redirection-order tables. Its result lines are "stderr → all.txt" and "stderr → terminal".
   - **Process scope.** `ProcessScopeFigure` and `LoopScopeFigure` draw the parent, the exported child, the `$()` subshell and the pipeline-loop subshell against the here-document loop.
   - **Publication.** `PublicationDrawing` draws the name table, the staging directory, a byte block per name, the rename, the "unnamed: freed" state and the truncated direct write.
2. **Gated opening** (material 2) — closed. The argument lab opens on the received argument. The publication lab opens on the staged failure's final state.
3. **Chrome, control order and colours** (material 3) — closed.
   - The labs are inline and their titles visually hidden.
   - The controls form one row under each drawing.
   - The in-box notes are gone.
   - The drawing palette is amber/rose/blue/violet/neutral, with no green or olive.
   - The status lab no longer answers its own question.
4. **Scaling drawing text** (material 4) — closed for every drawing. See remaining item 1 for the readout.
5. **Answered checks** (material 5) — closed. The dash, loop and collector checks use new cases whose answers are not on the page.
6. **Minor findings 1–6** — closed.
   - The process language is reduced to a version instruction.
   - The status lab's setup sentence is consistent.
   - The tables reflow, and the select labels are short and unclipped.
   - CDPATH and the 128 + n statuses are explained before they are needed.
   - Both side panels are now "Deeper:" paragraphs.
   - The TERM acceptance row and its recipe are present.

### Remaining (minor, does not block)
1. The argument lab's live readout renders its received arguments (`<run alpha.csv>`, `<a.csv>`, …) at **11.96 px at every width**, while the sentence around them is 32 px (`closure-evidence/argument-lab-readout-code-390.png`).
   - **Cause:** `.wc-lab .bshd-readout code` (`bash-drawing.css:76`) sets `font-size: .92em` but no font family. The `<code>` keeps the browser's generic `monospace`, which Chromium sizes from the 13 px fixed-width default, not from the reader's text size.
   - **Contrast:** prose `<Code>` uses "JetBrains Mono", "Fira Code", monospace and scales correctly (24 px).
   - **Fix:** add `font-family: "JetBrains Mono", "Fira Code", monospace;` to that rule, or inherit the site's code font. The drawing above the readout shows the same arguments at 14 px or more, so nothing is lost meanwhile.

Evidence: `closure-evidence/` (descriptors at 390, the argument-lab readout at 390, publication staged success step 3 at 390). Scratch: `scratchpad/closure/bash/` (`cap/`, `sweep/`, `shots/`, `out-arrowtext|boxedge|wordbreak/`, `claims.sh`, `run/`).
