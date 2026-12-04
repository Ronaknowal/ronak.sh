# Threads, Concurrency, Locks & Deadlocks — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

The text is accurate and the native programmes are well designed: the Barrier forces the race, the futures surface errors, and the queue solution is correct. The pictures fall short of the skill.
- §1's "threads share an address space" figure is two bordered text panels.
- The race lab is closest to a real drawing (two lanes and a shared counter), but it never draws the interleaving itself on a time axis.
- The condition-variable lab is three text panels.
- The deadlock "graph" draws workers but not the locks they hold.
- Lock ordering is never drawn.

Evidence: rendered page at http://localhost:4795/learn/topic/threads-concurrency-locks-deadlocks.
- **Captures:** Edge persistent profile with `default_font_size` 32; computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. The §1 and §3 inline blocks, `ThreadRacePicture`, and the three labs (including the deadlock SVG) were captured at each width and inspected.
- **Lab sweep (390 px):**
  - race lab: all 20 interleavings of A's and B's three steps under both protocols. Unprotected: 18 end at 1, 2 end at 2. Locked: 20 of 20 end at 2.
  - deadlock lab: the orders ABAB, AABB, BBAA, ABBA and BAAB under both lock policies. Opposite order deadlocks exactly when each worker takes its first lock before either takes its second. Ordered acquisition never deadlocks.
  - condition lab: all three scenarios stepped to the end.

  No `undefined`/`null`/`NaN`/`Infinity`, no SVG text outside its SVG, nothing outside a lab box, no page overflow, no console errors.
- **Code:** all six programmes (`race`, `condition`, `transfer`, `futures`, `cancellation`, and the practice solution `queue`) were run with WSL Ubuntu Python 3.12.3. Each output equals the page's expected result.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `ThreadCoordinationLabs.jsx`, `ThreadFigures.jsx` and `RunnableExample.jsx`: no findings.
- **Scratch:** `scratchpad/review/sys4/thr/`, `thrrun/`, `thrsweep.cjs`.

Shared observation (not counted here): the shared Investigation component's frame, banner and fixed-px fields are being fixed centrally. This lesson does not use that component. Its labs use `MechanismLab` + `workflow-labs.css` (shared with the Bash lesson), whose card and colours are topic-owned and are recorded below.

## Material findings
1. [C] The thread/process anatomy in §1 is formatted text, not a drawing (failure modes 3 and 15).
   - **§1's figure.** The first concept is "a thread… has its own current instruction and call-related state, while sharing the process's address space". Its figure (`…deadlocks.jsx:18`) is two `wc-state` boxes. One holds the sentence "Shared objects: counter, work queue, configuration, open resources" and an `nt-flow` row of "Thread A / Thread B" captions. The other is a sentence about "A second process".
   - **What is missing.** No address space is drawn with shared heap objects that both threads' stacks point to. There is no per-thread stack or instruction pointer, and no contrast with a second process's separate address space. The OS lesson needs the same picture (see its review), so the two lessons can share one.
   - **§3's lock protocol.** It is a second `nt-flow` strip of three sentences: "Acquire one shared lock / Read → compute → write / Release on block exit".

   See diagram gaps 1 and 3.
2. [C] The interleaving is never drawn as a schedule, and lock ordering is never drawn (failure mode 3).
   - **The race.** §2 explains it as "both read zero before either writes". The race lab (`race-lab-opening-768.png`) shows each worker's three steps as a vertical checklist with ✓/→ glyphs, and the order of the learner's clicks appears only in a numbered text log. There is no timeline with A and B rows on a shared time axis, so the learner cannot see the losing interleaving next to a safe one. That two-lane time picture is the canonical figure for a lost update.
   - **Deadlocks.** The deadlock SVG (`deadlock-cycle-390.png`) draws only two worker boxes and "waits for L2/L1" curves. The locks themselves, and which worker holds each, are text panels below ("L1 Held by A").
   - **Lock ordering.** The repair in §5 ("acquire lower before higher") has no picture at all: no resource-allocation graph with lock nodes, held edges and requested edges, and no ordered version in which a cycle cannot form.
   - **The pool deadlock.** The §5 checkpoint's one-worker pool deadlock is prose only.

   See diagram gaps 2 and 4.
