# Linux Basics, Filesystems & Processes — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

The domain playbook names this lesson as the approved reference for pacing and mechanism exposure, and its teaching and native fixtures hold up. The findings below are against the current skill's drawing, reading-flow, leak and text-size rules, which postdate that approval.

Evidence: rendered page at http://localhost:4795/learn/topic/linux-basics-filesystems-processes.
- **Captures:** Edge persistent profile with `default_font_size` 32; computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. All five `<figure>`s and the four labs were captured at each width and inspected. The page has **no SVG**; every figure is HTML/CSS.
- **Lab sweep (390 px):**
  - path lab: every preset and starting directory, plus typed paths. Paths tried: `/`, `../../../../../..`, the file-with-space path, a nonexistent path, the empty string, `././././data//raw/`, a file followed by `/..`, a 160-character name, `..\data` and `~/project`. Each was tried under both `cd` and “locate”.
  - stream lab: all six routing presets, each with the “Exit 7” box on and off;
  - permission lab: both checkboxes, all selects and all options;
  - process lab: Start→Pause→Continue→End→Collect and Start→End→Collect, including the disabled End-while-stopped state.
  
  No `undefined`/`null`/`NaN`/`Infinity`, and no console errors. The lab states agree with Linux path and permission semantics.
- **Code:** all eight command examples and the investigation solution were run in WSL Ubuntu with Bash from `~` (a Linux filesystem), with `/tmp/tmp.*` mapped to `LAB`. Every output equals the page's expected output (modes 640/600/700, grep status 1, wait status 143, link behaviour).
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and its four lab files: no findings.
- **Scratch:** `scratchpad/review/b2/lin/`.

## Material findings
1. [D] Four practice items are answered on the page (failure mode 16).
   - Checkpoint “The file is named run 1.csv. Why can head run 1.csv fail…?” (`…processes.jsx:181`). The §1 “Read a command line” table has the row `Quoting | "run 1.csv" | Keeps the space inside one argument`. The §2 example caption says “The space-containing filename remains one argument.”
   - The transfer task's second question, “why a readable CSV can still be unreachable… Which path check…?” (`:179`), is the §6 checkpoint word for word (`:98`, “A file is readable, but its parent directory denies search permission. Why can cat still fail?”). It is also the permission lab's own title, “Why can a readable file still refuse to open?”, whose default state shows “Blocked here: /project/data”.
   - Checkpoint “Your captured metrics contain warning text. How would you separate them…?” (`:187`). The stream lab's “Separate files” preset does it, and its closing “Transfer” paragraph asks the same question. §5 already states “Keep separate error logs when diagnostics must not corrupt machine-readable metrics.”
   - Checkpoint “Add another WARN line to the search fixture…” (`:190`) repeats the transfer task (`:179`). Its answer (“line 5 … count becomes 3”) is the transfer task's answer, so whichever the learner opens first gives away the other.
   - Fix:
     - give the practice a different spaced name and command, e.g. `cp results 2024.csv backup/`, and ask what `cp` receives;
     - replace the permission transfer with a case the lab does not cover, e.g. directory `-wx` (search and write, no read): can you `cat` a known file, `ls` the directory, create a file?
     - change the stream checkpoint to a program that writes both to stdout, so redirection cannot fix it;
     - delete the duplicate WARN checkpoint.
2. [C] The layers in §1 and the process tree in §8–§9 are never drawn (failure mode 3).
   - §1's first concept is “terminal, shell and kernel are different layers”. It is prose only.
   - §8–§9 teach parent/child, PID, inheritance and signals. Their pictures are `LinuxEnvironmentDiagram`, two text columns joined by a “start child →” word (`environment-diagram-1280.png`), and the process lab's two boxes with “starts this child →” text.
   - The lab steps through running → stopped → running → terminated → reaped, but there is no picture of those states and the signals that move between them. The only state indicator is a heading (“Stopped · still exists”).
   
   See diagram gaps 1–3.
