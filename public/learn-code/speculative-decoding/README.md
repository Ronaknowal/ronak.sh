# Speculative decoding programs

Extract the complete bundle into one directory and keep the Python, text and JSON files together. Use Python 3.11 or later. The pinned local environment is NumPy 2.3.5, PyTorch 2.14.0 CPU, Transformers 5.19.0, tokenizers 0.23.2, huggingface-hub 1.33.0 and safetensors 0.8.0. A version pin makes the ordinary API reproducible; it does not claim future versions behave identically.

```bash
python -m venv .venv
```

Activate with `.venv\Scripts\Activate.ps1` in PowerShell, `.venv\Scripts\activate.bat` in cmd, or `source .venv/bin/activate` in a POSIX shell. Then install:

```bash
python -m pip install numpy==2.3.5 torch==2.14.0 transformers==5.19.0 tokenizers==0.23.2 huggingface-hub==1.33.0 safetensors==0.8.0
python speculative_math.py
python speculative_decode.py
python sequence_law.py
```

These three commands use finite probability models. They do not establish the speed or quality of a trained language model. `sequence_law.py` computes exact rational terminal-path masses, including a deliberately incorrect rejected-suffix branch. The numerical sampler only chooses positive-support IDs; it treats uniform intervals as half-open and rejects a zero-target-probability proposal even at uniform zero.

```bash
python speculative_cache.py
python tree_verification.py
python proposal_heads.py
```

The cache and tree programs instantiate small fixed random TinyLM networks in CPU float64. They compare real logits and keep actual per-layer K/V arrays; they do not train a text model. The head diagnostic performs exactly one constructed SGD update in frozen mode and one in joint mode from identical initial tensors. It establishes gradient ownership and shifted targets, not production Medusa quality. `tiny_causal_lm.py` and `cached_decoder.py` are exact copies of the prerequisite lessons' architecture and cache helpers; their standalone training and timing entry points are not called here.

## Ordinary pretrained route

Acquire the six hash-checked Pythia files at the revision in `model-source-report.json`. This is the network and disk step; weights are separate from the program bundle. A partial or mismatching download is kept for inspection rather than used.

```bash
python acquire_model.py --output model-cache
python native_speculation.py --model model-cache --output my-diagnostic.json
```

The diagnostic loads the actual six-block Pythia-14M target, copies it and keeps the first three decoder blocks as an untrained draft. It keeps the same tokenizer, embeddings and output head, and renumbers the remaining attention cache layers. Both are ordinary independent model objects. They are not a trained early-exit checkpoint. Loading is local-only after byte verification. The two diagnostic continuations are greedy and sampled, each capped at eight new IDs. Their round-by-round work records are separate from the timed study records.

The diagnostic sets `cache_implementation=None`. In this pinned route that setting creates a `DynamicCache` when none exists and reuses the assistant's cache object when one is passed. An explicit `cache_implementation="dynamic"` instead asks generation to build a new cache while the assistant also passes its existing `past_key_values`; the pinned version refuses that combination at the start of the second round.

Optional `prompt_lookup`, `early_exit` and `checkpoint_mtp` functions show supported ordinary API calls with explicit model conditions. They never run in the diagnostic or the fixed study, and they do not download larger checkpoints. Confirm checkpoint-specific trained early-exit or MTP support before invoking those routes. MTP modules are sequential state- and token-conditioned checkpoint layers, distinct from independent residual heads.

## Run the staged study

The study runner separates preparation from execution:

```bash
python speculation_study.py prepare --model model-cache --record my-protocol.json
python speculation_study.py run --model model-cache --record my-protocol.json --output my-run --stage finite
python speculation_study.py run --model model-cache --record my-protocol.json --output my-run --stage cache
python speculation_study.py run --model model-cache --record my-protocol.json --output my-run --stage tree
python speculation_study.py run --model model-cache --record my-protocol.json --output my-run --stage heads
python speculation_study.py run --model model-cache --record my-protocol.json --output my-run --stage native
python speculation_study.py run --model model-cache --record my-protocol.json --output my-run --stage study
```