3. [C] The condition-variable mechanism is three text panels (failure mode 15). The lab (`condition-lab-768.png`) shows "Queue / predicate: [] Has item: false", "Condition lock owner: consumer" and "Original consumer: predicate false" as boxed words. The queue is the 13 px code `[]`. The lab does not draw the lock, its owner, the wait set or the consumer moving between them. The "stolen" scenario needs exactly that: two consumers, one lock and one item. See diagram gap 3.
4. [C] Lab chrome, control order, opening states and green/olive styling (failure modes 1 and 4; theme rule).
   - **Chrome.** The three labs are bordered `wc-lab` cards with `<h3>` titles. Each ends with an in-box "Model:…/Transfer:…" paragraph.
   - **Control order.** Controls sit above the visual: the protocol select above the race lanes; the scenario select and stepper above the condition panels; the policy select and advance buttons above the deadlock SVG.
   - **Race lab.** It opens with nothing executed, so its prompt "Start with A read, B read, …" asks the learner to click six times before seeing the lost update. Open on that completed schedule, with the counter at 1, and let the learner change it.
   - **Condition lab.** It opens at step 1 of 4.
   - **Colours.**
     - The deadlock SVG worker boxes are olive: `fill="#253121" stroke="#829565"` (`ThreadCoordinationLabs.jsx:50`).
     - `workflow-labs.css` gives the card, buttons and feedback bar green/olive values (`#101410`, `#22291f`, `#5c634a`, `#afbf80`, `#1c2319`).
     - `workflow-figures.css` gives the worker's private snapshot green (`#b2cca5`).
5. [E] Lab figure text does not grow with text size (failure mode 9).
   - **Race picture.** At 768 px with 32 px text, `ThreadRacePicture`'s labels are fixed at 12–14 px (`workflow-figures.css`): "Worker A", "Read shared value", "next operation", "Private snapshot", the step-state words and the caption. The worker buttons are 14 px. Prose is 32 px.
   - **Deadlock SVG.** It uses `fontSize="18"/"20"` in a 360-unit viewBox capped at 500 px. At 390 px, "waits for L2" and "Worker A" render at about 10 px.
   - **Lock policy select at 390 px.** It clips "A: L1 → L2; B: L2 –".

## Diagram and illustration gaps
1. **Threads inside one process (§1, material).** Proposed: one process box containing the shared heap with the objects `counter = 0`, `work_queue` and `config`. Inside the same box are two thread columns, A and B, each with its own instruction-pointer marker and stack frame holding a local name. Arrows run from each local name to the same heap object, so "local name does not imply private object" is visible. A second, separate process box beside it has its own `counter`, and the only link between the two is a message arrow. Place it before §1's table, and reuse its colours for A and B through every later figure.
2. **Interleaving timeline for the lost update (§2, material).** Proposed: a two-row timeline (A, B) on a shared time axis with the six steps placed as blocks. Below it, the shared counter's value is drawn at each tick.
   - Losing schedule: A-read 0, B-read 0, A-compute 1, B-compute 1, A-write 1, B-write 1; the counter reads 0 0 0 0 1 1.
   - Locked schedule on the same axis: B's row shows a hatched "waiting for lock" bar while A holds the lock (a bracket over A's three blocks), and the counter ends at 2.

   The race lab should draw this timeline as the learner advances workers, in place of, or above, the text log. This also gives the §3 checkpoint (lock only the write) its picture: a bracket over the writes alone still leaves 1.
3. **Condition variable: lock, predicate, wait set (§4, material).** Proposed: a lock icon with an owner slot, the queue drawn as cells, and a "wait set" area. Consumer tokens C1 and C2 move between "running/holding lock", "in wait set" and "waiting to reacquire".
   - `notify` is drawn as an arrow that moves C1 from the wait set to the reacquire line. It does not move the item.
   - The "stolen" scenario shows C2 taking the lock and the item first, then C1 re-checking an empty queue.

   This replaces the three text panels.
4. **Resource-allocation graph and lock ordering (§5, material).** Proposed: worker nodes A and B as circles and lock nodes L1 and L2 as squares. Solid "holds" edges run from a lock to its owner; dashed "requests" edges run from a worker to a lock.
   - Opposite order: the cycle A → L2 → B → L1 → A is highlighted.
   - Ordered acquisition, beside it: L1 and L2 placed on a ranked axis (rank 1, rank 2), with all request edges pointing up the ranks so no cycle can close.
   - A third small panel shows the §5 checkpoint's thread-pool deadlock: the outer task holds the single worker slot and requests it again for the inner task.

   The deadlock lab should draw this graph instead of the worker-only arcs.
