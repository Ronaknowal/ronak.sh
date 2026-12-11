#!/usr/bin/env sh
# The llama.cpp route on an edge box: convert, quantize, measure, serve.
# A command sketch: flags are taken from llama.cpp's quantize and server READMEs
# (read 9 December 2026); it was not run for this lesson.
set -e

# 1. Hugging Face checkpoint -> one GGUF file in F16 (run inside a llama.cpp checkout).
python convert_hf_to_gguf.py ./Llama-3.1-8B-Instruct --outtype f16 --outfile llama-8b-f16.gguf

# 2. F16 -> Q4_K_M (about 4.9 bits per weight for this model).
./build/bin/llama-quantize llama-8b-f16.gguf llama-8b-Q4_K_M.gguf Q4_K_M

# 3. Measure this box: pp512 (prompt processing) and tg128 (generation), tokens per second.
./build/bin/llama-bench -m llama-8b-Q4_K_M.gguf -p 512 -n 128

# 4. Serve on the site network only, never reaching out to download anything.
#    /v1/chat/completions is OpenAI-compatible; /metrics is for the local Prometheus.
./build/bin/llama-server -m llama-8b-Q4_K_M.gguf -c 16384 -np 4 \
  --host 10.20.0.15 --port 8080 --metrics --offline

# 5. A request from a device on the same network.
curl -s http://10.20.0.15:8080/v1/chat/completions -H 'Content-Type: application/json' \
  -d '{"messages": [{"role": "user", "content": "Torque for an M12 flange bolt?"}], "max_tokens": 64}'
