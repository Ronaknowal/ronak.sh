# Train, Evaluate & Document a Small Language Model: research record and claim ledger

Author record for the first written revision, 17 December 2026. Pages were read on that
date. "Run" means executed here: Python 3.12.8 on Windows 11, CPU, one thread, NumPy 2.4.4,
PyTorch 2.6.0+cu124, Transformers 5.5.4, safetensors 0.6.2, with `HF_HUB_OFFLINE=1`,
`TRANSFORMERS_OFFLINE=1`, `HF_DATASETS_OFFLINE=1`. The pretrained GPT-2 tokenizer and weights
were already in the local Hugging Face cache. Nothing was downloaded or installed.

## Scope and ownership

Planned blueprint: `src/learn/data/curriculum/cross-domain-expansion.js` (section
"Language-Model Data, Objectives & Complete Workflows"): freeze a tiny corpus and evaluation
split; verify tokenizer and tensor shapes; train and checkpoint optimizer state; resume and
compare held-out likelihood; inspect generations and publish an experiment report. Practice:
train a CPU-sized model with a reproducible report; a fresh run reloads the checkpoint and
reproduces the declared evaluation within tolerance. Misconceptions: a coherent sample does
not validate the model; perplexities from different tokenizers are not comparable. Review
focus: modest explicit compute; no implied production capability.

This lesson owns the complete experiment: frozen corpus manifest with hashes and overlap
checks, a train/tune/test protocol, a byte tokenizer with stated conventions, the shape and
untrained-loss check, tuned count baselines, an explicit compute budget, a checkpoint holding
weights + AdamW moments + step + both random states, exact fresh-process resume with an
eight-way omission study, strided held-out scoring in bits per byte, per-character surprisal
against the baseline, the tokenizer/perplexity unit trap with pretrained GPT-2, samples with a
copy check, a generated experiment report and a verify mode, the Hugging Face route, and a
diagnosis table.

Linked, not repeated:

- `language-model-batches-attention-masks-loss-alignment`: shift convention, EOS, one-stream
  packing (sections 1, 3, 7). This lesson states its conventions in that lesson's format and
  uses full windows, so no padding or loss mask is needed.
- `transformer-block-architecture` (section 5) and `causal-language-modeling-next-token-prediction`
  (section 7 decoder, section 8 tiny Alice experiment that lost to a bigram, section 10
  every-target-once scoring).
- `neural-training-diagnostics-reproducible-experiments`: overfit-one-batch (section 3),
  checkpoint process state and omission study on a classifier (section 8), tune versus test
  and reproducibility claims (section 9). This lesson applies them to an LM with AdamW,
  warm-up/cosine schedule and random windows, in fresh processes.
- `pretraining-corpus-provenance-rights-dataset-governance` (manifest and rights; in closure
  review at writing time), `curriculum-learning-data-mixing-strategies` (owner of the source
  paragraphs file), `scaling-laws-kaplan-chinchilla-beyond` (C ≈ 6ND),
  `decoding-strategies-greedy-beam-top-k-top-p-temperature` (temperature).
- Next in module order: `rag-corpus-ingestion-citation-lineage-freshness`.

Departures from the blueprint, with reasons:

- Bits per byte is the headline unit instead of perplexity, because the blueprint's own
  misconception (tokenizer-dependent perplexity) is taught with a real GPT-2 comparison.
- The resume study is an eight-way omission grid rather than one resume, because the brief
  asked to show what breaks without each of optimizer, step and RNG.
- Byte tokens instead of a trained subword tokenizer: no tokenizer artifact to train or lose,
  no unknown token, and the multi-byte characters give a concrete surprisal finding.
- No blueprint file under `curriculum/blueprints/`: registering one needs the shared
  `blueprints/index.js`; the cross-domain blueprint remains the plan.
- The blueprint's single lab, "trace a sentence through tokens, loss, checkpoint and decoded output",
  is split across representations at the stage where each is taught: byte chips (tokens), the shape
  figure (tensors to loss), the checkpoint figure and resume lab (checkpoint), the surprisal lab (per-byte
  loss on a real test sentence) and the verbatim samples (decoded output). The artifact lab answers the
  blueprint's question of which artifact each stage needs. One lab covering all stages would need controls
  for ideas taught later in the lesson.
