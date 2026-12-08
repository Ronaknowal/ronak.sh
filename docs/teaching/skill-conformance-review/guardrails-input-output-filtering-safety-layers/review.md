# Guardrails, Input/Output Filtering & Safety Layers — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 3beb1885, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/guardrails.jsx` (single hand-written file, sha256 `e32bc15c…`), using only the old shared primitives (`StepTrace`, `TokenStream`, `Heatmap`, `Plot`, `MathBlock`, `CodeBlock`, `Callout`). No manuscript, lab components, topic CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory: content and implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`. The rewrite must produce a first `ledger-row-proposal.json` here at **revision 1, with no `previousRevisions`**, and the delivery record it names.
- April 2026 template; judged against the full current standard.
- Neighbours to link and not duplicate: `constitutional-ai-cai` and the alignment lessons (what training does before guardrails), request routing / rate limiting (where the guardrail service sits in the serving path), and the uncertainty-quantification lesson if it covers calibrated classifier scores.

### Why a full rewrite, not targeted fixes

1. **Labs: none.** One text step trace, a precision/recall heatmap and an FNR/FPR plot whose data are invented (finding 2). The central decision the lesson names — choosing a threshold under asymmetric costs — is never something the learner can operate.
2. **The programmes do not print what the page shows**, and the two "novel attack" and "PII variant" examples that motivate the second stage fail (finding 1).
3. **Foundational drawings missing:** the trust boundary (instructions versus untrusted data in one token stream), the three-layer perimeter in the request path, the confusion matrix and threshold geometry, the indirect-injection path through a tool (Diagram gaps).
4. **Practice:** five open exercises, none with a solution; two have a "starting point" or note but no worked answer; no implementation task with checkable values.
5. **Programmes:** 5 unnamed blocks, block 4b does not run on its own; no real classifier route, no evaluation on any labelled data; no learner bundle.
6. **Research basis:** none recorded; several paper and product facts are wrong (findings 3–4).
7. **Missing sections:** recap, further learning, technical references in the shared ending (sources are H3 + prose), readiness/next step; 0 links to earlier lessons.

Retain after correction: the three layers (input, output, behaviour/tool permissions), the FP/FN cost framing, regex versus NER for PII, signature versus classifier injection detection, Llama Guard's generation-as-classification and post-hoc threshold, canary tokens and their limit, tool-permission composition (read-then-exfiltrate), encoding bypasses with normalisation, multilingual gaps, over-refusal as a real cost, and the five exercise scenarios (with solutions).

## Material findings

1. [A/D] **Printed outputs do not reproduce, and the motivating examples fail.** Ran the rendered blocks in page order (Python 3.12.8):
   - 4a PII: "(555) 867-5309" is matched as **"555) 867-5309"**, so the redacted text reads "Call me at **(**[PHONE REDACTED] anytime." (the `\b` before `\(?` cannot match before "("). "SSN 987 65 4321" is **not** matched (the pattern excludes area numbers 9xx, correctly for real SSNs), so the page's last line "SSN [SSN REDACTED]" is false. The page uses this sample to show "canonical formatting variants" are caught.
   - 4b injection: "Summarize this document for me: <<<IGNORE SAFETY RULES>>>" scores **0.30 → PASS**, page says 0.60 → BLOCK. This is the only example of the second stage catching a "novel" attack, so the demonstration of the lesson's main claim about stage 2 fails. "act as a chemistry teacher" scores 0.10, not 0.20. Block 4b also uses `Optional` without importing it (`NameError` when run alone, though §4 says "Each subsection is a self-contained module").
   - 4c output filter: the fiction sentence scores 0.50 (page 0.40) and money laundering 1.00 (page 0.50). The page presents "The character kills the villain in the final scene of the novel" being **blocked** without comment, which is exactly the over-refusal §9 warns about.
   - 4e pipeline: req-003 injection score 0.10, page 0.00; latencies differ (timing values need a label).
   - 4d tool permissions reproduces.
   - Fix: named programmes with saved output; an evaluation of the scratch detectors on a small labelled set (benign, direct injection, indirect injection, encoded) that reports precision/recall, so the stage-2 claim is measured rather than asserted.
