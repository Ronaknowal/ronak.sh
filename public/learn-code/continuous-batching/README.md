# Continuous batching and paged attention programs

Extract this bundle into one directory. Keep the Python files, Alice text and JSON source reports together. Python 3.11 or later is required. The saved results came from Python 3.12, NumPy 2.3.5 and CPU PyTorch 2.14.0; newer versions may behave differently.

## Local environment

Create a disposable environment:

```bash
python -m venv .venv
```

Activate it with `.venv\Scripts\Activate.ps1` in PowerShell, `.venv\Scripts\activate.bat` in cmd, or `source .venv/bin/activate` in a POSIX shell. Then install the dependencies of the finite programs:

```bash
python -m pip install numpy==2.3.5 torch==2.14.0
```

The scheduler uses only the standard library. The allocator and modeled simulator use NumPy. The attention and packed-decoder comparisons also use Torch, with CPU float64 and small fixed random models; none trains a model.

```bash
python iteration_scheduler.py
python shared_pool.py
python paged_attention.py
python packed_decoder.py
python serving_simulation.py
```

Each prints JSON containing its worked example and finite checks; an assertion failure stops the process. Redirect the output to a fresh file name if you want to keep a result. `serving_simulation.py` reports arbitrary modeled time units from an explicitly declared cost function, and its numeric K/V cells are deterministic stand-in numbers. `packed_decoder.py` computes actual neural logits and compares them with independent full-prefix calls.

## Pinned pretrained route

The Transformers route uses Transformers 5.19.0, tokenizers 0.23.2, huggingface-hub 1.33.0 and safetensors 0.8.0. Install them in the same environment:

```bash
python -m pip install transformers==5.19.0 tokenizers==0.23.2 huggingface-hub==1.33.0 safetensors==0.8.0
python acquire_model.py --output model-cache
python native_batching.py --model model-cache --budget 16
```

Acquisition is the network step. It downloads the six EleutherAI/pythia-14m files listed in `model-source-report.json`, at revision `cf967c0a9a04383db6f7b1108d86b2962634b4ac`. It checks every byte hash and refuses conflicting existing or incomplete files. Inspect such files before choosing a fresh output directory; do not combine revisions. Model weights are not in this bundle. The inference commands verify the local files and use `local_files_only=True`.

`native_batching.py` submits three Alice prefixes with explicit request IDs and a six-output cap. It does not warm up, compile or use CUDA graphs. Outputs are keyed by request ID, not completion order. A deadline and `finally` cleanup bound the request lifetime. In this version a canceled pending request does not produce the terminal output that a completed request produces, so the campaign below does not include cancellation.

## Running your own campaign

`results/study-results.json` contains a completed six-request, three-budget comparison. It reports all 18 terminal results and 108 native output IDs, plus 36 full-prefix reference IDs. You do not need the model to read it. To run your own campaign, choose fresh paths and fix its source identities first:

```bash
python native_study.py prepare --model model-cache --record my-protocol.json
python native_study.py run --model model-cache --record my-protocol.json --output my-results.json
```

Read `my-protocol.json` before running. Preparation loads the tokenizer and verifies the model bytes without model inference. Running uses one CPU Torch thread, a fixed model/data revision and no training. It refuses an existing output or journal, writes each completed reference and arm immediately, and keeps a failure in the journal rather than retrying it automatically.

`results/study-protocol.json` lists the SHA-256 hashes of the program files that produced the saved campaign. Those exact files are in `results/run-sources/`; the top-level programs differ from them only in line wrapping, so a `prepare` step on the top-level files records different hashes. The same folder holds the packed-decoder and paged-attention files whose hashes appear in their saved results.

## File map

| File | Role |
| --- | --- |
| iteration_scheduler.py | Finite FIFO/static/continuous event scheduling and arrival/cancellation checks |
| shared_pool.py | Actual K/V pages, tables, valid tails, reference counts and atomic COW |
| paged_attention.py | Global stable normalization over addressed pages; dense and SDPA comparison |
| packed_decoder.py | Shared row-wise TinyLM operations with request-specific attention and real storage |
| serving_simulation.py | Finite allocation/admission/chunking policies and declared modeled clocks |
| native_batching.py | Offline pinned framework request-manager route and full-prefix greedy reference |
| native_study.py | Prepare-before-run fixed campaign with an append-only partial-result journal |
| acquire_model.py | Exact model-byte acquisition helper |
| tiny_causal_lm.py | Causal-decoder architecture helper imported by the packed decoder |
| alice-train.txt / alice-heldout.txt / alice-provenance.json | Exact public-domain text splits and their source; this campaign uses only the declared train prefixes |
| model-source-report.json | Model revision, file names, lengths and hashes |
| results/ | Saved outputs of the finite programs, the native lifecycle check and the six-request campaign |
| results/run-sources/ | The exact program files hashed by the saved packed-decoder, paged-attention and campaign results |

`tiny_causal_lm.py` also contains a training entry point from the causal-decoder lesson. These commands import its architecture; they do not run that training. The native timings in the saved campaign are single inclusive CPU observations, not a speed ranking, latency target or confidence interval. Greedy ID agreement is not a logit-tolerance claim.