3. [C] The inode model in §7 is formatted text, not a drawing (failure mode 15). §7 explains that “directory entries associate names with inodes”, hard links share an inode, and a symlink stores a path. `LinuxLinksDiagram` (`links-diagram-1280.png`) shows two names with “↘ / ↗” text-glyph arrows pointing at a box saying “One underlying file”. Below it, the symlink is a sentence: “shortcut.txt → stores the path record.txt”. No directory table, inode number or link count is drawn, and the dangling state after the rename is described rather than shown. See diagram gap 4.
4. [C] Cards, overloaded labs and green (failure modes 1 and 4; theme rule).
   - **Panels and eyebrows.** All four labs use bordered panels with eyebrows (“PATH LAB · FOLLOW EACH BRANCH”, “STREAM ROUTING LAB”) and their own titles.
   - **Stream lab overload** (`stream-lab-1280.png`). One card holds:
     - six preset buttons;
     - a “Deeper: why redirection order matters” sub-heading with two more presets;
     - a full command code block with Copy/Download;
     - the routing diagram;
     - two output code blocks with Copy/Download;
     - a “Deeper: can useful output come from a failed command?” sub-heading with a checkbox;
     - a “Try it in your own terminal” section with another code block;
     - a transfer prompt.
     
     That is three questions and roughly a screen and a half of chrome around one diagram.
   - **Permission lab.** It embeds a second explorer (“Deeper: read an ordinary permission mode”: three selects, a reset and a table).
   - **Path lab.** It has four inputs plus four step buttons and a disclosure.
   - **Green.** The path tree marks the working directory with a green “shell here” label, `#99d1ad` (`linux-path-lab.css:27`), and the lab note names it as green.
   
   Fix: remove the panel and eyebrow chrome. Split the stream lab into the routing figure with its four basic presets (§5), and a separate small order-of-redirection figure inside the §5 “Deeper” section. Move the exit-status checkbox to the pipeline-status paragraph and the “try it in your terminal” block to the prose after it. Move the octal-mode explorer next to the §6 paragraph on mode digits. Recolour “shell here” to the neutral/amber palette with a distinct shape (a filled marker), and update the note.
5. [E] The drawings' labels do not grow with text size. At 768 px with 32 px default text, prose is 32 px but:
   - the “shell here” tag is 10 px;
   - process-lab labels (“PARENT · PID 4200”) are 11 px;
   - link and environment diagram names (`record.txt`, `LESSON_MODE=local`) are 13 px;
   - the path tree's entry names render at about 12 px (`path-lab-1280.png`).
   
   The file and variable names are the entities each figure is about, so at large text they are a third of the surrounding prose. Size them in rem/em.

## Diagram and illustration gaps
1. **Terminal, shell and kernel (§1, material).** Proposed drawing after the second paragraph, as three stacked layers:
   - Terminal: window, keystrokes in, text out;
   - Shell (Bash): parses `ls -l data`, expands, starts programs, holds the working directory and variables;
   - Kernel: processes, filesystem, permissions, devices.
   
   One command is traced down and its output traced back up. A side note shows that changing the terminal theme touches only the top layer, and that `cd` is handled inside the shell layer (a builtin, no new process).
2. **Process tree with PID/PPID (§8–§9, material).** Proposed: a small tree, terminal → `bash` (PID 4200) → `sleep 60` (PID 4201, PPID 4200), each node carrying its environment (exported `LESSON_MODE=local`) and working directory. An arrow labelled “fork + exec: copy exported values and cwd” runs from parent to child. Add a second child `bash -c '…'` whose own change (`LESSON_MODE=child`) stays inside its node. This replaces the text columns of `LinuxEnvironmentDiagram` and gives the process lab its parent/child picture.
3. **Process state diagram (§9, material).** Proposed: states as nodes:
   - Running;
   - Stopped (T);
   - Terminated, awaiting reap (zombie);
   - Reaped (status collected).
   
   Edges are labelled SIGSTOP/Ctrl-Z, SIGCONT/`fg`/`bg`, SIGTERM/SIGINT/SIGKILL and `wait`. The process lab should highlight the current node and the edge just taken, and note “TERM is held while stopped”. The disabled “End child” button then has a visible reason.