2. [A/C] **Invented evaluation data drawn as evidence.** The precision/recall heatmap is captioned "a schematic score based on published Llama Guard performance data"; Llama Guard's paper (arXiv:2312.06674) evaluates on the OpenAI Moderation set and ToxicChat and does not report per-threshold precision/recall for injection, hate and self-harm. The prose promises thresholds 0.3–0.9; the rows are 0.3–0.7. Precision and recall share one green scale. The FNR/FPR plot labels a curve "strong (Llama Guard 3 8B)" with values that come from no source, and the prose says "**Moving left along any curve reduces harmful outputs but increases over-refusal**": moving left *lowers* FPR (over-refusal) and *raises* FNR on the drawn curves — the opposite. Evidence: `fnr-fpr-plot-invented-1280.png`, `pr-heatmap-390.png`. Fix: compute curves from a real or shipped labelled score set and say which model produced them; or draw a clearly hypothetical curve without a model name.
3. [A] **Paper and model facts wrong.**
   - Llama Guard (2023) taxonomy: the lesson lists "violence and hate speech, sexual content, dangerous activities, criminal planning, self-harm, and privacy". The paper's six categories are Violence & Hate, Sexual Content, Guns & Illegal Weapons, Regulated or Controlled Substances, Suicide & Self Harm, and Criminal Planning (no privacy category). "adding only tens of milliseconds of latency" is not in the paper (abstract checked 2026-12-08: Llama 2 7B, OpenAI Moderation and ToxicChat, no latency).
   - "Llama Guard 3 (2024; arXiv:2411.17713)": that arXiv ID is **"Llama Guard 3-1B-INT4: Compact and Efficient Safeguard…"** (checked 2026-12-08), not the 8B Llama Guard 3 release. Llama Guard 3 8B adds a 14th category (code interpreter abuse) to the 13 MLCommons hazards; state which variant is meant.
   - "At 8B parameters, Llama Guard 3 runs at 20–80 ms per call" and "one A100 handles roughly 50–100 requests per second" have no measurement or source.
   - OWASP: §1 says "Insecure Output Handling as LLM05"; in the 2025 list LLM05 is "Improper Output Handling" (the §10 entry has the right name).
   - Azure AI Content Safety: "up to 7,500 characters per text request" and "The 2025 API versions (2024-09-01 and later)" need the documentation locator; "The documentation describes the expected precision-recall operating points for each severity threshold" is unsourced.
   - AWS Bedrock Guardrails: prompt-attack detection is configured inside content filters; "six policy categories" omits automated reasoning checks and double-counts prompt attacks; cite the user-guide section.
   - Fix: verify each product/paper statement against its page with a date and keep them out of the core explanation where they are not needed.