5. **Queue pipeline lifecycle (§7).** Proposed for the practice introduction, without the solution: the producer, a bounded queue of capacity 2 drawn as two cells, workers W1 and W2, a results list, and STOP sentinels entering the queue once per worker. Arrows are labelled put (blocks when full), get, task_done and join. Minor, since the task is still solvable without it.

## Minor findings
1. [B] Process language reaches learners:
   - "The browser investigations are abstract legal schedules; they neither create native threads nor emulate interpreter bytecodes" (`:26`);
   - "These lessons were natively verified on ordinary CPython" (`:89`);
   - each lab's "Model:… / Each button is one model step, not one CPython bytecode…" sentence.
2. [D] The race lab's closing "Transfer: would locking only each write preserve the increment invariant?" is the §3 checkpoint's question word for word (`:44`), and it appears first. The question is not answered there, but asking it twice wastes the checkpoint. Change one: for example, ask in the lab whether locking only the read helps.
3. [B] The deadlock lab's transfer and checkpoint contexts use L1/L2. The native `transfer` example orders locks by account name. Name the bridge: "account names play the role of L1 < L2".
4. [E] At 390 px with 32 px text, two tables scroll sideways (534/350 and 548/350). Six code blocks scroll too, which is expected for code.
5. [C] The "Deeper: the conditions that make lock deadlock possible" section is a headed side panel (`lesson-teaching-section`). Fold it into the flow.
6. [B] §1 introduces `Thread`, `start`, `join`, futures and pools in two paragraphs before any example uses them. The first runnable example is in §3. Move the pool and future introduction to §6, where they are first needed, or add a five-line start/join example in §1.

7. [B] The §3 race programme's protected half runs 1,000 increments per worker and prints `protected: 2000`. The explanation below it (`:42`) says only "The repaired version uses one Lock around the complete read/modify/write sequence", and §2's set-up promised a final value of two. Say that the repair is checked with 1,000 increments per worker, so the expected total is 2000.

## Verified clean
- All six native programmes reproduce their expected results in WSL Ubuntu CPython 3.12.3. The Barrier-forced race prints `unprotected: 1`, the locked version `protected: 2000`, `wait_for` handles late and early publication, ordered transfers succeed, and the queue solution returns indices 0–3 as `4`, `0`, error "expected finite number", `-6` with clean shutdown.
- Lab models are correct.
  - Race: only schedules in which both reads precede both writes lose an update (18 of 20 interleavings).
  - Deadlock: opposite-order acquisition deadlocks exactly in the hold-and-wait orders; ordered acquisition never does.
  - Condition: re-check after notify, the empty notify and the stolen item.
- Statements on `run()` against `start()`, `join` timeouts, `future.cancel`, RLock scope, the Coffman conditions, starvation and livelock, the GIL and free-threaded builds (3.13+) are correct and appropriately qualified.
- Every blueprint outcome is taught. No raw TeX or literal `undefined`/`NaN`, no page-level overflow, no console errors, no JSX comma-text defects.

## Corrections

Fixer, 2026-11-27.

Evidence (in this folder):
- `fix-checks/check-thread-fixes.mjs` → `fix-evidence/check-thread-fixes.results.json`.
  - **Models.** All 20 race orders: without the lock only AAABBB and BBBAAA keep both updates and 18 end at 1. With the lock, every legal click sequence ends at 2. Deadlock: the opening state "AB" has A holding L1 and B holding L2. ABAB deadlocks and AAAB finishes. Every legal sequence of the same-order policy finishes. Condition traces: one lock owner per stage, matching `owner`; exactly one notify stage, which moves C1 to the lock queue while P owns the lock; C2 exists only in the second-consumer scenario.
  - **Prose numbers.** Lost-update counter 0 0 0 0 1 1, with B's write the lost one. Locked counter 0 0 1 1 1 2, with B reading A's 1. The order A, A, B, A, B, B ends at 1 with B reading 0. 2 × 1,000 = 2000.
  - **Programmes.** All seven, including the new `lifecycle` example, run in WSL Ubuntu Python 3.12.3. Each stdout equals its printed block, with status 0 and empty stderr: `work runs in MainThread / work runs in worker-B / worker-B alive after join: False`; `unprotected: 1 / protected: 2000`; `7 / 7`; `{'A': 100, 'B': 100} total: 200`; the three futures records; `stopped cooperatively`; and the queue records 4, 0, error "expected finite number", -6.
  - **Repository verifier.** `scripts/verify-thread-completion.py` also passes in WSL (18 changed queue cases, no leaked workers). `node scripts/verify-thread-completion.mjs` with Windows Python 3.12.8 passes too: 73 reachable model states.
  - **New claim.** A second `Thread.start()` raises "RuntimeError: threads can only be started once".