4. **Directory entries, inodes and links (§7, material).** Proposed:
   - a directory drawn as a two-column table (name → inode #) with rows `record.txt → 1042`, `hard.txt → 1042` and `shortcut.txt → 1043`;
   - inode 1042 drawn with link count 2, mode and a data block “record”;
   - inode 1043 drawn as a symlink whose content is the string `record.txt`.
   
   Second state after `mv record.txt renamed.txt`: row renamed, inode 1042 unchanged; `shortcut.txt`'s stored string now matches no row (dangling, drawn with a broken arrow). This also gives §2's statement that “a directory holds names” a picture.
5. **Pipeline (§4–§5).** The stream lab's “Count result lines” preset routes stdout to a `wc` destination box, but it treats wc as a destination, not as a second process with its own descriptors and status. The pipeline first used in §4 is not pictured where it appears. Proposed: `grep -n -F WARN logs/run.log | wc -l` as two process boxes, each with descriptors 0, 1 and 2. grep's stdout is joined by a pipe to wc's stdin. Both stderr lines go to the terminal, and the exit statuses sit under each box (grep 0, wc 0, `$?` = wc's). Place it in §4 where the pipe first appears (“section 5 makes that connection visible” currently promises this).

## Minor findings
1. [B] Process language reaches learners:
   - “The original examples were recorded in Ubuntu under WSL… These are tested versions” (§1 deeper box);
   - “Four focused explorers and a complete investigation connect commands to what Linux actually does” (opening);
   - lab notes “This is an in-browser pathname model…”, “This is a browser model of six fixed commands…”, “A visual model of one owned sleep process… PIDs below are illustrative”.
   
   Keep the platform-difference warning as a learner instruction and drop the recording history.
2. [E] At 390 px with 32 px text, seven tables scroll sideways, including two inside the permission lab (614 and 518 px against 324). At 1280 px one code block scrolls (830/758), and at 768 px two do. With a 160-character path, the path lab's “No entry named xxx…” heading runs to the box edge without wrapping at 390 px.
3. [C] The path lab's controls (investigation, start directory, path text, operation) sit above the tree. The step controls sit in the right column, below the trace. Put the path field and operation directly under the tree, and fold the preset “Investigation” select into a short list of example paths beneath the field.
4. [A] The process lab says “Exited · status available” after SIGTERM. The process was terminated by a signal, not exited, and the §9 example's 143 is exactly that distinction. Use “Terminated by SIGTERM · status available”.
5. [B] §3 (copy/move/remove) opens with a programme and no question or lead sentence.
6. [D] Lab readouts are again downloadable code blocks (`linux-process-step.sh`, `terminal-stderr.txt`, `result.txt` with Copy/Download), not plain state.

## Verified clean
- All nine shell programmes reproduce their printed output in WSL Ubuntu on a Linux filesystem.
- Path lab results match Linux resolution: `..` at `/` stays at `/`, a file component followed by `/..` fails, the empty path is an error, `~` is not expanded, and the shell moves only after the whole path resolves.
- Stream presets match Bash redirection order, including `2>&1 > file` leaving stderr on the terminal. Permission gates check search before read.
- Process transitions match Bash: TERM is deferred while stopped, `wait` returns 143 and reaping is explained.
- The first-pass route is present in the opening; deeper branches are marked; the bridges to Bash, OS and Git are present.
- Every blueprint outcome is taught. No page-level overflow at any width; no console errors; no JSX comma-text defects.

## Corrections

Fixed 2026-11-27 by the topic author (mode: improve, scoped to this record).

Evidence (all in `fix-evidence/`):
- `native-checks.sh` and its output files, `native-checks.stdout.txt` and `native-checks.stderr.txt`. It ran in WSL Ubuntu (Bash 5.2.21, coreutils 9.4, procps-ng 4.0.4) from `~`, with each case in its own `mktemp -d` directory. It covers every new or changed native claim:
  - the links example with its new `stat` line;
  - the inode figure: a shared inode, a separate symlink inode, a rename that keeps the inode, and link count 2;
  - the three new practice answers;
  - the third-warning transfer: 3 lines, or 5 if the regenerated report is appended;
  - the pipeline figure: `PIPESTATUS` is 0 0;
  - the pipeline-status lab: with producer exit 7, `$?` is 0 without pipefail and 7 with it, and `PIPESTATUS` is 7 0;
  - both redirection orders and the four routing presets;
  - `type cd` reports a builtin;
  - TERM sent while stopped is held: the state stays T, and `wait` gives 143 after CONT;
  - SIGKILL ends a stopped child (137);
  - a zombie shows as Z until its parent waits;
  - grep gives status 2 for a missing file;
  - rm asks before removing a write-protected file at a terminal.
