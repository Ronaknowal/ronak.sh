# Context Window Extension (RoPE Scaling, YaRN, NTK-Aware) — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in eb14083f, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/context-window-extension.jsx` (one hand-written file, 925 lines, sha256 `f1404fca…`), using only the old shared primitives (`StepTrace`/`TokenStream`, `Heatmap`, `Plot`, `MathBlock`, `CodeBlock`, `Callout`). No manuscript, lab components, topic CSS, programme bundle, saved results, claim ledger or deep-research registry entry.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`. Inventory: level intermediate, section "Long Context & Retrieval" (position 193, first of the section), content and implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`, no topic note. **A later rewrite must produce a first `ledger-row-proposal.json` in this folder at revision 1, with no `previousRevisions`**, and the delivery record it names.
- April 2026 template, judged against the full current standard (SKILL.md failure modes, `references/review.md`, visuals-and-labs, teaching, examples-and-code, practice-and-resources, the "models" domain strategy, `docs/teaching/llm-architecture-training/visual-vocabulary.md`).

### Why a full rewrite, not targeted fixes

1. **The central method is taught backwards.** YaRN's ramp is inverted in the formula, the prose under it and the code, so the code compresses the high-frequency pairs and leaves the low-frequency pairs untouched — the opposite of YaRN (finding 1). The temperature correction is applied with the wrong power and justified with the wrong direction of change (finding 2).
2. **All quantitative evidence is invented.** Every perplexity table, the plot and the attention heatmap are presented as "embedded verbatim from actual execution" of a "toy 4-layer transformer"; no such programme exists and the printed outputs of the programmes that do exist are wrong (findings 3–4).
3. **Production facts are wrong**: Llama 3.1 does not use YaRN; Qwen3 is not "32× from 4K"; the 2M-token LongRoPE result is not Phi-3 (finding 5).
4. **Labs: none.** The topic is a natural lab subject (angle per pair versus position, PI/NTK/YaRN per-pair multipliers, wavelength against training length) and the page has only a five-step text trace.
5. **Practice**: five open-ended tasks with **no hints and no solutions at all**; exercise 3 asks the learner to distinguish two hypotheses the body has already asserted in contradictory ways (finding 7).
6. **Research basis**: none recorded; sources are a plain-text code block "Verified against arXiv in April 2026".
7. **Required sections missing**: no recap, no next-step ending, no annotated further-learning in the shared ending (only the practice ending exists). **0 links to earlier lessons** — the published prerequisites are not linked: Positional Encodings (Sinusoidal, Learned, RoPE, ALiBi) (`positional-encodings-sinusoidal-learned-rope-alibi`), Self-Attention & Multi-Head Attention, KV-cache memory management (exercise 4), and the long-context sequence models lesson.

Retain after correction: the framing that extension modifies one angle formula; the PI → NTK → YaRN → LongRoPE progression; the wavelength-versus-training-length view; PI's resolution cost; "reading long input is not reasoning over it"; the failure modes (wrong head dimension, chunked-prefill position reset, mixing rotation conventions, short-context forgetting); and exercise 1 (derive the NTK exponent), which is sound.

## Material findings