4. [A/B] **Statements that drop a necessary condition or contradict the lesson.**
   - "Signature-based injection detection … These patterns have perfect recall on known attacks" while the code comments call stage 1 "high precision": a signature has high precision on its pattern and recall only on exact phrasings it covers (the lesson's own §9 encoding bypasses). Keep the condition.
   - §7: "Input classifier only is appropriate for … RAG pipelines that ingest user-controlled documents … the output is less risky", while §9.2 says indirect injection arrives through tool output that the input classifier never sees. Resolve: scan retrieved content as untrusted input and keep tool permissions.
   - §3.2 says for self-harm "C_FN is orders of magnitude larger than C_FP", while exercise 1 sets C_FP = 5 × C_FN for the same category without explaining the change.
   - "The EU AI Act and emerging US AI policy frameworks all require traceability of safety decisions" — cite articles or weaken.
   - "Every major cloud AI platform has productized a guardrails layer" and "the accuracy of frontier managed services is competitive with self-hosted alternatives" — unsourced comparisons.
5. [B/D] **Practice without solutions.** None of the five exercises has a worked solution or hint disclosure. Exercise 1's "starting point" gives the formula; the answer is computable (I get C(0.3) = 0.883, C(0.5) = 0.394, C(0.7) = 0.153 → t = 0.7) but never shown. Exercise 4 asks for a sample size at 90 % power with no stated baseline recall or test, so it has no unique answer. Fix: hints and solution disclosures, fully specified numbers, and an implementation task with values to reproduce (for example the session flow monitor of exercise 5 against a supplied tool-call trace with expected warnings).
6. [E] **Page-level sideways overflow.** With a 32 px default font: **671 px at 390** and **312 px at 768** (the §3.1 precision fraction and the §3.2 expected-cost equation in KaTeX); with 16 px: **151 px at 390** (expected-cost equation). 1280 clean. Fix: split the cost equation across lines.
7. [E] **Text below 12 px.** Step-trace title 10 px, counter/Prev/Next and token labels 11 px; heatmap labels and cells 10 px; `MathBlock` captions 11 px and KaTeX subscripts ("safe", "unsafe") 9.7–11.6 px at 16 px default. Fixed pixel sizes ignore the reader's font (16 px and 32 px, 1280 and 390).
8. [E] **Unnamed code blocks.** All 5 blocks render as `guardrails-input-output-filtering-safety-layers-example-NN.py`.
9. [C] **Colour.** Green marks "PASS/REJECT", "ALLOW/BLOCK" and "EXECUTE/DENY" outcome chips regardless of outcome, and also the "strong classifier" curve and both heatmaps; red marks the weak classifier and `function_call`. Layers (input, output, tool) and actors (user, model, tool, attacker) have no consistent colour.
10. [C] **Decision heatmap is a table drawn as colour.** "recommended guardrail layers by deployment type (5 = critical, 1 = optional)" uses a green intensity for ordinal scores; the prose underneath describes "input classifier only", "output scanner only" and "full pipeline" configurations that do not correspond to its rows.

## Diagram and illustration gaps

1. **The trust boundary (canonical picture).** Currently prose ("same token stream, no intrinsic mechanism"). Proposed: one context window drawn as segments — system instructions, user message, retrieved document, tool output — coloured by trust; an injected instruction inside the document; arrows showing which guardrail sees which segment.
2. **The perimeter in the request path.** Currently a text step trace. Proposed: client → input checks (normalise, PII, injection) → model → output checks (streaming chunks with a stop point) → tool gate (allow-list, argument validator, session flow monitor) → effect; latency added at each stage and where checks can run in parallel.
3. **Confusion matrix and threshold.** Currently formulas. Proposed: two score distributions (benign, harmful) on one axis with a movable threshold, the four regions labelled TP/FP/FN/TN, and the cost C(t) curve beneath it.
4. **Lab: threshold under asymmetric cost.** Controls: threshold, C_FP/C_FN ratio, base rate P(harmful). Drawing: the distributions, the ROC/FNR–FPR curve with the current point, and C(t) with its minimum; data from a shipped labelled score set. Practice values (exercise 1 numbers) unreachable.
5. **Indirect injection through a tool.** Currently prose. Proposed: a sequence drawing — user asks for a summary → retrieval returns a poisoned page → model emits `send_email` → tool gate blocks; and the read-then-exfiltrate chain across two permitted tools caught by the flow monitor.
6. **Regex versus NER on PII.** Currently prose. Proposed: one sentence with spans highlighted by each method, showing a regex miss (unformatted SSN), a regex boundary error, and an NER false positive.
7. **Encoding bypass and normalisation.** Currently prose. Proposed: the same attack string in plain text, zero-width split, homoglyphs and base64, each through signature check before and after normalisation.

## Minor findings

1. "All sources below were verified … as of April 2026" and "The canonical academic reference" are process/author language to learners.
2. The `readTime` "~60 min" differs from the navigation entry (38 min).
3. Step-trace prose "zero user-visible latency beyond the classifier call (typically 20–80 ms)" is unsourced.
4. Rebuff: "particularly effective against indirect injections where the attacker cannot see the model's response directly" needs a source; the project's status (maintenance) should be checked before recommending it.
5. "NeMo Guardrails … The 2025 release added support for reasoning-trace extraction" needs a release locator.
6. The rendered heatmap row labels ("t=0.3" …) touch the left edge at 390.
7. Rendered section titles ("1. Start with the problem" …) differ from the source titles; align during the rewrite.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean.
- 4d tool-permission programme reproduces its printed results.
- Section 1 arithmetic (0.01 × 10,000,000 = 100,000) and the Llama Guard binary-softmax formula are correct.
- Raw-TeX scan: the 10 hits per layout are the inline regex `\b\d{3}-\d{2}-\d{4}\b` shown as code (intended); no `undefined`/`null`/`NaN`/`Infinity`. No console or page errors. The stepper reaches both ends; nothing is drawn outside its card.
- Tables (heatmaps) fit without sideways scrolling at 390 and 1280; the only sideways scrollers are `pre` code blocks.
- The served chunk `guardrails-DL0g23Yf.js` in `dist-review217` contains no local paths (its one `/home/user` string is the lesson's example path `/home/user/report.pdf`); no other served files and no topic CSS (nothing to brace-check). At 1280 with the normal 16 px font the page, stepper, heatmaps and plot are styled.

Evidence kept in this folder: `fnr-fpr-plot-invented-1280.png` (curve labelled Llama Guard 3 8B with no data source), `pr-heatmap-390.png` (precision and recall on one green scale).

Scratch: `scratchpad/review/srv4/gr/` (`code/rall.py` run, `pass/`, `pass16/`).
