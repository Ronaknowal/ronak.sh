# Guardrails: research record and claim ledger

Author record for the revision-1 rewrite, 9 December 2026. Sources were read on that date
unless stated; "run" means checked by executing code here (Python 3.12.8, Windows).

## Scope and ownership

This lesson owns: the trust boundary (one token stream, several sources), the three layers on
the request path, rule and NER detection of personal data, signature and learned injection
detection with normalisation, confusion-matrix rates and base-rate precision, cost-based and
calibrated thresholds, guard models (classification by generation), streaming output checks
and their latency, and tool gates with a session flow monitor. Linked, not duplicated:
Evaluation Metrics (precision/recall/ROC), Linear & Logistic Regression (the model),
Calibration & Conformal Prediction (calibration maps), Constitutional AI (training-side
alignment), Inference System Architecture and Inference Cost Economics (where a gateway sits,
what a guard call costs), Observability (next lesson: monitoring after launch). Rate limiting
is owned by its own lesson and not touched.

Canonical treatments consulted for coverage: OWASP Top 10 for LLM Applications 2025 and the
OWASP LLM Prompt Injection Prevention Cheat Sheet (practitioner taxonomy and defence list);
Greshake et al. 2023 (indirect injection); Llama Guard paper (guard-model pattern); Lilian
Weng's survey (attack families). Ideas adopted from them: indirect injection through
retrieved data (core, section 1); excessive agency and tool gating (core, section 10);
spotlighting, dual LLM and CaMeL as architectural defences (section 10, brief); encoding
attacks and mismatched generalisation (section 4). Deliberately not covered: jailbreak
optimisation methods (GCG etc.), which belong to adversarial-robustness material, not to
serving-path filtering.

## Claim ledger

| Claim in lesson | Source / check | Locator |
| --- | --- | --- |
| Goal hijacking and prompt leaking | Perez & Ribeiro, arXiv 2211.09527 | abstract |
| Indirect injection by planting prompts in data likely to be retrieved | Greshake et al., arXiv 2302.12173 | abstract |
| OWASP 2025: LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM05 Improper Output Handling, LLM06 Excessive Agency | genai.owasp.org/llm-top-10/ | list page |
| Prompt Guard 2: 86M mDeBERTa-base / 22M DeBERTa-xsmall, binary, 512 tokens, 92.4 ms / 19.3 ms on A100 at 512 tokens, adaptive attacks may bypass | huggingface.co/meta-llama/Llama-Prompt-Guard-2-86M | model card |
| Llama Guard: Llama 2 7B; six categories (Violence & Hate, Sexual Content, Guns & Illegal Weapons, Regulated or Controlled Substances, Suicide & Self Harm, Criminal Planning); score = first-token probability; OpenAI Moderation and ToxicChat; no latency claim | arXiv 2312.06674 (HTML) | sections 2.1, 3.1, abstract |
| Llama Guard 3 8B: Llama 3.1 8B base, S1–S14 incl. S14 Code Interpreter Abuse, 8 languages, first-token probability thresholding | huggingface.co/meta-llama/Llama-Guard-3-8B | model card |
| Llama Guard 3-1B-INT4: 440 MB, ≥30 tokens/s, TTFT ≤2.5 s on commodity Android CPU | arXiv 2411.17713 | abstract |
| dslim/bert-base-NER: CoNLL-2003, LOC/ORG/PER/MISC, news-domain limitation, subword tagging | model card; weights local (rev d1a3e8f1) | card |
| NFKC does not map Cyrillic look-alikes or remove zero-width characters; fixes full-width letters | run (unicodedata, Python 3.12.8) | normalise_demo.py |
| Base64 as main example of mismatched generalisation | Wei, Haghtalab & Steinhardt, arXiv 2307.02483 (HTML) | section 3.2 |
| Cost-minimising threshold C_FP/(C_FP+C_FN) for calibrated p | Elkan, IJCAI 2001; derivation in lesson | standard result |
| Rule of three (3/n upper bound) | standard statistical result; arithmetic in lesson | — |
| NeMo streaming: chunk_size 200, context_size 50, stream_first True; rail types input/retrieval/dialog/execution/output | docs.nvidia.com/nemo/guardrails (latest) | output-rail-streaming; rail-types |
| Spotlighting: >50% → <2% attack success, GPT-family | Hines et al., arXiv 2403.14720 | abstract |
| Rebuff archived 16 May 2025; four layers | github.com/protectai/rebuff | repo banner, README |
| Dual LLM pattern | Willison, 25 April 2023 blog | post |
| CaMeL: 77% vs 84% on AgentDojo | Debenedetti et al., arXiv 2503.18813 | abstract |
| Low-resource translation: 79% on AdvBench | Yong et al., arXiv 2310.02446 | abstract |
| Azure: 4 categories, 0–7 text severity, trimmed 0/2/4/6, 8 trained-and-tested languages | learn.microsoft.com harm-categories (updated 2026-11-24) | severity section, note |
| Bedrock: content filters (Hate, Insults, Sexual, Violence, Misconduct, Prompt Attack), denied topics, word filters, sensitive-information filters, contextual grounding, automated reasoning | docs.aws.amazon.com guardrails-components | page |
| All measured numbers (PII precision/recall, signature and classifier rates, parity 2.6e-7, AUC, stream outcomes, tool decisions, timings) | programme runs in public/learn-code/guardrails/*.stdout.txt | saved outputs |

Removed from the previous version as unsourced or wrong: "tens of milliseconds" for Llama
Guard, 20–80 ms and 50–100 requests/s per A100, the invented precision/recall heatmap and
FNR/FPR curves labelled with a model name, the EU AI Act traceability claim, "every major
cloud has productized", "managed accuracy competitive with self-hosted", the Gemini safety
settings paragraph (not re-verified, not needed), NeMo "2025 release reasoning-trace" claim,
the 7,500-character Azure limit, the Rebuff "particularly effective for indirect" claim.

## Labelled data decisions

No dataset or weights were downloaded. Injection and PII sets were written for the lesson
(templated, split by template, goal and address, every text distinct, multilingual attacks
built from test goals and addresses only; see data-provenance.md). dslim/bert-base-NER is
MIT-licensed. Thresholds in the library bridge are chosen on validation templates and
reported on held-out ones. The only
pretrained weights used are dslim/bert-base-NER, already in the local HF cache. No guard
LLM was available locally, so the Llama Guard section is explained with a labelled example
drawing, not a run.