1. [A] **YaRN's ramp is inverted (formula, prose and code).** §3 defines γ_i = 0 for λ_i < α "(high freq — no change)" and γ_i = 1 for λ_i > β "(low freq — full PI)", then uses `m'_i = ((1 − γ_i)/s + γ_i)·m`, and states "When γ_i = 0 (high freq), m'_i = m/s — full interpolation. When γ_i = 1 (low freq), m'_i = m — no change". With this blend, γ = 1 means *no change*, so the low-frequency pairs are left at full position and the high-frequency pairs are compressed — the reverse of the §2 prose and of YaRN. YaRN (Peng et al. 2023, §3.2) uses the ratio r = L/λ (training length over wavelength): γ = 0 when r < α (long wavelength → full interpolation), γ = 1 when r > β (short wavelength → unchanged), with α = 1, β = 32 for Llama; the lesson compares λ itself (in positions) with α = 1 and β = 32. Running the 4d code for d = 16, s = 8 (`scratchpad/review/srv5/cwe/code/yarn_check.py`): position multipliers per pair **0.274, 0.658, 1, 1, 1, 1, 1, 1** (pair 0 compressed, pairs 2–7 untouched); YaRN's rule gives **1, 1, 1, 0.679, 0.281, 0.155, 0.125, 0.125**. The step trace (step 5) then says the correct thing ("high-freq uses full position; low-freq gets compressed"), so the page contradicts itself. Fix: define r = L/λ, draw the ramp against r with α and β marked, and check the code against `transformers`' `_compute_yarn_parameters`.
2. [A] **Temperature correction: wrong power and wrong direction.** §3 says YaRN "multiplies pre-softmax logits by a scalar t = 0.1 ln(s) + 1". YaRN defines √(1/t) = 0.1 ln(s) + 1 and applies it to both q and k (in `transformers` 5.5.4 the `attention_factor` multiplies cos and sin), so logits are scaled by **(0.1 ln s + 1)² = 1.459** at s = 8, not 1.208. §2 justifies it as "the attention distribution … becomes sharper than it was during training"; §3 (attention dilution) and §9 say the opposite (weights become more diffuse), which is the direction the correction counteracts. The YaRN config shown in §5 sets `"attention_factor": 1.0`, which **switches the correction off**, while the caption says the config applies it. Fix: one derivation of the scaling, its effect on softmax entropy drawn, and a config that matches the text.
3. [A/C] **Invented results presented as measured.** §4 says "the benchmark outputs are embedded verbatim from actual execution" and §4e that the numbers "are generated from a toy transformer (4 layers, 4 heads, d=64) trained on a synthetic corpus". No such programme is shown or shipped; every perplexity table in 4b, 4c, 4d and 4e (naive 8.21 → 841.22, PI, NTK, YaRN, YaRN + 400 FT, LongRoPE + FT), the "degradation slope per doubling" figures, the §6 plot and §7's "YaRN without fine-tuning at 8× is roughly equivalent to PI with 200 fine-tuning steps" have no source. The §6 attention heatmap is also invented: rows do not sum to 1, and **queries at 4K–8K put weight on keys at 5K–8K**, which a causal model cannot do. Evidence: `invented-perplexity-plot-1280.png` (naive extrapolation and YaRN + FT drawn in the same gold; four curves flattened on a linear axis with only end ticks), `invented-attention-heatmap-1280.png`. Fix: either a real small run with saved outputs (a tiny RoPE model trained at short length and evaluated at longer lengths, CPU-sized) or published numbers with table/figure locators; label simulated values as such.
4. [A/D] **No printed programme output reproduces** (Python 3.12.8, NumPy 2.4.4, blocks as rendered):
   - 4c NTK-Aware: printed `New base: 27827.0`, pair 0 ratio **0.9730**, pair 7 ratio 0.5408. Actual for the shown formula b·s^{d/(d−2)} with d = 16, s = 4: **base 48760.5, pair 0 ratio 1.0000 exactly (θ₀ = 1 for any base), pair 7 ratio 0.2500 = 1/s** — the very property §3 derives. The printed table contradicts the lesson's own derivation.
   - 4a: printed pair 5 wavelength 1987.0 and pair 7 19871.0; actual **1986.9** and **19869.2**.
   - 4b: printed `raw= 16383 … ← stays within training range` with no "OUT OF DIST" markers; the code marks **every raw position > 4095** (4096, 8192, 12288, 16383) with "← OUT OF DIST (naive)".
   - 4b and 4c do not run on their own (`NameError: np` / `rope_freqs`); 4d prints nothing; 4e is a comment block typed as Python.
   - 4d's docstring claims "This implementation is the closest to what HuggingFace transformers ships for Llama 3.1" (see finding 5).
   - The vLLM block (Option B/C) passes `rope_scaling=` to `LLM(...)` and needs model downloads; not run. Current vLLM routes such overrides through `hf_overrides`; check against the pinned version before showing it.
5. [A] **Production facts wrong.**
   - Llama 3.1 does not use YaRN. Its released config uses `rope_type: "llama3"` (factor 8, low_freq_factor 1, high_freq_factor 4, original_max_position_embeddings 8192), a separate rule that `transformers` implements as `llama3`; the context was extended during pre-training in stages (the Llama 3 report describes about 800B tokens of long-context training), not "approximately 800 steps of long-context fine-tuning", and the "intermediate trained-at length of 16K, giving 8×" explanation is invented (8 × 8192 = 65,536, not 131,072). The §5 JSON comment "Used by Llama 3.1 … and DeepSeek-V3" and the source list's "used by Llama 3.1, DeepSeek-V3, and Qwen3" repeat the error.
   - DeepSeek-V3: two 1,000-step phases 4K → 32K → 128K with YaRN is correct, but its config uses factor 40 with `mscale` settings, and "noting that this two-phase progressive strategy reduces the total compute" is not in the report's long-context section.
   - Qwen3: 32,768 native, YaRN to 131,072 is correct (4×); the decision matrix's "Qwen3 (32× from 4K)" is wrong.
   - LongRoPE: "Microsoft achieved 2M token extension on Phi-3" — the 2M result in the paper is on LLaMA2 and Mistral; Phi-3's long variants use LongRoPE at 128K. The search runs on the base model with its perplexity, not "over short fine-tuned models".
   - `transformers` 5.5.4 (installed here) names the field `rope_parameters` (with `rope_scaling` kept for compatibility) and supports `linear`, `dynamic`, `yarn`, `longrope`, `llama3`, `proportional`; "the three types are linear, dynamic and yarn" and "model-agnostic as of v4.43.0" are stated from memory.
   - Mistral-7B-v0.1 is described as a "4K base model"; it was trained with an 8K context and a 4,096-token sliding window.
6. [A] **False or unsupported causal claims.**
   - "Training on 128,000 tokens costs roughly 32× more compute than 4,000 … because attention is quadratic": quadratic attention gives 1,024× per sequence, 32× per token for the attention part only; MLP cost per token does not change. The sentence mixes the two.
   - "In 2023 … LLaMA, Mistral, Falcon — were all trained at 4,096 tokens": LLaMA 1 and Falcon used 2,048, Llama 2 4,096, Mistral 7B 8K.
   - §3 says lost-in-the-middle happens "not … because of positional encoding errors, but because the diluted softmax makes every non-salient position contribute nearly zero weight"; §9 says "the mechanism is not positional confusion but attentional bias — models learn during training …". Liu et al. (2023) document the U-shape; they do not establish either mechanism.
   - Head-dimension bug: "using 8192 instead produces a base scaling factor that is (8192/128)^{64/(64−2) times too large" is not what the formula gives (s^{D/(D−2)} and s^{d/(d−2)} differ by a factor close to 1; the damage comes from computing θ_i = b'^{−2i/D} over the wrong index range). The expression also has an unclosed brace on the page.
   - "At 128k tokens, the bottom 99 % of attention weights … contribute less than 1 %", "Many reported 128K context models in 2023 were inference-time-only extensions", "NTK … reasonable up to about 4×; YaRN tolerable up to about 8×", and the short:long mixture "1:1 to 1:3" have no source.
7. [D] **Practice has no hints or solutions and leaks a contested answer.** All five exercises are prompts only (no disclosures). Exercise 3 asks the learner to design an experiment separating "attentional dilution" from "positional confusion" after §3 and §9 have asserted two different answers (finding 6). Exercise 2 asks for perplexity "on a toy model … a sequence of 32k tokens drawn from a held-out text corpus" with no model, data or programme supplied. Exercise 4 is fully computable (KV bytes per token 2 × 80 × 8 × 128 × 2 = 327,680; 2.5 GiB at 8K, 20 GiB at 64K) and should carry a worked solution. Fix: hints and solutions for every task; a runnable from-scratch task (implement PI/NTK/YaRN multipliers and check them against `transformers` on a tiny config).
8. [E] **Page-level sideways overflow with a 32 px font: 462 px at 390 and 103 px at 768; 46 px at 390 with the normal 16 px font.** Sources: the §3 score display equation `Re[(W_q x_m) ⊙ e^{imθ} · …]` and the f_q equation. 1280 clean. Inline code `original_max_position_embeddings` breaks mid-word at 390 with 32 px.
9. [E] **Raw notation in rendered prose.** Inline code shows TeX source: `10000^{-2i/d}`, `e^{i(m-n)θ}`, `s^{-2i/(d-2)}`, `s^{-1}`, `α_{m,n}`, `(8192/128)^{64/(64-2)` (unbalanced), and `θ_i`, `λ_i`, `γ_i`, `m'_i`, `R_m` with literal underscores. Fix: typeset symbols with the math component.
10. [E] **Text below 12 px at the normal 16 px font.** Heatmap labels and cells 10 px; step-trace title 10 px and body/Prev/Next 11 px; "Pause & reflect" 9 px; at 390 the plot's SVG tick labels shrink to 11.9 px; KaTeX sub-scripts in the dilution equation reach 9.7 px.
11. [E] **Unnamed code blocks.** All 9 render as `context-window-extension-rope-scaling-yarn-ntk-aware-example-NN.py/.json/.txt`. Block 6 is labelled JSON but contains `//` comments and three concatenated objects (not valid JSON); blocks 8 and 9 are a decision table and the source list typed as code.

## Diagram and illustration gaps

1. **RoPE as rotation (canonical picture).** Currently prose and a text step trace. Proposed: a query/key vector split into d/2 coloured pairs, each pair drawn as a 2-D arrow on its own small dial rotated by m·θ_i; two positions m and n shown so the learner sees the dot product depends on the angle difference. Pair identity colours kept in every later figure.
2. **Lab: angle per pair versus position.** Controls: position m (0 … 4L) and method (none, PI, NTK, YaRN) with s. Drawing: one dial per pair with the angle reached at m and the arc swept during training (0 … L) shaded; out-of-range angles marked. Readout: per-pair multiplier. This shows PI compressing every pair, NTK compressing mostly the slow pairs, and YaRN leaving fast pairs alone.
3. **Per-pair scaling curve.** Proposed: x = pair index (or r = L/λ on a log axis), y = position multiplier, curves for PI (flat 1/s), NTK (smooth s^{−2i/(d−2)}) and YaRN (ramp between α and β, marked), computed by the shipped programme.
4. **Wavelength versus training length.** Proposed: horizontal bars of λ_i per pair against a vertical line at L (and at s·L), coloured by YaRN regime.
5. **Attention temperature.** Proposed: one softmax row at short and long context with and without the correction, entropy shown, from a real small computation.
6. **Extension recipes timeline.** Proposed: Llama 3.1 (llama3 rope, staged pre-training), DeepSeek-V3 (two YaRN phases), Qwen3 (YaRN at inference), LongRoPE (search + progressive) drawn as length-over-steps tracks, each with its source.

## Minor findings

1. "Verified against arXiv in April 2026", "the benchmark outputs are embedded verbatim from actual execution", "Every code block … validated" are process claims reaching the learner.
2. The NTK motivation ("in neural tangent kernel theory, the high-frequency components … are the hardest to learn") should cite the Fourier-features argument it comes from (Tancik et al. 2020) rather than NTK theory in general.
3. PI "~600× smaller" bound and "1000 fine-tuning steps to 32k" are correct in substance; give the theorem and table locators.
4. YaRN "128K context with ~400 fine-tuning steps": the paper uses 400 steps for s = 16 (64K) and a further 200 for s = 32 (128K).
5. Plot colours repeat (naive and YaRN + FT both gold) and the step trace's green chips are decoration (no green/olive decoration in the section vocabulary).
6. Step 4 of the trace says `θ₇·4096 = 73.8°`; the value is 74.2° (θ₇ = 10000^{−14/16} rad); `θ₀·4096 = 234,684°`, not 234,717°.
7. The decision matrix recommends HELMET for retrieval validation without a citation.
8. Exercise 5 mentions vLLM KV-cache quantisation decisions that the lesson never teaches.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: no findings.
- Recomputed correctly: θ_i for d = 16 (1, 0.316228, …, 0.000316); pair 0 completes ≈ 652 rotations at 4096 and pair 7 ≈ 0.21; PI effective positions (0, 256, …, 4095.75); NTK formula b' = b·s^{d/(d−2)} and θ'_i = b^{−2i/d}·s^{−2i/(d−2)} (the lowest pair gets exactly 1/s); 57.3° per radian; 4 × 57.3° = 229.2°.
- Paper metadata correct: RoPE arXiv 2104.09864 (April 2021); PI 2306.15595 (June 2023, Chen, Wong, Chen, Tian); YaRN 2309.00071 (31 Aug 2023, ICLR 2024); LongRoPE 2402.13753 (Feb 2024, ICML 2024); Lost in the Middle 2307.03172 (TACL 2024); DeepSeek-V3's two 1,000-step YaRN phases 4K → 32K → 128K.
- No console or page errors; the step trace reaches both ends; heatmap and plot fit without sideways scrolling at 390 and 1280 (scrollers are `pre` blocks only). No literal `undefined`/`null`/`NaN`/`Infinity`; the raw-TeX scanner's 7 hits are code (the real raw notation is finding 9).
- At 1280 with the normal 16 px font the page, plot, heatmap and step trace are styled. No topic CSS (nothing to brace-check).
- Served chunk `dist-review217/assets/context-window-extension-oezaaeYw.js`: no local paths.

Evidence kept in this folder: `invented-perplexity-plot-1280.png`, `invented-attention-heatmap-1280.png`.

Scratch: `scratchpad/review/srv5/cwe/` (`code/` blocks as rendered plus `yarn_check.py`, `pass/` 32 px at 1280/390/768, `pass16/` 16 px at 1280/390).

## Corrections

Full rewrite, 9–10 December 2026 (revision 1). Topic entry `src/learn/data/topics/context-window-extension.jsx` rewritten; new files `src/learn/components/lesson-labs/ContextExtensionShared.jsx`, `ContextExtensionFigures.jsx`, `ContextExtensionLabs.jsx`, `context-extension.css`, `src/learn/data/context-extension-models.js`, and the programme bundle `public/learn-code/context-window-extension/` (README, data-provenance, two programmes, two saved outputs). Research record and claim ledger: `research.md` in this folder. Route id, manifest entry and topic file name unchanged. RoPE basics are linked to the positional-encodings lesson (§3, §8) instead of re-taught.

### Material findings

1. **YaRN ramp inverted.** Now defined with r = L/λ (turns in the trained length), γ = 0 below α (divide by s) and γ = 1 above β (keep), exactly YaRN §3.2 Eqs. 17, 18, 20, α = 1, β = 32. Drawn as a curve against r with α and β marked (multiplier lab), implemented in `rope_extension.py` and the page model, and checked against transformers 5.5.4 `_compute_yarn_parameters`. The page also shows that the library ramps over pair index (pairs 5 to 12 here) and differs from the paper by up to 0.3442 of a pair's frequency (pair 8), both from saved output.
2. **Temperature.** Now √(1/t) = 0.1 ln s + 1 applied to q and k, so logits are multiplied by its square (1.459129 at s = 8), as YaRN §3.4 and the transformers rotary module (cos and sin multiplied by attention_factor; saved output shows cos at position 0 = 1.207944 and cos²+sin² = 1.459129). Direction stated once: more keys spread the row (entropy rises); the multiplier sharpens it; the paper's entropy explanation is labelled as a suggestion. `attention_factor: 1.0` is stated to switch it off (shown in saved output). DeepSeek-V3's separate mscale handling in its attention code is explained from the installed source. Temperature lab shows the trained row, the uncorrected and the corrected row, with entropy.
3. **Invented results.** All invented perplexity tables, the plot, the heat map and "verbatim from execution" claims removed. No measured run was made; published numbers are quoted with section/table locators (PI §2.2, Fig. 2, Table 4; YaRN §4.1; Llama 3 §3.4.2; DeepSeek-V3 §4.3). The attention-row example is a declared score model, labelled as such on the page and in data-provenance.md.
4. **Programme outputs.** Old blocks removed. Two new programmes run locally; outputs saved verbatim (`rope_extension-output.txt`: Python 3.12.8, NumPy 2.4.4; `transformers_bridge-output.txt`: transformers 5.5.4, PyTorch 2.6.0, stdout only, stderr warning mentioned on the page). Both are self-contained and download nothing. No vLLM block.
5. **Production facts.** Llama 3.1 described as base 500,000, six-stage long-context pre-training with about 800B tokens, and config rope_type llama3 (factor 8, low 1, high 4, original 8192), explicitly "not YaRN"; the llama3 rule is shown to equal the by-parts ramp with α = 1, β = 4 (programme assertion). DeepSeek-V3: s = 40 on the shared key, two 1000-step phases with batch sizes and learning rate from §4.3; no compute-saving claim. Qwen3: 32,768 native, factor 4 to 131,072, static caveat, factor 2 advice (model card). LongRoPE: 2048K results on LLaMA2 and Mistral; Phi-3-mini-128k uses longrope 4096 → 131,072. transformers field names and the six rope types are from the installed 5.5.4 source. Mistral claim removed.
6. **Unsupported causal claims.** Quadratic cost now "per sequence" for attention only, KV linear; 2023 training-length list removed; lost-in-the-middle stated as the documented U-shape with the mechanism explicitly open; head-width bug re-explained as wrong frequencies over the wrong index range with a computed example (10000^(−126/4096) ≈ 0.753 vs ≈ 0.00012); unsourced percentages, ratios and "many 128K models" claims removed. NTK overshoot is shown by computation (pairs 12–14 at distance 32,760) and quoted from YaRN §3.1.
7. **Practice.** Six tasks, each with a hint and a worked solution: derive the base change (kept, now applied to a rotary width of 48 and partial rotation); classify pairs and compare both ramps for d = 24, L = 1024, s = 12; temperature at s = 20 and the attention_factor: 1.0 case; KV memory (48 layers, 8 KV heads, width 128: 192 KiB/token, 6 GiB at 32K, 24 GiB at 128K); diagnose dynamic scaling with a rotated-key cache (base 14,829.9 at 6000 tokens); design the positions-versus-spreading experiment (the body no longer asserts either mechanism). Leak check `scratchpad/ctxext/leaks.mjs`: 40 answer strings against the body, drawings, programmes, outputs and 367 printed lab values over every reachable lab state: no hits (practice 2 moved from s = 16 to s = 12 after an earlier run matched 0.0815 in a lab state).
8. **Overflow.** Equations split into short displays (θ_i, PI map, ramp, blend in two aligned lines); no page overflow and no scrolling equation at 390/768/1280 with 32 px or at 390/1280 with 16 px (`page32.json`, `page16.json`). Inline identifiers are rendered by an `Id` helper with `<wbr>` after . _ : / - and `overflow-wrap: normal`; mid-word split scan clean.
9. **Raw notation.** All symbols typeset with KaTeX; rendered-text scan finds no raw _ ^ { } or TeX outside code.
10. **Small text.** Drawing labels are at least 13 px at every width (minimum SVG label check clean); inline formulas set to 0.95 em so subscripts stay at 12 px or more with a 16 px default font; the softmax formula uses exp() to avoid second-level scripts.
11. **Code block names.** Every code block has a learner-facing file name (`rope_extension.py`, outputs, `transformers_bridge.py`, `qwen3-yarn-config.json`, valid JSON). No example-NN names (scan clean).

### Diagram gaps

1. RoPE as rotation: `RotaryPairsFigure` (32 numbers as 16 pairs; pairs 0, 8, 15 as dials with key at 4 and query at 10, angle gap labelled).
2. Angle per pair lab: `AngleLab` (16 dials, shaded trained arc, needle at a query–key distance 0–32,760, rules none/PI/base change/YaRN at s = 8, unseen pairs marked and listed).
3. Per-pair scaling curve: `MultiplierLab` (multiplier vs turns on a log axis for PI, base change, YaRN paper, YaRN library and llama3, α/β/4 marked, factor 2–64).
4. Wavelength vs training length: `WavelengthFigure` (bars per pair on a log axis, lines at 128, 4096, 32,768, coloured by regime).
5. Attention temperature: `TemperatureLab` (trained row, uncorrected and corrected rows; relevant-key weight and entropy; 4096–32,768 keys).
6. Recipes: `RecipesFigure` (Llama 3.1, DeepSeek-V3, Qwen3, LongRoPE on a log length axis; trained vs config-only steps; sources in the list below it).
Added: `NeighbourFigure` (PI crowding of neighbours on the fastest pair) and `DynamicCacheFigure` (cached keys rotated with different bases under dynamic scaling).

### Minor findings

1. Process claims removed. 2. NTK motivation attributed to Fourier-features work (Tancik et al. 2020) as a heuristic. 3. PI bound and steps given with §2.3/Theorem 2.1 and §3.1/Table 4 locators. 4. YaRN steps corrected (400 at s = 16, then 200 at s = 32). 5. Colours: one meaning per hue per drawing (regimes cyan/violet/rose; rules amber/blue/white/orange with line styles and an HTML key); no green. 6. Step-trace numbers gone with the trace. 7. HELMET recommendation removed. 8. vLLM KV quantisation mention removed.

### Removed on purpose

The decision matrix, "what scales" lists and the vLLM block (unsourced or version-dependent); the 4e "benchmark" and invented figures. Retained after correction: one-formula framing, PI → base change → YaRN → LongRoPE progression, wavelength view, PI's resolution cost, "reading is not using", the failure modes (wrong width, chunked prefill, pairing conventions, short-context forgetting) and exercise 1.

### Verification

Own build `dist-fix-ctxext` on port 7177; Edge with 16 px and real 32 px default font at 390, 768, 1280. Scripts in the session scratchpad `ctxext/` (page.cjs, labelcheck.cjs with full grids over every rule × slider value, ctrlgap.cjs, leaks.mjs). `node scripts/find-jsx-comma-text.mjs` clean on all changed .jsx files. No console errors.

Results (final build): page overflow 0 at every layout; no scrolling equations; no raw notation, literal undefined/null/NaN/Infinity, process words or mid-word splits; smallest drawing label 13 px or more; 0 label/stroke/outside issues on the page drawings and across 165 + 64 + 9 lab states per width (390/768/1280, 32 px); largest control-to-changed-element gap 454 px at 390 (viewport 844) and 254 px at 768 and 1280; no console errors. Summary in `checks.json` in this folder.


## Closure (round 1, 10 December 2026)

Independent closure reviewer. Server http://localhost:4796 (dist-review243, build start 04:32:20). All 14 files in `ledger-row-proposal.json` are older than the build start (newest: ContextExtensionFigures.jsx 04:23:30) and their raw-byte SHA-256 hashes match the proposal. The served chunk contains the current source strings.

**Verdict: not accepted. Four blocking defects (below), all small to fix; everything else checked is closed.**

### Blocking defects

1. **Angle lab marks pairs "unseen" whose needle is inside the shaded sector (default state).** `AngleLab` (ContextExtensionLabs.jsx l. 19–21) tests the unwrapped angle `distance·θ·multiplier > 4095·θ`, but draws the needle at the angle mod 2π. A rotation is periodic, so once a slow pair has turned past a full circle its needle comes back into the familiar sector. In the default state (16,000, no change), pair 12 sits at 16 rad = 3.434 rad mod 2π, inside its 4.095 rad sector, yet it gets the dashed rose ring, a rose needle, "unseen" under the dial and a place in the readout list. Under "no change", pair 12 has 17,725 such distances (6,284–32,760), pair 13 has 8,190 (11,174–26,441) and pair 14 has 4,095 (19,870–23,964). The prose under the lab ("The rose pairs, though, are outside any familiar range on their own") is false for pair 12 at the suggested 16,000. Required fix: use one definition throughout, drawing, readout and prose. Either judge "unseen" by the needle's own angle (mod 2π) and say that a slow pair can wrap back into a familiar angle while the combination of pairs is still new, or keep the unwrapped test and label it honestly (for example "turned further than in training", with an unwrapped-turns readout) rather than "points at angles training never reached". The PI, base-change and YaRN states are not affected, because no pair wraps there.
2. **Qwen3 misquote (§4, temperature).** The page quotes the model card as “may impact performance on shorter texts”. The card (fetched today) says static YaRN is “potentially impacting performance on shorter texts”. Required fix: quote the card's words exactly or paraphrase without quotation marks.
3. **Inline code breaks inside the number 1.0.** At 390 px with a 32 px font, `attention_factor: 1.0` in §5 wraps as “1.” / “0”, because `Id` inserts `<wbr>` after every “.”. This was found by a character-level scan of every inline `code` element; 768 and 1280 are clean. Required fix: no break point after a “.” that is followed by a digit, or keep the value whole with nowrap. Then rescan both occurrences of `"attention_factor": 1.0` and the practice 3 copies.
4. **The dynamic-cache drawing gives one base per segment, which transformers 5.5.4 does not do during generation.** `DynamicCacheFigure` and its label say keys 4096–6143 were rotated with base 15,411 and keys 6144–8191 with 20,946. In the installed `dynamic_rope_update`, `dynamic_frequency_update` recomputes the frequencies whenever `max(position_ids)+1` exceeds the largest length seen so far. In token-by-token generation, which the prose beside the figure describes, every key past 4096 therefore gets its own base, rising from about 10,005 to 15,411 across segment 2. One base per segment holds only if each segment is written in a single forward pass. Required fix: state that condition in the figure and text (for example, a prompt read in chunks of 2048 positions), or label segments 2 and 3 with the range of bases. The §3 prose and practice 5 are otherwise correct.

### Minor

1. Recipes figure: the LongRoPE track is drawn from 4K for "LLaMA2 and Mistral". LongRoPE's Table 8 gives Mistral-7B an original window of 8k, and its Mistral runs were fine-tuned on 16k sequences (YaRN's setting), not at 256K. Label the track LLaMA2 or note the Mistral difference.
2. `NeighbourFigure` draws the earlier keys counter-clockwise ahead of the query. `RotaryPairsFigure` uses the opposite direction: the key at 4 lies behind the query at 10. The magnitudes are right; mirror the keys to match.

