# Where the inputs come from

## Model shapes and device figures (`specs.json`)

- Llama 3.2 3B, Llama 3.1 8B and Llama 3.1 70B: layers, key–value heads and head dimension from the models' `config.json` files on the Hugging Face Hub; parameter counts (3.21, 8.03 and 70.6 billion) from the model cards. Qwen2.5 14B: 48 layers, 8 key–value heads, hidden size 5,120 (head dimension 128) from its `config.json`; 14.7 billion parameters from its model card. The embedding sizes are vocabulary size × hidden size.
- Bits per weight: F16 16, Q8_0 8.5 and Q4_0 4.5 follow from the formats' layouts (a 2-byte scale per block of 32 weights). Q4_K_M 4.89 is llama.cpp's measured figure for Llama 3.1 8B in its quantize README, used here for every model.
- Devices: Jetson Orin Nano 8 GB (102.4 GB/s) and Jetson AGX Orin 64 GB (204.8 GB/s) from NVIDIA's Jetson Orin page; MacBook Air M4 with 16 GB (120 GB/s) from Apple's technical specifications; H100 SXM 80 GB (3.35 TB/s) from NVIDIA's H100 page. All read in December 2026.
- The memory a device cannot give the model (2 GB, 4 GB and 4 GB kept by the operating system and other programs on the Orin Nano, MacBook Air and AGX Orin; 8 GB, 10% of the H100, kept for the engine's own use) and the 0.5 GB of runtime buffers are planning assumptions, not measurements.

## llama.cpp measurements (`llamacpp_apple_measurements.json`)

Copied from the table in llama.cpp's GitHub discussion 4167, "Performance of llama.cpp on Apple Silicon M-series", read on 9 December 2026: Llama 2 7B in F16, Q8_0 and Q4_0, `llama-bench` prompt processing of 512 tokens (pp512) and generation of 128 tokens (tg128), in tokens per second, with each chip's memory bandwidth. Five chips were selected. The M1 row has no F16 measurement. Llama 2 7B's shape (6,738,415,616 parameters, 32 layers, 32 key–value heads of dimension 128, 32,000-token vocabulary) is from its configuration.

## GPT-2 and the text (`block_quant.py`, `onnx_runtime_bridge.py`)

- GPT-2 small (124 million parameters, OpenAI, released under the MIT licence) is loaded with the transformers library from the Hugging Face Hub repository `gpt2`.
- `alice-chapter1.txt` is the opening of Chapter I of Lewis Carroll's *Alice's Adventures in Wonderland* (1865), from Project Gutenberg eBook 11, public domain in the USA. Paragraph line wraps were joined; punctuation and case are unchanged. It is 2,215 GPT-2 tokens long.

## Generated inputs

- `quant_blocks.json` is written by `block_quant.py`: two blocks of 32 weights from GPT-2's first attention layer, the median block and the one whose largest weight is furthest above its median magnitude, with their Q4_0 scale and codes.
- `router_trace.json`, `offline_buffer.json` and `fleet_rollout.json` are written by the programmes of the same names. The requests, outages, telemetry rates and fleet parameters are invented for teaching and fixed in the code; `fleet_rollout.py` draws its random check-ins and errors from NumPy's generator with seed 7.
- `air_gap_bundle.py` uses 4 MiB of seeded random bytes in place of a model file and a new signing key on every run; it prints only outcomes, which do not depend on the key.
