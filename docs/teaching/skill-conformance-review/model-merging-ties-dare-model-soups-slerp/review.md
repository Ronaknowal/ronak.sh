# Model Merging (TIES, DARE, Model Soups, SLERP) — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in db4e2864, 2026-04-21, "retrofit" 93b7f20d, 2026-04-22). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/model-merging.jsx` (one hand-written file, 876 lines, sha256 `e3858425…5a03a675d`), using only the old shared primitives (`StepTrace`/`TokenStream`, `Heatmap`, `Plot`, `MathBlock`, `CodeBlock`, `Callout`). No manuscript, lab components, topic CSS, programme bundle, saved results, claim ledger, topic note or deep-research record.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`. Inventory (`node scripts/build-curriculum-inventory.mjs --topic model-merging-ties-dare-model-soups-slerp`): level advanced, section "Long Context & Retrieval" (between GraphRAG & Agentic RAG and Hybrid Search — a placement unrelated to the subject; see minor 1), content and implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`, no destination note. **A later rewrite must produce a first `ledger-row-proposal.json` in this folder at revision 1, with no `previousRevisions`**, and the delivery record it names.
- April 2026 template, judged against the full current standard (SKILL.md failure modes, `references/review.md` incl. items 15–16, visuals-and-labs, teaching, examples-and-code, practice-and-resources, the "models" domain strategy, the LLM visual vocabulary).

### Why a full rewrite, not targeted fixes

1. **Every printed output in §4 is wrong**, and the two conclusions drawn from them are reversed by the real run: linear averaging does *not* dip below both parents' norms, and TIES/DARE+TIES do *not* land "much closer to the base" (finding 1).
2. **Invented figures**: the benchmark plot ("synthetic … representative figures") and the six-fine-tune cosine heatmap are made up, and the heatmap's magnitudes contradict the task-arithmetic paper, which reports task vectors "typically close to orthogonal" (finding 2).
3. **Core method facts wrong or inconsistent**: TIES sign election taught two incompatible ways and missing λ; SLERP's norm-preservation claim drops its necessary condition; DARE's model-size and drop-rate claims misquote the paper and drop its delta-magnitude condition (findings 3–5).
4. **The flagship mergekit recipe violates the lesson's own first failure mode** (finding 6).
5. **Labs: none; basic objects not drawn.** Weight space, task vectors, the chord versus the arc, sign conflicts across many parameters, DARE's random mask — all prose. The only "drawing" of TIES is chips on one parameter where the conflict is trimmed away before the election.
6. **Practice**: five solutions printed in plain view; no hints; raw TeX in rendered prose (finding 9); 8 unnamed code blocks; no bundle; 0 links to earlier lessons; no recap/resources/next ending.

Retain after correction: the four-option framing (serve both / multitask retrain / RL / merge), the shared-base precondition, task vectors and negation, the trim–elect–disjoint-merge structure, DARE's rescaling-as-dropout analogy, the memory arithmetic (two 7B models in bf16 ≈ 28 GB), "no inference overhead versus ensembling", and the failure modes (different bases, architecture mismatch, pervasive sign conflict, untuned interpolation, redundancy, evaluation bias, contamination, safety regression, quantised inputs, forgetting).

## Material findings

1. [A/D] **No printed output reproduces; the stated conclusions are reversed** (Python 3.12.8, torch 2.6.0 CPU, blocks 4a–4f run in page order, `scratchpad/review/mm/code/chain.py` → `chain.out`; deterministic across reruns):
   - 4a: printed `dist(base, A) 0.2314 / (base, B) 0.2277 / (A, B) 0.3198`; actual **0.3622 / 0.3987 / 0.5715**.
   - 4b: printed 0.1597 / 0.1602; actual **0.2858 / 0.2858**.
   - 4c: printed `A=1.7212, B=1.7089, linear=1.6991, slerp=1.7160` and "Linear norm dips below both parents"; actual **A=1.6700, B=1.6480, linear=1.6491, slerp=1.6590** — the linear norm is *above* B's, so the comment's claim is false for this run, and SLERP matches neither parent's norm.
   - 4d: printed 0.1613; actual **0.2518**. `merged_neg_A` is computed and never used.
   - 4e: printed `(ties, base) 0.0721, (ties, A) 0.2015`; actual **0.4175 / 0.3564** — TIES lands *farther* from the base than fine-tune A is (0.3622).
   - 4f: printed 0.0831 / 0.2159 and "interference is minimal"; actual **1.3962 / 1.4038** — rescaling a 10 %-kept delta by 1/(1 − 0.9) = 10 on random perturbations moves the merge four times farther from the base than either parent.
   - The §4 closing paragraph ("TIES and DARE+TIES both produce merges much closer to the base than the parents") and "the outputs are the actual results of the code as written" (line 171) are false; the latter is process language.
   - Structural: the "fine-tunes" are isotropic Gaussian noise added to an untrained 4→8→2 MLP, so no task, no capability and no interference exist to measure; distances in weight space cannot show any merge "working". Fix: a real toy task (e.g. two classification tasks on a shared pretrained small net), saved accuracies per task for base / parents / each merge, one named programme with saved output.
