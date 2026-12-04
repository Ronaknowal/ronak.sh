# OS Processes, Virtual Memory & Isolation — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

The explanations are accurate and well qualified, and every programme reproduces its output. The lesson's canonical pictures are missing: a process with its parts, the process-state diagram, an address-space layout, and the virtual-pages → page table → physical-frames figure. They are tables, sentence strips or text panels. Two practice answers are printed in the body, and one is also reachable in a lab.

Evidence: rendered page at http://localhost:4795/learn/topic/os-processes-virtual-memory-isolation.
- **Captures:** Edge persistent profile with `default_font_size` 32; computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. Captured and inspected:
  - the `nt-flow` strip (§1);
  - the `foundation-rule` box (§4);
  - `SeparateAddressFigure`;
  - the three labs, at each width.
- **Lab sweep (390 px):**
  - scheduler: both time slices × both I/O options, stepped to step 7;
  - translation: both processes × four addresses × read/write, stepped to step 4;
  - sharing: both contracts, stepped to step 4.

  No `undefined`/`null`/`NaN`/`Infinity`, no SVG text outside its SVG, nothing outside a lab box, no page overflow, no console errors. Every final state was read and checked against the stated model. The offset strip (16 buttons) was spot-checked, not swept.
- **Code:** all four Python programmes (`child`, `translation`, `mappings` with fork/mmap, `worker`) were run with WSL Ubuntu Python 3.12.3. Every output equals the page's expected output. The changed worker inputs in the final checkpoint were recomputed: `-2` → 4; `""` → status 2, "invalid integer". So was the 32-byte page arithmetic (3·32+6 = 102).
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `OsFoundationsLabs.jsx` and `SystemsMechanismFigures.jsx`: no findings.
- **Scratch:** `scratchpad/review/sys4/os/`, `osrun/`.

Shared observation (not counted per topic): the three labs use the shared Investigation component. Its card frame, kicker banner ("ONE CPU · TWO SAVED CONTEXTS", "VIRTUAL BYTE → PAGE ENTRY → PHYSICAL BYTE") and fixed-px field labels are being fixed centrally. Control order, opening states and topic-owned styling are recorded below.

## Material findings
1. [C] The process and its address space are never drawn (failure modes 3 and 15).
   - **§1, the process.** §1 defines a process by its parts (PID, registers and instruction position, address space, open resources, state), but the parts are a five-row table. The only figure is an `nt-flow` strip of four sentences, "Program + input / OS creates a process / CPU executes instructions / Parent collects result", separated by rules. That is prose in a row, not a mechanism.
   - **§1, fork/exec/wait.** These are a table. No parent/child picture shows that fork copies the process, exec replaces its image with the PID kept, and wait collects the status.
   - **§2, process states.** "ready, running, waiting, stopped, exited" are named in prose, but the state diagram every OS text draws is absent. The scheduling lab shows them only as words in a table column.
   - **§3, address space.** The address space is a table, with the caption "not… a scale drawing". No vertical address-space picture shows code, data/heap, the mapped region, stack and unmapped gaps with permissions.

   See diagram gaps 1–3.
2. [C] The paging figure is not the canonical picture (failure mode 15).
   - **What the lab draws.** `AddressTranslationLab`'s SVG is three boxes: "Virtual 22 = page 1 · offset 6" → "A's page 1" → "Frame 3" (`translation-lab-768.png`). The page table is a separate HTML table below the SVG. Physical memory is never drawn, so a frame is never seen as a numbered row of physical memory.
   - **What it should show.** Two processes' virtual pages map into one shared column of physical frames. That is the picture that teaches "the same virtual address can reach different data" and, in §6, "separate maps can reach the same frame".
   - **The worked example.** §4's worked example (22 = 1×16+6 → 54 / 86) is a bordered `foundation-rule` box of text.
   - **`SeparateAddressFigure`.** It is a text lane: "Virtual 22 → Frame 3 → Physical 54".

   See diagram gap 4.