- `run-native-examples.mjs` with `native-examples-results.json`: all nine page programmes, including the changed links example, run in WSL and match their printed output (9/9).
- `browser-check.cjs` with `browser-check-results.json` and nine screenshots. It ran on a production build (`dist-fix-linux`, port 5968) in Edge at 1280, 768 and 390 px with a real 32 px default font, and at 1280 and 390 px with the default font. At each layout it swept 185 lab states:
  - the path lab: every example stepped through every step; every start directory × both operations × ten typed paths (including the 160-character name, `..\data`, `~/project`, the empty path and a file followed by `/..`);
  - the stream labs: all four routing presets, both redirection orders and all four pipeline-status combinations;
  - the permission labs: all eight permission-bit combinations and all 36 mode × class × object choices;
  - the process lab: three sequences, including stopped.

  The final run found none of these:
  - text overlaps, lines through labels, or text past its box or outside a drawing;
  - elements outside a figure or lab, or labs scrolling sideways;
  - page overflow (0 px at every layout), console errors, or literal undefined/NaN/null/Infinity.

  It also searched the body outside section 12, and every swept lab state, for 14 practice setup and answer phrases (`results 2024`, `cannot stat`, `mode 300`, `drafts`, `train.sh`, `slow epoch`, `WARN reviewed`, `2, 4 and 5`, …). None appear.

  Earlier runs caught a clipped label, boxes covering a port, flex-split checkbox labels and an overflowing permission note. All were fixed and checked again. I looked at every figure and lab capture at 768 and 390 px with 32 px text.
- `node scripts/verify-linux-lesson.mjs` passes; its model exports are unchanged. `node scripts/find-jsx-comma-text.mjs` on the topic and all six changed .jsx files reports nothing. I opened the rendered practice solutions and read them.

Files:
- **Rewritten:** the topic entry, `LinuxPathLab.jsx`, `LinuxStreamsLab.jsx`, `LinuxProcessLab.jsx` and `PermissionLab.jsx`.
- **New:** `LinuxFigures.jsx` and `linux-drawing.css`.
- **Changed:** `linux-command-examples.js` gained one line.
- **Deleted:** `linux-lesson.css`, `linux-path-lab.css`, `linux-streams-lab.css` and `linux-permission-lab.css`. Only these lab files imported them.
- **Replaced by drawings and removed:** `LinuxEnvironmentDiagram` and `LinuxLinksDiagram`.

No shared reader file was edited.

### Material findings
1. **Practice leaks.** Each item now has a new object and setting.
   - **Quoting.** The task is now `cp results 2024.csv backup/` typed without quotes: what does cp receive? Answer: three arguments, so cp prints two “cannot stat” errors, exits with status 1 and copies nothing. The fix is `cp -- "results 2024.csv" backup/`.
   - **Permissions.** The transfer no longer repeats the §6 checkpoint. A new checkpoint uses a case the lab does not cover: your own directory `drafts` with mode 300 (`-wx`). ls fails (status 2), cat of a known file works, touch works, and `rm -f` removes a file even after `chmod 400`.
     - The lab controls only group r/x on a directory and r on a file, and its mode explorer has no digit 3.
     - Recorded overlap: the ls/cat half follows the rule the lab teaches (search without read). The octal, create and delete parts are new.
   - **Streams.** The new task is a program that writes both lines to stdout, so `> metrics.txt 2> warnings.txt` cannot separate them: both lines land in metrics.txt and warnings.txt stays empty. The lab's closing transfer prompt is removed. No lab or body text says that redirection cannot split one stream.
   - **Duplicates and lab answers.** The duplicate WARN checkpoint is deleted. The transfer keeps the third-warning task and adds one new question: what happens if the regenerated report is appended (count 5). The mode-750 checkpoint is also removed, because its answer was a reachable state of the mode explorer.
