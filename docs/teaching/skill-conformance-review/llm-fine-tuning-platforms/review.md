# LLM Fine-Tuning Platforms — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/llm-fine-tuning-platforms.jsx` (2026-09-28 05:10);
- `src/learn/components/lesson-labs/FineTuningPlatformLabs.jsx` (2026-09-28 05:19), `src/learn/data/fine-tuning-platform-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-neutral.css`;
- `public/learn-code/llm-fine-tuning-platforms/adapter_bridge.py`, `tiny_causal_finetune.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older (newest 2026-09-28; shared `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete on 2026-09-28 (record `docs/teaching/core-frameworks/llm-fine-tuning-platforms/README.md`, plus `independent-review.md`, `author-evidence.json`), shared presentation reviews 2026-10-22 and 2026-11-27; `nextAction` "None for this completed increment". `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**, not targeted fixes.
- Two framed `.neural-lab` cards (11 px eyebrow, H3) built from bordered text tiles.
- No SVG on the page. The one figure (`FineTuningArtifactFigure`) is five text boxes with "→" glyphs: a text-box "figure". The rank-one lab's "path" is four text boxes.
- Fixed-px lab tables (14 px against 32 px prose); token tiles break words mid-word.

Programme reruns (Python 3.12.8, torch 2.6.0+cu124 on CPU, transformers 5.5.4 installed; PEFT not installed and not installed for this review; the page pins torch 2.14.0, transformers 5.17.0, peft 0.21.0):
- `adapter_bridge.py` and `tiny_causal_finetune.py` both import PEFT and **cannot run here** (`ModuleNotFoundError: peft`).
- The page shows **no programme output block**. §4's prose quotes a run instead: "within 2.4×10⁻⁷ in the recorded CPU run", "128 trainable parameters", "reduced fixture loss from 2.503829 to 2.366088 with the stated versions and seed". 5 active targets and 128 trainable parameters were recomputed by hand; the two losses and 2.4×10⁻⁷ come from the author's run (`docs/teaching/core-frameworks/llm-fine-tuning-platforms/README.md`) and could not be reproduced here. They are not a hand-written output block, but they are unverifiable run numbers stated as prose (finding 5).

Evidence: `scratchpad/review/cf36/ft/` (capture at 390/768/1280 with a real 32 px default font, `scan.json`, `near-*.json`, `selects.out`, `textclip-*.txt`, `minfont.txt`, `runall.out`), `scratchpad/review/cf36/run/`, `recompute.out`. Screenshots in this folder: `token-tiles-midword-breaks-1280-32px.png`, `artifact-figure-midword-breaks-390-32px.png`.

## Material findings

1. [C] The basic objects are never drawn. The token sequence with its shifted targets (the canonical picture: inputs on one row, labels shifted one left, arrows from position t−1's logits to token t, masked positions greyed), the LoRA block (frozen W beside the A → B bottleneck, x entering both paths and the outputs summed with scale α/r), and the run/artifact chain are text tiles and tables. `FineTuningArtifactFigure` is five boxes of words; the rank-one lab's path is four boxes ("Compress with A 1 − 2 − .5 = −1.5"). Fix: diagram gaps 1–4.
2. [D] Practice answers are on the page or in a reachable lab state.
   - **Mask the right target** ([BOS, user, A, assistant, B, C, EOS, PAD]): the mask lab at answer tokens 2, length 8 is exactly this sequence and prints labels −100 ×4, answer1, answer2, EOS, −100 with predicting logits 3, 4, 5; length 4 prints "No mean loss is defined: truncation removed every supervised target", and the lab note says "Set length to 4 to remove the answer". That is the whole solution.
   - **Debug a frozen adapter**: §3 states the answer ("Initializing both matrices to zero prevents either from learning"; "Common initialization makes A nonzero and B zero … B can receive a nonzero gradient immediately").
   - Fix: a masking task the lab cannot represent (a two-turn conversation with assistant-only loss, or packed examples), and a frozen-adapter task with a different cause (e.g. adapters on a module that is never called, or `requires_grad` lost after `merge_and_unload`), with §3 keeping the explanation.
3. [E] Mid-word breaks and narrow layout at a 32 px font. Token tiles at 1280 px break "Cont|ext", "repo|rt", "assis|tant", "answ|er1", "Targ|et of logit|s 3" (`token-tiles-midword-breaks-1280-32px.png`); the artifact figure at 390 px breaks "Record|s", "Templa|te", "trainabl|e", "Update|s" and keeps sideways "→" glyphs in a stacked grid (`artifact-figure-midword-breaks-390-32px.png`); the rank-one boxes break "Compre|ss". Both lab tables scroll sideways at 390 px (400 > 324 px). The supervision select clips both options at every width ("All non-padding next tokens" 439 px in 254–287 px, `selects.out`). Fix: drawings in place of tiles (gaps 1–2), rem sizes, a button pair for the supervision switch, stacked tables.
4. [C] Reading flow and lab structure: framed cards with eyebrow and H3; controls above the visual; the mask lab shows the same data twice (tiles and a seven-column table). Fix: unframed labs, the drawing first, controls (answer length, max length, supervision switch) directly under it, one representation of the labels.
5. [B]/[D] Author/process language and unverifiable run claims: "the newly owned code", "This page owns SFT mechanics", "in the recorded CPU run", "fixture loss" (and the printed keys `initial_fixture_loss`/`final_fixture_loss`), "the CPU fixture", "an inspected trainable-parameter list", "Documentation checked 28 September 2026". The quoted losses and errors should come from a shown, real stdout of `tiny_causal_finetune.py` (rerun in an environment with PEFT) or be removed from the prose. Fix: show the programme's verbatim output under it; rename the keys (`initial_loss`, `final_loss`) and rerun; subject wording elsewhere.

## Diagram and illustration gaps

1. Shifted next-token targets (§2) — currently text tiles and a table. Proposed drawing: input row [BOS, user, report, assistant, repair, EOS, PAD] with positions; above it the logits at each position with an arrow to the next token; label row with −100 cells hatched, active targets amber; attention-mask row beneath (PAD = 0); a truncation cut line that, when moved left of "repair", leaves no amber cell.
2. LoRA layer (§3) — currently prose and four text boxes. Proposed drawing: x (width 3) splitting into the frozen W (2 × 3, padlock) path and the A (1 × 3) → r = 1 coordinate (−1.5) → B (2 × 1) path, scaled by α/r, summed into y; parameter counts beside each matrix (6 frozen, 5 trainable; 16,777,216 vs 65,536 for 4096², r = 8); merged form W′ = W + sBA as a second state.
3. Zero-initialization gradients (§3) — currently prose. Proposed drawing: the same block with B = 0, gradient arrows to B non-zero and to A zero (multiplied through B = 0), and the both-zero case with both arrows absent.
4. Packing boundaries (§2) — currently prose. Proposed drawing: two short examples packed into one sequence, the causal attention triangle with the cross-example block shaded (allowed under naive packing, blocked under boundary-aware masks), EOS marked as a token, not a wall.
5. Adapter artifact and its dependencies (§6, replaces `FineTuningArtifactFigure`) — currently text boxes. Proposed drawing: adapter directory (weights, config) with required external references (base revision, tokenizer, template, target modules, r/α) and a separate resume checkpoint (optimizer, scheduler, RNG, data position), arrows to "inference" and "resume training".

## Minor findings

1. LessonIntro has no `prerequisites`/`exampleKind`, unlike TensorFlow & Keras and Experiment Tracking.
2. Lab readouts print hyphen-minus ("-0.6", "-0.1") while prose uses "−".
3. The third practice ("Transfer to a real task") gives evaluation criteria but no hint; acceptable for a design task, but a hint naming the truncation check would help.
4. Code blocks scroll sideways (shared follow-up; noted, not blocking).

## Verified clean

- Coverage: the six blueprint outcomes are taught (fine-tuning vs prompting/retrieval, shift and masks, LoRA from primitives matched to PEFT, tiny causal-LM adapter run, SFT configuration/packing/trainable state, evaluation and export/resume records).
- Numbers recomputed with Python -B: x·A = −1.5, default correction [−0.6, 0.3] and output [−0.1, −0.2]; 3 + 2 = 5 vs 6 entries; 8 × (4096 + 4096) = 65,536 vs 16,777,216; tiny model active targets 5 (2 + 3) and LoRA parameters 2 × (2·16 + 16·2) = 128; Practice 1 labels and logit positions 3, 4, 5 are correct.
- Library statements: HF causal-LM shifts labels internally and ignores −100; PEFT A is rank × input, B output × rank, B initialised to zero, scale α/r; `merge_and_unload`; TRL `assistant_only_loss` needs a template that marks assistant spans.
- Control sweep (`labelcheck-fill`, 24 mask-lab and 31 rank-one-lab states at 390 and 1280): no literal undefined/NaN/Infinity, no error. Neither lab has an SVG, so the per-control distance tool has no drawing to measure (finding 1).
- `node scripts/find-jsx-comma-text.mjs`: no hits; JSX run-on scan: no learner-text hits ("answer1" is a token name). No raw `_`, `^` or TeX; "NaN" appears only in prose about NaN losses; no undefined/null/Infinity in lab states; no page overflow; no console errors at 390/768/1280. All three practice solutions were opened and read; they are correct.

## Corrections

Fixer pass, 2 December 2026, applied to the working tree (nothing staged). Rebuilt into `dist-fix-ft`, served on port 7044 and checked at 390, 768 and 1280 px with a real 32 px default font (Edge profile). Evidence: `scratchpad/fix-ft/` (`labelcheck-{390,768,1280}.json`, `ctrl-{390,1280}.json`, `lora-long.out`, `textscan.out`, `textclip-*.txt`, `b2-*.out`, `astdiff.out`, `practice_check.py`, `shots/`).

Files changed: `src/learn/data/topics/llm-fine-tuning-platforms.jsx`; `src/learn/components/lesson-labs/FineTuningPlatformLabs.jsx` (rewritten); `src/learn/data/fine-tuning-platform-models.js` (same exported API; answer tokens named, merged matrix added); new `src/learn/components/lesson-labs/fine-tuning-reading-flow/` (`FineTuningShared.jsx`, `FineTuningFigures.jsx`, `fine-tuning-reader.css`, primitives modelled on the JAX reading-flow folder); `public/learn-code/llm-fine-tuning-platforms/tiny_causal_finetune.py` (string constants only). The lesson no longer imports `NeuralLessonElements.jsx`, `neural-lesson-neutral.css` or `LessonTable`.

### Material findings

1. **Basic objects never drawn — fixed.** Every text-tile figure is gone; all five drawings are SVGs laid out at the measured column width (labels 13 px minimum, scaling with the reader's font, dark halo):
   - §2 shifted targets (the token lab's drawing): one row per position with input token, attention-mask cell, logits cell zₜ and label cell; active labels amber, −100 labels hatched in the margins clear of their text; amber arrows from the logits at t − 1 to each supervised label; a dashed cut line at the maximum length with truncated tokens drawn struck through below it. A vertical layout was chosen because 11 horizontal positions cannot keep 12 px labels in an 11 em column.
   - §3 LoRA block (the rank-one lab's drawing): x = [1, 2, −1] splitting into frozen W (2 × 3, dashed, "frozen · 6") and A (1 × 3, "trainable · 3") → h = xAᵀ = −1.5 → B (2 × 1, "trainable · 2") → "× s = α/r" → correction; both paths summed at ⊕ into y; below a rule, the merged W′ = W + sBA as a live second state. W = [[0.5, 0.25, 0.5], [0, −0.5, −0.5]] was chosen so xWᵀ = [0.5, −0.5], the base output the lab always used. Default W′ = [[0.9, −0.15, 0.7], [−0.2, −0.3, −0.6]] and xW′ᵀ = [−0.1, −0.2], recomputed.
   - The four-box rank-one "path" and `FineTuningArtifactFigure` are removed (gaps 1–5 below).
2. **Practice answers reachable — fixed.**
   - "Mask the right target" is replaced by "Mask a two-turn conversation": [BOS, user, q1, asst, r1, EOT, user, q2, asst, r2, r3, EOS] with assistant-only loss. The token lab has one turn and no EOT, so it cannot represent the sequence. Solution recomputed with Python: labels [−100 ×4, r1, EOT, −100 ×3, r2, r3, EOS], logits 3, 4, 8, 9, 10; length 8 leaves only r1 and EOT (2 of 5), which an empty-target check does not catch. None of q1, r1, EOT, asst or "two-turn" appears in the body, drawings, readouts or programmes.
   - "Debug a frozen adapter" is replaced by "Find an adapter that never moves": an adapter on `legacy_proj`, a module the forward never calls. Behaviour run with torch 2.6.0 (`practice_check.py`): the called module's adapter gets A-gradient 0.0 and a nonzero B-gradient, the uncalled adapter's `.grad` is None for both factors, AdamW leaves it bit-identical, and with only uncalled adapters `backward` raises "element 0 of tensors does not require grad". §3 keeps the zero-initialization explanation; the new answer (None versus zero gradients, an uncalled module) is not stated in the body.
3. **Mid-word breaks and narrow layout — fixed.** No HTML token tiles remain (SVG labels never wrap). The supervision select is a pair of `aria-pressed` buttons ("Answer and EOS", "All non-padding"), so no option text is clipped. The seven-column lab table and the rank-one table are removed (one representation of the labels, finding 4). The §5 contracts table uses the topic `Table`: cells wrap, then labelled cards; card code identifiers break only at underscores (`<wbr>`). Measured: no page overflow at 390/768/1280 in any of the 105 token-lab and 138 rank-one-lab states; `b2-wordbreak` clean after the underscore fix; `b2-boxedge` clean.
4. **Reading flow and lab structure — fixed.** Both labs use the shared inline `Investigation` (kicker and title visually hidden) with a lead question in the prose before each. Each reads key → drawing → controls (answer tokens, maximum length, supervision buttons, Reset; B₁, B₂, α, Reset) → live readout. A walkthrough paragraph after each lab reads the default state. Per-control distance (`ctrldiffg`, figure-local diff of the changed drawing): largest 658 px at 390 (token-lab Reset) and 554 px at 1280, all under one screen; every control changes its own drawing except the already-pressed default button.
5. **Author/process language and unverifiable run claims — fixed within the rule for unrunnable programmes.** PEFT is not installed here and was not installed, so neither programme can run and no output block is shown.
   - Prose: "the newly owned code" → "the code written here is the shifted, masked loss and the controlled adapter training loop"; "This page owns SFT mechanics" → "This lesson covers"; "an inspected trainable-parameter list" → "the printed list of trainable parameters"; "CPU fixture" → "tiny CPU run"; "Documentation checked 28 September 2026" removed; "the unchanged base" → "the base model".
   - The run numbers 2.4 × 10⁻⁷ and 2.503829 → 2.366088 are kept but labelled with the environment recorded for that run in `docs/teaching/core-frameworks/llm-fine-tuning-platforms/README.md` and `author-evidence.json` ("Run on a CPU with torch 2.14.0, Transformers 5.17.0, PEFT 0.21.0 and seed 12, the program reported …"), with a note that other versions can print slightly different values. "in the recorded CPU run" and "fixture loss" are gone. 5 active targets (2 + 3) and 128 trainable parameters (2 × (2 × 16 + 16 × 2)) are recomputed and now derived in the prose.
   - `tiny_causal_finetune.py`: the printed keys `initial_fixture_loss`/`final_fixture_loss` become `initial_loss`/`final_loss`, and the docstring's "invented fixtures embedded here" becomes "invented and embedded here". AST diff (`astdiff.out`): identical apart from exactly these three string constants; the module never reads `__doc__`. No packet copy exists; the served copy is the only copy; no verifier pins its hash. Raw SHA-256 d1a69b3c… (matched the ledger before editing) → 6da6ad7a…. Not rerun (PEFT absent), so the shown key names have not been observed in a real run; a rerun with PEFT 0.21.0 remains open. `adapter_bridge.py` needed no change.
   - The install command block now has a learner-facing file name (`install_and_run.sh`) and a sentence saying both programs need PEFT.

### Diagram gaps

1. Shifted next-token targets — drawn (finding 1). Default: amber arrows z₃ → repair and z₄ → EOS; length 4 leaves no amber cell.
2. LoRA layer — drawn as the rank-one lab with the merged second state. The 4096², r = 8 counts (16,777,216 vs 65,536) stay in the prose directly after the lab rather than in the drawing, to keep it legible at 390 px.
3. Zero-initialization gradients — `ZeroInitFigure` in §3 before its walkthrough: two panels (A = [1, −1, 0.5], B = 0; A = B = 0) with x = [1, 2, −1], s = 2 and a stated returned gradient g = [−0.4, 0.2]. Values computed in the component and recomputed by hand: h = −1.5, ∂L/∂B = s·h·g = [1.2, −0.6], ∂L/∂A = [0, 0, 0]; both-zero panel all 0. Violet arrows only for nonzero gradients; zero gradients dashed grey.
4. Packing boundaries — `PackingFigure` in §2's packing branch: [BOS, pump, leak, EOS | BOS, fan, hum, EOS] as two 8 × 8 causal attention grids (naive packing: cross-example block filled rose; boundary-aware: the block dashed and empty), side by side when they fit and stacked otherwise; EOS drawn as an ordinary token. The walkthrough avoids left/right.
5. Adapter artifact — `AdapterArtifactFigure` in §6 before its walkthrough, replacing `FineTuningArtifactFigure` (removed from §1; its point is now one sentence in §1's third paragraph): adapter directory (adapter_model.safetensors; adapter_config.json naming target modules, r, α and the base model) + items needed beside it (exact base revision, tokenizer, chat template) → inference or merge; separate resume checkpoint (adapter weights, optimizer, scheduler, RNG, data position) → resume training.

### Minor findings

1. LessonIntro now has `prerequisites` and `exampleKind`.
2. Readouts and drawing cells use the typographic minus through the topic `round` helper.
3. "Transfer to a real task" now has a hint naming the truncation check.
4. Code blocks scrolling sideways — shared follow-up, left alone as instructed.

### Checks run

- `labelcheck.cjs` (stroke, fill-over-label, overlap, size, outside, literal undefined/NaN/Infinity/null, page overflow) on all 5 drawings and on every lab state: token lab 96 states (every answer count 0–5 × every length 4–11 × both supervision modes) plus typed extremes and Reset; rank-one lab 125 grid states (each slider at 0, ¼, ½, ¾, 1) plus typed extremes and Reset; at 390, 768 and 1280: 0 issues, 0 console errors. Smallest label 13 px at 390, 17.3 px at 768, 19 px at 1280. `lora-long.out`: the longest-printing values (8-character cells such as −5.84375) at 390 and 1280: 0 issues.
- `textscan`: no revision words (new/original/earlier/unchanged/retained/preserved/witness/supplied/accepted/fixture/recorded/checked), no left/right; raw-notation hits are code identifiers only; "NaN" only in prose about NaN losses.
- `textclip`: the only clipped words are the visually hidden lab kicker and title (intended). `b2-arrowtext` reports the same hidden title at 768 under a drawing line (not visible). No `<select>` remains, so the select-width check has nothing to measure.
- `node scripts/find-jsx-comma-text.mjs` on every changed .jsx: no hits. JSX line-break run-on scan: none. `node scripts/verify-fine-tuning-platforms.mjs`: 320 checks passed.
- Looked at every drawing and lab at 390 and 1280 (`shots/`).

Open: rerun `tiny_causal_finetune.py` with PEFT 0.21.0 to observe the renamed keys and re-confirm the quoted numbers; the shared code-block and NeuralTable follow-ups are unchanged.

## Closure

Independent closure review, 2 December 2026. **Verdict: ACCEPT.** Every material finding and diagram gap is closed. Every minor finding is closed or recorded as a shared follow-up.

Build: `dist-review68` on http://localhost:4797. The build started at 20:13:26 and `index.html` is dated 20:14:49. Every topic source is older: the newest are `llm-fine-tuning-platforms.jsx` and `fine-tuning-reader.css`, both 20:07:24. The served `tiny_causal_finetune.py` is byte-identical to `public/`. Checked with Edge and a real 32 px default font (root computed 32px) at 390, 768 and 1280. Evidence: `scratchpad/closure/ft/` (`sweep-{390,768,1280}.{out,json}`, `visual-{390,1280}.{out,json}`, `breaks-{390,768}.out`, `astdiff.out`, `recompute.out`, `practice2.out`, `page-text.txt`, `shots/`).

What was checked:
- **Programme edit.** I redid the AST diff of `tiny_causal_finetune.py` against `git show HEAD:`. The node count is 901 in both and the structure is identical once constants are blanked. Exactly three string constants differ: the docstring, `initial_fixture_loss` → `initial_loss` and `final_fixture_loss` → `final_loss`. The module never reads `__doc__`. SHA-256 is d1a69b3c… at HEAD, matching `author-evidence.json` `files`, and 6da6ad7a… in the working tree. The page shows no output block, and no output was invented.
- **Quoted run numbers.** The run record exists and matches. `docs/teaching/core-frameworks/llm-fine-tuning-platforms/README.md` line 39 gives manual/library loss difference 2.384185791015625e−7 (→ "2.4 × 10⁻⁷") and loss 2.503828763961792 → 2.366088390350342 after 30 updates (→ 2.503829 → 2.366088). `author-evidence.json` `environment` gives torch 2.14.0+cpu, Transformers 5.17.0, PEFT 0.21.0 and cuda false, and the programme seeds 12. The prose label ("Run on a CPU with torch 2.14.0, Transformers 5.17.0, PEFT 0.21.0 and seed 12 … thirty updates") is accurate. The README's correction entry says the rerun left those values unchanged for the hashed source. A learner cannot reach the evidence file: it is not linked from the page and is absent from `dist-review68`. The page links only the two `.py` files under `/learn-code/`. The rerun with PEFT stays open; it was not installed, as instructed.
- **Drawn values, recomputed with Python -B** (`recompute.out`):
  - LoRA block: xWᵀ = [0.5, −0.5] and h = −1.5. With B = [0.2, −0.1] and s = α/r = 2, the correction is [−0.6, 0.3] and y = [−0.1, −0.2]. The merged W′ is [[0.9, −0.15, 0.7], [−0.2, −0.3, −0.6]], and xW′ᵀ reproduces y. Parameter counts are 5 vs 6 and 65,536 vs 16,777,216; the tiny run has 128. The long state (−0.95, 0.95, 3.75) was checked against the drawing and the readout: correction ±5.34375, y ±5.84375, W′ rows [−3.0625, 3.8125, −1.28125] and [3.5625, −4.0625, 1.28125].
  - Zero initialization: ∂L/∂B = [1.2, −0.6] and ∂L/∂A = 0, confirmed with torch autograd; the both-zero panel is all 0.
  - Shifted targets: the default arrows run z₃ → repair and z₄ → EOS. Length 4 leaves no active label. At 5 answer tokens and length 6, 4 removed tokens are all supervised. Full supervision at length 11 gives 9 active targets with sources 0…8 and one PAD.
  - Packing grids: the rose block is rows 4–7 × columns 0–3, naive only; in the boundary-aware grid it is dashed and empty.
- **Practice.** All three solutions were opened and read.
  - Practice 1 is recomputed: labels [−100 ×4, r1, EOT, −100 ×3, r2, r3, EOS] and logits 3, 4, 8, 9, 10. Length 8 keeps r1 and EOT, 2 of 5.
  - Practice 2 was rerun with torch 2.6.0 (`practice2.py`). The called adapter has A-grad exactly 0 and a nonzero B-grad. Both uncalled-adapter grads are `None`. AdamW with weight_decay 0.1 leaves the uncalled adapter bit-identical over 20 steps. With only uncalled adapters, backward raises "element 0 of tensors does not require grad".
  - Leak sweep: every token-lab state (answers 0–5 × length 4–11 × both supervision modes, plus typed extremes and Reset) and the LoRA lab grid have no q1/q2/r1–r3/EOT/asst/legacy_proj/two-turn/None/"3, 4, 8" in readouts, drawing labels or aria-labels. The body outside the practice section is also clean. The lab cannot represent a two-turn sequence.
- **Drawings and labs.** `labelcheck-fill`'s check (stroke, fill over label, overlap, size, outside, literal undefined/NaN/Infinity/null) ran on all 5 SVGs at default and on 104 token-lab states and 240 LoRA-lab states at each width. The LoRA states are every 0.05 step of each B slider and every 0.25 step of α with the others at default, a 5 × 5 × 5 grid, ten longest-printing states, Reset and typed extremes. Result: 0 issues, no page overflow, no drawing scrolls sideways, 0 console errors. Smallest label: 13.0 px at 390, 17.3 px at 768, 19.0 px at 1280. Per-control distance (figure-local diff) is at most 608 px at 390 (viewport 844) and 504 px at 1280 (viewport 900). The only control without a change is the already-pressed default button. The screenshots were checked by eye.
- **Text.** `find-jsx-comma-text.mjs` on all four .jsx files: no hits. JSX line-break run-on scan: none. Banned-word scan of the source, the rendered text and both programmes: none. The remaining hits are `accepted` in the assertion message "Invalid supervision was accepted" and `original_base` in `adapter_bridge.py`; both are plain meaning. No raw TeX, `^` or `{}`. "NaN" appears only in prose about NaN losses. No left/right wording. The contracts table renders as cards at 390. The code-block file names are `adapter_bridge.py`, `tiny_causal_finetune.py` and `install_and_run.sh`. The only words that `textclip` reports as clipped are the visually hidden lab titles.

Minor, not blocking:
1. At 390/32 px, code identifiers that are longer than a line wrap at punctuation:
   - the shared code-block header file name, "tiny_causal_finetune.|py";
   - before the code loads, the pending placeholder in `lesson-code-source__pending`, which splits "tiny_causal_finetu|ne.py";
   - `assistant_only_loss=|True` (§5);
   - `head(relu(encoder(|x)))` (practice 2 solution).

   The first two are the shared code-block follow-up. For the other two, a `<wbr>` after `=` and before `x` would choose the break.
2. The §4 prose prints `q_proj` and `v_proj` as plain text, not `<code>`.
3. The LoRA drawing is taller than the viewport at 1280 (1094 px of 900) and nearly so at 768 (995 of 1024). Every control is within one screen of the nearest changed cells, but the "× s = α/r" label is about 1,060 px from the α slider at 1280.
4. A rerun of `tiny_causal_finetune.py` with PEFT 0.21.0 is still open. It would confirm the renamed keys, which the page does not quote.

### Coordinator follow-up (2026-12-02): closure minors 1–2

`<code>assistant_only_loss=<wbr />True</code>` and `<code>head(<wbr />relu(<wbr />encoder(<wbr />x)))</code>` now offer break points, and `q_proj` and `v_proj` in §4 are set as code. On dist-review70 (build started 20:46:59), figure-reader reports 3 figures and 20 SVGs, 0 overflow, 0 empty drawings and no errors at 1280/390/768. Minor 3 (LoRA drawing height) passes the one-screen rule and stays optional. Minor 4 (a PEFT 0.21.0 rerun) stays open.
