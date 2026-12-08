# Process Reward Models (PRM) vs Outcome Reward Models (ORM) — skill-conformance review

Reviewed: 2026-12-06, source as of commit 472a8301 plus working tree (topic `src/learn/data/topics/prm-vs-orm.jsx`, lab `src/learn/components/lesson-labs/PRMFlow.jsx`, `prm-flow.css`; unchanged since f5f36926, no working-tree edits). **The topic file is generated:** its header says "Deterministic projection of the accepted PRM manuscript; prose is not rewritten here", and `scripts/render-prm-lesson.mjs` renders it from `docs/teaching/llm-architecture-training/process-reward-models-prm-vs-outcome-reward-models-orm/lesson.md` (hash-pinned, `expected = 45f67a7d…`). Prose fixes belong in that manuscript and need the renderer re-run and its expected hash updated; figure fixes belong in `PRMFlow.jsx`. Rendered on http://localhost:4797 (build dist-review163) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 29 figures are `figure.prm-figure` elements with controls inside; 76 controls and every select option were operated. Ledger record `docs/teaching/llm-architecture-training/process-reward-models-prm-vs-outcome-reward-models-orm/delivery.md` (ledger shows `implementation: stale`). Reviewer: independent.
Verdict: material improvements. This is the strongest of the batch on drawings — the scorer/generator anatomy, boundary positions, attention/target masks, simplex, completion tree, beam and UCT trees, value/advantage trees and the policy-credit tree are real SVG drawings — and the content (label semantics, boundary targets, CE gradients, a fixed real-data study with its weak result, reductions, reranking/voting, rollout estimators, search, Q/V/A, shaping and PAV) is correct and well ordered. Defects: a broken sentence and a step-index mismatch in the opening example, strokes through labels in three drawings, a leaking practice set, tables and drawings that scroll, and distant controls.

## Material findings

1. [B/E] The opening worked example is garbled and its step numbers disagree. The manuscript line break "…remains at step\n0. C's amber path…" (`lesson.md:32–33`) was parsed as an ordered list, so §1 renders "…its first reasoning error remains at step" followed by a separate numbered item "0. C's amber path begins correctly but asserts answer 4; its final answer and" and then "last step both fail." (`prm-vs-orm.jsx:170–182`, `broken-list-1280.png`). The figure directly above numbers the steps "1. 2x + 1 = 8, 2. 2x = 7, 3. x = 3.5" yet prints "First process error: step 0" for B and "step 2" for C, whose wrong line is labelled "3. answer 4" (`step-index-mismatch-1280.png`). On the lesson's first example a learner reads three different step numberings. Fix: in the manuscript write "remains at step 0 (zero-based)." on one line; in `PRMAlgebraTrajectories` number the displayed steps from 0 (or report "step 1" / "step 3") so the figure, prose and later sections share one convention.

2. [D] Practices answered on the page (lab states probed at 1280).
   - 3 (`Q a SEP b c SEP PAD`): D05's toggle "Add c before the second separator" draws exactly this row with "2 progress" at position 2 and "0 invalid" at position 5, the LM next-token row beneath it and, with the second boundary selected, "Boundary 5 reads positions 0–5" (`leak-p3-boundary.png`).
   - 4 (p = .25, target 1): D08 at p 0.25, target 1 prints "loss=1.3863; ∂L/∂z=−0.75. Descent raises z and p." (`leak-p4-loss.png`).
   - 11 (q = .5, pA = .9, pB = .1): D26 prints leaf masses .45/.05/.05/.45, "Expected terminal reward 0.5" and the gradient row "0.2 · 0.045 · 0.045" (`leak-p11-credit.png`).
   - 5 ((.1, .6, .3) masses): the body works exactly this example — §4 `prm-vs-orm.jsx:568` (acceptable .9, strict .3) and `:582` (derivative (.1, −.4, .3)) — and D10 shows it by default.
   - 7 (two of six successes): D20 at K = 6, k = 2 prints "SE=0.3333" with the binomial bars.
   - 12 (second half): "2 valid steps × .1 = .2 / 4 valid steps × .1 = .4" is printed in D27 and §11 `:1251`.
   - 1 (x(x−2)=0 divided by x): §12 `:1314–1318` gives the same probe ("divide x(x+1)=0 by x: a response returning only −1 loses solution 0").
   Fix: 3 — a row with three separators and an EOS that is not a boundary; 4 — a three-class row (e.g. (.5, .2, .3), target invalid) the binary lab cannot show; 11 — add a third second-level action or a nonzero baseline so the tree differs; 5 — (.25, .15, .6) with target progress; 7 — three of eight with K varied in the question and correlated draws; 12 — a four-step path with γ = .8; 1 — a domain the body does not use (e.g. squaring both sides of √x = x − 2 introducing a spurious root).

3. [E] Strokes run through labels in three drawings (label sweep plus screenshots). D09 "One later label can update earlier visible embeddings": the dashed gradient paths cross both "gradient [.16,.12]" labels and the "h = [1,2]" box text at every state (`gradient-labels-crossed-1280.png`). D24 value/advantage trees: the right edge of each tree passes through its "μ=.5" label in both branches at every α (`mu-label-crossed-1280.png`). D23 UCT tree: the root circle's stroke crosses the "root" label. D10 simplex: at the "all minimum" state the point marker covers the "(0, 0, 1)" vertex label. Fix: offset edge labels perpendicular to their edge with a background halo, put the root label beside the circle, and keep simplex vertex labels outside the triangle.