2. [C/A] **Invented quantitative figures.** The plot "merged model vs parents" is introduced as "synthetic benchmark performance … representative figures consistent with results from Ilharco et al. 2022 and Yadav et al. 2023"; the numbers (78/52/61, 49/81/58, 74/76/66) come from no source and the prose then draws conclusions from them ("loses a few points … gains substantially"). It also draws three categorical domains as a line chart with x ticks "0" and "2" and no domain names, and a y-axis starting at 49. The "task-vector cosine similarity matrix — six fine-tunes" uses "hypothetical" values 0.72, 0.65, −0.21; the task-arithmetic paper (arXiv html 2212.04089 §6, read 2026-12-08) reports "vectors from different tasks are typically close to orthogonal", so values like these mislead learners about what they will measure; the decision thresholds built on them (">0.5 use linear", "<−0.3 incompatible", ">0.9 redundant", Problem 3's 0.54/0.17/−0.11) have no source. Evidence: `invented-benchmark-plot-1280-32.png`. Fix: plot only measured values (from the lesson's programme, or a cited paper table with its setting) and teach cosine similarity with what the papers report.
3. [A] **TIES sign election taught two incompatible ways; λ omitted** (lines 63, 142–151, 630–643, 846). §2 says "majority vote … the sign that appears in more than half of the non-trimmed vectors wins"; §3 and the code use the sign of the *sum*; the step trace is titled "majority vote" while computing a sum; Problem 3's answer says "electing a majority sign" and then "larger sum". The paper (arXiv html 2306.01708, read 2026-12-08) chooses "the sign with the highest total magnitude", γ = sgn(Σ τ̂), and the merged model is θ_init + **λ**·τ_m with λ a scaling hyperparameter (λ = 1 and top-20 % in the no-validation recipe). Count-vote and mass-vote disagree (e.g. +0.01, +0.01, −0.05). Fix: one definition, with a worked case where the two rules differ, and λ.
4. [A] **SLERP norm claim drops its condition** (lines 55, 110, 678, 813, Problem 2). "The interpolated point has the same magnitude as the endpoints throughout the arc" and "The norm of θ(t) equals the norm of each parent throughout" hold only when ‖θ_A‖ = ‖θ_B‖; the lesson's own code applies the coefficients to the unnormalised tensors and prints a SLERP norm equal to neither parent (finding 1). "Linear averaging would produce a merged model systematically smaller in norm than either parent" is also false in general (the real 4c run: linear 1.6491 > B 1.6480). The motivation "differ significantly in the scale of their weight changes" is the case where SLERP does not preserve norm. Also unsourced: "adapted to … weight interpolation in the LLM era … during 2023" (no citation of who/where). Fix: state the equal-norm condition, show the unequal-norm case, explain what mergekit actually does per tensor (from its source, with version).
5. [A] **DARE claims misquoted; necessary condition missing** (lines 67, 690, 727, 801). The paper (arXiv html 2311.03099, read 2026-12-08): "the tolerance of drop rate increases with the sizes of LMs", with WizardMath-70B working at p = 0.99 while 7B and 13B fail there; decoder experiments are 7B/13B/34B/70B (encoders BERT/RoBERTa-base). The lesson's "a 13B model can sustain 99 % delta drop … while a 1B model begins to degrade at 90 %" is not in the paper. The paper's condition — DARE "can work well when the absolute values of SFT delta parameters are relatively small (e.g., within 0.002). Otherwise, DARE may fail", and after continued pre-training deltas reach ~0.03, "making DARE infeasible" (WizardCoder-Python-13B on Llama-2 base drops to 0.0 pass@1 at 10 % removal) — is absent, and the decision matrix advises the *opposite*: "Use DARE … when merging models that diverged significantly from the base … 0.8 to 0.9 for significantly divergent ones". Also "the paper shows … 90 to 99 percent … can be randomly zeroed" needs the size and delta-magnitude scope. Fix: state both conditions; make the lab show DARE failing on large deltas.
6. [A] **The mergekit example breaks the shared-base rule it teaches.** It merges `mistralai/Mistral-7B-Instruct-v0.2` onto `base_model: mistralai/Mistral-7B-v0.1`. Their Hugging Face `config.json` files (read 2026-12-08) differ: Instruct-v0.2 has `rope_theta 1000000.0`, `sliding_window null`; v0.1 has `rope_theta 10000.0`, `sliding_window 4096` — Instruct-v0.2 descends from the later v0.2 base, so its task vector against v0.1 is not a fine-tuning delta. From memory (not re-checked): `out_path` is not a mergekit config key (the output directory is the CLI argument, as the next sentence shows). Fix: choose parents that share the named base, and show the check (config/architecture/tokenizer and base lineage) the lesson's failure mode 1 asks for.
7. [C/B] **Basic objects never drawn; no labs** (§2–§3, §6). Failure modes 3 and 15. Weight space with base, two fine-tunes and their task vectors; linear chord versus SLERP arc; the elect/disjoint-merge operation over a vector of parameters; DARE's random mask and rescale; a greedy-soup trajectory — all prose. The only TIES trace uses one parameter whose conflicting entry (B, −0.003) is trimmed before the election, so the "sign conflict" step shows no conflict at all. See Diagram gaps.
8. [D] **Practice answers visible and largely printed in the body.** All five solutions are open green callouts (checked in the browser at 390/32: the Problem 1 and 3 solution text is visible without opening anything). Problem 1 is the §3 TIES formula on one position; Problem 2's answer is the §2/§3 SLERP prose; Problem 3's answer is the decision matrix; Problem 5's answer is failure modes 6–7. No hints; no task asks the learner to reproduce exact values from a supplied programme; Problem 4 depends on an undefined `target_sd`. Fix: hidden hints/solutions; new contexts and numbers (count-vote versus mass-vote on a given 4-model parameter column; SLERP of two unequal-norm 2-D vectors by hand; DARE expected value and variance; a small real merge to evaluate).
9. [E] **Raw TeX and underscores in rendered prose.** 19 inline-code spans render notation as source: `τ_i^{(j)}`, `\tilde{τ}_i`, `A^{(j)}`, `\hat{τ}_i`, `γ^(j)`, `θ_base`, `θ_i`, `ℝ^d`, `w_i`, `λ_i`, `M_i ∈ {0,1}^d`, `θ_ft − θ_base` (lines 59–162; the page scan flags the four TeX ones in `scratchpad/review/mm/pass/report-32-1280_390_768.json`). Failure mode 18. Fix: render with the math component.
10. [D] **Unnamed code, no bundle.** Eight code blocks have no `filename`; they render and download as `model-merging-ties-dare-model-soups-slerp-example-01.py` … `-08.py` (the YAML is `-07`). Blocks 2–6 raise `NameError` run alone. No library route is run (mergekit is shown only as YAML), and no output from mergekit is shown. Fix: a named programme set plus a mergekit route on a small real model pair, with versions and saved results.
11. [E] **Equations push the page sideways at 390 with a 32 px font** (279 px page overflow from the linear-merge display equation). Normal 16 px: no overflow. Fix as in the GraphRAG review: narrower forms or per-equation scrolling.
12. [E] **Text under 12 px.** Heatmap row/column labels and its title at 10 px, plot tick labels 11.9 px at 390 even with a 32 px default font; the same at 16 px. Fix: em sizes with a 12 px floor.
13. [B] **Required sections and links missing.** Only the practice ending; no recap, further-learning or next-step endings; sources are body prose. **0 links**: Transfer Learning & Fine-Tuning Strategies (`transfer-learning-fine-tuning-strategies`; what a fine-tune is), Supervised Fine-Tuning (`supervised-fine-tuning-sft`; the deltas being merged), Ensemble Methods & Stacking (`ensemble-methods-stacking`; the "ensemble versus merge" inference-cost argument), Mixture of Experts (`mixture-of-experts-transformers-moe`; an alternative to merging), LLM Fine-Tuning Platforms (`llm-fine-tuning-platforms`; tooling), Vectors, Matrices & Tensor Operations (`vectors-matrices-tensor-operations`; cosine, norms, arcs). Planned owners to route to: `lora-low-rank-adaptation`, `multi-lora-serving-lora-merging-s-lora-punica`, `task-vectors-in-weight-space`, `loss-landscape-geometry`. The basin/flatness argument in §2 has no prerequisite lesson and no citation (linear mode connectivity, Frankle et al. 2020; Neyshabur et al. 2020 — from memory).

