# Inference engine examples

Python 3.12 or later is required. The finite programs use the standard library and NumPy 2.3.5 for an independent packed-array construction. They implement request ownership and calculate small declared examples. They do not implement Transformer kernels or benchmark native throughput.

```sh
python -m venv .venv
# PowerShell: .venv/Scripts/Activate.ps1
# POSIX shell: source .venv/bin/activate
python -m pip install numpy==2.3.5
python finite_study.py --output results/finite
```

Every result directory is exclusive: a repeated command cannot silently replace an earlier result. The driver calls the complete program functions and writes each case's inputs and result before comparing it with the expected value. It does not run the optional engine recipes or call an inference service. `--source-root` optionally names a directory holding the seven primary documents listed in `engine-evidence.json`; without it, the evidence filter checks the pin metadata only. URLs and hashes are in `engine-evidence.json`.

## Native CPU route

The controlled route is Windows x64 CPU using one pinned llama.cpp release (`b11429`, source commit `d81235049384534c167caea52b85a694f6103d14`) and the existing Pythia-14m checkpoint at revision `cf967c0a9a04383db6f7b1108d86b2962634b4ac`. It performs one F16 conversion and four sequential completion requests with hand-written prompts, and stops at the first failure. It does not download a model. `model-source-report.json` identifies all six required checkpoint files. Pass their existing directory as `--checkpoint`; do not replace them with another revision while keeping the report.

First read `engine-recipes.md` for the distinction between an inference object, a server and a request client. The other five engines' recipes follow their pinned documentation for separately prepared compatible environments; a documentation pin is not a local run.

Acquisition is explicit and separate from running code:

```sh
python acquire_engine.py --output engine-artifacts
```

Read `engine-artifacts/acquisition.json`. It lists the downloaded binary and source identities and the exact source root. Inspect that root's converter requirements and prepare its dependencies in an isolated environment before conversion. Acquisition never runs the executable. Conversion needs that same commit's `conversion` and `gguf-py` packages beside its entrypoint, together with its documented Python dependencies; a copied thin launcher is insufficient.

The converter environment that produced the saved conversion used Python 3.12.14, Torch 2.14.0+cpu, NumPy 2.3.5, Transformers 4.57.6, tokenizers 0.22.2, huggingface-hub 0.36.2, sentencepiece 0.2.1, protobuf 4.25.8, requests 2.32.5, urllib3 2.5.0, PyYAML 6.0.3 and tqdm 4.70.1. The converter loads its local GGUF package. These versions worked; they are not every upstream recommended pin. Transformers 5.x does not work with this converter: Transformers 5.19.0 moves the GPTNeoX `rotary_pct` field into `rope_parameters`, and the converter, which reads the top-level field, stops at `rotary_pct` without writing a GGUF. The key `transformers_5_conversion_attempt` in `evidence/observations.json` holds that failed conversion's command and exit code.

Prepare a separate environment for the native route rather than overwriting another project's packages:

```sh
python -m venv .native-venv
# PowerShell: .native-venv/Scripts/Activate.ps1
# POSIX shell: source .native-venv/bin/activate
python -m pip install torch==2.14.0+cpu --index-url https://download.pytorch.org/whl/cpu
python -m pip install numpy==2.3.5 transformers==4.57.6 tokenizers==0.22.2 huggingface-hub==0.36.2 sentencepiece==0.2.1 protobuf==4.25.8 requests==2.32.5 urllib3==2.5.0 PyYAML==6.0.3 tqdm==4.70.1
```

Wheel availability depends on the Python version and platform. The native binary in this example is Windows x64; the shell examples do not establish a Linux binary route. If you change a dependency or artifact version, label your results with the versions you used. If setup fails, save the error and resolve that compatibility boundary before conversion.

```sh
python convert_checkpoint.py --acquisition engine-artifacts/acquisition.json --checkpoint PATH_TO_VERIFIED_PYTHIA_14M --identity model-source-report.json --output converted-model
python native_cpu_route.py --acquisition engine-artifacts/acquisition.json --conversion converted-model/conversion.json --output results/native
```

The supervisor binds loopback on a free port, passes explicit CPU, context and thread settings, probes health, tokenizes the prompts and launches four bounded stream clients. It terminates only its own server. A failure stops generation without a retry. If conversion or loading fails, read the saved command, stdout and stderr before changing an environment, and keep the failed result next to any later success.

