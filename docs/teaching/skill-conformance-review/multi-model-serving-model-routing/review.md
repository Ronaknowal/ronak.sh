# Multi-Model Serving & Model Routing — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 01f1e0a9, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/multi-model-serving.jsx` (single hand-written file, sha256 `c01c5d45…`), using only the old shared primitives (`StepTrace`, `Heatmap`, `Plot`, `MathBlock`, `CodeBlock`). No manuscript, lab components, topic CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory: content and implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`. The rewrite must produce a first `ledger-row-proposal.json` here at **revision 1, with no `previousRevisions`**, and the delivery record it names.
- April 2026 template; judged against the full current standard.

### Why a full rewrite, not targeted fixes

1. **The core derivation is wrong** (finding 1): the cascade break-even condition is inverted, and §3, §7, exercise 1 and exercise 2 build on it.
2. **No displayed programme runs as shown, and no printed result reproduces** (finding 2). The 23.4 % escalation rate quoted in §6 and §8 comes from nowhere.
3. **Labs: none.** One text `StepTrace`, two categorical heatmaps used as tables, one hand-typed scatter. The learner cannot move a threshold, a cost ratio or an escalation rate.
4. **Foundational drawings missing:** the router in the serving system, the cascade decision, the cost-quality frontier from real data (Diagram gaps).
5. **Practice:** five exercises with full answers printed as plain paragraphs ("Answer: …") under each prompt; no hints, no disclosures, no implementation task. Exercise 1's printed answer contradicts itself (finding 1).
6. **Research basis:** none recorded; prices, paper results and library behaviour are wrong in several places (findings 3–5).
7. **Missing sections:** recap, further learning, technical references in the shared ending, readiness/next step; 0 links to earlier lessons (request routing, inference cost economics, speculative decoding as another small-model-first idea, prefix caching for escalation reuse).

Retain after correction: static/rule/learned/cascade taxonomy, cost-as-constraint framing, escalation signals (log-probability, structural validation, verifier), the UCB framing for champion/challenger, the failure modes (router bias, cascade loops, per-turn A/B contamination, router drift, capability assumptions, rate-limit coordination, version pinning, averaging that hides a failing slice) and the five exercise scenarios with new numbers.

## Material findings