4. [E] Tables and drawings scroll; drawing text does not follow the reader's size. `prm-flow.css:21` `.prm-table { min-width: 30rem }` makes every table (17 at 1280, e.g. study counts, metrics, confusion matrix, rank pool, UCT counts) scroll 970/760 at 1280 with the 32 px font; 10 equations also scroll at 1280. SVGs use fixed `width={640}` with `max-width: none` and labels fixed at `font: 14px` (`prm-flow.css:10–11`): at 390 every drawing scrolls sideways (57 scrollers; page overflow 59 px, not isolated to one element), and at every width the labels stay 14 px beside 32 px body text, so readers who chose large text get small drawing text. Fix: drop the table min-width and transpose wide tables below ~40 em; give SVGs `width:100%` with a viewBox and size labels in em (≥ 12 CSS px at 390, recomposed vertically for narrow columns, as the trees already allow).

5. [E] Controls far from what they change. After operating each control, to the nearest edge of every changed element: at 1280 43 of 74 effective controls in 18 figures are more than a screen away; 38 in 17 at 768; 62 in 27 at 390. Worst at 1280: D16 "Requested fixed-pool candidates" 4,024 px and "Ranking coordinate" 3,876 px from the candidate list/score output; D04 source-address select 2,914 px; D06 "Edit the later step" 2,739 px and "Query row" 2,363 px from the attention table rows; D03 annotation convention 2,369 px. Fix: put each control row directly below the drawing it drives and move long candidate lists and tables after it.

## Diagram and illustration gaps

1. Material: the three supervision targets on one solution (§1–2, D01/D03). Currently D01 is three bordered text lists and D03 a text table of label conventions. Proposed drawing: one horizontal step chain per path (A, B, C) with a node per step, the outcome checker as a terminal gate (pass/fail), and three label rows under B — local validity (×, ✓, ✓), cumulative prefix (×, ×, ×) and first-error annotation (×, —, —) — with the first-error position marked by a vertical cut. This is the topic's basic contrast (outcome vs process supervision) and is currently only read from lists.
2. Minor: D15 reductions — draw the per-step probability bars for A (two .9) and B (five .95) with min/mean/product markers instead of the text rows.

## Minor findings

1. [E] Wrapped-hyphen artifacts from the manuscript: "first- error", "precision/ recall", "action- choice" (§7, §11); join them in `lesson.md`.
2. [B] Every `NeuralTable` caption is its section title ("5. Fit and inspect actual labelled records" on four different tables, "7. Rank a fixed candidate pool", …); give each table its own caption (split counts, metrics, confusion matrix, published comparison).
3. [B] D24 prints "V + αA" for the selected child's score while §10 and practice 10 use Q + αA; use Q.
4. The distance tool marked D07 "Mask every target" inert; this is an artifact (earlier per-cell toggles were not restored); the button masks all cells when operated alone.

## Verified clean

- Numbers recomputed (Python -B): ln 5 = 1.609438; head gradients (.8, 1.6), (.32, .24), (.16, .12); .9² vs .95⁵ = .7737809375; vote masses 2.49514 / 1.7202; H = 12/17 = .705882; 1 − .9⁸ = .56953279 and .01125; beam .45 / .57; V/A .8, −.05, .2, +.2, α = 1.4; leaf masses and gradients .144 / .096 / .064 and .216; shaping .25, .31, −.9 → −.2 (omit: .529); entropies .394 / 1.099 / 1.055; practices 6 (.6561 / .59049), 8 (12/23), 9 (.425 / .5225), 10 (α = 5/7), 11, 12 (−.4).
- Programs run offline: `prm_contracts.py`, `prm_search.py`, `prm_rollouts_rewards.py` complete. `prm_records.py`, `prm_classifier.py`, `prm_torch.py`, `prm_transformers.py` (fits/models) were not rerun; quoted study numbers match the bundled `study/results.json` as cited in the prose.
- Practices 2, 6, 8, 9, 10, 13, 14 require transfer: D15's paths are fixed (.9×2, .95×5), D22's beam scores are fixed, D24's children are fixed.
- Rendering: no raw TeX/`_`/`^` in learner text ("null"/"undefined" hits are prose and code), no console errors at any width; `find-jsx-comma-text.mjs` clean (the {0,2} set in practice 1 is a string); CSS braces balanced (118/118); 16 px pass styled (only code blocks scroll).

## Corrections

Fixer pass 2026-12-06 (TARGETED). Generator route: `scripts/render-prm-lesson.mjs` was first run on the unchanged manuscript into a scratch copy and reproduced `src/learn/data/topics/prm-vs-orm.jsx` byte for byte, so prose fixes went into `lesson.md`, the hash pin was updated (now `d86839b4…`) and the topic file was regenerated (generator output copied unchanged into the topic entry). The generator itself gained two topic-specific steps: per-table captions and a `PRMMath` wrapper for display maths. Labs and drawings live in `PRMFlow.jsx` / `prm-flow.css` (only this topic imports them). Verified on a fresh build (dist-fix-llm18, port 7140) in Edge with a real 32 px default font at 1280×900, 768×1024 and 390×844; log `fix-checks-final.log`.