- Hugging Face `Trainer` resume was read in the installed source but not run: `accelerate` is
  not installed and nothing may be installed.

## Data

`public/learn-code/small-lm/source/literary-domains.json` is a byte-identical copy (SHA-256
`d04059bd…9d70`) of `public/learn-code/curriculum-data-mixing/literary-domains.json`: 96
paragraphs each from Gutenberg #11, #35, #1400 with per-book eBook hashes and a
train/tune/test split label (72/12/12 by position). Public domain in the USA (file's licence
field; Gutenberg policy linked in the file). Chosen because it was already on disk with full
provenance, is real text, and is large enough (83 KB train) for a transformer to beat a count
model in five CPU minutes, which the Chapter-I-only Alice files used elsewhere are not.

## Claim ledger

| Claim in lesson | Source / check | Locator |
| --- | --- | --- |
| Split sizes 216/36/36 paragraphs; bytes 82,951/19,321/15,325; targets 83,167/19,357/15,361; 0 exact duplicates; 1 tune and 1 test paragraph share a 32-byte run (alice-080 "capital one for catching mice", alice-087 "DRINK ME") | Run `freeze_corpus.py`; scratch probe listing the shared runs | stdout; probe |
| “Où est ma chatte?” 19 characters → 24 byte IDs + EOS; IDs listed | Run `shapes_check.py` | stdout line 1–2 |
| Shapes (16,128) → (16,128,128) → (16,128,257); 445,056 parameters (embedding 32,896 shared, positions 16,384, blocks 395,520, norm 256); untrained loss 5.5710 vs ln 257 = 5.5491; one batch 5.5705 → 0.0909 in 200 updates | Run `shapes_check.py` | stdout |
| Tune bpb: uniform 8.0205, orders 1–5 = 4.4575, 3.4304, 2.9135, 2.8732 (k 0.01), 3.4827; 4-gram test 2.8571 | Run `baselines.py` | stdout |
| Order 5 sparsity: 30% of tune targets follow a four-byte context seen fewer than 5 times in train, 16% at most once (order 4: 8% and 4%) | Scratch probe with `lm_common.stream` counts | probe |
| Training tune bpb every 100 updates (3.5238 → 2.4961), crossing 2.8732 between 600 (2.9609) and 700 (2.8631); 288.4 s | Run `train.py` | stdout, `results/train-summary.json` |
| 3,072,000 targets, ≈37 passes; 6ND ≈ 8.2 × 10¹² | Arithmetic (6 × 445,056 × 3,072,000 = 8.203e12); C ≈ 6ND from the Scaling Laws lesson (Kaplan et al. PDF could not be read as text here, so not cited directly) | — |
| lr at 1,400 = 2.23e-4 vs peak 2e-3 (about a ninth) | `train.py` stdout | update 1400 |
| Checkpoint parts: weights 1,780,224 B (unique), AdamW moments 2 × 1,780,224 B, two RNG states 5,056 B each; file 5.4 MB | Scratch probe of `step-1000.pt`; file size 5,398,460 B | probe |
| Resume grid: full restore first difference none, max weight difference 0, tune 2.5763 = uninterrupted; omissions first differ at 1001 (rng) or 1002 (step / optimizer only), tune 2.5778–2.6761, weight differences 0.0247–0.0783 | Run `resume_check.py` (eight fresh processes) | stdout, `results/resume-results.json` |
| Test bpb: uniform 8.0244, unigram 4.4688, 4-gram 2.8571, transformer 2.4713; by book 2.2748/2.5847/2.4882; tune 2.4961 | Run `evaluate.py` | stdout |
| Verify mode reproduces 2.471280 with difference 0 | Run `evaluate.py --verify` | stdout |
| Surprisal paragraph alice-092: 2.274 vs 2.918 bpb; our model cheaper on 121 of 200 cells; in-word letters median 1.54 bits; largest gains em dashes (33.87 vs 9.81, 25.51 vs 7.89 bits) and closing quote (24.85 vs 4.64); 4-gram wins e.g. "o" in lessons, "a" in woman | Scratch probe of `results/eval/evaluation.json` | probe |
| GPT2LMHeadModel at our size has 1,024 more parameters: attention qkv and output biases, 2 × (384 + 128); GPT-2 scoring is per paragraph with EOS context only, ours reads across boundaries | Arithmetic from the printed 446,080 vs 445,056 | — |
| Our per-byte perplexity 5.52 (1.709 nats per target); GPT-2: 3,712 tokens, 3.9977 nats/token, perplexity 54.47, 1.3970 bpb; ≈4.1 bytes per token | Run `hf_bridge.py` part 2; arithmetic | stdout |
| GPT2LMHeadModel at our size: 446,080 params; resumed run identical; tune 3.4017 at 300 updates (ours 3.3920 at 300) | Run `hf_bridge.py` part 1 | stdout |
| `save_pretrained` writes config + safetensors weights (saved folder listing: config.json, generation_config.json, model.safetensors) | Run | stdout "saved:" |
| Trainer checkpoints: `optimizer.pt`, `scheduler.pt`, `trainer_state.json`, `rng_state.pth` with python/numpy/cpu states | Local source transformers 5.5.4 `trainer.py` lines 241–245, 3140–3189 | read |
| Samples verbatim; longest generated run (prompt excluded) also in training text 8–24 bytes; one invalid-UTF-8 "�" | Run `evaluate.py` (closure round 1: the copy check first included the prompt; corrected and rerun) | stdout |
| Perplexity is per token so tokenization affects it; strided window scores only new targets and gives more context | huggingface.co/docs/transformers/perplexity | body |
| Model cards: short documents with benchmarked evaluation in a variety of conditions, intended use and evaluation procedures | arxiv.org/abs/1810.03993 (Mitchell et al., FAT* 2019) | abstract |
| Resuming needs more than the model state_dict, including the optimizer state_dict; model.eval() before inference | docs.pytorch.org/tutorials/beginner/saving_loading_models.html | "general checkpoint" section |
| CS336 assignment 1 builds tokenizer, Transformer LM architecture, optimizer | cs336.stanford.edu/spring2025 | assignments list |
| Multi-threaded float reductions can change the last bits; single thread gives exact repeat here | Determinism shown by the run (identical update-100 numbers across separate processes, exact resume); float non-associativity is the Diagnostics lesson's section 9 claim | runs |