- `fix-checks/browser-check.cjs` → `fix-evidence/browser-results.json`. It ran against a private build in Edge at five layouts: 1280, 768 and 390 px with a real 32 px default font, and 1280 and 390 px with the 16 px default.
  - **Lab states.** At 390 and 768 px it visits 225 lab states: every prefix of all 20 unlocked race orders at 390 px, the locked orders completed to the end, every condition step of the three scenarios, and six orders under each deadlock policy. Every checkpoint disclosure is opened for the figure check.
  - **Drawing and page checks.** The checks cover: the smallest label in CSS px; text against text; text against every drawn path and arrowhead; text crossing box or node edges; shapes and lines outside the drawing; page overflow; scrolling tables; select clipping; literal undefined/NaN/null/Infinity; raw notation; and checkpoint answer phrases outside their disclosures.
  - **Final run.** 0 problems and 0 console errors at all five layouts. The smallest drawing label is 12.8 px at 390 px with 32 px text (column 10.94 em) and 25.0 px at 768 and 1280 px with 32 px text. No table scrolls at 390 px.
- Nine screenshots in `fix-evidence/`, all with a 32 px default font:
  - at 390 px: the five static drawings, the race lab opening, the race lab locked (B first), and the deadlock lab's cycle;
  - at 768 px: the condition lab, second consumer, step 4.
  - The deadlock capture shows the site's "Skip to content" link over the drawing's top-left corner. The capture script's static-header style puts that link there; it is not part of the lesson.
- `node scripts/find-jsx-comma-text.mjs` on the topic, `ThreadDrawings.jsx` and `ThreadCoordinationLabs.jsx`: no findings.

Files changed:
- The topic entry.
- `ThreadCoordinationLabs.jsx`, rewritten.
- `thread-coordination-models.js`:
  - Race steps record `events` (worker, step, local, shared, lost).
  - New `raceSchedule` and `raceBlocked`.
  - Condition stages gain `places`, `notify` and `took`.
  - Existing exports and the fields `verify-thread-completion.mjs` asserts are unchanged.
- `thread-coordination-examples.js`: the new `lifecycle` example.
- New `ThreadDrawings.jsx` and `thread-drawing.css`.
- The lesson no longer imports `ThreadFigures.jsx`, `workflow-figures.css`, `StatePanel`, `ExecutionLog` or `Stepper`. `ThreadFigures.jsx` stays on disk because `scripts/reorganize-runtime-sources.mjs` names it. The shared `workflow-labs.css` and `MechanismLab.jsx` are not edited.

### Material findings
1. **§1 anatomy and §3 lock protocol were formatted text.**
   - `ProcessAnatomyFigure` sits in §1, after a one-line lead and before the table. Process 1 holds thread A (blue) and thread B (violet), each with its own next-instruction cell (line 12, line 7) and stack frame (`q`, `jobs`). Both locals point into one amber shared heap at the same `work_queue`, beside `counter = 0` and `config`. Process 2 has its own `counter = 0`, labelled "a different object", and the only link is a message arrow. A walk-through follows, and it states the colour meanings used throughout.
   - The §3 strip is replaced by the locked `InterleavingTimeline`. A cream bracket marks the critical section, labelled "acquire" at step 1 and "release" after step 3. B's row is hatched with "waits for lock". B then acquires, reads 1 and writes 2.
2. **The interleaving and lock ordering were never drawn.**
   - **Lost update.** §2 now draws it on a shared time axis: lanes A and B with six read / add 1 / write blocks carrying their values, the counter after each step (0 0 0 0 1 1), and B's overwriting write outlined in rose.
   - **Race lab.** It draws the same timeline live, in place of the checklist and text log.
   - **Deadlock lab.** It now draws a resource-allocation graph: worker circles and lock squares with shackles, solid "L held by W" edges and dashed "W waits for L" edges. The whole cycle turns rose on deadlock.
   - **Lock ordering.** `LockOrderFigure` (§5) places L1 at rank 1 and L2 at rank 2. A holds L1 and waits for L2; B holds nothing and waits for L1. Every request climbs, and the prose explains why no loop can close.
   - **Pool deadlock.** `PoolDeadlockFigure` draws the checkpoint's one-slot pool cycle: the slot held by the outer task, the outer task waiting for the inner task's result, and the inner task needing the slot. It sits inside the checkpoint's answer disclosure, so it does not give the answer away.