Preparation verifies bytes and tokenizes text without constructing a neural model, and records the SHA-256 of every program and data file. Inspect every source and the prepared protocol before running. The four fixed prose prefixes contain 19, 32, 32 and 32 IDs. The study performs 32 warmups and 96 measured generations, capped at 24 new IDs each; the 3,072-token bound includes warmups. It compares target-only, K = 1, K = 3 and K = 5 in greedy and temperature-0.8 sampled modes using the same seeds across arms. Equal seeds do not imply equal sampled strings. Output clocks include generation and the common counter hooks; tokenization and text decoding lie outside the timer. Every warmup, outlier, slowdown and mismatch is saved.

Each stage requires successful earlier stages with the same protocol, writes an exclusive start marker and keeps a failed stage's journal and exception. A stage never overwrites existing results. To run a different experiment, prepare a fresh protocol and use a fresh output directory.

## Read the included observations

The `evidence/` directory holds the saved results of one run of these stages on a two-thread CPU.

| File | Contents |
| --- | --- |
| mechanical-protocol.json | Prepared protocol for the finite, cache, tree and head stages |
| protocol.json | Prepared protocol for the native diagnostic and timing study |
| finite.json | Exact sequence-law checks for horizons 0–4 and the rejected-suffix counterexample |
| cache.json | Six greedy cache routes, the two rollback comparisons and the capacity refusal |
| tree.json | Packed-tree layout, per-node logit differences and the two-proposal laws |
| heads.json | Shifted losses and parameter changes for the frozen and joint updates |
| study.json | Every warmup and measured call, with paired ratios |
| summary.json | Medians and ranges for each mode and arm |

Each protocol lists the SHA-256 of the files present when that run was prepared. Against `protocol.json`, `speculation_study.py`, `sequence_law.py` and `tree_verification.py` in this bundle have different hashes; against `mechanical-protocol.json`, those three and `native_speculation.py` differ. Both lists also name `practice_answers.py`, which this bundle does not include. A protocol you prepare from this bundle records the hashes of your own files, and its stages check those.

Section 13 of the lesson and its native-call figure show the saved native diagnostics. The sampled diagnostic with `cache_implementation=None` completed eight outputs over seven rounds. The saved greedy diagnostic used an explicit `cache_implementation="dynamic"`: its first round completed, and the start of its second round raised the cache-ownership error described above. The shipped `native_speculation.py` uses `None` for both calls, so a rerun completes both diagnostics rather than reproducing that error. A constructed endpoint probe shows the installed sampling helper accepting p = 0, q = 1 at uniform 0 under its `<=` comparison, where the strict reference rejects.

The timing study completed all 32 warmups and 96 measured calls, with 3,072 total output IDs and unchanged weights. All 36 measured greedy speculative/baseline pairs had equal output IDs. All 72 speculative timing pairs were slower than their baseline. These are results from a small CPU workload with an untrained pruned draft, not a quality benchmark or accelerator forecast.

## Complete file map

| File | Purpose |
| --- | --- |
| speculative_math.py | Validated probability rows, categorical support, strict acceptance, residual and mass/cost identities |
| speculative_decode.py | Prefix-dependent finite loop, discarded suffix, repair/bonus, EOS and cap |
| sequence_law.py | Exact rational conditional sequence enumeration and a wrong-suffix counterexample |
| speculative_cache.py | Real TinyLM pair, cached candidate scoring, logical truncation and poisoned unused storage |
| tree_verification.py | Actual ancestor-masked tree forward, greedy traversal and ordered two-proposal law |
| proposal_heads.py | Real shifted CE and gradient/update ownership in two tiny constructed modes |
| native_speculation.py | Pinned ordinary generation, fixed configuration, native rounds and optional variant routes |
| speculation_study.py | Prepare-before-run stages, fixed workload, timing records and failure handling |
| tiny_causal_lm.py / cached_decoder.py / acquire_model.py | Prerequisite architecture, cache and acquisition helpers |
| alice-train.txt / alice-heldout.txt / alice-provenance.json | Helper inputs and public-domain provenance; only the four heldout prose lines feed this study |
| selected-prompts.json / model-source-report.json | Selected prompt IDs and pinned checkpoint identity |
| evidence/ | Saved results described above |