3. [D] Two practice answers are on the page, and one is reachable in a lab (failure mode 16).
   - **31 versus 32 (`…isolation.jsx:65`).** "With 16-byte pages, what changes between virtual byte 31 and byte 32 in A's map?" The translation programme printed directly above it ends with `assert translate("A", 31) == 63` and `assert translate("A", 32) == "valid page: fault service required"`, which is the answer. The lab also reaches both states: offset button 15 on page 1 gives "physical byte 63", and offset 0 on page 2 gives the fault-service state.
   - **Page size 32 (`:110`).** "…change the translator's page size to 32 … where does virtual 38 go?" (answer 102). In the translation lab, selecting process A and address "38 · page 2" prints "6 × 16 + 6 = physical byte 102". The number is the same, but the mechanism is different (a demand-allocated frame 6). A learner who checks the lab is shown the expected number for the wrong reason.

   Fix:
   - Ask about a boundary the programme does not assert, e.g. bytes 47 and 48 in B's map (page 2 offset 15 against page 3: valid nonresident against unmapped).
   - Change the page-size checkpoint to an address whose answer the lab cannot print. Any address from 32 to 47 collides, because the lab's page 2 → frame 6 gives 96 + offset, the same as the 32-byte answer. Use virtual 50 with 32-byte pages: page 1, offset 18, physical 114. In the lab, 50 is unmapped page 3, and the answer exercises an offset larger than the old page size.
   - Make the lab's demand-allocated frame something other than 6, or give A and B different frames (see minor 1).
