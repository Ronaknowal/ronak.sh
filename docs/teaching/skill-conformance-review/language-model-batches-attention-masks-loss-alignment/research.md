# Language-Model Batches, Attention Masks & Loss Alignment: research record and claim ledger

Author record for the first written revision, 17 December 2026. Pages were read on that
date unless stated. "Run" means executed here: Python 3.12.8 on Windows, CPU, NumPy 2.4.4,
PyTorch 2.6.0+cu124, Transformers 5.5.4, tokenizers 0.22.1, with `HF_HUB_OFFLINE=1`. The
GPT-2 tokenizer and weights were already in the local Hugging Face cache; nothing was
downloaded or installed.

## Scope and ownership

Planned blueprint: `src/learn/data/curriculum/cross-domain-expansion.js`, section
"Language-Model Data, Objectives & Complete Workflows" (sequence: tokenize two tiny
documents; align positions with next-token targets; draw causal and padding masks; pack
documents under an explicit boundary policy; compute a masked loss by hand; practice: a
tested two-document batch where no future token leaks and ignored labels do not alter the
mean loss; review focus: special tokens, shift convention and denominator stated).

This lesson owns the batch as an engineering object: the four tensors (input IDs, the
2-D attention mask, position IDs, same-length labels), right and left padding, the combined
causal and key-padding pattern, empty query rows and the blocked fill value, position IDs
under left padding, the spelling of masks across PyTorch and Hugging Face interfaces,
packing policies (one stream versus separate documents), cumulative sequence lengths, the
counted denominator for one batch, structural tests, and a diagnosis table.

Linked, not repeated:

- `causal-language-modeling-next-token-prediction`: the next-token objective, chain rule,
  causal mask derivation, softmax/cross-entropy and its gradient, perplexity, BOS-style
  packing exercise. Linked at sections 2 and 3 of that lesson.
- `mini-batches-training-loops-gradient-accumulation`: denominators across accumulated
  micro-batches, token versus sequence means, `num_items_in_batch`. Linked at its section 5;
  this lesson treats only one batch's denominator.
- `self-attention-multi-head-attention`: the attention computation itself.
- `supervised-fine-tuning-sft`: prompt-masked labels (one sentence here).
- Next: `train-evaluate-document-a-small-language-model` (planned at the time of writing) uses
  this batch inside a complete experiment; this lesson does not train a model.

Departures from the blueprint, with reasons:

- The blueprint names "attention masking and loss masking are different operations" and
  "packed examples require a deliberate cross-document policy" as misconceptions; both are
  taught as sections 4 and 7.
- Added left padding and position IDs (section 5), mask spellings (section 6) and the
  empty-row NaN (section 4) because the local runs showed each one silently changes results
  on a real model; the blueprint's "draw causal and padding masks" is incomplete without them.
- Real data: two short public-domain excerpts tokenized by the real GPT-2 tokenizer instead
  of invented tokens, so the special-token facts (no BOS, no PAD, EOS 50256, `!` = ID 0) are
  genuine.
- No blueprint file was added under `src/learn/data/curriculum/blueprints/`: registering one
  needs the shared `blueprints/index.js`; the existing cross-domain blueprint remains the plan.

Canonical treatments consulted for coverage: Hugging Face Transformers glossary (attention
mask, labels, position IDs) and text-generation guide (padding side); PyTorch 2.6 attention
API references; nanoGPT data preparation and `get_batch` (the one-stream convention in
working code); Krell et al. 2021 and Zhao et al. 2024 (packing contamination and
intra-document masking); Llama 3 report section 3.2 (document mask in production
pretraining); Stanford CS336 spring 2025 course page (lecture/assignment listing only; the
assignment handout PDF could not be read as text here, so it is offered as a further-learning
course, not cited for a claim). Ideas adopted: position isolation is not attention isolation
(confirmed by a run, and noted by a commenter on the Hugging Face packing post, which is not
cited as evidence); the -100 separator at each packed sequence start; cumulative sequence
lengths as the varlen interface.

## Claim ledger