Material findings
1. Opening example: the "step\n0." line break is gone; prose now reads "first reasoning error remains at step 0 (steps are numbered from 0, as in the drawing)… asserts answer 4 at step 2". D01 numbers steps 0–2 in its header and its readout says "B: first process error at step 0 … C: first process error at step 2", matching §2/§7/D29 zero-based first-error indices.
2. Practices given new setups and recomputed (Python): 1 now squares √x = x − 2 (extraneous root 1, solution set {4}); 3 uses `Q a SEP b c SEP d SEP EOS PAD` (three boundaries 2/5/7, EOS visible but not a boundary); 4 is a three-class row (.125,.375,.5) with invalid and neutral targets, loss ln 8 ≈ 2.079442 / .980829, mean 1.530135, halved gradients; 5 is (.12,.28,.6) with a progress target (.88/.6, gradient (.12,.28,−.4)); 7 is 7 of 20 draws, K=5 all-failure variant, correlated streams; 11 has three softmax first actions (.5,.3,.2) with pA/pB/pC = .92/.38/.12 (J=.598, root gradients .161/−.0654/−.0956, success gradients .0368/.07068/.02112; root gradients checked by finite differences); 12 has five potentials (.3,.5,.8,.4,0), γ=.8 (total −.3, omitted −.0952, raw discounted .122 vs .184464). Practices 6 (now (.7,.7) vs (.8,.8,.8)) and 8 (now 3/7 and 5/6 → 30/53) were also changed because `prm_contracts.py` computes their old answers. Every chosen value is outside what the labs can reach (D10 invalid step .05, D08 p step .01, D20 K ≤ 16, D26 two branches, D27 total ≥ −.2 and four states). `practice-leak-check.cjs` sweeps all labs (1,051 states) plus programs and lab data: its remaining 7 hits are coincidental numbers in unrelated contexts (.125 = §8's 1/8 soft estimate, 0.875 and .3125 = k/K readouts, 0.88 a slider readout, 0.0114 a rounded variance, .0956/.02112 substrings of longer numbers); none reproduces a practice setup.
3. Strokes through labels: D09 redrawn so gradient tags sit under the embedding boxes and the forward/gradient lines start below them (no line enters a box label); D24 μ labels moved off their edges; D23 root label moved beside the circle ("root: 2(x+1)=8"); D10 point label moved to its own line below the triangle and vertex labels kept outside. Label/stroke and fill checkers (labelcheck, labelcheck-fill) report 0 issues on every lab state at 1280, 768 and 390.
4. Scrolling and text size: `min-width: 30rem` removed; tables wrap and switch to labelled cards when even wrapped cells cannot fit. Every SVG now scales to its column, grows with the reader's root font (14 px labels at a 16 px default, up to ~28 px at 32 px) and switches to a narrow composition when wide labels would fall below 12.5 px (narrow layouts for D01, D02, D04, D05, D06, D08–D10, D13, D15, D19, D20, D22/D23, D26, D27). Smallest drawing label at 390/32: 14.3 px. Display maths uses gathered lines for paired equations and shrinks (≥ 55%) instead of scrolling. The 390 page overflow came from the unbreakable "GPT2ForTokenClassification" and two six-digit probability tuples in prose; both fixed (code formatting / spaces, plus `overflow-wrap: break-word` on lesson paragraphs). Page overflow is now 0 at all three widths; the only sideways scrollers left are shared program code blocks.
5. Control distance: every figure now reads drawing → controls → readout → tables/notes. Per-control measure (operate, diff every figure child): 69 controls, 0 over one screen at 1280, 768 and 390 (largest gap 404 px). Three controls report no change only because they were already in their reset state when operated (D07 Reset, D14 Reset; D07 "Mask every target" as in minor 4).

Diagram gaps
1. D01 is now a real drawing: one step chain per path (A, B, C) into an outcome-checker gate, rose fill on each path's first process error, and under B three label rows (local ×✓✓, cumulative ×××, first-error × unknown unknown) with a dashed first-error cut. The B asserted-answer select still changes B's gate.
2. D15 now draws per-step probability bars for A and B with min/mean/product reduction bars; the selected reduction is outlined.

Minor findings
1. "first-error", "precision/recall" and "action-choice" joined in `lesson.md`.
2. The four prose tables have their own captions (split counts, test metrics, confusion matrix, published comparison).
3. D24 now prints "Q + αA" and labels children Q.
4. Unchanged (tool artifact).

Removed on purpose: D01's three HTML step lists (replaced by the drawing, same content); D06's per-row query buttons (duplicated the Query row slider; the attention matrix is now an SVG); D05's HTML grid (now an SVG with the same rows). No prose explanation, caveat or source link was removed apart from the replaced practice texts.

Still open
- `prm_contracts.py` (`exercise_checks`) and `prm_rollouts_rewards.py` ("changed policy/potential practice") still compute answers of the retired practices 4, 5, 11 and 12, and `observations.json` embeds those outputs. They were not edited: the stated environment is torch 2.14 / NumPy 2.3.5 while this machine has torch 2.6 / NumPy 2.4.4, so a rerun cannot reproduce the recorded outputs, and changing logic would break the zip, manifest and run provenance. A reviewer should decide whether to rerun them in the stated environment.
- `README.md` in the download bundle keeps some author wording ("acceptance gate", "Error/retry controls"); it is hashed inside the zip/manifest and was left unchanged.

## Closure (round 1, 2026-12-06)

Verdict: **not accepted** — six material items remain (M1–M6 below). The targeted fixes themselves hold up: the opening example, D01 drawing, label collisions, scrolling and the practice rewrites are correct and verified.

Setup. Independent closure reviewer. Server http://localhost:4797 serving dist-review171 (build start 20:01:23). Every topic source predates the build: `lesson.md` 19:25:47, `render-prm-lesson.mjs` 19:25:49, `PRMFlow.jsx` 19:22:15, `prm-flow.css` 19:25:47, `prm-vs-orm.jsx` 19:25:52, and the public bundle/observations (2026-10-07/08). The built chunk `assets/prm-vs-orm-DXZk8Dh7.js` contains the new D01 note and table captions. Edge, persistent profile with a real 32 px default font (computed root 32px) at 390×844, 768×1024 and 1280×900, plus a 1280 pass at 16 px. Scripts and evidence are in `scratchpad/closure/prm/`.

Generator. A scratch copy of `scripts/render-prm-lesson.mjs` was used, with absolute imports and only its output path changed to `scratchpad/closure/prm/gen-prm.jsx`. It accepted the pinned manuscript (`d86839b4…`) and reproduced `src/learn/data/topics/prm-vs-orm.jsx` **byte for byte** (`cmp` identical; SHA-256 `39f5c5ad…` for both). The topic file was not overwritten.

Ledger. All 32 raw-byte SHA-256 values in `ledger-row-proposal.json` `content.files` match the current files.

### Fixer's open items

1. **Retired practice checks in the shown programmes: yes, a learner sees them (material, M1).** `prm_contracts.py` is shown in full on the page and is in the zip. Its `exercise_checks()` computes `binary_changed` (p = .25, target 1, loss ln 4, gradient −.75), `neutral_changed` ((.1,.6,.3) → .9/.3, (.1,−.4,.3)), `product_changed` (.8², .9⁴, .9⁵) and `harmonic_changed` (12/23), and returns them under the key `"practice"`. `prm_rollouts_rewards.py` runs checks named `"changed policy practice"` (q = .5, pA = .9, pB = .1 → .5, .2, .045, .045) and `"changed potential practice"` ((.4,.6,0) → −.4), and returns `"practice_policy"`. `public/learn-data/process-reward-models/observations.json` stores the same values under `contracts.practice` and `rewards.practice_policy`. None of these is a current practice, and none leaks a current answer. A learner running or reading the programme still sees "exercise"/"practice" checks that match no practice on the page, which breaks the rule that shown programmes must not compute retired practice answers.
   - Reproducibility. The fixer said a rerun could not reproduce the recorded outputs. I reran both programmes here offline (torch 2.6.0, NumPy 2.4.4). `prm_contracts.py --output` matches `observations.json` `contracts` **exactly apart from the `torch` version string**. `prm_rollouts_rewards.py` now runs 24 checks, while the stored `rewards` block has 22, so the stored block already predates the shown programme. No programme output is printed on the page (only the run commands), and no labs read `contracts.practice` or `rewards.practice_policy` (grep of `PRMFlow.jsx`). The version difference is therefore not a reason to keep the labels.
   - Minimal truthful fix (required):
     - Delete `exercise_checks()`, its call, the `"changed harmonic"` check and the `"practice"` key from `prm_contracts.py`. Delete the two `"changed … practice"` checks and `"practice_policy"` from `prm_rollouts_rewards.py`. Renaming them to neutral "changed-input" checks with no practice/exercise wording is also acceptable.
     - Rerun both programmes, refresh `contracts`/`rewards` in `observations.json`, then rebuild the zip, `download-manifest.json` and the ledger hashes.
     - Say in `README.md`/`requirements.txt` which versions the two edited programmes were rerun with: `requirements.txt` currently calls torch 2.14/NumPy 2.3.5 the "actual tested" versions.
     - A page note alone is not enough, because the code itself carries the practice labels.
2. **Bundled README author wording (material, part of M2).** The README is linked from §5 and is in the zip. "The supplied study", "inspect the retained outcome", "This is a new execution", "retained results", and "Error/retry controls fetch code and fixed weights" (page UI wording, meaningless in a downloaded archive) attach revision/author words to runs, files and outputs. "No positive-outcome acceptance gate" is protocol meaning and can stay. Hashing inside the zip/manifest is not a reason to leave these: reword, then rebuild the zip, manifest and ledger rows.
3. **`practice-leak-check.cjs`'s 7 hits: confirmed coincidental.** I reran it on dist-review171 with context printing and extra needles, covering 1,051 states (`leakctx.cjs`, `leakctx.log`):
   - `.125`: SE = 1/8 in §8/D19/D20, and D26 "Expected terminal reward 0.125".
   - `0.875`: product score 0.8751 in D16, SE = 14/16 in D20, and D26 sample credit.
   - `.3125`: D26 sample credit.
   - `0.88`: D24 slider readout.
   - `0.0114`: D12 weight table cell.
   - `.0956`: D26 summed gradient for a two-action tree.
   - `.02112`: `observations.json` `expected_contribution` −0.02112.

   None reproduces a practice setup. I recomputed every practice answer in Python and all are correct (1 {4}; 3 boundaries 2/5/7; 4 2.079442/.980829/1.530135 and the halved rows; 5 .88/.6/.510826; 6 .49/.512/.4096; 7 .35/.011375, K = 5 → 0/0; 8 30/53 = .566038; 9 .425/.5225; 10 α = 5/7; 11 J = .598 with gradients .161/−.0654/−.0956 and .0368/.07068/.02112, also checked by finite differences; 12 bonuses .1/.14/−.48/−.4, total −.3, omitted −.0952, .122 vs .184464).
   - Reachability. D10 masses step .05, D08 is binary, D20 has K ≤ 16, D26 has two first actions and D27 has fixed Φ₀–Φ₂ with four states, so none of these labs can show a current practice setup.
   - D20 can show K = 5, k = 0 (HE = SE = 0). That is the definitional sub-question of practice 7, not a leak.
   - D06 states that EOS is visible but not a boundary, for a two-boundary row. Practice 3 still needs the three-boundary positions, so this is not a leak.

### Removed on purpose: verified acceptable

- **D01's text lists.** The SVG keeps every fact: per-path steps numbered 0–2, the asserted answer and checker result per path, first-error rose fill, and B's local/cumulative/first-error rows. The old "consistent with supplied premise" annotation is now the local-validity ✓ row. The B select still changes B's gate.
- **D06's per-row query buttons.** They duplicated the Query-row slider, which still selects every row 0–6 and outlines it in the SVG matrix.
- **D05's HTML grid.** The SVG has the same rows (position, token/ID, lookup, causal h, current class, LM next token) at 768/1280. At 390 it transposes to a per-position table. The lookup row is dropped there, and the note's "violet cells in the wide drawing" names that row (minor m2).
- No prose, caveat or link was lost.

### What I checked

- **Page overflow.** Direct load: 0 at 390/768/1280 (`hscroll.out`; the only right-edge hits are KaTeX's visually hidden MathML and `hide-tail` paths).
- **Sideways scrolling.** No drawing, table or display equation scrolls or clips at any width, at 32 px or 16 px (`mathov-*.out`). Console errors: 0.
- **Drawing label size.** Smallest label per figure at 390/768/1280 with the 32 px font is 14.4 px or more, and no label is below 12 px in any of the 87 figure×width cases (`minfont.out`).
- **Strokes and labels.** Labelcheck at 1280 over every lab state reports 0 issues across 30 lines (`lc-1280.out`). Fixer's 768/390 runs are in `fix-checks-final.log`.
- **Looked at:** every figure at 390, D01/D05/D09/D10/D23/D24/D26 at 768, and D01/D05/D06/D09/D10/D11/D15/D16/D23/D24/D26/D27 at 1280. A 1280 16 px pass of D01/D06/D12/D13 is styled (tables, drawings, controls). CSS braces balanced (`prm-flow.css` 129/129, `lesson-flow.css` 31/31). `find-jsx-comma-text.mjs` and the JSX line-break run-on scan are clean.
- **Drawn values recomputed:** simplex point (.1,.6,.3); D15 .81/.7738; D16 .9702/.8751; D20 .56953279/.01125/.38263752; D27 .25/.31/−.9 → −.2.
- **Programmes.** `prm_contracts.py` and `prm_rollouts_rewards.py` were rerun offline, as above. The lesson shows no programme output.

### Material (blocking)

- **M1. Retired practice checks in the shown programmes.** See item 1.
- **M2. Revision/author words attached to runs, files and outputs** (round-1 enumeration; plain uses such as "original question", "supplied premise" and "accepted-case accuracy" are fine):
  - README: see item 2.
  - Generator `FileIndex` summary: "Program, data and **retained-result** file index".
  - D06 note: "Its **original** first-boundary masses … These are **retained** native checks".
  - `Pending`: "**Retained** evidence could not load" / "Loading **retained** evidence…".
  - D23 slider "**Recorded** simulation to inspect".
  - D15 note "assigned **fixture** scores", D16 header "normalized **fixture** answer", D19 select "Declared **fixture**".
  - D28 row "**original supplied** prefix".
  - Prose (manuscript): "six-path **fixture**", "In our **fixture**", "priority **fixture**", "the **retained** fitted probabilities", "inspect the **retained** experiment", "two **retained** raw prefixes", "actual **retained** records", "In **retained** training record 0".
  - `study-protocol.md`: "silent replacement of the **retained** experiment".

  Fix: reword (e.g. "stored", "constructed example", "saved results"), regenerate the topic from the manuscript, and rebuild the zip, manifest and ledger.
- **M3. Raw TeX in D11** (all widths, `PRMRealCorpusStructure`). The "Source alternative:" text prints "$x^2 + mx + n$" and "$n = 28$" literally (`v1280-3.png`, `sheet390-3.png`). Fix: render it through `SourceText`, as D04/D14 do.
- **M4. Run-on in D11.** "Sibling alternative 0**class** 2: progress": the `<strong>` and `<span>` are adjacent JSX siblings with no space (`PRMFlow.jsx:1698–1701`). Fix: add a separator such as `{' · '}` or make them blocks.
- **M5. Clipped select options** (`sel2.out`).
  - At 390, 11 options are wider than their select (303 px inner): "train record 0, last step", "test record 156, step 5" (D04); "sum of log probabilities" ×2 (D15/D16); "valid prefix, one successful continuation", "wrong prefix, checker accepts a repaired assertion", "valid prefix, no successful continuation" (D19); "product of local scores", "declared completion value" (D22); "wrong derivation, right assertion", "checker format rejection" (D29). Screenshots show e.g. "valid prefix, one suc", "wrong derivation, rig".
  - At 768 and 1280, "wrong prefix, checker accepts a repaired assertion" still overflows (725 px needed vs 644/713).
  - Fix: shorter option labels, or radio groups that wrap.

- **M6. Controls more than one screen from what they change at 390** (32 px; limit 844). This contradicts the Corrections' "0 over one screen at 390". I operated every control and measured the gap to the nearest edge of each changed figure-level element (the figure child containing the changed node, so a table counts once, at its nearest edge): `ctrlthing.cjs`, `ctrlthing-390.out`. The plain per-element run is `ctrl-390.out`, with 27 FAR. Over the limit:
  - D08 "Progress probability p" → mass bars: 1,038.
  - D12 "Spelling to trace" → sparse-weight table: 1,397.
  - D12 "Use stored initial weights" → sparse-weight table: 1,320.
  - D12 "Empty current step" → the "36 additional nonzero rows omitted…" line: **4,381**.
  - D13 "Measured split" → per-split metrics table: 1,732.
  - D14 "Actual held-out case" → prediction output: 1,093.
  - D26 "π(A)=q" 1,237, "Success after A" 1,088, "Success after B" 940, "Use state baselines" 882 → the credit table.

  Near the limit: D06, D10 705, D11 776, D14 text-edit controls 675–828, D17 681, D23 778, D26 leaf select 698. Fix: put each such table, bar list or omitted-rows line directly after its readout (or move the controls), and recheck every control at 390. 768/1280 were not re-measured with this tool in the time budget (coverage limit; the fixer's log reports 0 there).

### Minor

- **m1.** Practice 13's solution calls upstream-test record 156, step 5 "a concrete new record", but D04's second option draws exactly that parent and its four siblings. Choose a record D04 does not show, or call it "the record drawn in D04".
- **m2.** D05 at 390 drops the lookup row, but its note still points to "violet cells in the wide drawing".
- **m3.** D19 readout "1 successes".
- **m4.** The `observations.json` `rewards` block predates the shown `prm_rollouts_rewards.py` (22 vs 24 checks). Refresh it in the M1 rerun.
- **m5.** `textclip` reports the shared `lesson-code-downloads` aside as clipped by BODY at 390/1280. This is a shared component, not this topic; recorded only.

## Corrections (round 2)

Build `dist-fix-llm18` (final build after the last edit below), served on port 7140. Edge with a persistent profile at a real 32 px default font (computed `html` font size 32px, checked on every run) at 390×844, 768×1024 and 1280×900, plus a 1280 pass at 16 px. Scripts and logs: `scratchpad/fix-prm/` (`allchecks6.sh`, final log `checks7.log`, per-control JSON `ct9-<width>.json`).

**16 px note.** Every round-1 control-distance and label number from the fixer was taken at 16 px by mistake: a `/c/...` profile path made Edge open an empty profile. All numbers below use a Windows-style `C:/...` profile path, and each run printed `root 32`.

- **M1 (retired practice checks).** `exercise_checks()`, its call, the "changed harmonic" check and the `practice` key were removed from `prm_contracts.py`. The two "changed … practice" checks and `practice_policy` were removed from `prm_rollouts_rewards.py`. Both programmes were rerun offline (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 CPU), and their real outputs replace `contracts`/`rewards` in `observations.json`. The `rewards` block now matches the shown programme (m4). `README.md` and `requirements.txt` name these rerun versions. In round 2 the `contextual_fixture` output key became `contextual_example`, and the `prm_search.py` scope string became "Constructed finite search trees". `prm_search.py`, `prm_contracts.py` and `prm_rollouts_rewards.py` were rerun after this edit. Their outputs equal the stored blocks apart from the renamed key or string, and the stored blocks were updated to match. Zip and manifest rebuilt (23 entries, zip test OK).
- **M2 (process words).** README, generator file-index summary ("saved-result"), D06 note, `Pending`, D23 slider, D15/D16/D19 labels, D28 row, manuscript prose and `study-protocol.md` were reworded in round 1 of the fix. Round 2 also covers:
  - `study-protocol.md`: "after the design was approved … The accepted design is SHA256" became "The study design document has SHA-256".
  - Programme docstrings, comments and messages: "frozen feature contract" became "fixed feature map", and "use its receipt" became "read it" (`prm_classifier.py`). "retained complete-record prefixes" became "bundled" (`prm_records.py`). "conserved fitted weights" and the check name "retained fitted" became "saved fitted" (`prm_torch.py`). "Fixture answers" became "These constructed answers" (`prm_search.py`). "Exact finite fixtures" became "Exact finite examples" (`prm_rollouts_rewards.py`).
  - An AST diff confirms that only string constants changed in `prm_classifier.py`, `prm_records.py`, `prm_torch.py` and `prm_search.py`. `prm_torch.py` was rerun with 11/11 checks passing.
  - A final grep of the topic file, `PRMFlow.jsx`, the manuscript, README, requirements, study protocol and the seven programmes finds only subject uses: "supplied premise/IDs", "original question/problem", "accepted cases", consensus "retained" indices, and "frozen backbone" as a technique.
  - `sources/provenance.json`, which the packaging script writes, still says "actual retained notice in PRM800K-LICENSE.txt"; it was left unchanged.
  - The public `study-protocol.md` now differs from the frozen docs copy pinned in `study/prospective-inputs.json`, which is unchanged.
- **M3/M4 (D11).** "Source alternative" renders through `SourceText`, so there is no raw TeX. A separator now sits between "Sibling alternative N" and the class.
- **M5 (select clipping).** Options were shortened. A canvas text-width check of every option of every select finds 0 clipped options at 390/768/1280 with the 32 px font and 0 at 1280 with the 16 px font.
- **M6 (control distance).** Every control was operated, and the gap to the nearest edge of each changed figure-level element was measured after operating it (`r-ctrlthing.cjs`). The first round-2 build still had 2 controls over the limit at 390:
  - D08 "Mask this target" → clamped-endpoint note, 980. This was a real bug: a masked target has a null loss, which the note's `!Number.isFinite` test counted as "outside the window". Masking no longer shows the note.
  - D12 "Use stored initial weights" → weight table, 899.
  - D12 was reordered: the spelling anatomy now follows the controls, and the "N more nonzero rows omitted" line moved into the table caption. An intermediate order went over the limit to the logits line (1,156) and was reverted.
  - Final: **0 controls over one screen at 390, 768 and 1280**. Maximum gaps: 808 px at 390 (D14 current-step text → prediction; limit 844), 642 at 768 (D26 leaf select), 642 at 1280. Former M6 controls at 390: D12 initial 637 and empty 779, D13 split 789, D14 case select 699, D08 target select 636. No D26 control is over 600.
  - Three buttons report no change in the sweep: D01 "Reset paths", D07 "Mask every target" (the earlier per-cell clicks had already masked every cell) and D08 "Reset ln 4". All three sit directly beside what they reset.
- **Mid-token splits.** The first round-2 build showed 6 splits at 390 and 1 at 1280:
  - Slash compounds in practices 4, 5 and 14 and in a section 5 sentence now have zero-width break points after each "/".
  - "π(X)(pX−J):" in practice 11 now uses word joiners.
  - The generator now gives inline code shorter than 14 characters `white-space: nowrap`, which fixes `x²+(4−k)x+4=0`. Longer code keeps its `<wbr>` points.
  - Final: 0 splits at 390/768/1280 with the 32 px font and 0 at 1280 with the 16 px font. Inline code is included; `pre`, KaTeX and SVG text are excluded.
- **m1.** Practice 13 now asks for a bundled record other than records 0 and 156, the two drawn in section 2. **m2.** The D05 note says the violet lookup row is drawn "when the drawing is wide enough to hold it". **m3.** D19 now reads "1 success" (and the D14 prefix reads "1 step"). **m4.** See M1.
- **Other final checks.** Page overflow is 0 on a direct load at 390/768/1280 (32 px) and 1280 (16 px). Elements past the right edge are only KaTeX's visually hidden MathML and the shared code `pre` scrollers. Console errors: 0. Labelcheck: 0 issues at 1280/768/390 with the 32 px font and at 1280 with the 16 px font. Labelfill at 390: 0. Minfont: no drawing label below 12 px at any width. `find-jsx-comma-text.mjs`: clean. No control bytes 0x00–0x08 in the edited files.
- **Practice leak check (rerun).** 1,051 states. The same 7 coincidental hits remain (.125, 0.875, .3125, 0.88, 0.0114, .0956, .02112), all already traced in the round-1 closure to SE = 1/8, the D16 product score, D26 credits, the D24 slider, a D12 weight cell and the D26 summed gradient. None reproduces a practice setup.
- **Manuscript pin.** The manuscript SHA-256 is now `3d36664e…`; the generator pin was updated. The generator reproduces `src/learn/data/topics/prm-vs-orm.jsx` byte for byte (runtime `d9bf41dc…`).
- **Ledger.** `ledger-row-proposal.json` keeps revision 2 and `previousRevisions`, refreshes all 32 raw-byte SHA-256 values in `content.files`, and keeps implementation "in-progress".
- **Not closed / recorded.**
  - m5: the shared `lesson-code-downloads` aside is not this topic's code.
  - `scripts/verify-prm-content.py` still pins the published topic file from before this review ("published original conserved"), so it fails on any revised topic. That is shared tooling, and this topic does not edit it.
  - `scripts/package-prm-content.py` copies `study-protocol.md` from the frozen docs copy. Rerunning it would bring back the old wording.

## Closure recheck (round 2, 2026-12-07)

Verdict: **ACCEPT.** M1–M6 and m1–m4 from round 1 are closed, and no blocking regression was found. Recheck scope applies: newly noticed items are minor.

Setup. Server http://localhost:4795 serving dist-review182 (build start 02:44:44). All topic sources predate it: `lesson.md` and `render-prm-lesson.mjs` 01:57:50, `prm-vs-orm.jsx` 01:57:51, `PRMFlow.jsx` 01:55:01, `prm-flow.css` 00:56:05, `observations.json` 01:17:32, bundle 01:18:55 and earlier. Edge used a persistent profile with a real 32 px default font, and every run printed computed `html` font-size `32px`; a 16 px profile ran where noted. My round-1 control-distance runs also printed `font 32px` (`scratchpad/closure/prm/ctrlthing-390.out`); the fixer's 16 px note concerns the fixer's own earlier numbers. Evidence is in `scratchpad/closure/prm2/`.

- **Generator.** A scratch copy with only absolute imports and the output path changed accepts the pinned manuscript `3d36664e…` and reproduces `src/learn/data/topics/prm-vs-orm.jsx` byte for byte (`cmp` identical, runtime `d9bf41dc…`).
- **M1: closed.**
  - No "practice" or "exercise" text remains in any of the seven programmes, README or `observations.json`.
  - Offline reruns (HF offline variables set; no pretrained loads), with Python 3.12.8, NumPy 2.4.4 and torch 2.6.0:
    - `prm_contracts.py`: 21 checks.
    - `prm_rollouts_rewards.py`: 22 checks.
    - `prm_search.py`: 6 checks.
    - Each written JSON equals its stdout and equals its `observations.json` block exactly, torch string included.
  - README and `requirements.txt` name the rerun versions truthfully.
  - Zip: `testzip` OK, 23 entries. Every entry equals both the public file and the file served on 4795. All 22 manifest entries match their SHA-256 and byte counts. The served zip, manifest and `observations.json` equal the public copies.
- **M2: closed.** Every enumerated phrase is gone; README is reworded. One unenumerated survivor is listed as minor n1.
- **M3/M4: closed.** D11 renders the source maths through KaTeX, and "Sibling alternative 0" and "class 2: progress" now sit on separate lines (`shots/v1280-11-6.png`).
- **M5: closed.** A canvas-width check of all 18 selects and every option finds 0 clipped options at 390, 768 and 1280 (`sel2.out`).
- **M6: closed.** Every control (69) was operated and measured to the nearest edge of each changed figure-level element at 32 px: max 808 at 390 (limit 844), 642 at 768 and 642 at 1280, with 0 over a screen (`ct-*.out`). The three NOCHANGE results are reset buttons already in their reset state.
- **m1: closed.** Practice 13 now uses upstream-test record 106, step 3. I checked it against `data/test.jsonl`:
  - five alternatives with ratings −1, 0, 0, −1, +1 and classes 0, 1, 1, 0, 2;
  - three shared earlier steps ending with kx=(x+2)²;
  - (x+2)²−kx = x²+(4−k)x+4, so alternative 0's 4−2k is wrong and alternative 1 is correct;
  - only steps 0–3 of record 106 are selected;
  - no lab or `observations.json` entry shows record 106.
- **m2, m3, m4: closed.** The D05 note is conditional, D19 reads "1 success", and the `rewards` block matches the programme.
- **Regressions.**
  - No page overflow at 390, 768 or 1280, and no console errors (`mathov-*.out`).
  - Drawing labels are at least 12 px in all 87 figure×width cases (`minfont.out`).
  - Labelcheck at 390: 0 issues across 30 lines (`lc-390.out`).
  - Leak sweep (1,051 states): the same coincidental hits traced in round 1, with no new contexts (`leak.out`).
  - Mid-word splits: 0 inside lesson text at 390, 768 and 1280 (32 px) and at 1280 (16 px). The only flagged tokens are `prm_transformers.py` and `prm_rollouts_rewards.py` inside the shared `lesson-code-source__pending` "Loading program…" placeholder at 390 (`overflow-wrap: anywhere`), which is shared code and transient.
- **Ledger.** All 32 raw-byte SHA-256 values in `ledger-row-proposal.json` match the current files and cover every edited programme, README, requirements, protocol, zip, manifest, `observations.json` and the generator.

### Minor (non-blocking)

- **n1.** §8 prose still says `proxy_failures` "computes the omitted-root, length-bonus, parser and missing-mask **fixtures**". Use "examples".
- **n2.** D04's chosen-prefix list numbers its items "1., 2., …" next to "step 0:, step 1:, …", which gives two numberings. Its outside markers have `padding-left: 0`, so at 390 the "1." hangs into the 20 px gutter and is cut at the screen edge (`shots/v4zoom.png`). Fix: `list-style: none`, because the "step i" labels already number the items. This predates round 2.
- **n3.** On the first 390 measurement of this session, 14 `.prm-math` displays were 27–75 px wider than their box. This did not reproduce on three further loads, where every display fits with 0.56–1em scaling (`mathprobe.cjs`, `mathov-390-r1/r2.out`). It is probably a race with KaTeX font loading after `fit()`. Re-running `fit` on `document.fonts` `loadingdone` would remove it.
- **Accepted as known, per the coordinator:**
  - `sources/provenance.json` "retained notice";
  - the public `study-protocol.md` differs from the frozen docs copy;
  - `scripts/verify-prm-content.py` pins the pre-review hash;
  - m5, the shared downloads aside.