The stream client writes bytes to its journal before parsing, including pieces of a multibyte character. Event boundaries, token IDs and content receive timestamps are separate observations. The terminal array is kept separately from the nonterminal token arrays; do not count a cumulative terminal array twice. A requested 16-token cap can be exceeded under the documented native rule that finishes a multibyte UTF-8 character. Gaps between content arrivals are not automatically token TPOT.

## Saved results

The saved run of `finite_study.py` passes all 146 declared cases; its output is `evidence/finite-result.json`, with the per-case journal in `evidence/finite-journal.jsonl`. With Transformers 4.57.6 the conversion produced a 29,929,408-byte GGUF (SHA-256 `8977255964083cdf425026d13e1af3595c97e94e93ae123baa4412853bf682bf`); `evidence/conversion-passed.json` and `evidence/conversion-passed.stderr.txt` hold that conversion's command and log. All four native requests completed, with prompt lengths 5, 10, 10 and 4 and 16 output IDs each. Each stream contained sixteen nonterminal one-ID events and one terminal event with empty content and an empty token array. All stopped at `limit`, and the server reported `cache_n: 0`. No terminal IDs are counted twice.

The outputs are poor continuations: a factual error, repetition and an incorrect function continuation, kept verbatim. No quality metric or throughput ranking is derived from them. `evidence/observations.json` holds the finite outcomes, native events, exact strings, settings and client-clock values; `evidence/native-*-result.json` holds each request's parsed result, and `evidence/native-*-raw.bin` holds its response bytes as received, except that local file-system paths reported by the server were shortened to relative names after the run (for example `converted-model/pythia-14m-f16.gguf`); the byte counts and SHA-256 values stored in the result files and in `evidence/observations.json` describe these shortened files. The converter command and output path in `evidence/conversion-passed.json` and its stderr file were shortened the same way. First-content, terminal-event and connection-end timestamps are separate. The one-byte client reads affect those timings; they are not server token-production timings.

The supervisor terminated and waited for only its own Windows server. The server's final exit code was 1 after termination. This establishes that the process exited, not that the application shut down gracefully. The archive contains no native binaries, full converter source or model weights; the acquisition helper and model manifest describe those separate artifacts.

`evidence/gguf-inventory.json` is a read-only inventory of the exported file: 26 F16 tensors and 50 F32 tensors, totaling 28,155,904 tensor bytes. `general.file_type` is absent. The native endpoint reports `(guessed) all F32` because this pinned loader guesses from the majority tensor type by count, not by storage bytes. Keep that literal endpoint string and the mixed tensor inventory together; do not infer storage from the requested F16 flag alone.

## Files and contracts

| File | Teaches |
|---|---|
| `request_contract.py` | Positive-cap pretokenized request and immutable identity. |
| `engine_lifecycle.py` | Admission, iteration, commit, cancel, deadline and error paths, and exactly-once local cleanup. |
| `packed_requests.py` | Complete-prefill offsets, positions, mask and last-logit scatter, with a NumPy reference. |
| `capacity_accounting.py` | Maximum materialized cached rows and per-device byte budgets. |
| `sse_records.py` | Incremental UTF-8 and data-event framing, with an explicit parser subset. |
| `stream_client.py` | Standard HTTP transport with raw byte and event journals and bounded errors. |
| `request_metrics.py` | Coherent clocks, separate token and event metrics, and offered-cohort outcomes. |
| `engine_requirements.py` | Eligible, unknown and excluded candidates from scoped source evidence. |
| `compare_traces.py` | Exact controls and an outcome row for every offered request before a paired comparison. |
| `acquire_engine.py`, `convert_checkpoint.py`, `native_cpu_route.py` | The explicit acquisition, conversion and native process route. |
| `finite_study.py` | Bounded deterministic case driver that saves each case's inputs and result. |
| `engine-evidence.json`, `engine-recipes.md` | Six pinned source inventories and complete optional usage routes. |

The native probes make no model-quality, concurrency, cancellation-latency, cache-hit, GPU or p99 claim. The finite engine does not reserve bytes on a GPU. A correct local cleanup contract also does not provide distributed exactly-once delivery after a replica failure; that belongs to the following system-architecture lesson.