4. [C] Lab control order, overload and opening state (failure mode 4; playable immediately).
   - **Translation lab.** It has three selects, then a lead sentence, then a 16-button offset strip with a two-sentence note, then the SVG, a table, the feedback, and the stepper last. The controls sit above the drawing, and the stepper is below both the table and the feedback.
   - **Translation lab opening.** It opens on "Step 1 of 4" with the frame box reading "Pending / check first", so the physical address appears only after three clicks.
   - **Scheduling lab.** It has no drawing at all (`scheduling-lab-768.png`): a status sentence, a table, two numbered text lists and a feedback line. The timeline `<ol>` is empty at the opening state (Time 0, "not started"), and the stepper sits at the very bottom.
   - **Sharing lab.** It opens before the write. Its instruction says "Compare private and shared mappings while writing 7 or 9", but no control chooses the written value; the only control is the mapping contract.

   Fix:
   - open each lab on an informative completed state (the translation resolved to 54; the schedule run to time 6; B's write done);
   - put one compact control row directly under each drawing;
   - fold the offset strip into the drawing as the 16 cells of the selected virtual page, so clicking a cell is the address control;
   - correct the sharing lab's instruction.
5. [E] `SeparateAddressFigure` labels collide at large text (failure mode 9). At 768 px with 32 px text, the "Process A" / "Process B" heading, in a fixed 70 px grid column (`mechanism-figures.css:29`), wraps and overprints "Virtual 22" (`separate-address-overlap-768.png`). The lane values are fixed at 15/12 px (`:30–31`), so the entities of the figure are less than half the size of the 32 px prose. At 390 px the lane wraps "page 1 | offset 6" mid-pair.
6. [C] Green fills in topic-owned SVG (theme rule):
   - the translation lab's page-entry box uses `fill="#151b17" stroke="#8aac92"` (`OsFoundationsLabs.jsx:48`);
   - the sharing lab's process boxes use `fill="#1c221a" stroke="#8eab91"` (`:83`).

   Recolour to the neutral/amber palette. Give processes A and B identity colours and give frames a neutral memory colour, kept the same across the translation and sharing labs.

## Diagram and illustration gaps
1. **Anatomy of a process (§1, material).** Proposed, after §1's first paragraph: one process box for "analysis.py (PID 4201)" containing:
   - a CPU-context strip (instruction pointer, registers);
   - a miniature address-space bar;
   - a file-descriptor table (0 stdin, 1 stdout, 2 stderr, 3 `data.csv`);
   - a state tag "running".

   Beside it, a second instance of the same program has PID 4202 and its own copies of every part, while both point at one program file on disk. This makes "program ≠ process" visible and gives the table's five rows a place to point.
2. **fork / exec / wait (§1 H3, material).** Proposed: three successive states of a parent and child.
   - After fork: the child box is a copy with a new PID and the same image.
   - After exec: the child's image is replaced by `python worker.py`, with its PID unchanged.
   - After exit and wait: the child shrinks to a zombie status record, and an arrow carries "status 0" to the parent, which reaps it.

   This replaces the lifecycle table and links back to Linux Basics' process tree.
3. **Process state diagram (§2, material).** Proposed: the states as nodes:
   - Ready;
   - Running;
   - Waiting (I/O);
   - Stopped;
   - Exited.

   Edges are labelled "scheduled", "time slice ends", "requests I/O", "I/O completes", "SIGSTOP/SIGCONT" and "exit". The scheduling lab highlights each process's current node. The lab also needs its timeline drawn as a proper Gantt strip (time 0–6 on an axis, A and B in identity colours, A's waiting interval drawn as a hatched bar on A's row), with the saved-context boxes beneath it.
4. **Virtual pages → page table → physical frames (§3–§4, material).** Proposed as the shared picture for §3, §4 and §6:
   - Two vertical virtual address spaces, A and B, each split into pages 0–3 with permission tags (r-x, rw-, rw- nonresident, unmapped/hatched).
   - A small page table beside each: page → frame, with present and permission bits.
   - One central physical-memory column of numbered frames 0–7.
   - Arrows: A1 → frame 3, B1 → frame 5, A0 and B0 → frame 0 (shared read-only code). A2 and B2 have no arrow, marked "not present".

   The worked example sits on top: virtual 22 drawn as a 16-cell page with cell 6 highlighted, and the same cell 6 highlighted in frame 3 (physical 54). The translation lab then highlights one arrow and cell. §6's copy-on-write lab reuses the same columns, with B1's arrow moving from frame 2 to a new frame after the write.
5. **Address-space layout (§3, material).** Proposed: one vertical bar from address 0 up, showing:
   - an unmapped low region;
   - code (r-x);
   - data/heap (rw-, with an arrow showing upward growth);
   - a large unmapped gap;
   - a mapped library or file (r-- / r-x);
   - stack (rw-, growing downward).

   Mark resident pages with a fill and nonresident ones with an outline, so "allocated virtual space is not necessarily resident" is visible. Note "not to scale; ASLR moves regions" on the drawing.
6. **Isolation layers (§7).** Proposed: nested boxes. A process (address space) sits inside a container (namespaces + cgroups) on a shared host kernel, beside a VM with its own guest kernel on a hypervisor. Arrows show what still crosses each boundary: the shared filesystem for the process and the container, a shared kernel for containers. Currently this is a table; minor if the other gaps are fixed.

## Minor findings
1. [A] The translation lab demand-allocates page 2 to **frame 6 for both A and B** (`physical byte 102` in both). Two processes' private anonymous pages would get distinct frames. As drawn, it suggests the fault handler shares a writable private frame between processes, which contradicts §6. Give B a different frame.
2. [B] The opening's section index skips §5 ("A fault is an event to interpret") and §7 ("Know what the boundary does and does not isolate"). Six entries are listed for eight sections.
3. [B] Process and model language reaches learners:
   - "A browser diagram never launches a real process" (`:26`);
   - each lab's closing "A deterministic one-core round-robin model…/One-level page-table model…/Two processes, one illustrative page…" note;
   - the figure caption's "it is not a measured layout of your computer".

   State the model's limits once in prose.
4. [E] At 390 px with 32 px text, six tables scroll sideways (523–679 px against 350). At 768 px the isolation table scrolls (703/691).
5. [C] The "Deeper branch: virtual size, residency and memory pressure" section is a headed side panel (`nt-deeper lesson-teaching-section`). Fold it into the flow as a marked "Deeper" paragraph group.
6. [B] §3 says actual layout varies, but the TLB is introduced in §5's table before the paragraph that defines it ("The TLB, or translation lookaside buffer, …" follows the table). Move the definition above the table.

## Verified clean
- All four Python programmes reproduce their printed output in WSL Ubuntu, including the Linux-only fork/mmap private-versus-shared comparison.
- The scheduler's four schedules follow the stated round-robin rule. Final counters are A = 2 or 3 and B = 30, and the I/O wait occupies two intervals. Translation states follow the table: page 0 read-only, write → protection fault, page 2 demand fault, page 3 unmapped. The sharing lab gives private → A 7 / B 9 on frames 2/5, and shared → both 9.
- Correctness of fork/exec/zombie, TLB miss against page fault, RSS/PSS double counting, `/proc/self` referring to `cat`, and `os._exit` after fork.
- Every blueprint outcome is taught. No raw TeX or literal `undefined`/`NaN` on the page, no page-level overflow, no console errors, no JSX comma-text defects.

## Corrections

Fixed 2026-11-27 by the topic author (mode: improve, scoped to this record).

Evidence (all in `fix-evidence/`):
- `run-native-examples.mjs` → `native-examples-results.json`: all four page programmes (child, translation, fork/mmap mappings, worker) run in WSL Ubuntu, Python 3.12.3, and match their printed output (4/4). The translation programme's code-page rights changed from `"r"` to `"rx"` to match the drawings; its output is unchanged.
- `native-checks.py` → `native-checks.stdout.txt` (exit 0, stderr empty). In WSL it checks the new drawing and answer claims:
  - fork gives a new PID, and exec keeps it (fork returned 643; the exec'd program printed 643);
  - an exited, unwaited child shows state Z; wait collects status 0 and the `/proc` entry disappears;
  - process C's virtual 31 → 159 and 32 → 128; with 32-byte pages B's virtual 50 → 178, and with 16-byte pages 50 is unmapped; 22 → 54 / 86;
  - the worker gives 4 for -2 and status 2 "invalid integer" for "".
- `check-practice-leaks.mjs` → `practice-leak-results.json`. It builds all 292 reachable lab states (256 translations including the 16 physical addresses each frame row draws, 8 sharing steps, 28 schedule steps), adds the lesson outside the checkpoints and every programme with its output, and searches for the changed answers and setups (159, 128, 178, offset 18, frame 9, frame 8, 1 × 32, 5 × 32, process C, virtual 50, page size 32, 32-byte). 0 hits. One recorded contrast: the lab can show virtual 50, but as page 3, unmapped, with 16-byte pages, which is the difference the answer explains. Reachable translation addresses are 0–111.
- `browser-check.cjs` → `browser-check-results.json` and ten screenshots. Production build (`dist-fix-osproc`, port 5970) in Edge with a real 32 px default font at 1280, 768 and 390 px, and the default font at 1280 and 390 px. At each layout it inspected the seven figures and swept 292 lab states: every schedule step of both time slices with and without I/O; every process × page × byte × access, by clicking the drawn cells; every step of both sharing contracts; plus arrow-key movement in the byte row.
  - Final run: 0 problems at every layout. No text overlaps, no line or arrow through a label, no label crossing a box border or the offset band, nothing outside a drawing, figure or lab, no sideways scrolling, page overflow 0, no console errors, no literal undefined/NaN/null/Infinity, no raw notation, no practice phrase in the body or any lab state.
  - Smallest drawing label: 12.4 px at 390 px (both font settings), 24.4 px at 768 px with 32 px text, 26.8 px at 1280 px with 32 px text. Every drawing is at most 368 units wide with 13-unit labels, so none needs a separate narrow layout and none scrolls.
  - Earlier runs caught a "rw- · absent" tag wider than its page cell, the frame label crossed by the translation arrow, a physical-memory label crossed by page-table arrows, "requests I/O" crossed by the exit edge, a last time tick past the drawing, and focus outlines outside the lab. All were fixed and rechecked. I looked at every figure and lab capture at 768 and 390 px.
- `node scripts/find-jsx-comma-text.mjs` on the topic, `OsFigures.jsx` and `OsFoundationsLabs.jsx`: no findings. I opened the rendered checkpoint answers and read them.

Files:
- **New:** `OsFigures.jsx` (seven drawings and drawing helpers) and `os-drawing.css`. Its vocabulary: A or the parent is amber and B or the child is blue in every drawing; frames are neutral; filled = resident, dashed outline = valid but not resident; grey hatching = unmapped; a pale outline = selection; salmon with a drawn × = an access that stops. No green or olive.
- **Rewritten:** the topic entry, `OsFoundationsLabs.jsx` and `os-foundations-model.js`.
- **Changed:** `os-foundations-examples.js` (code-page rights `"rx"`).
- The topic no longer imports `SeparateAddressFigure`, `mechanism-figures.css` or `systems-structures.css`. Those shared files were not edited (the arrays lesson still uses them). No shared reader file was edited.

### Material findings
1. **The process and its address space are drawn (gaps 1, 2, 3 and 5).**
   - **§1 `ProcessAnatomyFigure`** replaces the `nt-flow` sentence strip. `analysis.py` on disk is run twice: PID 4301 (running, next line 12, registers on the CPU) and PID 4302 (ready, next line 3, registers saved). Each has its own CPU context, a miniature address-space bar (code, heap, unmapped gap, stack) and its own open-file table (0 stdin, 1 stdout, 2 stderr, 3 data.csv). A walk-through follows; the five-row table stays as the named companion.
   - **§1 `ForkExecWaitFigure`** replaces the lifecycle table. After fork, child PID 4201 is a copy of bash. After exec, bash is struck through and replaced by `python worker.py`, with the same PID. After exit and wait, a dashed zombie record keeps status 0, and an arrow carries 0 to the parent, which reaps it. The walk-through carries the old table's content and links to Linux Basics.
   - **§2 `ProcessStateFigure`**: Ready, Running, Waiting, Stopped and Exited, with edges created, scheduled, time slice ends, requests I/O, I/O completes, SIGSTOP/SIGCONT and exit. The prose says SIGSTOP can arrive in any live state and is drawn from Ready for simplicity.
   - **§3 `AddressSpaceFigure`** replaces the region table. A vertical bar runs from address 0 up: unmapped, code r-x, data + heap rw- (grows up, two pages not resident), a large unmapped gap, a library or file (r-x or r--), unmapped, and the stack rw- (grows down). Filled pages are resident and outlined ones are not. "Not to scale" is on the drawing, and ASLR is in the next paragraph. The r/w/x notation is defined before the figure.
2. **Paging is drawn (gap 4).**
   - **§4 `PageTableFigure`**: A's virtual pages 0–3 with permission tags, A's page-table entries, one row of physical frames 0–7, then B's entries and pages. A0 and B0 → frame 0 (shared code), A1 → 3, B1 → 5. Page 2 is "not present" with no arrow, and page 3 is hatched with "no entry". It is laid out in rows so it fits a 350 px column.
   - **§4 `OffsetFigure`** replaces the `foundation-rule` box and `SeparateAddressFigure`. It shows virtual page 1 (bytes 16–31) with 22 highlighted, A's frame 3 (48–63) with 54 and B's frame 5 (80–95) with 86, a dashed column marking offset 6 through all three rows, and both sums.
   - **The translation lab** now draws the same objects: the selected process's four pages, the selected page's 16 bytes, its page-table entry, and the frame's 16 physical bytes with the same offset highlighted (or a dashed row and a × when no byte is reached). The page and byte cells are the controls (radio groups: click, or arrow keys, Home and End). The page-table HTML table is gone.
   - **The §6 sharing lab** reuses the same identities and frames. Just after a fork-like start, A's and B's page 1 both map frame 3 (17), and B writes 42. Private: B is copied to frame 5, the frame §4 shows. Shared: both stay on frame 3. The values match the translation lab (A reads 17, B reads 42).
3. **Practice leaks.**
   - **31 versus 32** is replaced. A third process C maps page 1 → frame 9 and page 2 → frame 8; virtual 31 → 159 and 32 → 128, so neighbouring virtual bytes land in non-neighbouring, reversed frames. The programme's asserts no longer answer it, and the lab cannot reach frames 8 or 9 (its addresses stop at 111).
   - **Page size 32** now asks for B's virtual 50 with B's page 1 still in frame 5: page 1, offset 18, 5 × 32 + 18 = 178. Nothing in the lab or programmes prints 178. The lab shows 50 only as unmapped page 3, which the answer explains. I used B rather than the reviewer's A → 114 so that the object changes as well as the number.
   - Demand frames are now A → 6 and B → 4 (see minor 1).
4. **Lab order, overload and opening state.**
   - All three labs open on a completed state: the schedule at time 6, A reading virtual 22 → physical 54, and B's write done. Each has a lead sentence stating its question in the prose just before it, because the shared wrapper now hides lab titles.
   - **The scheduler** now has a drawing: a state row with A and B tokens on their current states, a Gantt strip (time 0–6, A amber, B blue, A's I/O wait as an amber-striped dashed bar on A's row) and both saved contexts (counter and the three instructions, the next one outlined). One control row below: Back, Next, Start, End, time slice and A's middle instruction. The table, text lists and timeline list are gone.
   - **Translation**: the offset strip and the stepper are gone; the drawing shows every stage at once. The controls below it are Process A/B and Read / Write 99.
   - **Sharing**: the instruction no longer promises a choice of value. The controls are the mapping contract and the step buttons.
5. **`SeparateAddressFigure` collision.** Replaced by `OffsetFigure`, whose labels are SVG text in a 360-unit drawing with no fixed-px grid column.
6. **Green fills.** Gone. All topic drawings use `os-drawing.css`, with amber/blue identities and neutral frames, the same in the translation and sharing labs.

### Diagram gaps
1–5. Drawn; see material findings 1 and 2.
6. **Isolation layers.** `IsolationFigure` replaces the §7 table. An ordinary process (own memory map; threads share one heap) and a container (namespaces: own view of PIDs, files, network; cgroups: limits) around a process both sit directly on the host-kernel band. A virtual machine holds its own process, guest kernel, virtual disk and hypervisor. Everything sits on a hardware band, "CPU · RAM · disk with host files". The walk-through carries the old table's "does not provide" column.

### Minor findings
1. **Demand frames.** A's page 2 gets frame 6 and B's gets frame 4. The readout names whose page gets which frame, and the prose after the lab says they differ because each page is private.
2. **Section index.** The `sections` list now has all eight sections. The shared opening no longer renders this prop, but the list is kept correct.
3. **Process language.** "A browser diagram never launches a real process", the three lab closing notes and the figure caption are gone. The model's limits are stated once in §1 (one core, a few instructions, 16-byte pages). The scheduler's own limit (switches cost nothing; I/O completes at an interval boundary) is one sentence after that lab, and the translation lab's omissions (TLB, eviction, allocation failure) are one clause after it.
4. **Tables at 390 and 768 px.** Three of the six tables (lifecycle, address-space regions, isolation layers) are replaced by drawings. The two remaining `LessonTable`s (process parts and the §5 events) belong to the shared table component, whose reflow change is in progress elsewhere. Page overflow is 0 at every layout.
5. **Deeper section.** It is now `os-deeper`, a left-ruled paragraph group titled "Deeper: virtual size, residency and memory pressure" in the flow, as in the Python Basics lesson.
6. **TLB order.** The TLB definition now comes before the §5 table; the multilevel-page-table sentence follows the table.

### Still open
- **Historical verifiers.** `scripts/verify-systems-structures.mjs` asserts the old sharing values (9/7), and `scripts/verify-visual-refinements.mjs` asserts demand frame 6 for both processes. Both encode the previous model and now fail on those assertions. They are not in the package check scripts and are outside this topic's files, so they were left unchanged; they need updating or retiring.
- **Shared tables.** See minor 4.

## Closure

Closure reviewer (independent; also the original reviewer), 2026-11-27, against the fresh build on http://localhost:4796. Verdict: **ACCEPT**. Every material finding and diagram gap is closed. One item is outside the topic and is listed under Remaining.

### Checks run
- **Large-text captures.** Edge persistent profile with `default_font_size` 32; `html` font size confirmed 32px at 1280, 768 and 390.
  - Inspected at each width: all seven new drawings (`ProcessAnatomyFigure`, `ForkExecWaitFigure`, `ProcessStateFigure`, `AddressSpaceFigure`, `PageTableFigure`, `OffsetFigure`, `IsolationFigure`) and the three labs, in their opening and completed states.
  - Sharing lab: before and after B's write.
  - Translation lab: A and B, all four pages, byte cells and Read/Write.
- **Every state, all checks** (`scratchpad/closure/allstates.cjs`): 339 states over 390, 768 and 1280.
  - Coverage: every select combination, and every button and cell control clicked in turn, with step buttons run to both ends.
  - Checks per state: drawing text under 12 px (the narrow bar), stroke through text (pattern and marker definitions excluded), text crossing its box, broken words, elements outside the root, scrollers, literal undefined/NaN/Infinity/null, page overflow and console errors.
  - Result: **0 hits**.
  - The first pass flagged hatch-pattern `<line>`s inside `<pattern>` definitions. These are false positives: pattern content is not painted at its definition coordinates. I confirmed this and excluded them.
- **Page.** No page overflow at any width. No table scrolls (the remaining two `LessonTable`s reflow); only code blocks scroll at 390 px. No raw TeX and no console errors. "On the left / in the middle" in the §7 walk-through matches the isolation drawing, which stays side by side at 390 px.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `OsFigures.jsx` and `OsFoundationsLabs.jsx`: no findings.
- **Programmes:** all four (`child`, `translation`, `mappings` with fork/mmap, `worker`) re-run in WSL Ubuntu Python 3.12.3; each equals its printed output.
- **New answers recomputed** (Python `-B`): C's 31 → 9·16+15 = **159**; C's 32 → 8·16+0 = **128**; B's 50 with 32-byte pages → 1·32+18 → 5·32+18 = **178**.
  - In the rendered text, 159, 128, 178, "process C" and "frame 8/9" appear only in the checkpoint prompt and its answer.
  - The lab's frames stop at 6 (physical bytes 0–111), so none of the three numbers is reachable.
  - The lab shows virtual 50 only as unmapped page 3, the contrast the answer explains.

### Findings
1. **Process anatomy, fork/exec/wait, the state diagram and the address-space layout** (material 1; gaps 1, 2, 3, 5): closed. Each is a real drawing placed before its walk-through.
2. **Canonical paging picture** (material 2; gap 4): closed.
   - `PageTableFigure` draws A's and B's pages and entries around one physical-frame row (A0/B0 → 0, A1 → 3, B1 → 5).
   - `OffsetFigure` carries offset 6 through the three byte rows to 54 and 86.
   - The translation lab draws the same objects live, and the sharing lab reuses frames 3 and 5 with consistent values (17, 42).
3. **Practice leaks** (material 3): closed, as recomputed above.
4. **Lab order, overload and opening** (material 4): closed.
   - Every lab opens on a completed state.
   - The scheduler draws a state row, a Gantt strip (A's wait striped) and the saved contexts.
   - The offset strip is gone; the byte cells are the control.
   - Controls sit in one row under each drawing.
5. **Collision** (material 5): closed. `SeparateAddressFigure` is no longer used.
6. **Green** (material 6): closed. The colours are amber (A or parent), blue (B or child), neutral frames, grey hatching and salmon for a stop.
7. **Isolation layers** (gap 6): drawn.
8. **Minor findings 1–6:** closed.
   - The demand frames differ (A → 6, B → 4) and the readout names each.
   - The section list is complete.
   - The process language is gone.
   - Tables no longer scroll.
   - The deeper group is in the flow.
   - The TLB is defined before its table.

### Remaining (outside this topic; does not block)
1. The fixer's note stands: `scripts/verify-systems-structures.mjs` and `scripts/verify-visual-refinements.mjs` still assert the old model (sharing 9/7, demand frame 6 for both processes). They are not in the package check scripts, but they should be updated or retired so a later run does not report a false regression.

Evidence: `closure-evidence/` (page table, translation lab and scheduler, all at 390 px with a 32 px font). Scratch: `scratchpad/closure/os/` (`all/allstates.json`, `cap/`, `run/`).
