# Authoring notes: Contextual Embeddings (ELMo, BERT Variants)

Canonical topic ID: contextual-embeddings-elmo-bert-variants

## 2026-09-22 — ModernBERT and mmBERT as reusable decision-model backbones

- Status: implemented and author-verified, 23 December 2026; independent review is recorded separately
- Origin: [Typed decision-model curriculum plan](../../curriculum/TYPED-DECISION-MODELS-PLAN.md).
- Destination and ownership rationale: this topic owns modern bidirectional representation mechanisms and pretrained-encoder use. The typed decision-model topic owns its task-conditioned option head and downstream decision pipeline; the landmark topic owns architectural/historical comparison.
- Idea and learning benefit: explain which properties of a bidirectional encoder matter when a learner reads representations at option markers, adapts a backbone, or selects a multilingual checkpoint.
- Existing coverage: the catalogue has this planned BERT-variants owner; the prior coverage review did not find an explicit ModernBERT/mmBERT treatment. This note does not imply that a manuscript has been written.
- Proposed treatment: compare BERT with ModernBERT from primary sources, covering positional/masking/local-global attention and implementation efficiency only after verifying the chosen model/version. Explain tokenizer, hidden-state/attention-mask contracts and how advertised context differs from a downstream checkpoint's configured input budget. Treat multilingual representation quality as empirical, not guaranteed by the family name.
- Explanation/example: reuse earlier transformer components to inspect bidirectional token representations, then connect a standard encoder's hidden states to a small custom marker or pooling head. Test padding, candidate positions and a changed language, retaining clear limits for small fixtures.
- Prerequisites and boundaries: links to Self-Attention, Transformer Block Architecture and Positional Encodings should reuse actual explained programs. Fine-tuning/calibration of a typed decision pipeline belongs to `typed-decision-models-calibrated-neural-decision-systems` and its project.
- Evidence: [ModernBERT paper](https://arxiv.org/abs/2412.13663), [mmBERT-base model card](https://huggingface.co/jhu-clsp/mmBERT-base), and [Laya repository](https://github.com/NandhaKishorM/laya), inspected 22 September 2026. Pin exact source and checkpoint versions when writing; no models were executed for this planning note.
- Resolution: adapted. Section 9 covers ModernBERT (local and global blocks, packing, rotary positions, segment numbers, the limit of a downstream model) and mmBERT with a warning that quality varies by language; section 5 teaches entries, pieces and the mask with a run. Marker heads and option scoring stay with Typed Decision Models, languages with Multilingual & Cross-Lingual NLP. No ModernBERT or mmBERT weights were run.
- Implementation/verification links: [review record](../skill-conformance-review/contextual-embeddings-elmo-bert-variants/review.md).

## 2026-12-23 — Scope after the overlap review

- Status: implemented and author-verified, 23 December 2026; independent review is recorded separately
- Origin: the overlap review recorded under "Shared and narrowed topics" in the [curriculum plan](../../curriculum/LEARNING-CURRICULUM-PLAN.md). The user approved the decision; the outline below is a starting scope, not a finished design.
- Related lesson: `masked-language-modeling-bert-style`. Link to it by name.
- Teach here: ELMo and the later BERT variants, and what each changed.
- Do not teach again: masked-token training.
- Existing coverage: compared by title, and by section headings where the related lesson is published. Read that lesson in full before writing.
- Resolution: followed. The Masked Language Modeling lesson was read in full; masked training and ELECTRA's labels are linked, not taught again. See [research](../skill-conformance-review/contextual-embeddings-elmo-bert-variants/research.md), section 1.