### Verified closed (round 1, complete check)

- **Sources (WebFetch, today).**
  - PI: >10³ perplexity in §2.2; Fig. 2 approximately within [−1, 1] versus beyond 8000; 2048 → 2560 after more than 10,000 steps (§1/§3.3, Table 4); Theorem 2.1 in §2.3 and "at least 2·294.73 ∼ 600× smaller"; §3.1 1000 steps, mainly the Pile, up to 32768; passkey after 200 steps (Table 4).
  - YaRN: §3.1 "some dimensions are slightly extrapolated", fine-tuning with NTK-aware is inferior to PI, s set higher, "performs much better" on non-fine-tuned models (bloc97 [6]), Fourier features [36]. This matches the lesson's pairs 12–14 overshoot. §3.2 Eqs. 17, 18, 20: γ = 0 for r < α (full division) and 1 for r > β (keep), α = 1, β = 32, "NTK-by-parts". §3.3 s = max(1, l′/L), "should cache the kv-embeddings before applying RoPE", emozilla [14]. §3.4 Eqs. 21–22, q and k both scaled, fit on LLaMA 7b–65b without fine-tuning, entropy only "suggests". §4.1 400 steps at s = 16 on PG19 in 64k chunks, then 200 at s = 32.
  - LongRoPE abstract: 8× without fine-tuning, 256k fine-tune then second interpolation to 2048k, 8k readjustment, LLaMA2 and Mistral.
  - Llama 3 §3.2 base 500,000; §3.4.2 six stages from 8K, about 800B tokens, recovery and needle criteria.
  - DeepSeek-V3 §4.3: YaRN only on the decoupled shared key, s = 40, α = 1, β = 32; 2 × 1000 steps, 32K with batch size 1920, 128K with 480, learning rate 7.3×10⁻⁶; no compute-saving claim.
  - Qwen3-8B card: 32,768 native, the shown JSON block, validated to 131,072, factor 2.0 for 65,536.
