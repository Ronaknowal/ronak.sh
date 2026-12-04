# Agent & Workflow Frameworks (CrewAI, AutoGen, LangGraph) — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-09-28):
- `src/learn/data/topics/agent-workflow-frameworks-crewai-autogen-langgraph.jsx` (2026-09-28 11:27);
- `src/learn/components/lesson-labs/AgentWorkflowLabs.jsx` (2026-09-28 11:08), `src/learn/data/agent-workflow-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-neutral.css`, `LessonElements.jsx` (2026-11-27 15:35);
- `public/learn-code/agent-workflow-frameworks-crewai-autogen-langgraph/durable_workflow.py`, `langgraph_workflow.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older (topic 2026-09-28 11:27, lab 2026-09-28 11:08; shared `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete on 2026-09-28 (record `docs/teaching/core-frameworks/agent-workflow-frameworks-crewai-autogen-langgraph/design.md`, plus `independent-review.md`, `native-evidence.json`, `identity-evidence.json`); shared presentation reviews 2026-10-22 and 2026-11-27; `nextAction` "None for this completed module request". `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign for it in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**, not targeted fixes.
- Two framed `.neural-lab` cards (11 px eyebrow, H3), controls above output, selects whose options clip.
- No SVG on the page. `WorkflowBoundaryFigure` is four bordered sentences with "→" glyphs (text-box "figure"); the route lab is an ordered list of sentences; the replay lab is three text cards and a six-column table.

Programme reruns (Python 3.12.8, langgraph 1.0.9 installed, `langgraph-checkpoint-sqlite` not installed; nothing installed; the page pins langgraph 1.2.12 and langgraph-checkpoint-sqlite 3.1.1):
- `durable_workflow.py` runs here (standard library only); stdout is value-identical to `native-evidence.json` (stage complete, receipt `ticket-1:apply:v1`, counter_after 1, counter 1).
- `langgraph_workflow.py` **cannot run here**: `ModuleNotFoundError: langgraph.checkpoint.sqlite`.
- The page shows **no programme output block**, so nothing hand-written is presented as stdout. §4's prose "The executed checks finish with counter=1 after reopening and replay, and leave it at one after a second rejected ticket" restates the recorded LangGraph run; it matches `native-evidence.json` but could not be rerun here.

Evidence: `scratchpad/review/cf1518/agent/` (`cap/` screenshots/reports at 390/768/1280 with a real 32 px default font, `selects.out`, `scan.json`, `runall.out`, `words.out`), `scratchpad/review/cf1518/run/agent/` (`dw.out`, `lg.out`). Screenshot in this folder: `replay-lab-cards-clipped-selects-1280-32px.png`.

## Material findings

1. [C] The basic objects are never drawn. The canonical picture for this topic is the state graph (START → plan → approve [interrupt] → apply → END, with the conditional reject edge to END and the checkpointer beside it) and a two-store timeline showing the crash window between the effect commit and the checkpoint write. The page has `WorkflowBoundaryFigure` (four sentences in boxes), a route "lab" that prints an ordered list ("Plan → Validated increment_counter(amount=1)", "Attempt 1 → Transient failure…"), and a replay lab of three text cards plus a table. Fix: diagram gaps 1–4.
2. [D] Every practice answer is already in the body or a reachable lab state.
   - **Find the dangerous boundary**: §3 says "If a remote service commits an action but loses the response, safe retries require that service's idempotency contract or a reconciliation mechanism", and the records table says a checkpoint "may lag behind an already committed tool effect"; §6 adds "distinguish retryable failures from terminal ones". The solution (unknown outcome, query status/reconcile/escalate) is a restatement.
   - **Change the proposal under the same key**: §2 says "Reusing the same operation key for a changed amount must fail" and the validator paragraph rejects unknown tools; that is the solution.
   - **Extend the native failure study**: its acceptance criteria (before-effect failure leaves 0; after-effect leaves 1 and replay keeps 1; rejection has no receipt) are printed by the replay lab (Before effect, 1 delivery → counter 0; After effect, receipt → counter 1 after replay) and the route lab (Reject → "Terminal; no tool call"), and stated in §4's prose.
   - Fix: practice that the page does not solve, e.g. two concurrent workers advancing the same run (needs compare-and-swap on the checkpoint), a reducer that duplicates observations on retry, or a remote API that offers a status query but no idempotency key; keep the body's explanations.
3. [C]/[E] Reading flow, lab structure and rendering at a 32 px font: framed cards with eyebrow and H3; controls above output; the replay lab shows the result three times (cards, table, sentence) and its cards break "checkpoin|t" mid-word at 1280 (`replay-lab-cards-clipped-selects-1280-32px.png`); its selects clip "After effect, before checkpoint" (484 px in 254–287 px), "Stable key + atomic receipt" and "No receipt deduplication" at every width, and the route lab's "Approve exact proposal" (367 px) likewise (`selects.out`); the six-column table scrolls sideways at 390 (600 > 324 px) and is fixed 14 px. Fix: unframed labs, drawing first, controls as button groups in one row under the drawing, one representation of the state.
4. [B] Author/process language and revision words: "This lesson preserves the catalogue title so existing links remain stable" (pure authoring note); the table caption "Current framework vocabulary and lifecycle, checked 28 September 2026"; "The executed checks finish with counter=1"; "Our local test driver supplies that boolean only to exercise the route". Fix: delete the catalogue-title sentence (the heading can say AutoGen is in maintenance), move the check date to the sources, "Run together, the two programs finish with counter = 1 …", "the example's test code passes that boolean directly".
5. [E] Internal file name reaches the learner: the install block is labelled and downloaded as `agent-workflow-frameworks-crewai-autogen-langgraph-example-03.sh`. Fix: `filename="install_and_run.sh"`.

## Diagram and illustration gaps

1. Workflow state graph (§2, replaces `WorkflowBoundaryFigure` and the route lab's list) — proposed drawing: nodes plan, approve (pause icon for `interrupt`), apply, complete, rejected; conditional edges labelled approve/reject; a retry loop on apply labelled "transient failure, attempt ≤ limit"; the state record (run_id, proposal, approved, receipt) drawn beside the node that writes each field. The route lab's controls (approve/reject, failures, limit) light the path taken and count attempts on the loop.
2. Crash window on two stores (§3, the replay lab's drawing) — proposed drawing: a timeline with two horizontal lanes, effect store (counter, receipts table) and checkpoint store (stage); events "apply increment", "save complete" as marks; crash markers at before-effect / after-effect / after-checkpoint; deliveries 1–4 as rows; with "no receipt" a second increment mark appears in the effect lane (counter 2), with the receipt it becomes "reuse receipt".
3. Atomic receipt transaction (§3) — proposed drawing: one transaction box containing "look up key → (found: compare payload → return receipt | mismatch → reject) → update counter → insert receipt → commit"; the checkpoint write drawn outside the box to show the remaining gap.
4. Interrupt and resume across processes (§4) — proposed drawing: process 1 runs plan → approve and stops at `interrupt` with a checkpoint row; process ends; process 2 reopens SQLite, sends `Command(resume=True)` on thread ticket-1, approve restarts from its first line, apply commits and raises, process 3 calls `invoke(None)` and gets the receipt.
5. Reducers (§4) — nice-to-have: two branches appending observations into one list, with a retried branch producing a duplicate under the append reducer and a single entry under merge-by-event-ID.

## Minor findings

1. The route lab's "Maximum attempts" can be lower than "Transient failures before success"; the "Retry limit reached" state is correct but the lab's note says nothing about it.
2. LessonIntro has no `prerequisites`/`exampleKind`.
3. Code blocks scroll sideways (shared follow-up, noted, not blocking).

## Verified clean

- Coverage: the six blueprint outcomes are taught (state vs conversation, validated proposals, durable state and atomic receipts, LangGraph recovery across reopened persistence, interrupt replay and reducers, termination/authorization/recovery evaluation); the four blueprint misconceptions are addressed.
- Correctness: `durable_workflow.py` reproduces its recorded output; the replay model (`replayEffect`) gives counter 2 for after-effect without receipts and 1 with them, 0 for a single before-effect delivery; the claims about SQLite (`closing` vs connection context; transaction scope; primary-key lookup O(log n)), LangGraph (interrupted node restarts from its beginning; `invoke(None, config)` retries pending work) and the AutoGen maintenance notice agree with the cited documentation.
- Control sweep (`labelcheck-fill`: 24 route-lab and 18 replay-lab states, every select option and each numeric control at its ends and quarter points, at 390 and 1280): 0 issues, no literal undefined/NaN/Infinity, no error. No SVG, so all 11 controls report "no drawing" for the per-control distance check (finding 1). Smallest text: 11 px eyebrow; replay table 14 px.
- `node scripts/find-jsx-comma-text.mjs`: no hits; JSX run-on scan: no learner-text hits. No raw `_`, `^` or TeX; the only "null" is prose ("a null key"); no undefined/NaN/Infinity; no page overflow; 0 console errors at 390/768/1280 (html computed 32px). No prediction/reveal/graded gates. All three practice solutions were opened and read.

## Corrections

Fixer, 2026-12-02. The lesson was reworked into an unframed reading flow with real drawings, modelled on vector-databases (with `lesson-labs/vector-databases/`), gpu-accelerated-computing, data-processing-loading, dbscan and bias–variance.

Files:
- Rewritten: `src/learn/data/topics/agent-workflow-frameworks-crewai-autogen-langgraph.jsx` and `src/learn/components/lesson-labs/AgentWorkflowLabs.jsx` (it no longer exports `WorkflowBoundaryFigure`; nothing else imported it).
- Added: `src/learn/components/lesson-labs/agent-workflow/{AgwShared.jsx, AgwFigures.jsx, agw-reader.css}`. `AgwShared.jsx` is the vector-databases primitive set (measured-width canvas, haloed labels, button choices, wrap-then-cards table) plus a box primitive; the canvas starts labels at two thirds of the reader's font and shrinks them, never below 13 px, until the drawing fits the column.
- Unchanged: `src/learn/data/agent-workflow-models.js` (the labs draw its existing `workflowRoute` and `replayEffect` results) and both programmes (raw SHA-256 equal to the ledger: `durable_workflow.py` 0b95b1f7…e679, `langgraph_workflow.py` cad85c13…98a8).
- The topic and its labs no longer import `NeuralLessonElements.jsx`, `neural-lesson-neutral.css` or `LessonTable`; no shared file was edited. `scripts/verify-application-workflow-models.mjs` (8,868 assertions) and `scripts/verify-framework-execution-review.mjs` still pass on the unchanged models.

Programmes:
- `durable_workflow.py` runs here (Python 3.12.8, standard library). The page now shows its stdout as `durable_workflow-output.txt`, introduced by "Run with Python 3.12.8 (standard library only), it prints:". The block is the verbatim stdout of that local run, value-identical to `native-evidence.json`.
- `langgraph_workflow.py` cannot run here (`langgraph.checkpoint.sqlite` missing; langgraph 1.0.9 installed, the page pins 1.2.12; nothing installed). It was not edited and no output is shown for it. The one sentence that quotes its run is labelled with that run's environment: "Run with Python 3.12.14, langgraph 1.2.12 and langgraph-checkpoint-sqlite 3.1.1, the programme finishes with counter = 1 after reopening and replay, and leaves it at 1 after a second, rejected ticket" (environment from `native-evidence.json` and `design.md`).

Checks ran on a production build (`dist-fix-agw`, port 7055) in an Edge profile with a 32 px default font (computed `html` 32 px at 390, 768 and 1280). Evidence in this folder:
- `lesson-check.cjs` with `lesson-check.json`: page overflow, words cut by the viewport or a clipping ancestor, table mode and overflow, every drawing's labels (sampled stroke through a label, fill over a label, overlap, outside, under 12 px, shapes outside the drawing, literal words), every reachable lab state (route lab 2 × 4 × 4 = 32 states, crash-window lab 3 × 4 × 2 = 24 states, full check in each), per-control distance to the drawing each control changes (control operated, every drawing's markup diffed, from the lab's default state), drawing-to-controls gap, clipped buttons, prose scans and the practice leak check. The summaries of the independent `closure/tsne/labelcheck.cjs` and `bias-variance-tradeoff-learning-curves/labelcheck-fill.cjs` runs (pointed at port 7055) are stored in the same JSON.
- `model-claims-check.mjs` with `model-claims-check.out.txt`: every lab state the prose describes, checked against the lab models (9/9).
- `practice-checks/`: the runs behind the three practice solutions (see finding 2).
- Screenshots `fix-route-lab-390-32px.png`, `fix-crash-window-no-key-check-768-32px.png`, `fix-atomic-receipt-1280-32px.png`, `fix-resume-sessions-1280-32px.png` (the site header overlaps the top of some element screenshots; that is the sticky header, not the drawing).

Results at 390, 768 and 1280 (32 px font): no page overflow (scrollWidth = clientWidth), 0 cut words, 0 label issues in the default page and in all 56 lab states in all three checkers, 0 console errors, no `<select>` left. Smallest drawing label 13.4 px at 390 and 17.6 px at 768/1280. Drawing-to-controls gap 19 px for both labs; largest control-to-drawing distance 403 px (route lab) and 605 px (crash-window lab) at 390 (screen 844), 355 and 438 px at 768 and 1280. The only literal-word hit is the prose "a null key". Both topic tables wrap at 1280 and become labelled cards at 390 (the frameworks table also at 768), with 0 px overflow.

### Material findings

1. **Basic objects never drawn (C).** See diagram gaps 1–4: the state graph (route lab), the two-store crash window (replay lab), the receipt transaction and the three LangGraph sessions are now drawings; gap 5 is drawn too. `WorkflowBoundaryFigure` and the route lab's sentence list are gone.
2. **Every practice answer reachable (D).** All three tasks are new, with new contexts, and none of their setups or answers appears in the body, captions, drawing labels, aria labels, programme output or any lab state (leak check in `lesson-check.json`; its only hits are "receipt stored" in the replay lab for the needle "receipt store" and "maintenance notice" in the sources for the needle "notice", both unrelated).
   - 1, Two reviewers answer at once: two workers on ticket-9 interleave a rejection and an approval against the scratch coordinator. Answers: (a) complete with a receipt, counter 1, the rejection silently overwritten; (b) rejected with no receipt, counter 1, checkpoint contradicting the effect store; repair with a version column and a conditional update that must change one row. (a) and (b) were run with the real `durable_workflow.py` classes (`practice-checks/concurrent_check.py`, Python 3.12.8). To keep this unsolved in the body, the §3 sentence "A production coordinator needs locking or compare-and-swap state versions" became "This is a sequential coordinator: one worker advances a run at a time. A production coordinator also needs concurrency control on the run state, …".
   - 2, Book a courier without an idempotency key: a remote API with a client reference and a search by reference, a 60-second visibility window and a 30-second timeout. The solution derives the stable reference before the first request and handles no, one and several bookings (absence inside the window is not evidence).
   - 3, A notice before the interrupt: a notice added before `interrupt` in `approve` is sent twice per ticket (four in all); moving it into its own node between `plan` and `approve` sends one per ticket, plus a stable key for the crash case. Both counts were run with langgraph 1.0.9 and its in-memory checkpointer (`practice-checks/lg_semantics.py`, `lg_notify_node.py`), and the solution names that environment. The same run confirms the drawing of gap 4 (approve restarts once on resume; `invoke(None)` reruns only apply; next = apply after session 2).
3. **Reading flow, lab structure and 32 px rendering (C/E).** Both labs use the shared inline `Investigation` wrapper (no frame, eyebrow or visible title) with the lab's question as a lead sentence in the prose just before it, and read drawing → controls → one live readout sentence. All selects are now button groups (no clipped option text; 0 clipped buttons at every width). The replay lab shows its state once, as the drawing: the three text cards, the six-column table and the "checkpoin|t" break are gone. The topic tables use the wrap-then-cards table; long compounds carry a zero-width break after the slash.
4. **Author/process language (B).** Deleted "This lesson preserves the catalogue title so existing links remain stable"; the frameworks table caption is now "Framework vocabulary and lifecycle" and the check date moved to the AutoGen source ("as of 28 September 2026"); "The executed checks finish with counter=1" became the environment-labelled sentence above; "Our local test driver supplies that boolean only to exercise the route" became "The example's test code passes that boolean directly, only to exercise the route". Also changed: "now describes", "current Flow documentation", "the original receipt" (heading) → "the stored receipt", "the supplied value" → "the value passed in", "owns the atomic counter/receipt boundary" / "owns the state transitions". The rendered-prose scan for now, new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted, fixture, owner, author, preset, constructed, recorded and reviewed finds only ordinary subject uses ("the new request", "a new graph object", "new work", "no new request", "one sequential owner", "now contradicts", "authorization").
5. **Internal file name (E).** The install block is `filename="install_and_run.sh"`; the new output block is `durable_workflow-output.txt`. No code block shows an `<lesson-id>-example-NN` name.

### Diagram gaps

1. **Workflow state graph (§2).** `WorkflowRouteLab` draws START → plan (→ proposal) → approve (pause bars, "interrupt", → approved) → apply (→ receipt, attempt chips) → complete, with the "no" edge to rejected (no tool call), the "limit" edge to failed (no effect), a retry loop on apply's left, and doubled boxes for the three ends. Amber lights the path taken; failed attempts are dashed rose chips, the successful one amber, unused allowed attempts grey. Controls: reviewer, transient failures 0–3, attempt limit 1–4 (button groups under the drawing). The node lines show which field each node writes; the run ID and stage are named in the §2 prose.
2. **Crash window on two stores (§3).** `EffectReplayLab` draws two lanes, checkpoint store (stage) and effect store (counter, receipts), with time running down: per delivery, "read: ready" or "read: complete / skip the effect", the effect ("counter 0 → 1 / receipt stored", "receipt found / counter stays 1", or "counter 1 → 2 / no key check" in rose), "save: complete", and a dashed rose "process crashes" line at the chosen point; the end state is drawn as two boxes (counter "2: twice" in rose when doubled). Controls: crash point, deliveries 1–4, key check on/off.
3. **Atomic receipt transaction (§3).** `AtomicReceiptFigure`: a dashed violet frame "one transaction in the effect store" holding BEGIN IMMEDIATE → look up key → (found: same payload, return saved receipt | new payload, raise error, write nothing) → not found: add amount to counter → insert receipt → COMMIT; below the frame the dashed rose crash-window line and the cyan "save stage: complete, checkpoint store, own transaction".
4. **Interrupt and resume across reopened checkpointers (§4).** `ResumeSessionsFigure`: one row per checkpointer session and one column per node (plan, approve, apply, END): 1 invoke(input) ran / paused; 2 Command(resume=True) approve reruns, apply raised; 3 invoke(None) apply reruns, done; under each row the checkpoint ("paused at approve", "apply pending", "run finished") and the counter (0; 1, receipt stored; 1, receipt reused), with "close, reopen SqliteSaver" between rows. The programme reopens the saver three times inside one Python process, so the drawing says sessions, not processes.
5. **Reducers (§4).** `ReducerFigure`: updates e1 (docs), e2 (tickets), e2 (again, rose) in arrival order; the append reducer keeps e1, e2, e2 (duplicate rose); merge by event ID keeps e1, e2.

### Minor findings

1. **Attempt limit below the failures.** The prose after the route lab walks through three failures with a limit of two, and the readout says when the limit was too low ("3 transient failures would need 4").
2. **LessonIntro.** Now has `prerequisites` (the two prerequisite links and the no-API-key note, formerly a separate opening note) and `exampleKind="Python · SQLite · LangGraph"`; the route sentence merged into the intro.
3. **Code blocks scroll sideways.** Shared follow-up; not changed.

### Still open

- `langgraph_workflow.py` cannot be rerun here, so the page quotes its result only as a labelled sentence from the stored run, with no output block.
- `scripts/verify-core-frameworks-interactions.cjs` and the older `docs/teaching/core-frameworks/` verifiers still look for the former `NeuralLab` markup (`[data-lab=…]`, selects); not edited, they are outside this topic's files.

## Closure

Closure reviewer (independent), 2026-12-03. Verdict: **ACCEPT**. All five material findings, diagram gaps 1–5 and the three minor findings are closed or have an acceptable recorded reason; no regressions found.

Build: `dist-review84` on http://localhost:4796, build started 2026-12-03 00:25:33. Every topic source is older: topic 00:00:17, `AgentWorkflowLabs.jsx`, `AgwFigures.jsx`, `agw-reader.css` 2026-12-02 23:59:55, `AgwShared.jsx` 00:09:17; models and programmes 2026-09-28; shared `LessonElements.jsx` and `LessonInvestigation.jsx` 2026-11-27. Edge persistent profile with a 32 px default font (computed `html` 32 px at 390, 768 and 1280).

Programmes (Python 3.12.8, langgraph 1.0.9; nothing installed):
- Both programmes are unchanged from HEAD (`git diff` empty; SHA-256 0b95b1f7…e679 and cad85c13…98a8, equal to `native-evidence.json`).
- `durable_workflow.py` rerun: stdout is byte-identical to the shown `durable_workflow-output.txt` block (apart from the final newline).
- `langgraph_workflow.py` still fails here at `langgraph.checkpoint.sqlite` and shows no output block. The one quoted result is labelled "Run with Python 3.12.14, langgraph 1.2.12 and langgraph-checkpoint-sqlite 3.1.1". It matches `native-evidence.json` (python 3.12.14; recovered receipt `ticket-1:apply:v1`, counter 1; ticket-2 `approved: false` with no receipt, counter 1) and `design.md`.
- `verify-application-workflow-models.mjs` passes (8,868 assertions); `verify-framework-execution-review.mjs` runs clean.

Every drawn value was recomputed with an independent Python simulation (`verify_states.py` on `struct-390.json`): 0 problems.
- **Route lab, all 32 states.** Checked node tones (plan and approve lit; apply, complete, rejected and failed by outcome), all 4 attempt chips (stroke, dash and number; unused slots past the limit are unlabelled), all 7 edges by marker role (yes/no, retry loop rose only when attempts > 1, limit, success) and the readout sentence (exact) plus the aria numbers.
- **Crash-window lab, all 24 states.** Checked the full text sequence: lane heads, per-delivery read/effect/save boxes, "process crashes" placement, the end stage and counter including "2: twice". The doubled counter and every increment past 1 are drawn rose. The readout head matches the stage and counter in every state.
- **Static figures.**
  - Receipt transaction: BEGIN IMMEDIATE → look up key → found same/new payload | not found → add → insert → COMMIT, with the crash window and checkpoint save outside. This matches `EffectStore.apply`.
  - Resume grid (ran/paused; reruns/raised; reruns/done; counters 0, 1, 1): matches my own langgraph 1.0.9 run (`run/lg_mine.out`: session 2 starts approve and apply, `next` = apply, session 3 starts only apply).
  - Reducers: updates e1, e2, e2; append e1, e2, e2; merge e1, e2, —.

Practice checks, recomputed independently:
1. **Two reviewers.** `run/conc_mine.py` uses the real `EffectStore`/`Workflow` classes with both workers holding the pre-save snapshot.
   - (a): complete, receipt, counter 1. (b): rejected, no receipt, counter 1.
   - With a version column and a one-row conditional update: (a) the loser reloads rejected with counter 0; (b) the loser reloads complete with counter 1.
   - All match the solution.
2. **Courier.** The client reference is stored before the first request. The 30-second timeout falls inside the 60-second window, so recovery waits until 60 s after the last request before resending with the same reference; the no, one and several cases are handled. Consistent.
3. **Notice before the interrupt.** `run/lg_mine.py` (langgraph 1.0.9, `InMemorySaver`): the inline notice gives 2 per ticket, 4 in all; its own node between plan and approve gives 1 per ticket. The solution names that environment.

Leak sweep (`prose_scan.out`): body text, every readout, aria label and SVG text of all 56 lab states at all three widths, and the static figures. No practice setup or answer appears (ticket-9, ship-41, courier, client reference, 60-second window, version column, compare-and-swap, send_review_notice, notice counts, own node, in-memory, 1.0.9). The only hits are unrelated prose ("overwrite semantics", "cancellable calls"). The body's "put no non-idempotent effect before the interrupt" is the principle taught, not the count or the fix.

Rendering at 390/768/1280 (`check.cjs` → `check-<w>.json`):
- No page overflow; 0 console errors; 0 `<select>`; 0 clipped buttons.
- Smallest drawing label 13.4 px at 390 and 17.6 px at 768/1280.
- 0 label issues (small, outside, overlap, stroke through, fill over, shape outside, canvas scroll) on the default page and in every one of the 56 lab states at every width.
- Tables: both are tables at 1280. At 768 the records table is a table and the frameworks table is cards. At 390 both are cards. 0 px overflow.
- Only code blocks (`PRE`) scroll sideways, the known shared follow-up.
- Investigation eyebrow and title are visually hidden. The drawing-to-controls gap is 19 px.
- Largest control-to-drawing distance: 474 px (route) and 675 px (crash window) at 390 with an 844 px screen; 426/509 px at 768 (1024) and 1280 (900). All within one screen.
- Only literal-word hit: the prose "a null key". No raw TeX, no control bytes, no `-example-NN` names.
- Code-block names: `durable_workflow.py`, `durable_workflow-output.txt`, `langgraph_workflow.py`, `install_and_run.sh`.
- The catalogue-title sentence is gone (absent from source and rendered text). Revision-word scan: only ordinary uses ("new request", "new graph object", "new work", "accepted request", "now contradicts", "previous receipt").
- `find-jsx-comma-text.mjs`: no hits. JSX line-break run-on scan (closing inline tag then a word, or a word then an inline tag) on all four topic `.jsx` files: no hits. Rendered run-on scan: only CamelCase names.
- No green or olive.
- All 8 practice disclosures opened and read.
- Screenshots `shot-390-*.png` and `shot-1280-*.png` were viewed. The "Skip to content" box in the two stitched lab shots is the site's fixed skip link, not part of the drawings.

Evidence: `scratchpad/closure/agw/` (`check.cjs`, `check-{390,768,1280}.json`, `struct.cjs`, `struct-390.json`, `verify_states.py`, `verify_states.out`, `prose_scan.out`, `shots.cjs`, `shot-*.png`, `run/dw.out`, `run/conc_mine.py`/`.out`, `run/lg_mine.py`/`.out`).

Remaining (non-blocking):
- Code blocks scroll sideways (shared follow-up).
- §2's "the line under its name is the field it writes" fits plan/approve/apply's first line. Apply's third line "attempts" labels the chip row and is not a state field. Optional rewording.
- `scripts/verify-core-frameworks-interactions.cjs` and the older core-frameworks verifiers still target the removed `NeuralLab` markup. They are not referenced by `package.json` or other scripts, so CI is unaffected; retire or update them separately.