2. **Layers and process pictures (gaps 1–3).**
   - **§1, `LinuxLayersFigure`.** Terminal, shell (Bash) and kernel bands, placed after the question and followed by a walk-through.
     - The amber trace runs from keystrokes to the shell, which splits `ls -l data` into word chips, then to `ls` started as a new process, then to the kernel ("read directory data"), and back up to the terminal as listing text.
     - A note in the terminal band says a theme changes only that layer.
     - `cd data` sits inside the shell band as a builtin that starts no new process (checked with `type cd`).
   - **§8, `LinuxProcessTreeFigure`, replacing the text columns.**
     - A terminal window is attached to bash (PID 4200), which holds its cwd, `LESSON_MODE=local` (exported) and `RUN_ID=7` (not exported).
     - Amber arrows labelled "starts a child: copies exported values + cwd" lead to `sleep 60` (4201) and `bash -c '…'` (4202), each with PPID 4200. Both children show cwd and LESSON_MODE; RUN_ID is absent.
     - In the second child, `LESSON_MODE=child` is marked "changed here only". A dashed return arrow with a drawn × reads "no copy back".
     - The walk-through introduces PID and PPID.
   - **§9, state diagram in `LinuxProcessLab`.**
     - States: not started, running, stopped (T), terminated (status not yet collected) and reaped.
     - Edges: `sleep 60 &`; SIGSTOP · Ctrl-Z; SIGCONT · fg · bg; SIGTERM (or INT, KILL); `wait "$pid"`.
     - The current node and the edge just taken turn amber.
     - The stopped node reads "TERM waits for CONT", and the readout explains why End child is disabled. A zombie note sits beside the terminated node.
     - The parent/child boxes and the history list are removed.
3. **Inodes and links (gap 4).** `LinuxInodeFigure` shows two states, one above the other.
   - **Parts.** A directory table maps names to inodes: `record.txt` and `hard.txt` → 1042, `shortcut.txt` → 1043. Arrows lead to inode 1042 (regular file, links 2, metadata, data "record") and inode 1043 (symbolic link, links 1, stores `record.txt`).
   - **Before.** The symlink's amber lookup arrow finds the name.
   - **After `mv record.txt renamed.txt`.** The row is renamed and inode 1042 is unchanged. The lookup arrow ends at a ghost `record.txt` row with a drawn × and "no such name: dangling".
   - **Deviation from the proposal.** Mode is shown as "owner, mode, times", not a value, because the value depends on umask.
   - **Example.** The links example gained `stat -c '%h %F %n'`, so the figure's link counts match real output (2 / 2 / 1).
   - **Prose.** It walks through the figure, then the example. The separate inode paragraph was merged into that walk-through, so the term is defined once.
4. **Chrome, overloaded labs, green.**
   - **No more cards.** The labs no longer use `.lesson-lab`, eyebrows, visible titles, borders or fills. Each is a `section` named by an `aria-label` (the old question), with a lead question in the prose before it. Controls sit under the drawing, and the result is one live sentence.
   - **The stream lab is split in three:**
     - **§5 routing lab (`LinuxStreamsLab`).** Four basic presets. Its SVG draws descriptors 1 (amber, solid) and 2 (blue, dashed) of one program into four destinations: wc -l, the terminal, result.txt and errors.txt. Each destination shows what it receives; unused ones are dashed.
     - **Order lab (`LinuxRedirectOrderLab`), in the §5 Deeper section.** A step-by-step descriptor table for the two orders.
     - **Pipeline-status lab (`LinuxPipelineStatusLab`), at the pipeline-status paragraph.** The exit-7 checkbox and a pipefail checkbox.

     The "try it in your terminal" block is now one sentence of prose after the lab, and the code blocks are gone.
   - **The permission explorer is split in two:**
     - **Path lab.** An SVG lookup chain, `/` → `project/` → `data/` → `run.csv`, with group r/w/x cells, an amber lookup arrow and a drawn × where search fails. Three checkboxes control it. The r/w/x key moved into the prose as a table.
     - **`PermissionModeLab`, beside the §6 mode-digit paragraph.** It draws the owner, group and other digits with the class in use outlined. Results are a list of operations, not a table.
   - **Path lab layout.** The tree comes first. Start directory, path and operation sit directly under it, and the preset select became a short row of example buttons. Below them are the segments, the live step sentence and Back / Next step / First step. The variation disclosure is now one prose sentence.
   - **Green.** "shell is here" is now a filled light-neutral pill with a dot. The lookup marker is an amber outline with "← lookup". The prose names the markers by shape. No green or olive remains in the topic CSS.
