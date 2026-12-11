# Edge & On-Premise Deployment: runnable files

Each programme prints the numbers quoted in the lesson. The `.stdout.txt` file next to it is the saved output of a run with Python 3.12.8 on Windows 11, on a laptop with an Intel Core i7-10750H (6 cores) and 16 GB of DDR4-2933 memory.

| File | What it does | Needs |
| --- | --- | --- |
| `memory_budget.py` | Memory for weights, KV cache and runtime against four devices; decode bound from bandwidth; llama.cpp's Apple Silicon runs against that bound | Python only; reads `specs.json` and `llamacpp_apple_measurements.json` |
| `block_quant.py` | Q8_0 and Q4_0 block quantization written in NumPy, applied to all of GPT-2 small; bytes, weight error and perplexity; writes `quant_blocks.json` | NumPy, PyTorch, transformers; GPT-2 weights (about 550 MB, downloaded once from the Hugging Face Hub) |
| `onnx_runtime_bridge.py` | Exports GPT-2 to ONNX and quantizes it with ONNX Runtime (8-bit dynamic, 4-bit blocks); file size, perplexity and one-token time | as above, plus onnx and onnxruntime (1.20.1 was used) |
| `latency_budget.py` | Time to first token in the cloud and on an edge box, and the crossover round trip | Python only |
| `router.py` | Device / site / cloud router with circuit breakers, fallback and queueing over a scripted outage; writes `router_trace.json` | Python only |
| `air_gap_bundle.py` | Builds signed model bundles and verifies them on a simulated site, rejecting damaged, edited, mismatched and old ones | the `cryptography` package |
| `offline_buffer.py` | 96 hours of telemetry on an edge box with three short online windows; writes `offline_buffer.json` | Python only |
| `fleet_rollout.py` | A gated, staged rollout across 8,000 edge servers for a better and a worse model; writes `fleet_rollout.json` | NumPy |
| `llama_cpp_route.sh` | The llama.cpp commands to convert, quantize, benchmark and serve a model on an edge box | a llama.cpp build and a model checkpoint; a sketch, not run for the lesson |

Run a programme from this folder, for example `python memory_budget.py`. The timings printed by `onnx_runtime_bridge.py` depend on the machine; sizes and perplexities do not. `alice-chapter1.txt` is the text used for perplexity; `data-provenance.md` describes every input.