## Diagram and illustration gaps

1. **Weight space and task vectors (basic object).** A 2-D projection: base point, two fine-tuned points, their task vectors as arrows, the linear-merge point and task-arithmetic sums with λ; drawn before §3.
2. **Lab: chord versus arc.** Controls: t and the norm ratio of the two parents. Drawing: the two vectors, the linear path and the SLERP arc, with the norm along each path plotted beside; shows equal-norm preservation and its failure for unequal norms.
3. **TIES on a parameter matrix.** A grid of, say, 4 task vectors × 12 parameters: trim (greyed cells), elect (mass versus count shown where they differ), disjoint merge, with the merged column and λ. Lab controls: top-k % and λ.
4. **DARE mask and rescale.** The same grid with a random keep-mask at p, survivors ×1/(1 − p), expected value preserved; a second panel with large deltas showing the failure the paper reports. Control: p and delta scale.
5. **Model soups.** Greedy soup as a sequence: models sorted by validation accuracy, each added or rejected, with the validation curve; uniform soup alongside.
6. **Measured merge outcomes.** Per-task accuracy bars for base, each parent, linear, TIES, DARE-TIES from the lesson's own programme (not invented), with the baseline drawn.
7. **Where merging sits** (minor): fine-tune → task vector → merge → evaluate pipeline, including the shared-base/architecture/tokenizer checks.

## Minor findings

