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
