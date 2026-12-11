#!/bin/sh
# One vLLM server, one copy of the base model, several LoRA adapters served side by side.
# Written from vLLM's LoRA and engine-argument documentation, read 8 December 2026.
# Not run here (vLLM is not installed). The adapter paths are placeholders for your own.

vllm serve meta-llama/Llama-3.1-8B-Instruct \
  --enable-lora \
  --lora-modules support=/adapters/support-r16 sql=/adapters/sql-r16 legal=/adapters/legal-r16 \
  --max-lora-rank 16 \
  --max-loras 4 \
  --max-cpu-loras 32
# --max-lora-rank  largest adapter rank allowed (set it to your largest adapter's rank)
# --max-loras      most adapters that can appear in one batch on the GPU
# --max-cpu-loras  adapters kept in CPU memory, ready to move to the GPU (at least --max-loras)

# A request picks an adapter by naming it as the model:
curl http://localhost:8000/v1/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "sql", "prompt": "List the tables that store orders.", "max_tokens": 64}'

# Without --lora-modules, adapters can be loaded at run time after
#   export VLLM_ALLOW_RUNTIME_LORA_UPDATING=True
# by POSTing {"lora_name": ..., "lora_path": ...} to /v1/load_lora_adapter.
# vLLM's documentation warns that runtime loading carries security risks.
