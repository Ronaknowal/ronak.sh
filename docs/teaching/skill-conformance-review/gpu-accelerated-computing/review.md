# GPU-Accelerated Computing — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/gpu-accelerated-computing.jsx` (2026-09-28 11:08);
- `src/learn/components/lesson-labs/GpuComputingLabs.jsx` (2026-09-28 11:16), `gpu-computing-lessons.css`, `src/learn/data/gpu-computing-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-elements.css`, `neural-lesson-neutral.css`, `LessonElements.jsx` (2026-11-27);
- `public/learn-code/gpu-accelerated-computing/gpu_affine_relu.py`, `gpu_workload_accounting.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, content and implementation complete 2026-09-28 (record `docs/teaching/core-frameworks/gpu-accelerated-computing/design.md`), plus the shared presentation reviews of 2026-10-22 and 2026-11-27; `nextAction` "None for this completed module request". The record folder holds only the 2026-09-28 design, independent review and native receipt; no unfinished plan or redesign exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework.** The page has no SVG drawing at all. The residency "figure" is two bordered text paragraphs with arrow characters; the ownership lab is a framed card whose "drawing" is a grid of text tiles; the traffic lab is a framed card with a seven-control wall above three CSS bars; lab titles, eyebrows and tables are fixed px.

Programme reruns (Python 3.12.8, NumPy 2.4.4; an RTX 2060 with CUDA is present, CuPy is not installed and was not installed), run copy in `scratchpad/review/cf1114/run/gpu/`:
- `gpu_affine_relu.py` (CPU path): exit 0, 36 index/NumPy cases pass. Its JSON equals the receipt in `docs/teaching/core-frameworks/gpu-accelerated-computing/native-evidence.json` except the `numpy` version string.
- `gpu_affine_relu.py --cuda`: cannot run here (CuPy missing). The CUDA kernel, native parity and timing remain unexecuted, as the lesson states.
- `gpu_workload_accounting.py`: exit 0; its JSON equals the receipt exactly (650 / 950 / 2,650 / 2,950 μs cases).
- The page shows no programme stdout, so nothing displayed can be compared byte for byte.

Evidence: `scratchpad/review/cf1114/gpu/` (capture, scan16, ctrlnear, ctrldiffg, textclip, minfont, labelcheck, selects, sweep, probe). Screenshots in this folder: `residency-text-figure-390-32px.png`, `index-lab-practice1-state-390-32px.png`.

## Material findings

1. [D] Practice 1 is answered twice before it is asked. §2: "For N=19 and eight threads, thread 2 visits 2, 10 and 18. Thread 7 visits 7 and 15, then stops because 23 is outside the array." The ownership lab's default state is exactly the practice launch (N=19, 2 blocks × 4 threads, selected thread 2: "block 0, thread 2: 2 → 10 → 18"), and its table lists thread 7 as "1, 3, 7, 15" (`index-lab-practice1-state-390-32px.png`). Fix: change the practice (e.g. N=27, three blocks of two threads, ask for index 25 and the inactive-thread count) and keep it outside the lab's reachable range or teach with a different body example.
2. [C] The basic objects are never drawn. `GpuResidencyFigure` (§1) is two paragraphs "Host → GPU stage 1 → host → …" in a bordered box; at 390 px it is a 1,500 px column of wrapped words (`residency-text-figure-390-32px.png`). Host memory, device memory, the link between them, the launch grid of blocks and threads, a warp and coalesced versus strided access are never pictured. Fix: diagram gaps 1–3.
3. [E] Tables and selects clip. At 390 px the ownership table scrolls sideways (400 px in 324) and cuts the "Assigned indices" column to "0, 8, 1"; the traffic table scrolls (360 in 324). Both residency/fusion selects clip every option at every width ("Three separate kernels per stage" needs 508 px, has 254–287). Fix: stack the tables or replace them with the drawing; one control per row with short options ("Resident", "Copy each stage"; "Fused", "3 kernels").
4. [C/E] Lab reading flow. Both labs are framed `.neural-lab` cards (11 px eyebrow, 21 px title, 14 px tables). The ownership lab is about 4,300 px tall at 390 px because 19 text tiles stack two per row; the traffic lab puts seven controls (elements, stages, two selects, two bandwidths, launch cost) above the bars. Figure-local reach at 390 px (ctrldiffg, operating each control and measuring to the figure it changed): the elements slider/number are 1,206/1,138 px and the stages slider 1,030 px from the cost bars, more than one 844 px screen; the ownership lab's element-count slider is 824 px from its cell grid. Fix: unframed labs; the ownership lab as one drawn array strip with thread colours under a single row of three controls; the traffic lab with the two selects plus stages under the bars, the three bandwidth/launch assumptions as fixed labelled constants (they are stated as invented parameters).
5. [B] Author/process language: "identified separately from the checks performed here" (opening), "The checks retained for this lesson ran the CPU path … has no claimed native GPU timing result here" (§3), "teaching fixture" (§2), "Primary documentation checked 28 September 2026; CPU execution and unavailable CUDA execution are recorded separately" (sources). Fix: state the subject ("The CPU path checks indexing and values; run `--cuda` on an NVIDIA GPU to check compilation, parity and timing").

## Diagram and illustration gaps

1. Host and device (§1) — currently text arrows. Proposed drawing: two memory blocks (host RAM with the NumPy array, device memory with the device array) joined by a narrow PCIe/NVLink link labelled with its bandwidth; the copy-every-stage route as six crossing arrows and the resident route as two, stage boxes drawn inside device memory.
2. Launch grid and grid-stride ownership (§2) — currently text tiles. Proposed drawing: a grid of two blocks × four threads (coloured per thread) above an array strip of 19 cells; each cell coloured by its writer, with the first pass, second pass and partial third pass drawn as three rows of arrows and index 23 shown as a dashed cell past the end.
3. Warps and coalescing (§2) — currently prose. Proposed drawing: 32 threads of a warp reading 32 adjacent float32 cells (one wide memory transaction) beside the same warp reading strided cells (several transactions), with transaction boxes outlined.
4. Fused versus unfused traffic (§4) — currently prose and CSS bars. Proposed drawing: one stage as three kernels each reading and writing a full vector to device memory versus one kernel keeping a × x + b in registers, with the arrows' counts labelled (6 vector transfers versus 2).
5. Timing boundaries (§5) — currently a table. Proposed drawing: a host timeline and a device stream timeline with submit, kernel execution, event records and synchronize marked, showing what a host timer without synchronization measures.

## Minor findings

1. The residency figure says "Same three transformations" while §1's prose and the lab use five stages; use one count.
2. The traffic lab's caption "Common scale: full track = 2950 modeled μs" sits above both bars; the bars carry no value labels on their segments.
3. Practice 2 (10 stages, two million elements) is the §4 worked example doubled; the lab reaches 10 stages at one million (half the bytes). Prefer a case that changes the structure (e.g. two fused kernels per stage).
4. `run_gpu_affine_relu.sh` scrolls sideways at every width (shared code-block follow-up; noted, not blocking).

## Verified clean

- Coverage: all five blueprint outcomes are taught (residency and asynchronous launch; grid-stride coverage proof and a bounded float32 kernel; array versus custom kernel; fusion, transfer and launch costs; a correctness-first synchronized benchmark).
- Numbers recomputed with Python -B: 4,000,000 bytes per vector; 40 MB vs 8 MB host traffic; 120 MB vs 40 MB device traffic; 650 and 2,950 μs at 16 GB/s, 400 GB/s, 10 μs; Practice 2 (160 MB, 30 kernels; 16 MB, 10 kernels; 480 MB vs 160 MB) and Practice 1 (18 = 2·8 + 2).
- `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no hits; JSX run-on scan: no prose hits.
- No raw `_`, `^` or TeX; no NaN/Infinity/undefined in readouts; no page overflow and no console errors at 390, 768 or 1280 px.
- Lab sweep (every select option, slider ends, typed ends, reset; 23 + 36 states at 390 px, 34 + 53 in labelcheck at 390 and 1280): no console errors, no NaN/undefined, no clipped words (textclip 0 at 390 and 768). There is no SVG, so stroke-through-label checks do not apply.
- All four practice solutions were opened and read; they are correct.