1. Section placement: model merging sits in "Long Context & Retrieval" between two retrieval lessons; the rewrite's design should propose a better home (post-training or PEFT) in its topic note without changing the stable ID.
2. Sakana: "outperformed models ten times its size" and "layer-permuted configuration" should be quoted from the paper (it reports surpassing some 70B Japanese models on Japanese benchmarks; the data-flow search inserts/routes layers) — from memory.
3. Model soups: the greedy soup sorts candidates by individual validation accuracy before adding (stated only in Problem 4's answer, not where greedy soup is taught); the headline ImageNet result (ViT-G/14 soup) is not given.
4. LM-Cocktail weights are computed from few-shot losses (from memory); "analytically" overstates.
5. "Open LLM Leaderboard hosted dozens of merged models that outperformed their parent fine-tunes", "Thousands of community-merged models", "TIES merge of two 7B models completes in under ten minutes on a single CPU", "safety alignment … encoded in a relatively small and concentrated part of the weight space" — unsourced.
6. Process/author words: "All were cross-checked against their published venues during preparation", "the canonical references".
7. Colours: green (`colors.green`) is a plot series and a chip colour; chip colours vary per item without meaning.
8. The decision-matrix prose recommends "DARE+TIES is the most robust combination currently in widespread use" with no evidence.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: no findings (the `{0,1}` set is inside a string literal).
- Recomputed correctly: Problem 1 arithmetic (+0.07, −0.06, merged +0.08); DARE joint keep probability 0.1² = 1 %; two 7B models × 2 B = 28 GB; `density: 0.53` ↔ drop 0.47.
- Paper metadata: Model soups 2203.05482 (ICML 2022), Task arithmetic 2212.04089 (ICLR 2023), TIES 2306.01708 (NeurIPS 2023), DARE 2311.03099 (ICML 2024), MergeKit 2403.13257, Evolutionary merging 2403.13187 (Nature Machine Intelligence 2025), Shoemake SIGGRAPH 1985 — ids primary-checked for TIES, DARE and task arithmetic; the others from memory.
- No console or page errors; the step trace reaches both ends; no literal `undefined`/`null`/`NaN`/`Infinity`; sideways scrollers are `pre` blocks; no table scrolls.
- 1280 with the normal 16 px font: page, plot, heatmap and trace are styled; no overflow at 16 px (1280 or 390). No topic CSS file.
- Served files: `dist-review217/assets/model-merging-DcH_Lv_X.js` and `dist-review217/learn/topic/model-merging-ties-dare-model-soups-slerp.html` contain no local paths; rendered text has none. No example bundle exists.

Evidence kept in this folder: `invented-benchmark-plot-1280-32.png`.

Scratch: `scratchpad/review/mm/` (`code/` blocks plus `chain.py`/`chain.out`; `pass/` 32 px at 1280/390/768; `pass16/` 16 px at 1280/390).


## Corrections

Full rewrite, 2026-12-10 (author; not an independent review). The topic file keeps its path, slug and title; the old section anchors (`1-start-with-the-problem`, `2-build-the-intuition`, `3-make-the-idea-precise`, `4-from-scratch-implementation`, `5-production-ecosystem`, `6-visual-walkthrough`, `9-failure-modes-and-gotchas`, `10-primary-sources`, `11-self-check-exercises`) are kept as hidden anchors at the matching new sections. Research record and claim ledger: `research.md` in this folder. New sources: `ModelMergingShared.jsx`, `ModelMergingFigures.jsx`, `ModelMergingLabs.jsx`, `model-merging-flow.css`, `src/learn/data/model-merging-results.js` (generated unchanged from the programme's JSON), and the programme bundle `public/learn-code/model-merging/`.

Material findings

1. **Outputs and reversed conclusions.** The Gaussian-noise toy and its printed numbers are gone. `merge_study.py` trains a real base (scikit-learn digits, 85,002-parameter MLP), two fine-tunes on rotated and inverted digits, and runs every merge; settings are chosen on validation images and test images are scored once. All shown output is verbatim stdout (two runs identical); the figures read `merge-results.json`. Conclusions now follow the measurements (merges recover much of each specialist's loss; none matches a specialist on its own domain).
2. **Invented figures.** The synthetic benchmark plot and the hypothetical cosine heatmap are removed, along with the cosine decision thresholds and Problem 3. Every plotted value is measured; the measured task-vector cosine (0.142 digits, 0.451 GPT-2) is reported with the paper's "typically close to orthogonal" statement.
3. **TIES sign election.** One definition: sign of the sum ("highest total magnitude"), disjoint mean, then base + λτ<sub>m</sub>, with the paper's top-20% / λ = 1 default. The count rule is taught as a contrast (lab row p11 where they differ; measured 1,148 disagreements; practice tasks 2 and 9).
4. **SLERP norm condition.** States that norm preservation needs equal norms; the SLERP lab varies the norm ratio and plots the norm along both paths; mergekit's per-tensor implementation (angle from normalised tensors, coefficients on unnormalised tensors, 0.9995 fallback, exactly two models with a base) is described from its source. The measured digits SLERP equals the average to three decimals (largest weight difference 0.0025). The unsourced "adapted during 2023" claim is removed; Shoemake 1985 is cited as the origin.
5. **DARE claims.** Quotes the paper's size condition (WizardMath-70B at p = 0.99, 7B/13B failing) and its delta condition (within 0.002; continued pre-training deltas, 0.0 pass@1 at 10% removal). The 13B/1B claim and the "use DARE for divergent models" advice are removed. The DARE lab shows the measured failure: large-step fine-tune (mean |δ| 0.0154) falls to 0.400 at p = 0.9, small-step (0.0045) to 0.814.
6. **mergekit example.** The Mistral pair and `out_path` are gone. `ties-config.yml` uses placeholder checkpoints that share one base, only documented keys (`weight`, `density`, `lambda`, `normalize`), and the output directory as the CLI argument; it is labelled not run (mergekit not installed). The base-lineage check is taught and run: `check_lineage.py` compares config, tensor names/shapes, tokenizer vocabulary and weight distance (GPT-2 fine-tune 0.0025, random twin 1.0119, BERT refused).
7. **Basic objects drawn; labs.** Seven drawings and four labs (see diagram gaps). Each lab's question is a lead sentence before it.
8. **Practice.** Nine tasks with hidden hints and worked solutions, new numbers and contexts (task vectors by hand, mass vs count election, unequal-norm SLERP, DARE expectation and variance, greedy soup trace, evaluation critique, LoRA factor averaging, config diagnosis, a programme variation answered in exact test counts). `leakcheck.mjs` in this folder compares every answer and setup value with the rendered body, the programme files and every reachable state of the TIES, DARE, SLERP and plane labs (per lab, at the lab's rounding): no leaks.
9. **Raw TeX.** All notation uses KaTeX or real sub/superscripts; the rendered-text scan finds no TeX source, underscores or braces in prose.
10. **Unnamed code, no bundle.** Every block has a learner-facing file name; programmes load from the bundle with README, data-provenance.md and requirements.txt. A library route is covered by the GPT-2 programmes (transformers) and the mergekit configuration; PEFT's `add_weighted_adapter` is described from its documentation.
11. **Equation overflow.** Displays use aligned line breaks; no `.lesson-math-display` scrolls at 390/32, 768/32 or 390/16, and page width equals the viewport at every checked width.
12. **Text under 12 px.** Drawings are 400 units wide with 14-unit labels: smallest label 12.3 px at 390/32, 24.2 px at 768/32 (minfont3).
13. **Sections and links.** Opening (summary, prerequisites, route), practice, further learning, technical references and recap/next step. Links: Transfer Learning & Fine-Tuning Strategies, Supervised Fine-Tuning, Vectors/Matrices & Tensor Operations, Ensemble Methods & Stacking, Mixture of Experts, Knowledge Distillation for LLMs, LLM Fine-Tuning Platforms, P-Tuning & Soft Prompts. No LoRA, loss-landscape or task-vector lesson exists in the manifest, so LoRA is taught in section 10 and linear mode connectivity in section 3 with Frankle et al. 2020 and Neyshabur et al. 2020 (abstracts read).

Diagram gaps

1. Weight space and task vectors: `MmWeightSpace`, the exact plane through base, A and B drawn to the measured norms and angle, with the average and task-arithmetic points.
2. Chord versus arc: `MmSlerp` lab (t, norm ratio) with the norm along both paths.
3. TIES on a parameter matrix: `MmTies` lab, 4 task vectors × 12 parameters, trimmed cells, mass and count columns (amber outline where they differ), disjoint mean, λτ<sub>m</sub>; controls keep, rule, λ.
4. DARE mask and rescale: `MmDare` lab with 24 measured task-vector entries before/after a mask, mask redraw, 20,000-mask average, and the measured accuracy-versus-p curves for small and large deltas.
5. Model soups: `MmSoup`, the measured greedy trajectory with a table; uniform-soup collapse (0.253) reported.
6. Measured merge outcomes: `MmResults`, test accuracy per domain for base, fine-tunes and five merges, with base reference lines and a table.
7. Where merging sits: `MmPipeline`. Added beyond the list: `MmPaths` (measured linear-path accuracy, shared base versus different bases), `MmPlane` lab (measured accuracy over the task-vector plane), `MmLora` (LoRA shapes and factor averaging).

Minor findings

1. Placement: the stable ID is kept; the better home is Post-Training & Alignment next to Supervised Fine-Tuning (manifest/catalogue changes are the coordinator's).
2. Sakana: quoted from the abstract ("parameter space and data flow space", "models with significantly more parameters"); the "ten times its size" and layer claims are removed.
3. Greedy soup: sorting by validation accuracy and the ≥ rule are taught where greedy soup is introduced; the 90.94% ViT-G result is given.
4. LM-Cocktail: described as a weighted average with base or peer models; "analytically" removed.
5. Unsourced leaderboard, thousands-of-merges, ten-minute CPU and concentrated-safety claims are removed.
6. Process words removed; the rendered-text scan for the closure word list finds none in learner prose.
7. Colours follow the LLM vocabulary: base cyan, A/rotated blue, B/inverted rose, merges violet, amber for selection and controls; no green.
8. "DARE+TIES is the most robust" removed; the decision paragraph now follows the measured evidence.

Removed on purpose: the O(N × d) time claim is kept in plain words, but the GPU-hour estimates for evolutionary search and the shard-by-shard memory claim (not re-checked) are dropped; the ">0.5 / <−0.3 / >0.9" cosine rules (no source).


## Closure (round 1, 2026-12-10)

Independent closure reviewer, judged against the current lesson-authoring skill (SKILL.md failure modes, references/review.md items 1–16), RUBRIC.md, the closure brief and bar, and every finding above. Served build `dist-review249` on http://localhost:4795 (build start 11:54:52); every topic source (topic jsx, three lab/figure files, CSS, results module, bundle, ledger proposal 11:46) is older than the build start, and the served chunk `model-merging-DelwJYht.js` contains the current text.

**Verdict: not accepted. Four blocking defects (three wrong statements and one unlabelled varying output); everything else in findings 1–13, diagram gaps 1–7 and minors 1–8 is closed.**

### Blocking (material)

1. **§11, GPT-2 paragraph: "the validated task-arithmetic and TIES merges land within 0.01 of it" is false.** The output shown above that sentence gives sports losses of 3.6960 (task arithmetic) and 3.7008 (TIES) against 3.7134 for the average, differences of 0.017 and 0.013. Fix: say "within 0.02 of it", or give the differences.
2. **§3: "The second base was trained on the same data with the same recipe; only its random starting weights differed. That alone is enough to make averaging fail."** `pretrain_base(data, seed=7)` changes both the initialisation (`make_model(7)`) and the batch order (`train(..., seed=8)` against seed 1 for the first base). The programme does not isolate initialisation. Fix: "only its random seed differed (its starting weights and the order of its training batches)", and drop "That alone", or change the programme and rerun it.
3. **§14 Further learning, Model soups entry: "section 3.2 draws error landscapes in the plane through three fine-tunes."** Wrong. §3.2, Figure 2 of the paper (ar5iv read 2026-12-10) uses the plane through the zero-shot initialisation θ<sub>0</sub> and two fine-tunes θ<sub>1</sub>, θ<sub>2</sub>. That is the same construction as the plane lab, so the corrected sentence is the better bridge.
4. **The lineage output is not labelled as varying.** The 0.0025 distance in `check_lineage-output.txt` and in the prose comes from `make_twins.py`, which fine-tunes on a GPU (`research.md` says "the first can vary slightly"). The GPT-2 output is correctly labelled "(RTX 2060 GPU; the last digits vary between runs)", but the lineage output title and the sentence "sits at a relative distance of 0.0025" are not. Fix: label it the same way, for example "GPU fine-tune; the fine-tune's distance can vary slightly between runs".

### Minor (fix or record a reason)

1. §7, DARE: "a code model whose deltas exceed 0.01 after continued pre-training". The paper (§4.6) says WizardCoder-Python-13B's deltas against Llama-2-13b are "often greater than 0.01". Use "often greater than 0.01" and name the model. The introduction's figure of about 0.03 is a separate claim.
2. §11, mergekit: "the default sign election for TIES sums the weighted deltas …, with a count option". In the source, `registry.py` fixes `ConsensusMethod.sum` for `ties` and `dare_ties`. "count" exists only inside `get_mask` and is not a configuration option. Suggested wording: "uses the paper's sum rule; the code also contains a count rule".
3. §8: "The sine weights preserve the norm only for unit vectors". The condition is equal norms, as the rest of the section and the recap say. Use "only when the two norms are equal".
4. §10, LoRA: "below the half-sum … because of the cross terms". Averaging the factors also gives each adapter's own product weight ¼ instead of ½, so the programme does not isolate the cross terms. Name both effects.
5. §2, weight-space drawing: the filled violet "λ = 0.6" point is not explained in §2. λ = 0.6 is chosen only in §5. Add a clause such as "the filled point is the task-arithmetic merge chosen in section 5", or remove the point.
6. §6 display: `\operatorname{keep\_top\_}k` renders as "keep_top_ k(τ<sub>i</sub>)", with underscores and a gap (seen at 1280/16 and 390/32). Use a plain name, such as `\operatorname{trim}_k(\tau_i)`, which the next paragraph already defines.
7. At 390/32 one "|δ|" in §7 breaks between its bars. Keep it unbreakable (nowrap span).
8. §8/§11 and references: the mergekit source is cited "read in December 2026" without a commit or version.
9. Results drawing: the rotated (0.672) and inverted (0.664) base reference lines are about 1.5 px apart at 1280/16 and read as one line. The table carries the values, so this is cosmetic.

### What was checked

- **Programmes, offline** (`HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 HF_DATASETS_OFFLINE=1`; Python 3.12.8, torch 2.6.0+cu124 CPU, scikit-learn 1.7.2, numpy 2.4.4, matching `requirements.txt`). `merge_study.py` and `lora_merge.py` were rerun from a copy of the bundle. The written `merge-results.json` is byte-identical to the public file. Stdout is byte-identical to the author's runs, and the page's `STUDY_OUTPUT` and `LORA_OUTPUT` blocks are character-identical. The GPT-2 and lineage programmes (GPU, pretrained weights) were not rerun. Their page blocks equal the author's saved `gpt2.out`/`lineage.out` exactly, and the bundle `.py` files are byte-identical to the versions that produced those outputs (`merging.py` 10:09 precedes `gpt2.out` 10:28 and `lineage.out` 10:08 does not use it).
- **No download.** The HF hub cache holds `models--gpt2` and `models--bert-base-uncased` (2026-04-21) and `datasets--fancyzhx--ag_news` (Parquet, 2026-09-23). Nothing in `~/.cache/huggingface` is newer than 2026-12-09. AG News was read from the existing hub cache, not downloaded.
- **Validation-only selection.** In `merge_study.py`, every `pick`, the greedy soup, the SLERP t, the DARE curves, the plane and the paths use validation data, and test is scored once. `gpt2_merge.py` chooses settings on 150 test-split rows per topic that are asserted disjoint from both training and the 300 reported rows, and every set is de-duplicated. The digits have 1,797 distinct images, with no rotated or inverted image equal to an upright one. `check_disjoint` passes.
- **Generated data.** `src/learn/data/model-merging-results.js` parses to exactly the JSON (deep equality).
- **Every prose number** in §1–§11 was recomputed from the JSON or the outputs: cosine 0.142 (81.8°), norms, soup history (0.914/0.694, 0.253, 0.978, 0.981), paths (0.857/0.481/0.502), plane diagonal optima, negation, SLERP 0.976–0.990 and 0.0025, sign election 6,688/2,576/1,148, every table value, and the LoRA rows. All correct except blocking item 1.
- **Practice.** All nine answers were recomputed (`practice.py`). Task 9 was recomputed with an independent TIES implementation (`run/p9x.py`, own trim, election and disjoint mean): mass 340/314/337, count 341/308/247 of 360. It also reproduces the study's TIES row (342/310/341) and 6,688/2,576. All solutions are correct.
- **Leaks.** Every answer and setup phrase was searched against the rendered body (practice removed), all bundle files and saved results, the page outputs, and the text of **868 rendered lab states** (TIES 2 rules × 12 keep × 16 λ; DARE 2 sets × 8 p × 5 masks; SLERP 21 t × 16 ratios; plane 4 colourings × 17 λ). There are only substring coincidences ("0.53" inside "0.532", and so on). No task's setup is reachable: task 2's column is outside the lab's ±10 integers, task 3 has angle 90° and ratio 3 against the lab's fixed 110° and ratio of at most 2, and task 4's p = 0.6 is not a lab drop rate. **No leaks.**
- **Claims read 2026-12-10.** Model soups: ICML 2022, 90.94%, Recipe 1 "≥" with sorting, the "low accuracy uniform soup" quote, the high-LR error barrier (§3.3.1). Task arithmetic: §6 "typically close to orthogonal", λ on held-out validation, negation's 95% control rule, analogy. TIES (html): "the sign with the highest total magnitude", γ = sgn(Σ), disjoint mean, θ + λτ<sub>m</sub>, top-20% redundancy, the λ = 1/top-20% recipe. DARE (html): tolerance with size, WizardMath-70B at 0.99, the 0.002 quote, the 0.0 at 10%, "plug-and-play" (minor 1). Frankle (ICML 2020) and Neyshabur (NeurIPS 2020) abstracts. mergekit `slerp.py` (angle from normalised tensors, coefficients on unnormalised tensors, 0.9995 fallback, exactly two inputs, base at t = 0), `docs/merge_methods.md`, `generalized_task_arithmetic.py` (normalize = Σ weight·mask, λ after), `registry.py` (minor 2), README (CLI form, `--lazy-unpickle`, no `out_path` key, LGPL v3). PEFT v0.22.0 `add_weighted_adapter` ("cat and svd are precise", linear "a very rough approximation", `density`, `majority_sign_method` total/frequency). All correct except blocking 3 and minors 1–2.
- **Browser, real 32 px default font (Edge profile)** at 390/768/1280, plus 16 px at 390/1280, on direct loads: page overflow 0 at every width (also with all practice details open); no console or page errors. No `.lesson-math-display` scrolls (5 displays, scrollWidth = clientWidth at 390/32, 768/32, 390/16, 1280). No drawing scrolls (SVGs fit the column). Tables fit or switch to cards. The only sideways scrollers are `pre` code blocks (known shared follow-up). No text is cut at the right edge. Smallest drawing label is 12.25 px at 390/32 in every drawing. Nine `<details>` pairs are all closed by default, and the solutions were opened and read. The literal "undefined" appears only in "element-wise merging undefined" (mathematical meaning). There is no raw TeX in rendered text. The process-word hits "new" ("new numbers", "one new set of weights") and "original" (the `merging.py` docstring "original tensors" = the inputs) carry plain meaning. `find-jsx-comma-text.mjs` reports nothing on the four jsx files. CSS braces are balanced (43/43 in source and the built CSS). There are no local paths in the served chunk, the HTML or the bundle. The five in-body lesson links (Ensemble Methods, MoE, Knowledge Distillation for LLMs, LLM Fine-Tuning Platforms, P-Tuning) open the named lessons. The three prerequisite links use the same route pattern and module values as other lessons but were not opened.
- **Lab sweep at 390/32, all 868 states.** No label overlaps, no stroke or fill through a label, nothing drawn outside its SVG, no label under 12 px, no overflow, no scrolling element, and no NaN, Infinity or null. Drawings are viewBox-scaled with no narrow recomposition, so label geometry is the same at every width. The DARE readout keeps the before-sum within sampling noise of the 20,000-mask average, largest at p = 0.99 (209.65 vs 208.00; 48.71 vs 48.14), as the prose says.
- **Control gaps** (every slider, radio and button against each element it changes, measured after operating it, 390/32): largest 677 px (DARE "Draw another mask" → drawing). All are under 844. Gaps were not measured separately at 768/1280, where the wider column lays out more compactly.
- **Looked at** the drawings at 390/32, 768/32, 1280/16 and 390/16, plus the extreme states (TIES count/keep 1/λ 2, DARE large-step p = 0.99, SLERP t = 1/ratio 2 and t = 0.5/ratio 0.5, plane rotated λ 1.5). They are legible and styled at 16 px, with no green. Colours are consistent (base cyan, A/rotated blue, B/inverted rose, merges violet, amber controls).
- **Ledger.** `ledger-row-proposal.json` is at revision 1 with no `previousRevisions`. All 18 raw-byte SHA-256 hashes were recomputed and match.
- **Reading pass.** Each lab has a lead question in the prose. Figures precede their walkthroughs, and the panels do not restack, so "left"/"lower" wording is valid. Endings: practice, further learning, references and recap/next are present. Placement (minor 1) is correctly left to the coordinator.

Evidence (scratch, not kept in repo): `scratchpad/closure/mmc/` — `run/` (rerun outputs, `p9x.py`), `practice.py`, `nums.py`, `jscheck.py`, `leak.py`, `pass.cjs` + `pass32-390.log` + `out32/states-390.txt` (868 states), `shots.cjs` + `shots32/`, `shots16/`.


## Corrections (round 1 closure items, 2026-12-10)

Blocking

1. §11 GPT-2: "within 0.01" replaced by "within 0.02", with the gaps given (sports 0.017 and 0.013 lower; science and technology 0.001 lower and 0.006 higher), recomputed from the shown output.
2. §3: now says only the random seed differed, which changed both the starting weights and the batch order; "That alone" removed. The programme is unchanged.
3. §14 soups entry: now says the plane goes through the pretrained starting point and two fine-tunes, the same construction as the plane lab.
4. Lineage output: the output title and the 0.0025 sentence now say the sports fine-tune runs on a GPU, so its distance can vary between runs.

Minor

1. DARE: names WizardCoder-Python-13B against Llama-2-13b, with deltas "often greater than 0.01".
2. mergekit: `ties` and `dare_ties` use the sum rule; the count rule is in the code but these methods do not select it. Checked in `registry.py` at commit add55c0, which also shows `normalize` on by default for `ties`.
3. §8: "only when the two norms are equal".
4. §10: names both effects of averaging the factors (cross terms, and ¼ instead of ½ weight on each adapter's own product) and says the run does not separate them.
5. §2: the filled λ = 0.6 point is explained as the task-arithmetic merge that section 5 chooses.
6. §6 display: the operator is now `\operatorname{trim}_k`.
7. §7: `|δ|` wrapped in a nowrap span.
8. mergekit is cited at commit add55c0 (7 December 2026, after v0.1.5) in §8, §11 and the references. Checked via the GitHub API and the raw `registry.py` and `slerp.py` at that commit (`dot_threshold` 0.9995, min and max inputs 2).
9. Results base lines: left as is. The table under the drawing gives the exact base values (0.672 and 0.664).


## Closure recheck (round 2, 2026-12-10)

Same independent reviewer. Served build `dist-review254` on http://localhost:4795 (build start 19:36:59; the served `index-CmOqJY93.js` is from that dist, and `model-merging-CmIpevtq.js` contains the new text). `model-merging.jsx` (19:29) and the ledger proposal (19:36) are older than the build start. The lab, figure, shared, CSS, results and bundle files are unchanged since round 1 (byte-compared with the run copies; timestamps 10:31–11:36).

**Verdict: ACCEPT.** All four round-1 blockers and minors 1–8 are closed. Minor 9 is left with an acceptable reason: the table gives the exact base values.

Blockers:
1. **§11 GPT-2 gaps.** "within 0.02 … (on sports 0.017 and 0.013 lower; on science and technology 0.001 lower and 0.006 higher)". Recomputed from the shown output: 3.7134 − 3.6960 = 0.0174, 3.7134 − 3.7008 = 0.0126, 3.8525 − 3.8514 = 0.0011, 3.8583 − 3.8525 = 0.0058. Correct.
2. **§3 path experiment.** It now says the random seed differed, changing both the starting weights and the batch order, and "That alone" is gone. This matches `pretrain_base(seed=7)` (`make_model(7)`, train seed 8).
3. **§14 soups entry.** It now gives the plane through the pretrained starting point and two fine-tunes, matching the paper's §3.2 Fig. 2 (θ<sub>0</sub>, θ<sub>1</sub>, θ<sub>2</sub>).
4. **Lineage output.** The title now says the sports fine-tune is made on a GPU and its distance can vary slightly. The prose says "0.0025 … in this run (a GPU fine-tune, so the last digit can differ in yours)".

Minors:
1. DARE names WizardCoder-Python-13B against Llama-2-13b, with deltas "often greater than 0.01" (the paper's wording).
2. **mergekit at commit add55c0.** The GitHub API gives `add55c029182bbbc6f45b8867eee160ff0195bfe`, dated 2026-12-07T02:07:23Z ("fix(evo): pass the tokenizer donor's revision …"). Release v0.1.5 was published 2026-10-20, so "after v0.1.5" is correct. In `registry.py` at that commit, `ties` and `dare_ties` use `ConsensusMethod.sum`, no method selects `ConsensusMethod.count`, and `ties` has `default_normalize=True` (`dare_ties` has False, and the page claims normalize-by-default only for `ties`). `slerp.py` at that commit has `dot_threshold` 0.9995, min/max inputs 2, the angle from normalised chunks and the coefficients on the unnormalised slices. All claims hold.
3. "only when the two norms are equal" (§8 lab walkthrough). Correct.
4. §10 names both effects (cross terms, and ¼ instead of ½ weight) and says the run does not separate them. Correct.
5. §2 explains the filled λ = 0.6 point as the task-arithmetic merge chosen in section 5.
6. The display now reads trim<sub>k</sub>(τ<sub>i</sub>). Looked at it at 390/32 (`r2/shots32/w390-07-math.png`): no underscores.
7. At 390/32 both `|δ|` nowrap spans render as a single line box each (`getClientRects` = 1). `|δ|` no longer appears in the mid-word scan.
8. mergekit is cited at add55c0 in §8, §11 and the references.

New minor, not blocking: §11 reads "In its source (mergekit commit add55c0 (7 December 2026, after release v0.1.5)), …". The nested parentheses are awkward. Suggested: "In its source at commit add55c0 (7 December 2026, after release v0.1.5), …".

Leaks: the new wording adds the numbers 0.017, 0.013, 0.001, 0.006, ¼ and ½ and the names WizardCoder/Llama-2. I searched the rendered body for task answers and setups (0.0785, 0.2375, 2.121, 2.236, 1.581, 0.0075, 0.0000135, 84.7, 71.4, [[0.75, (1.5, 0), rank 1, 32,768, 1,000,000, 340, 247 and others) and found no hits. The ¼ sentence in §10 states the general effect; task 7's specific products and cross-term matrices are not on the page. No leaks.

Regression pass (real 32 px default font, 390/768/1280, direct load, no lab sweep since no lab, figure or CSS file changed):
- No page overflow and no console errors.
- No `.lesson-math-display` scrolls at any width.
- No label overlap, stroke-through or outside text in any drawing; smallest label 12.25 px at 390.
- Largest control gap 677/497/444 px at 390/768/1280.
- The only mid-word breaks are at hyphens (including the new "WizardCoder-Python-13B", "Llama-2-13b").
- No process words beyond the plain-meaning "new" and "original".
- `find-jsx-comma-text.mjs` clean.
- Results JS still equals the JSON. The page output blocks still equal the saved outputs.

Ledger: `ledger-row-proposal.json` is revision 1 with no `previousRevisions`. All 18 raw-byte SHA-256 hashes were recomputed and match the current files.

Evidence: `scratchpad/closure/mmc/r2/` (`out32/base-*.json`, `pass32.log`, `shots32/`, `delta.cjs`).