3. **The condition lab was three text panels.** `ConditionDrawing` shows:
   - a padlock with an owner slot holding the current owner's token;
   - the queue as two cells, with "has an item: yes/no";
   - three areas for the threads: the wait set ("asleep"), the lock queue ("wants the lock") and elsewhere.

   C1 is blue, C2 violet and the producer P cream. Tokens that moved this step get a heavier ring. On the notify step, a `notify()` arrow carries C1 from the wait set to the lock queue while 7 stays in the queue and P keeps the lock. "C2 took 7" / "C1 took 7" appears under the owner slot. The second-consumer scenario shows C2 waiting for the lock, taking 7 first, and C1 re-checking an empty queue.
4. **Chrome, control order, opening states and olive.**
   - **Chrome.** All three labs use the shared inline `MechanismLab` with its title visually hidden. Each has a lead question in the prose just before it and a walk-through after it. The in-box "Model:…/Transfer:…" paragraphs and execution logs are gone.
   - **Control order.** Controls form one row directly under each drawing, followed by one live sentence.
   - **Opening states.** The race lab opens on the completed losing order A, B, A, B, A, B, with the counter at 1. Switching to the lock opens on A, A, A, B, B, B. The condition lab opens on "publish one item", step 3 (P owns the lock, 7 queued, C1 in the lock queue). The deadlock lab opens after A and B have each taken one lock.
   - **Colours.** The olive SVG and green snapshot are gone. Colours are stated in `thread-drawing.css` (blue, violet, amber, cream, rose; no green or olive).
   - **Lab placement.** The race lab moved from §2 to §3, after the lock is taught, because its protocol control depends on the lock.
5. **Figure text did not scale.** All drawing text uses em-based SVG user units: every drawing is at most 20 em wide with labels of at least 0.78 em. The smallest label is 12.8 px at 390 px with 32 px text and 25 px at 768 px. The policy and protocol selects now read "opposite / same" and "no lock / one lock", and no select clips.

### Diagram and illustration gaps
1. **Threads inside one process:** done; see finding 1. The OS lesson has its own fixer, so this drawing is not shared with it; that would need a shared component.
2. **Interleaving timeline:** done; see finding 2. The §3 checkpoint's write-only lock is not drawn, because drawing it would show the checkpoint's answer.
3. **Condition variable:** done; see finding 3.
4. **Resource-allocation graph and lock ordering:** done in the lab, `LockOrderFigure` and `PoolDeadlockFigure`.
5. **Queue pipeline (§7):** `PipelineFigure` sits in the practice introduction:
   - the main thread as producer, with "put: waits when full";
   - a work queue of capacity 2 holding `(3, -3)` and STOP;
   - W1 and W2 with get and task_done;
   - a results queue;
   - a dashed join from the main thread.

   A prose walk-through follows. It gives no solution code or ordering logic.

### Minor findings
1. **Process language removed.** The "browser investigations are abstract legal schedules" sentence, "These lessons were natively verified on ordinary CPython" and the lab "Model:" paragraphs are gone. The race walk-through says once that a button press is one step of the three-step model, not one interpreter instruction.
2. **Duplicate checkpoint question.** The race lab's closing transfer question is removed, so only the §3 checkpoint asks about locking only the write.
3. **Account names bridged.** The transfer explanation now says that sorting the names makes account A's lock play the role of L1 and account B's lock the role of L2.
4. **Tables.** At 390 px with 32 px text no table scrolls in the final build. This came from the shared table change; no lesson table was edited. Code blocks still scroll, which is expected.
5. **Deeper side panel.** The `lesson-teaching-section` wrapper is removed. "Deeper: the conditions that make lock deadlock possible" is now an ordinary H3 in the flow.
6. **Thread API before any example.** §1 now has a runnable start/join example. It shows `run()` executing in MainThread, `start()` running worker-B, and `is_alive()` False after `join()`, and it notes the start-once rule (verified). The pool and future paragraph moved to §3, just before the first programme that uses futures.
7. **`protected: 2000` unexplained.** The race explanation now says that the unprotected half prints 1 and that the repaired half runs 1,000 increments in each of two workers, so the expected total is 2 × 1,000 = 2000.

Still open: an independent re-review of the new drawings and labs.

## Closure