## Coverage map (deep-dive)

| Concept | Why it exists | Worked example | When it fails | Alternatives / where |
| --- | --- | --- | --- | --- |
| Frozen corpus + manifest | every number must name its data | 3-book manifest, hashes in checkpoints | silent corpus edits; overlap leaks | provenance lesson; dataset cards |
| Train/tune/test protocol | choices must not see test | order, k and checkpoint chosen on tune | tuning on test (practice 5) | k-fold impractical for LMs |
| Byte tokens + EOS | no tokenizer artifact, no UNK | “Où est ma chatte?” | invalid UTF-8 in samples; long sequences | BPE (tokenization lessons) |
| Shape + ln V check | catch bugs before compute | 5.5710 vs 5.5491; one-batch fit | large init, misaligned labels | diagnostics lesson |
| Count baselines + bpb | a fair opponent, a stable unit | orders 1–5 U-curve | sparse contexts at order 5 | Kneser–Ney and backoff smoothing would be stronger; omitted deliberately, add-k is the stated simple baseline |
| Budget and schedule | compute fixed in advance | 1,500 updates, warm-up + cosine, 6ND | changing budget after seeing results | scaling laws lesson |
| Checkpoint/resume | interrupted runs | 8-way grid, fresh processes, exact equality | missing optimizer/step/RNG; multithreaded nondeterminism | Trainer checkpoints; distributed checkpointing (planned topic) |
| Strided held-out scoring | context limit | stride 64, every target once | disjoint windows understate; double counting | causal LM section 10 |
| Unit trap | cross-tokenizer comparison | GPT-2 54.47 per token vs 1.397 bpb | contamination of pretrained models | bits per character |
| Samples | catch loops, copying, broken bytes | 9 samples, copy check | treating samples as evaluation | decoding lesson |
| Report + verify | others can check | generated report, `--verify` | hand-typed numbers | model cards |

Deliberately not covered: multiple seeds and variance (stated as a limitation; diagnostics
lesson owns repeated runs), Kneser–Ney and backoff smoothing, mixed precision, distributed
training, data-loader worker state, early stopping mechanics beyond the tune-selection rule,
downstream task evaluation.