5. **Text size.** All lab and figure text is in em of the prose size. Measured SVG labels:

   | Layout | Prose | SVG labels |
   | --- | --- | --- |
   | 768 px, 32 px text | 32 px | 21.8–27.4 px (were 10–13 px) |
   | 1280 px, 32 px text | 32 px | 24–27.9 px |
   | 1280 px, default text | 16 px | 12.4–13.9 px |

   The path tree's HTML entry names are 0.95 em, about 30 px at 32 px text.

### Diagram and illustration gaps
1–4. Drawn; see material findings 2 and 3.
5. **Pipeline.** `LinuxPipelineFigure` sits in §4 where the pipe first appears, after a short definition of descriptors 0, 1 and 2.
   - It draws `grep -F WARN logs/run.log` and `wc -l` as two process boxes, with ports 0, 1 and 2 on their edges.
   - grep opens its file by name, and its stdin is marked unused.
   - An amber pipe carries "WARN slow / WARN retry" into wc's stdin.
   - Both stderr lines run dashed blue to the terminal, and wc's stdout writes 2.
   - Each box shows its exit status, and the prose says Bash reports the last command's status.
   - The §5 pipeline-status lab reuses the same drawing for the stream program.

### Minor findings
1. **Process language.**
   - The recording history is gone. The deeper box is now "Platform differences", written as an instruction: use a Linux filesystem; Git Bash/MSYS, macOS and `/mnt/c` differ; any recent release works.
   - "Four focused explorers…" is replaced by a learner sentence.
   - The three lab notes became learner statements of what each drawing holds fixed.
2. **Overflow.** Page overflow is 0 px at every layout. No lab or figure scrolls sideways; the permission lab has no table now. The 160-character path wraps (`overflow-wrap:anywhere`). Not fixed here: the remaining `LessonTable`s and code blocks belong to the shared reader. A shared table change is in progress, and code blocks scroll inside their own frame, as elsewhere.
3. **Path lab layout.** Fixed; see material finding 4.
4. **Terminated, not exited.** The process lab now reads "Terminated by SIGTERM: status available". The closing summary says "one that has terminated".
5. **§3 lead.** §3 opens with a bridge from paths and a prediction question before the programme.
6. **Readouts.** Lab readouts are plain sentences, inline `<code>` and `<output>` lines. None has Copy or Download controls.

### Still open
- **Labels at 390 px with 32 px text.** The SVG drawings fill the column, and their labels render at 11.1–13.9 px against 32 px prose, as in the sibling lessons. They are legible and do not overlap. Recomposing them for narrow widths would need a separate narrow layout for each figure.
- **Shared tables and code blocks (minor 2).** `LessonTable` reflow and code-block wrapping at 390 px are outside this topic's files.
- **Historical review scripts.** `scripts/review-linux-lesson.cjs` and `scripts/review-programming-batch-four.cjs` point at the dev server and at removed class names (`.linux-path-shell-tag`, `.linux-stream-output-grid`, …). They are not part of CI and were left unchanged.

### Follow-up: labels under 12 px at 390 px (closure finding)
The closure check found three drawings with labels under the 12 px floor at 390 px with a 32 px default font. These were the layers figure (11.1 px), the process-lab state diagram (11.7 px) and the redirection-order lab (11.4 px). All three now switch layout when their column is narrower than 24 em. `useNarrow` in `LinuxFigures.jsx` measures the column against the figure's own font size with a ResizeObserver.
- **Layers.** Full-width stacked bands on a 260-unit drawing. The right-hand return column is dropped; the `ls` box now says "writes the listing to the terminal".
- **State diagram.** A single 260-unit column: not started, running, stopped, terminated, reaped.
  - Stop and continue form a loop between running and stopped: SIGSTOP goes down, SIGCONT comes back up.
  - SIGTERM runs down a left gutter from running to terminated.
  - The zombie note is now a third line in the terminated node.