- **transformers 5.5.4 source (site-packages).**
  - YaRN: floor/ceil index ramp `find_correction_range`, clipped to [0, dim−1], ramp over `dim//2`.
  - `attention_factor`: from `get_mscale`, or the mscale/mscale_all_dim ratio (1 for DeepSeek-V3), and 1.0 when set.
  - Llama rotary module multiplies cos and sin by `attention_scaling`.
  - DeepSeek-V3 attention multiplies `self.scaling` by mscale².
  - llama3 rule; dynamic formula `b·(f·l/L−(f−1))^{d/(d−2)}`.
  - Llama attention rotates k before `past_key_values.update`.
  - longrope short/long switch and √(1+ln s/ln L).
  - `ROPE_INIT_FUNCTIONS` has exactly linear, dynamic, yarn, longrope, llama3 and proportional.
- **Programmes.** Rerun offline (HF_*_OFFLINE=1, copies in scratch, `python -B`; Python 3.12.8, NumPy 2.4.4, torch 2.6.0, transformers 5.5.4). Both stdout files are byte-identical to the saved outputs (cmp), CRLF included. stderr is the single `original_max_position_embeddings` warning the page mentions. The library ramp differs from the paper's by 0.3442 at pair 8. The served `dist-review243/learn-code` output matches.
- **Labs' JS models compared with Python.** The `context-extension-models.js` multipliers at s = 8 match the output table to 4 decimals for all 16 pairs and five rules. The attention rows match (0.0515/11.018, 0.3286/8.210, 0.0067/14.270, 0.0577/13.387). Dynamic bases 15,411 and 20,946.
- **Numbers recomputed.** Base 91,895.9; pair 12: 0.1895, 5.28, 0.988 versus 0.652 turns, overshooting pairs 12–14 at 32,760 (lab list `base:12,13,14`); 1.207944 and 1.459129; ratios 0.131, 1.119 and 6.379; (2.061−1)/31 = 0.034 → 0.155; wrong-width example 0.753 versus 0.000115.
- **Practice.** Every solution read.
  - Task 1: 4^(48/46) = 4.2485, base 42,485.1.
  - Task 2: all turn counts; paper multipliers 0.5357/0.2774/0.1576/0.1020; library indices 2.121/6.636 → 2 and 7, giving 0.8167/0.6333/0.45/0.2667.
  - Task 3: 1.29957 and 1.68889.
  - Task 4: 196,608 B, 6 GiB and 24 GiB.
  - Task 5: 14,829.9.