| Claim in lesson | Source / check | Locator |
| --- | --- | --- |
| GPT-2 pieces and IDs for "Oh dear!" and "Dinah my dear!"; EOS 50256; `!` = 0; no BOS/PAD; tokenizer adds nothing | Run: `gpt2_batch_check.py`, local tokenizer probe | stdout lines 1–2 |
| HF attention mask: 1 attend, 0 padding; labels use -100 for ignored values; position IDs optional | huggingface.co/docs/transformers/glossary (v5.27.0 page) | "attention mask", "labels", "position IDs" |
| HF causal LMs take same-length labels and shift internally | Run: library mean equals explicit shifted mean (5.991068 vs 5.991071; per-document 6.641657, 5.665774) | stdout block 1–2 |
| Batched generation with decoder-only models pads on the left; models are not trained to continue from padding | huggingface.co/docs/transformers/llm_tutorial | "Padding side" |
| SDPA boolean mask: True = takes part in attention; float mask added to scores | docs.pytorch.org/docs/2.6/.../scaled_dot_product_attention.html | attn_mask parameter |
| nn.MultiheadAttention: binary key_padding_mask True = ignored; attn_mask True = not allowed | docs.pytorch.org/docs/2.6/.../torch.nn.MultiheadAttention.html | parameters |
| Eager GPT-2 attention adds the given mask to the scores; a prepared 4-D mask is returned as-is | Local source: `transformers/models/gpt2/modeling_gpt2.py` `eager_attention_forward` ("attn_weights = attn_weights + attention_mask"); `masking_utils.py` docstring "already prepared 4D mask ... returned as-is" | lines 54–61; ~798 |
| HF mask builders fill blocked cells with `torch.finfo(dtype).min` | Local source `transformers/masking_utils.py` | lines 610–612 |
| `DataCollatorForLanguageModeling(mlm=False)` sets labels equal to the pad ID to -100 | Local source `transformers/data/data_collator.py`; run shows 7 targets left | line 792; stdout block 3 |
| `DataCollatorWithFlattening` concatenates a mini-batch into one row, puts `separator_id` (-100) as each sequence's first label, restarts position IDs, can return cu_seq_lens | Local source `data_collator.py` class docstring and `__call__` | lines 1364–1434 |
| Packing with FlashAttention 2 uses `flash_attn_varlen_func` and cumulative sequence lengths; post dated 21 Aug 2024 | huggingface.co/blog/packing-with-FA2 | body |
| Up to 50% of tokens can be padding; packing must avoid cross-contamination | Krell, Kosec, Perez, Fitzgibbon, arXiv 2107.02027 | abstract |
| Intra-document causal masking removes distraction from earlier documents and improves results | Zhao et al., arXiv 2402.13991 | abstract |
| Llama 3 pretraining used a mask preventing self-attention between documents in one sequence; important for continued pretraining on very long sequences | arxiv.org/html/2407.21783v3 | section 3.2 |
| nanoGPT appends EOT to each document, concatenates, samples random windows with y shifted by one | github.com/karpathy/nanoGPT `data/openwebtext/prepare.py`, `train.py` get_batch | read via raw files |
| RoPE scores depend on the position difference, so a common offset cancels in exact arithmetic | Mathematical property of rotary embeddings (rotation by angle proportional to position; q·k depends on the angle difference). Stated without a citation as a derivation; not run here | section 5 |
| Left padding with default positions changes GPT-2's document-A losses (13.9055, 6.7742, 8.5040 vs 10.4586, 3.1259, 6.3405); counted positions restore them | Run | stdout block 4 |
| Packed row: stream B sum 30.4614 vs alone 33.9947; positions-only reset differs; sdpa boolean and eager additive document masks match alone; eager boolean does not (3.8688 → 6.9458 at B's second slot) | Run | stdout block 5 |
| Tiny model: right padding, future token, padding IDs, ignored labels, left positions, packing policies; −∞ fill gives NaN in empty rows and NaN gradients with a finite loss 11.007351; `finfo.min` gives finite gradients | Run: `batch_tests.py` | stdout |
| Counts: 9 targets of 12 slots; 3 of 14 cells padding; stream 66 cells / 10 targets; separate 38 / 9; cu_seqlens 0, 4, 11 | Run: `batch_builder.py`; JS model checked against it (node probe) | stdout |
| Loss lab: 5.991 / 4.493 / 6.009 / 6.154 | Computed from the displayed three-decimal slot losses; node probe of `lossRule` | lab |

## Coverage map (deep-dive)

| Concept | Why it exists | Worked example | When it fails | Alternatives / practice |
| --- | --- | --- | --- | --- |
| Padding + attention mask | rectangular tensors | 2 × 7 Alice batch | ID-based padding when PAD = EOS or ID 0 is real | packing; bucketing by length (mentioned only through packing) |
| Shift and labels | next-token targets | 9 of 12 slots | double shift; first token after left padding | pre-shifted labels in low-level code |
| Combined mask | read only real, earlier keys | lab, both sides | empty rows → NaN | finite fill; skip rows |
| Position IDs | absolute/learned positions | GPT-2 left padding run | default arange under left padding | RoPE offset cancels; explicit IDs |
| Mask spellings | API differences | three panels; eager boolean run | inverted or 0/1-added masks | test against document alone |
| Packing policy | padding waste vs isolation | stream/separate lab, GPT-2 B sums | positions reset without mask | varlen cu_seqlens; Llama 3 document mask |
| Denominator | equal weight per target | 4 counting rules | slots counted; EOS dropped; row means | accumulation owned by Mini-Batches |
| Tests | silent errors | 6 tests + controls | tests that cannot fail | diagnosis table |

Deliberately not covered: sequence bucketing and length-grouped samplers (scheduling, not
correctness), MLM batching (masked-language-modeling lesson), encoder–decoder batches,
distributed denominators beyond a link, prefix-LM masks (Causal Language Modeling section 11).