Closure reviewer (independent; also the original reviewer), 2026-11-27, against the fresh build on http://localhost:4796. Verdict: **ACCEPT**. Every material finding, diagram gap and minor finding is closed, and nothing remains.

### Checks run
- **Large-text captures.** Edge persistent profile with `default_font_size` 32; `html` font size confirmed 32px at 1280, 768 and 390.
  - Every drawing was inspected at each width: §1 anatomy, the lost-update and locked timelines, the condition drawing, the allocation graph, `LockOrderFigure` and `PipelineFigure`.
  - `PoolDeadlockFigure` was inspected with its disclosure open.
  - The three labs were inspected in their opening and swept states.
- **Every state, all checks** (`scratchpad/closure/allstates.cjs`): 468 states over 390, 768 and 1280.
  - Checks per state: drawing text under 12 px (the narrow bar), stroke through text, box edges, broken words, elements outside the root, scrollers, literal undefined/NaN/Infinity/null, page overflow and console errors.
  - Result: **0 hits**.
- **Extra sweep at 390 px** (`scratchpad/closure/thr/race20.cjs`): every prefix of all 20 race interleavings under both protocols, plus six orders under each deadlock policy, with the same checks. **0 hits.**
  - Without the lock, 18 interleavings end at 1 and 2 (AAABBB, BBBAAA) keep both updates. With the lock, all 20 end at 2.
  - Deadlock: ABAB, ABBA and BAAB deadlock under opposite order. No order deadlocks under the same order.
- **Page.** No page overflow, no table scrolls; only code blocks scroll at 390 px. No raw TeX, no console errors, and no left/right wording for stacked panels ("left to right" refers to the timeline's time axis).
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `ThreadDrawings.jsx` and `ThreadCoordinationLabs.jsx`: no findings.
- **Programmes:** all seven (`lifecycle`, `race`, `condition`, `transfer`, `futures`, `cancellation`, `queue`) re-run in WSL Ubuntu Python 3.12.3; each equals its printed result.
- **Numbers recomputed** (Python `-B`, all 20 orderings of A's and B's read/add/write): **18 end at 1, 2 end at 2**.
  - Rendered unlocked timeline: counter row 0 0 0 0 1 1, with B's step-6 write outlined as the lost one.
  - Rendered locked timeline (A first): 0 0 1 1 1 2.
  - Both match the prose; 2 × 1,000 = 2000 is explained.
- **Leaks.** All three checkpoints were opened and read.
  - The write-only-lock question is not reachable in the lab: its protocols are "no lock" and "one lock" covering all three steps.
  - The pool-deadlock drawing sits inside its own answer.

### Findings
1. **§1 anatomy and §3 lock strip** (material 1; gap 1): closed. Two threads in one address space have their own instruction and stack cells pointing into one shared heap; a separate process is linked only by a message. The §3 strip is replaced by the bracketed locked timeline.
2. **Interleaving and lock ordering** (material 2; gaps 2 and 4): closed.
   - The shared-axis timeline with the counter row is drawn in §2 and live in the race lab.
   - The allocation graph draws lock squares, held and wait edges, and turns the cycle rose.
   - `LockOrderFigure` ranks L1 and L2.
   - `PoolDeadlockFigure` draws the one-slot pool cycle.
3. **Condition variable** (material 3; gap 3): closed. It draws the padlock and owner slot, the queue cells, the wait set and lock queue, and the C1, C2 and P tokens; notify moves C1, not the item.
4. **Chrome, order, opening and olive** (material 4): closed.
   - The labs are inline, and controls form one row under each drawing.
   - The race lab opens on the losing ABABAB with the counter at 1; the condition lab opens on step 3; the deadlock lab opens after A and B each hold one lock.
   - No green or olive remains.
5. **Text scaling** (material 5): closed. All drawing text is em-based and every label is at least 12 px at 390 px with a 32 px font.
6. **Pipeline figure** (gap 5): drawn without giving away the solution.
7. **Minor findings 1–7:** closed.
   - The process language is gone.
   - The duplicate question is removed.
   - The account-name bridge is present.
   - Tables reflow.
   - The deeper section is in the flow.
   - The start/join example comes first and its output verifies.
   - 2000 is explained.

Evidence: `closure-evidence/` (thread anatomy, lost-update timeline and lock order, all at 390 px with a 32 px font). Scratch: `scratchpad/closure/thr/` (`all/allstates.json`, `race20.cjs`, `cap/`, `run/`).