## Corrections

Fixed 2026-12-02 by the topic author (not independent). Reading-flow rework: every figure and lab is now an SVG drawing laid out in CSS pixels at the measured column width (labels at least 13 px, scaling with the reader's font, dark halo on every label), placed inline with no card frame, eyebrow or preset wall, and each lab's question is the lead sentence in the prose before it. Colour roles (declared in `GpuShared.jsx`): host side cyan, device side violet, host-link copies amber, kernels neutral outlines, launch overhead grey, past-the-end or unused bytes dimmed and dashed; no green or olive.

Files: `src/learn/data/topics/gpu-accelerated-computing.jsx`; `src/learn/components/lesson-labs/GpuComputingLabs.jsx` (both labs rewritten on the shared `Investigation` wrapper); `src/learn/data/gpu-computing-models.js` (lab ranges, fixed model values, optional kernels per stage); new folder `src/learn/components/lesson-labs/gpu-computing/` (`GpuShared.jsx` drawing/control/table primitives modelled on Training Acceleration's `TaShared.jsx`, `GpuFigures.jsx` with four static drawings, `gpu-reader.css`). `gpu-computing-lessons.css` was deleted (no importer left). The topic no longer imports `NeuralLessonElements.jsx`, `neural-lesson-neutral.css` or `LessonTable`. Programmes in `public/learn-code/gpu-accelerated-computing/` were not edited.

Material findings
1. [D] Practice 1 rewritten outside every reachable lab state: 3 blocks of 8 threads (stride 24), N = 62. Index 41 → global thread 17 = block 2, thread 1, second pass; global thread 20 writes 20 and 44 (68 fails i < 62); 62 = 2 × 24 + 14, so threads 0–13 write three elements and 10 threads write two. The lab now offers N 1–24, blocks 1–3 and 2 or 4 threads per block (stride ≤ 12, drawn indices ≤ 23), so stride 24, thread 17, indices 41/44 and a 14-thread remainder are unreachable. The §2 body keeps N = 19 with 2 × 4 as its worked example (thread 2 → 2, 10, 18; thread 7 → 7, 15), which is no longer a practice answer. Checked by `numbers-check.py`.
2. [C] Basic objects drawn — see diagram gaps 1–5.
3. [E] Both lab tables removed (the drawings and a one-sentence readout carry the values); the three topic tables use `GpuShared`'s `Table` (cells wrap, then labelled cards; compounds break after "/" via `<wbr>`). Both selects replaced by button groups with short options ("Resident" / "Copy each stage"; "1 fused" / "3 separate"); the lesson has no `<select>` left. No page overflow at 390, 768 or 1280 (a card overflow found at 390 during checking was fixed with a `minmax(0, 1fr)` card grid).
4. [C/E] Ownership lab: launch-grid drawing (blocks, global thread numbers) above the array folded at the stride, one row per pass, past-the-end cells dashed, a "+stride" arrow; controls: N slider, blocks slider, threads-per-block buttons, Reset; readout states the quotient/remainder split. Traffic lab: two stacked cost bars on one scale (baseline, your setting), each segment's value printed under its bar in the segment's colour and the total at the bar end, axis with ticks; controls: stages slider, residency buttons, kernels-per-stage buttons, Reset. Elements (1,000,000), link 16 GB/s, device memory 400 GB/s and 10 μs per launch are fixed and stated in the lead sentence. Control distance (control top − drawing bottom, figure-local, 32 px font): ownership worst 502 px at 390 and 389 at 768/1280; traffic worst 770 px at 390 (screen 844) and 406 at 768/1280.
5. [B] Author/process language removed. The opening states what each programme path checks; §3 states the local CPU result with its environment ("Run with Python 3.12.8 and NumPy 2.4.4 on a CPU, the CPU path passes all 36 index and NumPy cases and reports "cuda_executed": false") and that the page shows no GPU timing; "teaching fixture" became "the lab's blocks are tiny so that every index fits in the drawing; the programme in section 3 launches blocks of 256 threads"; the Sources sentence "checked … recorded separately" was deleted; "retained reference" → "live reference"; "teaching article" → "article".

Diagram gaps
1. `HostDeviceFigure` (§1, before its walkthrough): host RAM band (NumPy array x), link band (16 GB/s, model value), device band (400 GB/s) with stages 1–5 inside; upper route 10 amber crossings, lower route 2 crossings with violet hand-offs between stages.
2. Ownership lab (finding 4); the default N = 19, 2 × 4 shows passes 0–7, 8–15, 16–18 and dashed 19–23.
3. `CoalescingFigure` (§2): threads 0–7 of a warp reading a strip of 32 float32 values in four 32-byte sectors; contiguous → 1 sector, 32 of 32 bytes used; stride 4 → 4 sectors, 32 of 128 bytes; the caption gives the whole-warp counts (4 sectors, 128 B, versus 16 sectors, 512 B fetched for 128 B used).
4. `FusionFigure` (§4): three kernels (× a, + b, max 0) with x → t₁ → t₂ → z, 6 vector transfers; one fused kernel max(0, a×x+b), x → z, 2 transfers, "a × x + b stays in each thread's registers".
5. `TimingFigure` (§5): host and GPU lanes (not to scale), submission bar, dashed synchronize wait, kernel bar with white event ticks, enqueue and completion arrows; three brackets: host timer without synchronize (submission only), CUDA events (the kernel), host timer around launch and synchronize (until the result is ready).

Minor findings
1. One count: the §1 drawing and §1 prose both use five stages, matching the lab default and §4.
2. Bars carry per-segment values and totals (finding 4); the caption line above both bars is gone.
3. Practice 2 changes structure and context: seven stages on 3.5 million values, four kernels per stage fusable only into two, link 25 GB/s, device 500 GB/s, 8 μs per launch (14 MB vector; 196 vs 28 MB host; 28 vs 14 kernels; 784 vs 392 MB device; 9,632 vs 2,016 μs; residency alone 2,912 μs, saving 6,720; fusion alone 8,736 μs, saving 896). `numbers-check.py` confirms none of these equals any number the traffic lab can display (all 32 states, both bars) or a §4 body number.
4. `run_gpu_affine_relu.sh` and the remote code blocks still scroll sideways: shared code-block follow-up, untouched. Every code block has a learner-facing file name (`gpu_affine_relu.py`, `run_gpu_affine_relu.sh`, `gpu_workload_accounting.py`).

Programmes: not edited. Local reruns (Python 3.12.8, NumPy 2.4.4, CPU): `gpu_affine_relu.py` exit 0, 36 cases, `cuda_executed: false`; `gpu_workload_accounting.py` exit 0 (650 and 2,950 μs cases). `--cuda` cannot run here (CuPy is not installed and was not installed); no GPU output is shown or claimed.

Verification (build `dist-fix-gpu`, port 7050, Edge persistent profile with a 32 px default font): scratchpad `fix-gpu/check.cjs` at 390, 768 and 1280 drove every lab state as a full grid (ownership 24 N values × 3 block counts × 2 thread counts = 144 states; traffic 8 stages × 2 × 2 = 32 states) and checked label overlap, labels outside the drawing, strokes through labels, fills over labels, label size, hyphen-minus, literal undefined/null/NaN/Infinity and page overflow: 0 issues, 0 console errors. Smallest drawing label 14.58 px at 390, 24 px at 768 and 1280. A copy of `closure/tsne/labelcheck.cjs`: 0 issues at 390. `textclip` at 390 and 768: only the screen-reader-only lab kickers and titles are reported. Rendered-text scans: no revision words (only the technical "events recorded in the stream"), no raw `_ ^ { }` outside code, no run-ons; `node scripts/find-jsx-comma-text.mjs` on the four .jsx files: no hits. `numbers-check.py` (this folder, output `numbers-check.out.txt`): 29 of 29 checks ok. Screenshots: `fix-*.png` in this folder; 390 px results `fix-results-390.json`.

Still open: none from this record. Shared follow-ups untouched (code blocks scroll sideways; code-file-name headers break mid-name at 390 with a 32 px font).

## Closure

Closed 2026-12-02 by an independent closure reviewer (did not write the fixes). Verdict: **ACCEPT**. Every material finding, every diagram gap and every minor finding is closed; two minor items remain (below) and do not block.

Build checked: `dist-review76` on http://localhost:4797 (build started 22:35:26). Every topic source is older: topic 22:00:55, `GpuComputingLabs.jsx` 22:10:05, `gpu-computing-models.js` 21:47:25, `gpu-computing/` files 22:00:55–22:01:47. The served bundle contains the new practice and controls; the deleted `gpu-computing-lessons.css` is not referenced.

Programmes: both files are byte-identical to HEAD (3f426dcd) and to what the server serves. Reran locally (Python 3.12.8, NumPy 2.4.4, CPU; CuPy not installed and not installed): `gpu_affine_relu.py` exit 0, `"index_and_numpy_cases": 36`, `"cuda_executed": false`, `cuda.executed: false`; `gpu_workload_accounting.py` exit 0 with 650 / 950 / 2,650 / 2,950 μs. So the §3 sentence about the run (Python 3.12.8, NumPy 2.4.4, 36 cases, `"cuda_executed": false`) is true. The page shows no GPU output or timing, and the timing drawing has no numbers ("not to scale"). Run copy: `scratchpad/closure/gpu/run/`.

What was checked (Edge persistent profile, 32 px default font; one browser at a time):
- Practice recomputation (`leak.py`, Python -B). Practice 1: stride 24, index 41 belongs to global thread 17 = block 2, thread 1, pass 2; thread 20 writes [20, 44] and stops at 68; threads 0–13 write three elements (14 threads) and 10 write two, 62 in total. Practice 2: 9,632 vs 2,016 μs (196/28 MB host, 28/14 kernels, 784/392 MB device), residency alone 2,912 (saves 6,720), fusion alone 8,736 (saves 896). §1/§4 body: 8 vs 40 MB, 40 vs 120 MB, 650 and 2,950 μs. All match.
- Practice leaks, swept over every reachable state: ownership lab 24 N × 3 blocks × 2 thread counts = 144 states; traffic lab 8 stages × 2 residency × 2 kernel counts = 32 states. Readout, every SVG label, the slider outputs and the aria description were collected at 390, 768 and 1280. The model values the traffic lab can reach include none of the practice 2 numbers. The ownership lab never reaches 41, 44, 62 or 68, a stride of 24, a thread number above 11 or a 14-thread remainder. The only tokens it shares with practice 1 are unrelated: index cell 17, N = 24, and "N = 24 = 3 × 8" (2 blocks of 4, three passes). None of them gives away an answer. There are no "Practice N" presets and no graded gates. All four practice disclosures were opened and read, and they are correct.
- Drawn values (`geom.cjs`, all 176 lab states at 390 and 1280):
  - Host/device figure: 12 amber copy arrows (10 + 2) and 4 violet hand-offs.
  - Coalescing figure: contiguous 1 fetched sector and 3 dashed unfetched; stride 4 fetches 4 sectors; 8 + 8 read cells. Labels "32 of 32" and "32 of 128 bytes". The caption's whole-warp counts (4 sectors/128 B vs 16 sectors/512 B) were recomputed.
  - Fusion figure: 6 vs 2 violet transfer arrows.
  - Timing figure: brackets cover submission only, the kernel between the event ticks, and launch until ready.
  - Ownership lab: every state has 2 + passes rows. Each index p·stride + t sits exactly under thread t's x, dashed cells = passes·stride − N, the block count is right, and "+stride" appears only when there is more than one pass.
  - Traffic lab: every bar segment's x and width equal value / baseline total × axis span, both totals and the "a + b + c μs" lines are exact, and every tick sits at its value without going past the maximum.
  - 0 problems.
- `check.cjs` at 390/768/1280 (the full grid above plus a static pass):
  - 0 overlaps, labels outside drawings, strokes or fills over labels, or hyphen-minus; no undefined/null/NaN/Infinity; no page overflow and 0 console errors.
  - Smallest drawing label: 14.58 px at 390 and 24.0 px at 768/1280.
  - No `<select>` in the lesson. Tables are cards at 390 and 768; at 1280 there are two wrapped tables and one set of cards; none scrolls.
  - Copies of `closure/tsne/labelcheck.cjs` and `labelcheck-fill.cjs` at 390 found 0 issues. `textclip` at 390 and 768 found only the screen-reader-only lab kicker and title.
  - Rendered text: no revision words. "recorded" appears only as CUDA events recorded in a stream, which is technical. No run-ons in the rendered innerText. The source has no JSX line-break run-on pattern and no stray control bytes. `node scripts/find-jsx-comma-text.mjs` on the four .jsx files found no hits.
  - Code blocks are named `gpu_affine_relu.py`, `run_gpu_affine_relu.sh` and `gpu_workload_accounting.py`.
  - No green or olive inside the lesson; site chrome only.
- Control reach, figure-local: each control was operated from the default state and measured from its top to the bottom of the SVG that changed.
  - Ownership lab: worst 502 px at 390 (Reset) and 389 at 768/1280.
  - Traffic lab: worst 770 px at 390 (Reset; "3 separate" 656) and 406 at 768/1280. A 390 screen is 844 px.
  - All within one screen. The 390 traffic margin is tight because each button is 2.75rem at a 32 px font.

Remaining (minor, not blocking):
1. Ownership readout grammar at N = 1 (`GpuComputingLabs.jsx`, `GpuIndexLab` summary): it reads "Only 1 of the 2 threads get an index". Fix: use "gets" when `size === 1`.
2. Ownership drawing in its narrow layout (390 px, 3 blocks × 4 threads): the row gutter shows bare "1", "2" next to rows of index numbers, and the "block"/"thread" row headings are dropped, so the pass numbers read like indices. Fix: a short "p1"/"p2" gutter label, or one "pass" heading above the gutter.

Shared follow-ups (noted, not blocking): `run_gpu_affine_relu.sh` and the remote code blocks scroll sideways; code-file-name headers break mid-name at 390 with a 32 px font.

Evidence: `scratchpad/closure/gpu/` (check.cjs, checkfn.js, check-{390,768,1280}.json, geom.cjs, geom-{390,1280}.json, leak.py, textclip-*.out, labelcheck*-390.out, fig*-{390,1280}.png, own-*-{390,1280}.png, traffic-*-{390,1280}.png, full-*.png, run/).

### Coordinator follow-up (2026-12-02): closure minors

Both minors are fixed in `GpuComputingLabs.jsx`. The ownership readout now says "Only 1 of the 2 threads gets an index" when one thread is used. The narrow-layout pass gutter now reads "p1", "p2", …, with its width sized for "p12". On dist-review79 (build started 22:54:32) the bundle contains both changes. The closure reviewer's `check.cjs` at 390 px with a 32 px font reports 0 issues in all 144 ownership-lab and 32 traffic-lab states, with every control within one screen. Figure-reader shows 0 overflow, 0 empty drawings and no errors at 1280/390/768.