- **Redirection order.** Each step is a row of full-size text: `fd 1 → …` and `fd 2 → …`. The descriptor the step sets is amber and outlined, followed by what the terminal and `combined.txt` receive.

Also fixed:
- The process readout no longer breaks `kill -STOP` at its hyphen: each command token is kept whole.
- The mode list's shared notes no longer break "executable/interpreter" or "sticky-bit" mid-word: the display adds a break opportunity after the slash and uses a non-breaking hyphen.

Checks, on a fresh production build in `dist-fix-linux` on port 5968:
- **Label size** (`fix-evidence/minfont.cjs`, the reviewer's script with base URL and profile as parameters; output in `fix-evidence/minfont-390-768-1280.txt`). At 390 px with 32 px text, every figure and lab is at least 12.4 px:

  | Drawing | Smallest label |
  | --- | --- |
  | layers | 16.2 px |
  | process state diagram | 16.2 px |
  | redirection order | 28.8 px (now HTML text) |

  At 768 px and 1280 px, every drawing is at least 21.8 px.
- **All states.** `browser-check.cjs` now also fails on:
  - any SVG label rendered under 12 px;
  - any word broken across lines that would fit on one line (break check).

  It ran at all five layouts with 185 swept states each. Every layout passes all of the following:
  - no label under 12 px, and no broken words;
  - no text past its box edge (box-edge check);
  - no line through a label (arrow-text check);
  - no overlaps, no element outside a figure, and 0 px page overflow;
  - no console errors, and no practice phrase in the body or any lab state.

## Closure

Closure reviewer (original reviewer), 2026-11-27. Production build on http://localhost:4795 (dist-review, 14:04). It is newer than every source of this topic. Edge with a real 32 px default font (`html` 32px confirmed) at 1280, 768 and 390 px. The bar applied is the closure brief's: at 390 px with a 32 px font every drawing label must be at least 12 CSS px.

**Verdict: not closed. One material item remains: three drawings have labels below 12 px at 390 px.**

Checked:
- **Rendered page.** 10 SVGs and 5 figures. 0 px page overflow at every width, no console errors. No figure or lab scrolls sideways. The tables stack at 390 px; the over-wide `TH`s are the stacked table's hidden header row. Only shell code blocks scroll, inside their own frames. The one raw-text hit is `/dev/null` in code.
- **Drawings.** `closure/b2-arrowtext.cjs`, `b2-boxedge.cjs` and `b2-wordbreak.cjs` over every figure and lab state at three widths.
  - arrowtext: clean.
  - boxedge: the hits are a "(start at the root)" span inside the path lab, 311 px outside its box under the "Start from the root" example. It is not painted in any screenshot (`boxedge/R2-*.png`), so it is a hidden accessible label, not a visible overrun.
  - wordbreak: the only splits are at a slash or hyphen ("executable/interpreter", "sticky-bit") and in the investigation's long download filename. All are acceptable break points.
- **Text size.** `review/b2/minfont.cjs`; output in `closure/lin2/minfont.txt`.
- **Native examples.** I re-ran all nine page programmes in WSL Ubuntu from `~` (`review/b2/runwsl.mjs`): 9/9 match the printed output, including the links example's new `stat` line.
- **New practice answers in WSL** (`closure/lin2/checkpoints.sh`):
  - unquoted `cp results 2024.csv backup/` prints two "cannot stat" errors, exits 1 and copies nothing;
  - with `drafts` at mode 300: `ls` gives status 2, `cat` of a known file works, `touch` works, and `rm -f` removes a file made read-only with `chmod 400`;
  - `train.sh` writing both lines to stdout puts both in metrics.txt and leaves warnings.txt empty.
  
  All match the solutions. None of the settings appears in the body or any lab state.
- **Findings closed** (each confirmed on the rendered drawings):
  - **Original material findings 1–5.** Layers, process tree, state diagram, inode figure and pipeline figure are drawn. The stream and permission explorers are split. There is no card chrome and no green ("shell is here" is now a neutral pill).
  - **Diagram gaps 1–5.** The inode before/after figure matches `stat` link counts 2/2/1 and the dangling rename. The process state diagram's "TERM waits for CONT" matches native behaviour.
  - **Minor 1–6.**
- **JSX.** `node scripts/find-jsx-comma-text.mjs` on the topic and its changed `.jsx` files: clean.

Remaining:
1. **Material. Labels below 12 px at 390 px / 32 px text** (at 768 and 1280 px they are 21–28 px). Smallest label; how many labels are under 12 px:
   - `LinuxLayersFigure`: 11.1 px; 18 of 30 (`closure-layers-390-32px.png`);
   - the process lab's state diagram: 11.7 px; 15 of 22 (`closure-process-states-390-32px.png`);
   - `LinuxRedirectOrderLab`: 11.4 px ("step, left to right"); 4 of 19 (`closure-redirect-order-390-32px.png`).
   
   Every other drawing (path lab, pipeline, routing, pipeline status, both permission labs, inode, process tree) is at least 12.4 px and passes. Required fix: a narrow composition for these three, below about 24 em of column.
   - **Layers:** drop the right-hand "listing text" return column. Stack the terminal, shell, `ls` process and kernel bands full-width. Put the `cd data` builtin note under the shell band. Draw the return path as a short labelled arrow at the left edge.
   - **State diagram:** a single vertical column (not started → running → stopped/terminated → reaped), with the SIGSTOP/SIGCONT pair as a side loop on "running". Put the zombie note under "terminated".
   - **Redirect-order table:** lay the two steps out as rows of "step: fd 1 → …, fd 2 → …" text at full size.

Scratch: `scratchpad/closure/lin2/` (capture report, text dump, `arrowtext/`, `boxedge/`, `wordbreak/`, `minfont.txt`, `sh/`, `checkpoints.sh`).

## Closure recheck (2026-11-27)

Closure reviewer, on the fresh closure build at http://localhost:4796. Edge with a real 32 px default font (`html` 32px confirmed) at 390, 768 and 1280 px.

**Verdict: ACCEPT.** The one material item from the Closure section (labels below 12 px at 390 px) is closed.

Checked:
1. **Label size, measured in every reachable state.** I used `review/b2/minfont.cjs` over the opening state, every select option, checkbox and button, and every Next step. The output is in `closure/lin3/minstates.txt`. Results at 390 px:

   | Drawing | Smallest label at 390 px | Before |
   | --- | --- | --- |
   | `LinuxLayersFigure` | 16.2 px | 11.1 px |
   | Process-lab state diagram | 16.2 px | 11.7 px |
   | `LinuxRedirectOrderLab` | 28.8 px | 11.4 px |
   | All other drawings | at least 12.4 px | |

   The page-wide minimum is 12.4 px at 390 px, 21.8 px at 768 px and 24.0 px at 1280 px.
   - The narrow layers figure is full-width stacked bands (`closure/lin3/w390-02-*.png`). The `cd data` builtin note sits inside the shell band, and the `ls` process box says it writes the listing to the terminal.
   - The state diagram is a single column with the stop/continue loop at the side (`w390-21-*.png`). Its labels are clear of the edges.
2. **Word breaks** (`b2p-wordbreak`). The remaining hits are the "executable/interpreter" break, now at the slash, and the investigation's long download filename. Both break at legitimate points, not inside a word.

Regression checks against 4796:
- Capture report: 0 page overflow and no console errors at every width. No figure or lab scrolls sideways.
- `b2p-arrowtext`: clean.
- `b2p-boxedge`: the only hits are the same unpainted "(start at the root)" accessible label in the path lab that was recorded in the Closure section. Nothing visible overruns.
- The native examples were re-run 9/9 in WSL in the previous round, and no example source has changed since.

Scratch: `scratchpad/closure/lin3/`.