1. [A] **Cascade break-even is inverted.** §3 writes `c_s + (1 − h)·c_l < c_l ⇒ h > (c_l − c_s)/c_l = 1 − c_s/c_l`. The algebra gives `(1 − h)·c_l < c_l − c_s ⇒ h > c_s/c_l`. With `c_s/c_l = 0.10` the cascade is cheaper than always-large once the small model succeeds on **more than 10 %** of requests, not 90 %; with a 15× ratio the threshold is 6.7 %, not 93 %. The section's conclusion ("The cascade math only works cleanly when the small model covers the very large majority of traffic") and §7 "use cascading when the small model covers 80 % or more" rest on the error. Exercise 1's answer then computes the cascade at 78 % as $0.00574 (cheaper than $0.02100) and in the same paragraph says 78 % "is below the 94.7 % break-even threshold and costs more per request". The correct break-even there is `0.00112/0.02100 = 5.3 %`. The same answer treats "92 % tier-selection accuracy" as "routes 92 % of requests to small", which conflates accuracy with the routing mix. §2's "as long as the escalation rate is below the cost ratio" is also wrong (`1 − h < 1 − c_s/c_l`). Fix: derive the condition with a worked number line, add the latency and quality terms that actually make cascades conditional, and rewrite exercises 1–2.
2. [A/D] **No programme runs as displayed; no output reproduces.** Ran the rendered code (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2):
   - The JSX template literals turn `\n` into real newlines, so block 4a (`Request("Summarize this code:\n```python…")`) and the report functions in 4d/4e (`print(f"\n…")`) are **syntax errors as shown and downloaded**. After repairing only those strings:
   - 4a: the "code" prompt routes to **opus-4.7 via the math rule** (the regex `\(` matches the `(` in `print('hello')`), not to codestral as printed.
   - 4b: printed report has support 600 and accuracy 0.91; actual test set **400**, accuracy **0.71** (small 0.45/0.55, medium 0.76/0.54, large 0.76/0.84). `multi_class="multinomial"` raises a FutureWarning and is removed in scikit-learn 1.8. The prose "The 91 % accuracy on held-out synthetic data…" quotes the wrong number.
   - 4c: printed $0.0821 versus $0.4137, 80.2 % savings, **23.4 %** escalation; actual **$0.6940 versus $10.1122, 93.1 %, 0.0 % escalation** (no benchmark prompt exceeds 500 words or contains "prove", so `is_hard` is never true).
   - 4d: printed always-large $0.2483 etc. and a medium tier; actual **$6.4700 / $0.4129 / $0.4237**, and no medium tier occurs.
   - 4e: `ABTestRouter(challenger_pct := 0.10)` passes 0.10 as `champion_tier`, so an arm named **"0.1"** competes with "large"; actual table 0.1: 155 calls, 0.872; large: 45, 0.831. The printed conclusion "UCB drives more traffic to challenger as its quality advantage becomes clear" does not follow (the challenger scores lower). The router only ever doubles a fixed percentage, which is not the UCB policy written in §3, and ignores the cost term.
   - The 23.4 % is then repeated in the §6 step trace ("23.4 % of requests escalate in practice") and §8 ("23 % in the Section 4c benchmark").
   - Fix: one named programme per mechanism with saved output; a synthetic workload whose difficulty is visible to the escalation signal; scikit-learn call valid on the tested version; outputs attached to their programme.
3. [A] **Prices and model facts wrong or unsourced.** Anthropic's pricing page (checked 2026-12-08) lists Claude Opus 4.7 at **$5/$25 per MTok**, not $15/$75; $15/$75 was Opus 4/4.1. The "75× output-cost ratio between Haiku and Opus" is therefore 5× (Haiku 4.5 $1/$5). The code's `MODELS` table has two "haiku-4.5" tiers at different prices ($0.80/$4 is Haiku 3.5's old price). OpenAI GPT-5.4 family prices, "o3, o4-mini" positioning and "OpenAI does not expose an automatic routing layer" are unsourced in the lesson and could not be confirmed from the documentation checked. "Anthropic's documentation explicitly endorses cascading workflows: Haiku → Sonnet → Opus" has no locator; the pricing page only advises choosing Haiku/Sonnet/Opus by task. Fix: a dated price table with the page and date, or relative cost ratios that do not depend on a price list.
4. [A] **Paper results misreported.**
   - RouteLLM: "routing only 14 % of traffic to GPT-4 … recovering 95 %" is the **LLM-judge-augmented** matrix-factorisation router; with Arena data only it needs 26 % (LMSYS blog, checked 2026-12-08). "An 86 % reduction in large-model calls and more than 2× overall cost reduction" mixes two statements; the abstract claims cost reductions of over 85 % on MT Bench, 45 % on MMLU and 35 % on GSM8K versus GPT-4 alone. "APGR of more than 50 % over a random router" has no locator. The similarity-weighted router is described as "cosine similarity to nearest labelled prompt", but it is a similarity-weighted Bradley–Terry ranking. "A small classifier — typically 100M–500M parameters" ignores that one of the four RouteLLM routers is a Llama-3-8B classifier.
   - FrugalGPT: "experiments on HellaSwag, MMLU, and open-domain QA" — the paper's experiments (ar5iv HTML of 2305.05176, checked 2026-12-08) use HEADLINES (finance), OVERRULING (law) and COQA (reading comprehension); HellaSwag and MMLU are not among them. "The paper established that cascade composition … is strictly more powerful … can use different models for different sub-tasks within a query" is not a claim of the paper; its cascade "sends a query to a list of LLM APIs sequentially" and stops when a scorer accepts the answer. "Published in TMLR (2024)" should be checked and cited with the venue page; the arXiv page carries no journal reference.
   - Fix: cite each number with its table or figure and setting.
5. [A] **Library behaviour stated from memory.** LiteLLM `usage-based-routing` routes by TPM/RPM usage, not "cumulative spend … to stay within budget" (cost-based routing is a separate strategy); "auto-routing — a rule-based tier selection based on prompt features" needs the documentation page; "~40K stars" is a process detail. Fix: cite the LiteLLM routing page section for each strategy and show the config that selects it.
6. [C/A] **Invented quantitative figures.** The "cost/quality Pareto front … on MT Bench (illustrative)" plots points that come from no source and mix units: RouteLLM is placed at x = 14 (that is % of GPT-4 *calls*, not % cost), FrugalGPT at (8, 96) although the paper's headline is 98 % cost reduction on different datasets, "always-small (10, 72)" and "rule-based (42, 91)" are made up. The prose says "The ideal point is bottom-right: zero cost, full quality"; with cost on x and quality on y the ideal is **top-left**. Points are unlabelled and colours repeat (always-large and FrugalGPT both gold, always-small and 50/50 both green), so the learner cannot tell which dot is which. Evidence: `pareto-plot-unlabelled-1280.png`. The step trace's costs are also wrong for its own numbers: 312 input + 147 output tokens on Haiku 4.5 at $1/$5 is **$0.001047**, not $0.000042; on Opus at $15/$75 it is $0.0157, not $0.000610.
7. [B/D] **Practice answers printed in the body.** Every exercise is followed by an "Answer: …" paragraph; no hints or disclosures. Exercise 5's dashboard is internally inconsistent: 0.55 × 0.891 + 0.38 × 0.852 + 0.07 × 0.893 = **0.876**, not the stated overall 0.847. Exercise 2's arithmetic ($0.00343/$0.00595/$0.00973) is correct but its reasoning inherits finding 1. Fix: hints and solution disclosures, consistent numbers, and an implementation task (for example, fit the escalation threshold on a supplied saved score table and reproduce a given cost/quality pair).
8. [E] **Page-level sideways overflow.** With a 32 px default font: **448 px at 390** and **88 px at 768** (the §3 break-even display equation and cascade cost equation in KaTeX); with 16 px: **39 px at 390** (same equation). 1280 clean at both sizes. Fix: split or stack the equations.
9. [E] **Text below 12 px.** Step-trace bodies are inline `fontSize: 12` in monospace, title 10 px, counter/Prev/Next 11 px; both heatmaps' labels and cells 10 px. Fixed pixel sizes ignore the reader's font (16 px and 32 px default, 1280 and 390).
10. [E] **Unnamed code blocks.** All 10 blocks render as `multi-model-serving-model-routing-example-NN.py/.txt`; the five `.txt` blocks are claimed outputs detached from their programmes.
11. [C] **Heatmaps used as tables and colour without identity.** The "routing table" draws tier numbers 0/1/2 on a gold intensity scale; the "strategy selection guide" is a 0/1 green matrix whose columns (static, rule-based, cascade, learned) omit the A/B routing it recommends in the prose. Tier, model and strategy have no consistent colour across text, trace and plot; green is used for "confident" and red for "escalate". Both are tables; draw them as tables or as the decisions they encode.

## Diagram and illustration gaps

1. **Where the router sits.** Currently prose. Proposed: client → gateway/router → model pools (small, medium, large, code/vision) each drawn as replicas with their own queues and rate limits, with the feature extraction and the decision drawn at the router; link to the request-routing lesson for replica-level balancing.
2. **Cascade decision (canonical picture).** Currently formulas and a text trace. Proposed: a request drawn through small model → signal (log-prob strip with the minimum marked against τ, or a JSON validity check) → accept or escalate → large model, with costs and latency accumulated on a timeline for each path.
3. **Lab: cascade economics.** Controls: τ (or escalation rate), cost ratio c_s/c_l, small-model success rate. Drawing: expected cost line against h with the break-even point, latency distribution for escalated versus direct requests, and a quality/cost point. Readouts from a saved score table, not invented numbers. Practice values unreachable.
4. **Cost–quality frontier from data.** Currently invented scatter. Proposed: a router's threshold swept over a saved evaluation table (for example a small public preference set or a shipped synthetic table with known ground truth), drawing the curve with labelled operating points and the random-mix line.
5. **Learned router mapping.** Currently prose and code. Proposed: feature vector → classifier probabilities → tier, with the confidence fallback drawn; show one misrouted prompt.
6. **A/B contamination.** Currently prose. Proposed: a conversation's turns coloured by arm under per-turn versus per-session hashing.

## Minor findings

1. "Citations verified accurate as of April 2026" and "Accessed April 2026" are process notes to learners; "Canonical reference" in the sources is author language.
2. "These are not theoretical savings … verified against actual API pricing" overstates the papers' settings.
3. "A 100M-parameter BERT classifier adds 15–30 ms on CPU, 2–5 ms on GPU" has no source or measurement.
4. The `has_math` regex `\$|\(|\begin{` (as rendered) matches any parenthesis; the rule tree then sends most code to the large model.
5. Martian "$9M seed", "Accenture investment 2024", "300+ companies" are company claims; cite the announcement or drop them.
6. Rendered section titles ("1. Start with the problem" …) differ from the source titles; align during the rewrite.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean.
- Exercise 1 and 2 arithmetic (per-request $0.00112/$0.02100; $0.00343/$0.00595/$0.00973; 53.7 %) recomputed correctly (the reasoning is wrong, finding 1).
- Raw-TeX scan: the 11 hits at every layout are false positives (dollar prices and Python regex in code), no `undefined`/`null`/`NaN`/`Infinity`. No console or page errors. The stepper reaches both ends; nothing is drawn outside its card.
- Tables (heatmaps) fit without sideways scrolling at 390 and 1280; the sideways scrollers are `pre` code blocks only.
- The served chunk `multi-model-serving-DrpaEuMd.js` in `dist-review217` contains no local paths; no other served files and no topic CSS (nothing to brace-check). At 1280 with the normal 16 px font the page, heatmaps, plot and stepper are styled.

Evidence kept in this folder: `pareto-plot-unlabelled-1280.png` (six strategies as unlabelled dots, repeated colours, invented values).

Scratch: `scratchpad/review/srv4/mms/` (`code/fixed.py` run with newline repairs only, `pass/`, `pass16/`).

## Corrections

Full rewrite, 2026-12-08/09, by the topic author (not an independent review). Route id, manifest entry and topic file name are unchanged; the old section anchors (`1-why-it-exists` … `11-self-check-exercises`, `10-primary-sources`) are kept as hidden aliases. A copy of the replaced topic file is in `original/`.

Lesson sources: `src/learn/data/topics/multi-model-serving.jsx`; `src/learn/components/lesson-labs/ModelRoutingShared.jsx`, `ModelRoutingDrawings.jsx`, `ModelRoutingLabs.jsx`, `model-routing.css`; `src/learn/data/model-routing-models.js` and `model-routing-data.js` (generated from the programmes by `build-data.py` in this folder); `public/learn-code/model-routing/` (seven programmes, `routing_data.py`, saved stdout for each, `workload.csv`, two configuration files, README.md, data-provenance.md).

Scope: this lesson owns the choice of model (static, rules, learned router, cascade, frontier comparison, challenger experiments, sharing GPUs among models and adapters). Replica choice is linked to Request Routing & Load Balancing, not repeated; caching-strategies files were not touched. Multi-LoRA serving is taught at the level the router needs (memory, batching, `--max-loras`); the planned topic `multi-lora-serving-lora-merging-s-lora-punica` is not linked because it is not published.

### Material findings

1. **Cascade break-even.** Section 5 derives `c_s + (1 − h) c_l < c_l ⇔ h > c_s/c_l = r` step by step, checked numerically by `cascade.py` (r = 0.20 from Haiku 4.5/Opus 4.7 prices: h = 0.2 costs exactly 1.00×, h = 0.5 costs 0.70×). The lab draws cost against h with the break-even point. The prose then names the two terms that actually make cascades conditional: wrong small answers kept (quality) and the added wait on escalated requests (latency histograms in the lab: 1.74 s kept vs 8.56 s escalated, p95 ≈ 19 s at τ = −1.5). The false "80% coverage" rule and the "escalation rate below the cost ratio" sentence are gone. Practices 1–2 are rewritten with the correct condition; "accuracy" is explicitly separated from the routing mix (practice 1).
2. **Programmes.** Every number comes from a programme that runs here (Python 3.12.8; `router_sklearn.py` also NumPy 2.4.4 / scikit-learn 1.7.2) and whose stdout is saved beside it and fetched by the page; reruns are byte-identical. The workload's difficulty is visible to the escalation signal (confidence falls with difficulty and is 1.3 lower when the small answer is wrong), so escalation rates are 4.8–78.8% across the printed thresholds. The scikit-learn call uses the default `LogisticRegression(C=1.0)` (no `multi_class`), and its coefficients match the from-scratch fit to ±0.0002 with identical routing decisions. The UCB router is real UCB1 with a cost term (the `challenger_pct :=` bug is gone). The 23.4% figure is removed everywhere. JS lab models equal the Python programmes: `verify-models.mjs` → `model-parity.json`, 1,791 comparisons, 0 mismatches.
3. **Prices.** A dated table (Anthropic pricing page, read 8 Dec 2026): Haiku 4.5 $1/$5, Sonnet 4.6 $3/$15, Opus 4.7 $5/$25, Opus 4.1 $15/$75 (retired), with ratios. The lesson works in the ratio r and notes the page's tokenizer caveat (Claude 4.7+ ≈ 30% more tokens, r ≈ 0.15 on the same text). OpenAI GPT-5.4 prices and the "OpenAI has no routing layer" claim are removed; the GPT-5 system card's router (7 Aug 2025) is described from the card. Anthropic's advice is quoted as the pricing page gives it (choose by task), not as an endorsement of cascades.
4. **Papers.** RouteLLM: strong/weak = gpt-4-1106-preview/Mixtral 8x7B; threshold α rule; four routers described correctly (similarity-weighted Bradley–Terry, MF, BERT-base, Llama 3 8B classifier); 26% (Arena only) vs 14% (judge-augmented) GPT-4 calls for 95% of GPT-4 on MT Bench (blog); CPT(50%) 13.40% / CPT(80%) 31.31% vs random ≈49/78% (paper table); >85%/45%/35% cost reductions and >40% cheaper than commercial routers attributed to the announcement; call share and cost share kept apart. FrugalGPT: HEADLINES/OVERRULING/COQA, 98.3% saving is HEADLINES (73.3% and 59.2% on the others), DistilBERT scorer, sequential cascade with per-model thresholds under a budget; TMLR 2024 cited via mlanthology; the "strictly more powerful / sub-tasks" claim is removed.
5. **LiteLLM.** Strategies described from the routing page (`usage-based-routing` = lowest TPM usage this minute; `cost-based-routing` separate); between-model routing is the Auto Router's complexity router (seven heuristic dimensions, four tiers), shown in `configs/litellm-router.yaml` with fallbacks/retries from the reliability page. Star count removed. The config is labelled not run (LiteLLM not installed).
6. **Invented figures.** The Pareto scatter and step trace are gone. The cost–quality frontier is computed from the saved evaluation table (lab 2: cascade over every τ, learned router over every θ, rules, random-mix line, always-small/large and a router that knew the answers), with labelled marks and an HTML key. "Ideal is bottom-right" is replaced by "good points are to the upper left". Every drawing value is either from the table/programmes or a constructed example with its arithmetic in the caption.
7. **Practice.** Six tasks, each with Hint and Worked solution disclosures; the five scenarios survive with new numbers (break-even and cascade vs upfront router; threshold choice under two SLAs; per-turn contamination with a computed 26.2% unmixed share; agent routing design; a consistent dashboard, overall 0.885, legal drop moves it by 0.010) plus an implementation task (fit τ on the code slice of the train half at r = 0.15, quality ≥ 0.79; τ = −2.6, train 0.792/0.435, test 0.820/0.530). No shipped programme computes a practice answer.
8. **Sideways overflow.** Display equations sit in labelled keyboard-focusable local scrollers; document overflow is 0 at 390/768/1280 with 32 px and at 390/1280 with 16 px.
9. **Small text.** All drawings use 14-unit labels with narrow compositions chosen when a label would render below 12.2 px; smallest rendered SVG label 13.61 px (390/32 and 390/16), 13.44 (768/32), 14.78 (1280/32), 14 (1280/16). No step trace or heatmap remains.
10. **Code file names.** Every block is a named file fetched from `public/learn-code/model-routing/` (`make_workload.py`, `features.py`, `learned_router.py`, `router_sklearn.py`, `routing_data.py`, `cascade.py`, `champion_challenger.py`, `adapter_memory.py`, their `.stdout.txt`, `configs/vllm-multi-lora.sh`, `configs/litellm-router.yaml`); outputs sit directly under their programmes.
11. **Colour and tables.** Model identity is fixed: small = cyan, large = violet, adapter family = blue, adapters = amber; methods in the frontier have their own labelled hues (cascade amber, learned blue, rules rose, random grey dashed); A/B arms blue/amber, stated in the caption. Right/wrong is shape (filled/hollow), not red/green. The two heatmaps are replaced by a price table, the router map and the frontier lab; no green.

### Diagram gaps

1. Router map (`MrRouterMap`, §1): client → gateway → model router → small, large and base+adapters pools, white traced path, replica choice deferred to Request Routing.
2. Cascade decision (`MrCascadePath`, §4): confidence axis with τ and two real test requests, then time lanes with small/large bars, latencies and costs r vs r + 1.
3. Cascade economics lab (`MrCascadeLab`, §5): strip of all 600 test requests by confidence (right/wrong rows) with τ; latency histograms for kept vs escalated; cost-vs-h line with break-even; controls τ and r; live readout.
4. Frontier from data (`MrFrontierLab`, §6): as finding 6, controls r and quality target, cheapest point per method ringed.
5. Learned router mapping (`MrLearnedTrace`, §3): per-feature contribution bars, z, σ(z), θ and outcome for a misrouted chat request (141) and a correctly routed reasoning request (3).
6. A/B contamination (`MrSessionKeys`, §7): per-turn vs per-conversation hashing grids (FNV-1a, same values as `champion_challenger.py`). Added: GPU memory to scale (`MrGpuMemory`, §8).

### Minor findings

1. Process notes ("verified as of April 2026", "Accessed", "Canonical reference") removed; references carry their read date once.
2. "Not theoretical savings … verified against API pricing" removed; paper numbers carry their settings.
3. The BERT-latency figure is removed; §3 says to measure classifier latency.
4. `features.py` uses a code pattern (fences or code keywords at line start); its output shows `print('hello')` in a sentence is not routed as code.
5. Martian funding/customer claims removed; only RouteLLM's comparison with commercial routers remains, attributed to the announcement.
6. Rendered and source section titles are now the same.

### Removed on purpose

OpenAI GPT-5.4 prices and o-series positioning (unsourced); Martian/Unify company descriptions; the decision-matrix heatmaps (their advice survives in §§1, 3, 5, 6 and 10); the "15–30 ms BERT" figure. All eight failure modes survive in §10, and the old scaling points (rules do not learn, learned routers need retraining, escalation rate as an alert) survive in §§3, 5 and 10.

### Verification (author, 2026-12-09)

- Programmes: all seven rerun with Python 3.12.8 (`-B`, offline); stdout and `workload.csv` byte-identical to the saved files. `node verify-models.mjs`: 1,791 JS/Python comparisons, 0 mismatches.
- Every number in prose, captions and practice solutions was recomputed from the programmes or the JS models (including frontier claims at r = 0.20/0.50 and target 0.85, latency means, request 141/3 traces).
- `node scripts/find-jsx-comma-text.mjs` on the four .jsx files: clean. Control-character and single-backslash TeX scan: clean. `npm run check:repository` and `check:content`: pass. `check:site-build` not run (it checks the shared `dist/`).
- Production build `dist-fix-multimodel`. Port note: the assigned port 7170 was taken by another agent's preview (`dist-fix-disagg`), so the final checks ran on 7178 (`[::1]`). Edge with real 32 px default font at 390/768/1280 and 16 px at 390/1280 (`evidence/check.cjs`; `report-32.json`, `report-16.json`): document overflow 0; no label overlap, label outside its drawing, stroke through a label or fill over a label; no raw TeX, `undefined`, `NaN`, `null`; no process words; no console errors (text-check hits are file names such as `make_workload.py` and names like NumPy/PagedAttention). Lab sweep at 32 px, all three widths: cascade lab every τ at r = 0.20 plus every r at τ ∈ {−5, −2.5, −1.5, 0} (151 states), frontier lab every target at r = 0.20 plus every r at four targets (121 states): 0 issues. Control distance (gap from each control to every drawing/readout/key it changes): max 725 px at 390/32 (limit 844), 595 at 768/32, 622 at 1280/32.
- Leak check (`evidence/leak.mjs`, `leak.json`): 63 practice setup/answer values against the body outside practice plus drawing labels, every programme/output/README/provenance file and 1,800 lab states. 27 hits, all coincidental numbers in unrelated quantities (e.g. a lab quality of 0.812, a latency of 1.75 s, the τ slider value −2.6 on the full table rather than the code slice); no practice setup or answer is reproduced.
- Looked at every drawing and both labs at 390 and 1280 (32 px); screenshots in `evidence/shots/`.

Open: independent review; the LiteLLM and vLLM configuration files are unvalidated (neither installed; no installs allowed).

## Closure (round 1, 2026-12-09)

Independent closure reviewer (did not write the rewrite). Served build `dist-review227` on http://localhost:4795 (build start 01:19:48; topic chunk `multi-model-serving-5kNVApDq.js` and CSS written 01:22). Every topic source in `ledger-row-proposal.json` was modified before the build started; the newest is `workload.csv` at 01:17:44. Judged against the current lesson-authoring skill and every finding above. Scope: this lesson only.

**Verdict: not accepted. One material defect (narrow router map); eight minors.** Everything else checked is closed.

### Material (blocks closure)

1. **Router map, narrow composition (`MrRouterMap`, used at 390 px and any column narrow enough to need it).** The two dashed arrows for the unused pools start at the router's lower edge, cut diagonally across the white-outlined small-model pool (the chosen one), and end in empty space to the right of their pools: (300, 420) is outside the large pool (x 20–290, top edge 424), and (330, 530) is 40 units to the right of the adapters pool. They point at nothing, and the narrow page has no other picture of the large and adapter pools being alternatives. Evidence: `scratchpad/closure/mmr/shots/390-32-fig0.png`. The wide composition (1280) is correct. Required fix: route the two dashed arrows down a gutter to the right of the pools (for example one dashed vertical from the router's right side, then short horizontal arrows ending at each pool's right edge at mid-height), so that neither crosses the small pool. Recheck at 390 and 768 with the 32 px font.

### Minor (record or fix; do not block on their own)

1. Request 141 and request 3 (drawing, caption and §3 prose) are test-row indices; `learned_router.py` prints the same request as `r0741`. Say once that request 141 is id r0741 (and request 3 is r0603), so the learner can match the drawing to the programme output.
2. Latency histograms: values of 24 s or more (9 escalated requests, up to 36.1 s) are counted in the 23–24 s bin, but the "24+" tick sits at that bin's right edge. Label the last bin "23+" or add a separate overflow bin under "24+".
3. The frontier lab uses the learned router's probability rounded to 4 d.p. At θ = 0.71 (test row 4, p = 0.709976) and θ = 0.86 (rows 30, 141 and 471, p = 0.859966) the page's routing differs from `learned_router.py`'s unrounded probabilities by one or three requests. No printed or quoted number changes. `verify-models.mjs` compares against the rounded values, so its "0 mismatches" holds for the rounded model only. Store 6 d.p. or say so in `build-data.py`.
4. Display equations still scroll sideways inside their local scrollers with a 32 px font: break-even chain 541 px at 1280 and 610 at 768; cost per request 730 px at 1280 and 1,140 at 390; cascade expectation 123–311 px. Document overflow is 0 everywhere, and KaTeX displays are a known shared follow-up. Stacking the break-even chain as aligned lines would still make the lesson's central derivation readable without scrolling.
5. In the cascade lab key, "cascade cost r + (1 − h)" wraps inside the bracket ("(1 −" / "h)") at 390 px with a 32 px font. Keep the formula unbreakable.
6. Cascade path, wide composition: lane A's "small" label sits at the far left under "A", away from its bar, and lane B has no matching label. Put the label beside the bar or drop it.
7. "see Request Routing, section 9" is right only for the rewritten Request Routing lesson that is uncommitted in the same tree. In the committed version, section 9 is "Failure modes and gotchas". Land the two together or drop the section number.
8. The opening scenario (a support assistant, 40,000 questions a day) is not returned to in the ending. This is optional.

### What was checked

- **Hashes:** all 27 raw-byte SHA-256 values in `ledger-row-proposal.json` were recomputed and match.
- **Programmes:** all seven reran in a scratch copy with Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2, offline, with `workload.csv` deleted first. Every stdout and the regenerated `workload.csv` are byte-identical to the shipped files. The synthetic table is described as synthetic in the body, README and `data-provenance.md` ("not measurements of any model, provider or benchmark"). Its generation (seed 2026) is reproducible, and the provenance text matches `make_workload.py` (shared grading draw for 90%, confidence 1.3 lower when the small answer is wrong, feature definitions). On the page, all 17 code blocks load and equal their served files. Code blocks use a named monospace font.
- **Generated data and JS models:** `build-data.py`, redirected to a scratch output, regenerates `model-routing-data.js` byte for byte. `ROUTER` constants, `cascade`, `learned`, `rules`, `perfect`, `routerTrace` and `fnv1a` were read against `routing_data.py`, `learned_router.py` and `champion_challenger.py`, and they agree, apart from minor 3.
- **Learned router and scikit-learn bridge:** the objective scaling (mean log-loss + ‖w‖²/(2Cn), bias unpenalised) equals scikit-learn's L2 objective divided by Cn. Coefficients agree to 2e-4 and choices are identical at θ = 0.5 and 0.7 (rerun). The request 141 trace was recomputed: z = 1.815 (displayed 1.82 from rounded weights), p = 0.860, small answer wrong, large right. Request 3: z = −0.711, p = 0.329.
- **Cascade:** the break-even algebra h > c_s/c_l = r is correct, and so is the cost line r + (1 − h). Recomputed the h = 0.10/0.20/0.50/0.80 costs, the τ sweep and its latencies (1.74 s kept vs 8.56 s escalated, p95 19.37 s at τ = −1.5). Requests A and B (rows 107 and 204) are confirmed at 1.81 s and 6.98 s vs 5.25 s. The quality caveat (wrong answers kept) and the latency caveat are stated where the derivation ends. The frontier claims also check out: cascade 0.493 (τ = −2.4), learned 0.631 (θ = 0.73), random 0.834 at r = 0.20 and target 0.85; at r = 0.50, learned 0.769 and cascade 0.793; the router that knew the answers reaches 0.902 at 0.463.
- **UCB1 and hashing:** the formula matches the code (the mean reward already includes −α·c). FNV-1a assignments are the same in the drawing and in the saved output. Practice 3: 0.8⁶ + 0.2⁶ = 0.2622.
- **Practice:** all six recomputed. P1: $0.00064, $0.0111, r = 0.0577, $0.00353 (0.318) vs $0.00378 (0.340). P2: 0.26, 0.41, 0.57 and 1.75. P5: 0.885, 0.010 and 0.018. P6: 130/100 rows, τ = −2.6, train 0.715/14 wrong/0.792/0.435, test 0.620/0.820/0.530, large 0.846/0.900. The hints and worked solutions sit in disclosures, with no graded gates.
- **Leak check:** 41 practice setup and answer values were searched for in the body outside practice (390 page text): none found. Also searched every programme, output, README and provenance file; the only hit is 0.15, which is the latency constant, not P6's r. 1,750 distinct lab readouts were reviewed; no lab has a category filter, so P6's code slice cannot be reached, and P1/P2 ratios and h values reproduce no task.
- **Sources (WebFetch, 2026-12-09):**
  - **Anthropic pricing:** Haiku 4.5 $1/$5, Sonnet 4.6 $3/$15, Opus 4.7 $5/$25, Opus 4.1 $15/$75 and retired on the API. The ~30% tokenizer note for Claude 4.7 and later and the Haiku/Sonnet/Opus advice are as quoted.
  - **LMSYS RouteLLM blog:** 26% and 14% GPT-4 calls; >85/45/35% cost reductions; >40% cheaper than commercial routers.
  - **RouteLLM paper v4 (23 Feb 2025) Table 1:** random CPT 49.03/78.08 and MF (Arena + judge) 13.40/31.31. The models are gpt-4-1106-preview and Mixtral 8x7B; the routers include BERT-base and a Llama 3 8B causal classifier.
  - **FrugalGPT (ar5iv) Table 3:** 98.3/73.3/59.2% (GPT-4, GPT-4, GPT-3). DistilBERT regression scorer, sequential cascade with thresholds under a budget, accuracy above GPT-4 at the same cost. TMLR 2024 is confirmed on mlanthology.
  - **GPT-5 system card (7 Aug 2025):** the router description and training signals are as stated, and in the API developers choose models.
  - **LiteLLM:** routing strategies and the usage-based "lowest TPM this minute" description match. The Auto Router complexity router (`auto_router/complexity_router`, `complexity_router_config.tiers` SIMPLE/MEDIUM/COMPLEX/REASONING, `complexity_router_default_model`, seven heuristic dimensions, no model call) matches the docs. On the reliability page, `fallbacks` is valid under `router_settings`, `allowed_fails`/`cooldown_time` under `router_settings` and `num_retries` under `litellm_settings`.
  - **vLLM:** `--enable-lora`, `--lora-modules name=path`, `--max-lora-rank` (16 is an allowed choice), `--max-loras` ("max number of LoRAs in a single batch"), `--max-cpu-loras` (≥ max_loras), the adapter selected by `model`, `VLLM_ALLOW_RUNTIME_LORA_UPDATING`, `/v1/load_lora_adapter` with `lora_name`/`lora_path`, and the security warning.
  - **Other papers and docs:** S-LoRA (main memory, unified paging, heterogeneous batching, up to 4× vs PEFT and naive vLLM, thousands of adapters), Punica (12×, 2 ms per token), AlpaServe (10× rate or 6× burstiness, >99% within SLO, OSDI 2023) and the MIG guide (up to seven instances with isolated L2, memory controllers and DRAM paths) all match.
- **Unrun configs:** both are labelled "written from the documentation and not run" in the page text, README and file headers, and they match the current docs above.
- **Rendering:** Edge persistent profiles with real 32 px and 16 px default fonts, on a direct load.
  - **Document overflow and console:** document overflow is 0 at 390/32, 768/32, 1280/32 and 1280/16, including with all 12 disclosures open. No console errors.
  - **Text scans:** no raw TeX, `undefined`, `NaN`, `null` or `Infinity`, no process words and no `example-NN` names in the rendered text.
  - **Label sizes:** the smallest SVG label is 13.61 px at 390/32 (narrow compositions), 13.44 at 768/32, 14.78 at 1280/32 and 14 at 1280/16.
  - **Label checks:** label overlap, label outside drawing, stroke through label and fill over label checks found no defects. The only flag is the faint (alpha 0.07) shaded "h above r" region drawn under the "always large: 1" label, which is a background and acceptable.
  - **Lab sweeps:** at 390/32 and 1280/32, the cascade lab ran every τ × every r (1,276 states each) and the frontier lab every r × every target (526 states each), with no issues. 768/32 and 1280/16 were swept along the ends and defaults (229 + 139 states), with no issues.
  - **Control gaps (largest):** 724 px at 390/32 (limit 844), 595 at 768/32, 622 at 1280/32 and 355 at 1280/16.
  - **Other:** the JSX comma scan on the four `.jsx` files is clean, CSS braces are balanced (30/30 in source and dist), and the served chunk holds no local paths. I looked at every drawing, the table and both labs at 390/32 and 1280/32, and at the table and cascade lab at 1280/16.
- **Original findings 1–11, diagram gaps 1–6 and minors 1–6:** each is closed as the Corrections describe. The exceptions are material item 1 above (diagram gap 1 at narrow widths) and the scrollers noted in minor 4 (finding 8, accepted under the shared KaTeX follow-up).

Evidence: `scratchpad/closure/mmr/` (`check.cjs`, `code.cjs`, `wide.cjs`, `nums.py`, `rawp.py`, `res-*.json`, `pagetext-*.txt`, `shots/`, `run/` reruns).

### Corrections after closure round 1 (author, 2026-12-09)

- Material 1 (narrow router map): the two dashed arrows now leave the router's right side, run down a gutter at x = 332 to the right of all pools, and end in short arrows at the right edge (mid-height) of the large and adapter pools; nothing crosses the small pool. Checked at 390/32 (narrow composition, `evidence/shots/router-map-390-32.png`) and 768/32 (wide composition, unchanged); label checks clean.
- Minor 1: the §3 prose and the drawing caption now say request 141 is id r0741 and request 3 is id r0603 in `learned_router.py`'s output.
- Minor 2: the "24+" tick is removed; the axis caption says the last bar collects 23 s or more.
- Minor 3: `build-data.py` stores the router probability to 6 d.p.; `model-routing-data.js` regenerated. `verify-models.mjs` now compares the page against Python's unrounded probabilities at every θ in steps of 0.001 (plus every τ and the hash assignments): 7,191 comparisons, 0 mismatches, so the page routes exactly as Python at θ = 0.71 and 0.86. No quoted number changed.
- Minor 4: the break-even chain, the per-request cost and the cascade expectation are stacked as aligned lines. Measured inside the KaTeX scrollers: no display scrolls at 768/32, 1280/32 or 1280/16; at 390/32 the break-even chain still scrolls 82 px and four other displays 241–311 px (column ≈ 11 em; shared KaTeX follow-up). Page overflow is 0 everywhere.
- Minor 5: "r + (1 − h)" in the cascade-lab key is a non-wrapping span.
- Minor 6: wide cascade path: "small" now sits inside both lanes' small-model bars, beside "large" in lane B.
- Minor 7: the link reads "Request Routing's survey of LLM routers" and targets the anchor `#9-the-same-policies-in-ordinary-proxies-and-llm-routers`, with no section number in the text.
- Minor 8: the readiness section returns to the opening support assistant.
- Re-verified on a fresh `dist-fix-multimodel` build served on 7178 (7170 and 7173 were held by other agents). Edge, real fonts, 32 px at 390/768/1280 with the lab sweep and 16 px at 390/1280: document overflow 0; no label overlap, outside, stroke or fill issue; smallest label 13.44 px; no raw TeX, NaN/undefined/null, process words or console errors; sweep issues 0; largest control gap 725 px at 390/32. Leak check rerun: 27 hits, all coincidental, as before. Programme outputs are unchanged. `find-jsx-comma-text`, the control-character scan and the TeX-backslash scan are clean. Ledger proposal re-hashed. Server stopped and dist deleted.

## Closure recheck (round 2, 2026-12-09)

Same independent closure reviewer. Build `dist-review230` on http://localhost:4795, build start 02:07:54, topic chunk `multi-model-serving-CJUJGAHW.js` written 02:11. No topic source is newer than the build start. All 27 raw-byte SHA-256 values in `ledger-row-proposal.json` were recomputed and match.

**Verdict: ACCEPT.** The material item is closed, all eight minors are closed, and nothing blocking regressed. One new cosmetic minor is listed at the end.

**Material 1, the narrow router map, is closed.** Looked at 390/32 (narrow composition) and 768/32 (wide composition):
- the dashed path leaves the router's right edge (310, 230) and runs down a gutter at x = 332;
- short arrows end at the right edges of the large pool (y 466) and the adapters pool (y 576);
- nothing crosses the small pool.

Label checks (overlap, outside, stroke through and fill over) are clean on the drawing at both widths. Evidence: `scratchpad/closure/mmr/shots2/390-32-fig0.png` and `768-32-fig0.png`.

**Minors:**
1. §3 now says rows 141 and 3 are ids r0741 and r0603.
2. The "24+" tick is gone, and the axis caption says the last bar collects 23 s or more (390 and 768 checked).
3. `build-data.py` stores 6 d.p. I regenerated it to a scratch file and it is byte-identical to `model-routing-data.js`. Against `learned_router.py`'s unrounded probabilities, the stored values give 0 routing flips at every θ in steps of 0.001 (0 to 1).
4. The break-even chain, cost per request and cascade expectation are stacked with `aligned`. At 390/32 the break-even chain still scrolls 82 px inside its scroller, and four other displays scroll 241–311 px. This is the shared KaTeX follow-up; document overflow is 0.
5. The key formula is a nowrap span.
6. "small" now sits inside both lanes' small bars (768 checked).
7. The link "Request Routing's survey of LLM routers" goes to `#9-the-same-policies-in-ordinary-proxies-and-llm-routers`. Opened in the browser, the anchor exists and scrolls to "9. The same policies in ordinary proxies and LLM routers".
8. The readiness section returns to the support assistant.

**Regressions, with the data file changed:**
- The lesson bundle under `public/learn-code/model-routing/` is unchanged since round 1, so the saved outputs and my round-1 reruns still apply.
- At 390/32 the cascade lab was swept through every τ × every r (1,276 states) and the frontier lab through every r × every target (526 states). At 768/32 both labs were swept at the ends and defaults (229 + 139 states).
- Results: 0 issues. The only flag is the faint background shading under "always large: 1", accepted in round 1. No NaN, undefined, null or Infinity in any of 1,750 readouts.
- Document overflow is 0 at both widths, including with all 12 disclosures open. No console errors. The smallest label is 13.61 px at 390/32.
- Largest control gaps: 724 px at 390/32 and 595 at 768/32.
- The practice leak check on the new 390 page text finds nothing. `find-jsx-comma-text` is clean and CSS braces balance (30/30).

**New minor (cosmetic, not blocking):** at 390/32 the cascade-lab key item now lays out as "cascade / cost" on two lines with the nowrap "r + (1 − h)" pushed to the right edge. This happens because the outer key span is an inline-flex container. Wrapping the whole label in one span, or using `display: inline` for that item, would keep it reading as one phrase.

Evidence: `scratchpad/closure/mmr/` (`res2-390-32.json`, `res2-768-32.json`, `pagetext2-390-32.txt`, `shots2/`, `data-regen2.js`, `link.cjs`).