- **Leak check.** 38 answer strings were checked against the body outside practice, figure and lab source, both programmes, outputs, README and provenance, and every printed lab value. The lab values cover the multiplier readout for s = 2–64, every dial label for four rules, every temperature state, and every unseen list over all 32,761 distances × 4 rules. No hits. The near miss: base change at s = 16 for pair 10 prints 0.1575, not 0.1576.
- **Browser checks.** Edge, real 32 px default font at 390/768/1280 and 16 px at 390/1280, direct load.
  - Layout: page overflow 0; only `pre` blocks scroll; no `.lesson-math-display` or inner KaTeX display scrolls (11 displays); no KaTeX errors; no raw notation outside code; no undefined/null/NaN/Infinity; no mid-word splits in prose, readouts, buttons or keys; no console errors.
  - Labels: smallest SVG label 13.46 px at 390/32 and 24 px at 768/1280 with 32 px. No label outside its drawing, overlapping another or crossed by a line, path, circle or later-drawn fill, on the page and over 32 angle states (4 rules × 8 distances), all 63 factor values and all 8 key counts, at every layout.
  - Largest control-to-changed-element gap: 454 px at 390/32 (limit 844), 254 at 768 and 1280, 127 and 97 at 16 px.
  - I looked at every drawing and lab screenshot, including 1280 with 16 px, where all are styled. CSS braces are balanced (topic 33/33, lesson-flow 31/31, built 33/33).
- **Other checks.**
  - `find-jsx-comma-text.mjs` clean on all four .jsx files; no JSX line-break run-ons.
  - Process-word scan: only plain meanings (`original_max_position_embeddings`, "the authors", "new base").
  - Code blocks carry learner file names; no example-NN.
  - Required sections are present (practice with hints and solutions, further learning, references, recap and next step), and the earlier lessons are linked.

Evidence: scratchpad `closure/cwe/` (`check.cjs`, `check-32-390.json`, `check-32-768_1280.json`, `check-16-390_1280.json`, `model.mjs`, `run/` reruns, `shots/f{16,32}-{390,768,1280}-*.png`; the 390/32 shots have the site header over the first drawing's top line, which the 16 px shots show clean).

Round 2 scope: blocking items 1–4 and regressions from their changes; the minors do not block.

## Corrections (round 2, 10 December 2026)

1. **Angle lab "unseen" test.** One definition everywhere: a pair is judged by the angle its needle actually points at (unwrapped angle minus whole turns), since a rotation by one full turn changes nothing. Model, needle, ring, label and readout all use it (`ContextExtensionLabs.jsx`). The lead sentence says the needle drops whole turns. The prose under the lab now says that at 16,000 with no change pairs 13, 14 and 15 are listed, pair 12 has wrapped back into its sector, all four rose pairs are outside just past 4095, and a familiar single angle can still be part of a new combination. The §1 sentence on pair 12 now says the same thing. The base-change (pairs 12–14 at 32,760), PI and YaRN statements are unchanged because no pair wraps there (rechecked).
2. **Qwen3 quote.** Now the card's exact words, “potentially impacting performance on shorter texts”.
3. **`Id` break points.** There is no longer a break point after a "." that is followed by a digit. The page scan now also flags a "." | digit line break, and finds none at 390/768/1280 with 32 px or at 390/1280 with 16 px, including `"attention_factor": 1.0` in §4, §5 and practice 3.
4. **Dynamic-cache drawing.** Segments 2 and 3 are labelled with their range of bases, one per token (10,003–15,411 and 15,414–20,946, from `dynamicBase(p+1)` as in transformers' `max(position_ids)+1`). The prose says each new token's key gets a slightly larger base, and adds that reading a prompt in 2048-position chunks would give one base per segment.

Minors: the LongRoPE track is labelled LLaMA2, and the §6 bullet notes that the paper's Mistral runs start from Mistral's 8K window with different fine-tuning lengths. `NeighbourFigure` keys are now drawn clockwise behind the query, matching `RotaryPairsFigure`.

Re-verified on a fresh build (`dist-fix-ctxext`, port 7177):
- Page overflow 0 and no scrolling equations.
- No raw notation, process words or mid-word or "1."|"0" splits.
- No label, stroke or outside issues on the page drawings or over 165 + 64 + 9 lab states at 390, 768 and 1280 with 32 px.
- Control gaps: worst 454 px at 390 (viewport 844) and 254 px at 768 and 1280.
- No console errors.
- Leak check: 40 answers against 367 lab values, no hits.
- `find-jsx-comma-text` clean.

`checks.json` and `ledger-row-proposal.json` were regenerated.


## Closure recheck (round 2, 10 December 2026)

Server http://localhost:4796, fresh build dist-review246 (build start 09:58:16). All 14 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match the files on disk. Every source is older than the build (newest 05:01:05). The served chunk `context-window-extension-DeehhXD6.js` contains the round-2 text: the exact Qwen3 quote, "one per token", "LongRoPE on LLaMA2:" and the pair-12 wrap sentence. The programmes and outputs are unchanged since round 1 (same hashes), so the round-1 byte-identical reruns still hold.

**Verdict: ACCEPT.**

### Blocking items from round 1

1. **Angle lab, closed.** `AngleLab` now draws and judges the same quantity: the angle mod 2π (`shown`), compared with the trained sector. I recomputed every distance from 0 to 32,760 under all four rules with the page model:
   - No change: 4096 distances list no pair. Past 4095, pair 15 is always listed, because it never wraps within 32,760. Pair 12 is listed only while it is outside its sector after wrapping.
   - PI and YaRN list no pair at any distance.
   - Base change lists at most pairs 12–14, with 12, 13 and 14 at 32,760, since no pair wraps.
   - At the default (16,000, no change) the list is 13, 14, 15. Pair 12 is at 3.434 rad, inside its 4.095 rad sector, and shows ×1. I looked at this at 390, 768 and 1280 (32 px) and at 1280 (16 px).
   - The §1 and §1-lab prose match the lab: pair 12 wraps back into a familiar angle, and the combination of sixteen angles is new.
2. **Qwen3 quote, closed.** The page now says “potentially impacting performance on shorter texts”, the card's exact words.
3. **Inline "1.0", closed.** `Id` splits on `(?<=[_:/-])|(?<=\.)(?!\d)`. The character-level scan of every inline `code` element finds no “.”|digit break at 390, 768 or 1280 with 32 px, or at 390 and 1280 with 16 px. Other identifier breaks fall only after _ . : / -.
4. **Dynamic-cache drawing, closed.** Against transformers 5.5.4 (`dynamic_frequency_update` recomputes when `max(position_ids)+1` exceeds the cached length; the key at position p is rotated with seq_len p+1):
   - Key 4096 gets 10,002.6 and key 6143 gets 15,411.0, so segment 2 runs 10,003–15,411.
   - Key 6144 gets 15,413.7 and key 8191 gets 20,945.9, so segment 3 runs 15,414–20,946.
   - The key, the figure's description and the §3 prose agree. The chunked-prompt note (one base per 2048-position chunk) is correct.

### Minors

- The LongRoPE track is labelled LLaMA2, and the §6 bullet notes Mistral's 8K start: closed.
- `NeighbourFigure` keys and arc are now clockwise behind the query, matching `RotaryPairsFigure` (looked at 390 and 768): closed.

### Regression checks

All on a direct load in Edge.

- **32 px default font at 390, 768 and 1280:**
  - Page overflow 0; only `pre` scrolls; no display maths scrolls (inner element measured).
  - No KaTeX errors, raw notation, undefined/null/NaN/Infinity or console errors.
  - Smallest SVG label 13.46 px at 390 and 24 px at 768 and 1280.
  - No label outside its drawing, overlapping another or crossed by a stroke or later fill. This holds on the page and over 32 angle-lab states (4 rules × 8 distances), all 63 factor values and all 8 key counts at each width.
  - Worst control-to-changed-element gap: 454 px at 390 (limit 844) and 254 px at 768 and 1280.
- **16 px default font at 390 and 1280:**
  - Page checks are clean: overflow 0, no splits, minimum SVG label 13 px.
  - I looked at the drawings and labs; all are styled.
  - Coverage limit: my 16 px lab-state sweep hung on the shared server and I stopped my own job. The 16 px sweep was not repeated, and the 32 px sweeps cover the same code at all three widths.
- **Practice leak check, redone for the new unseen rule:** every reachable list contains only pair numbers 12–15, so there are no hits. Practice answers are unchanged.

### Minor, not blocking (shared component, not this lesson's change)

- `RemoteCodeBlock` loads code only when it scrolls into view. While it is still loading, its placeholder title (“Output of transformers_bridge.py”) wraps mid-name as “transformers_bridg|e.py” at 390/32. It loaded normally once scrolled into view, and all four programme files serve 200. The coordinator may want break points in that shared placeholder title.

Evidence: scratchpad `closure/cwe/r2/` (`check.cjs`, `check-32-390_768_1280.json`, `check-16-390_1280.json` (page checks), `split.cjs`, `pend.cjs`, `shots/`).
