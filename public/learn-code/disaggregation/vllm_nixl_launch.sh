#!/usr/bin/env bash
# One prefill instance and one decode instance of vLLM on one machine with two GPUs,
# joined by the NIXL connector, and the small proxy that routes requests between them.
# Written from vLLM's "NixlConnector usage" page as read on 8 December 2026; not run
# here (no GPUs, and vLLM is not installed). The feature is marked experimental, so
# check the page for the version you install.
#
# Needs: vLLM with NIXL installed, two GPUs, and a clone of the vLLM repository for
# the proxy script (tests/v1/kv_connector/nixl_integration/toy_proxy_server.py).
set -euo pipefail
MODEL=Qwen/Qwen3-0.6B   # the page's example; any model both instances can load works

# Prefill instance ("producer"): computes the prompt's KV cache and keeps it until the
# decode instance has read it (its lease, kv_lease_duration, is 30 s by default).
CUDA_VISIBLE_DEVICES=0 UCX_NET_DEVICES=all VLLM_NIXL_SIDE_CHANNEL_PORT=5600 \
vllm serve "$MODEL" --port 8100 --enforce-eager \
  --kv-transfer-config '{"kv_connector":"NixlConnector","kv_role":"kv_producer","kv_load_failure_policy":"fail"}' &

# Decode instance ("consumer"): reads the blocks from the prefill instance over RDMA,
# then generates. kv_load_failure_policy "fail" returns an error if the read fails;
# "recompute" prefills the prompt here instead, at the cost of stalling its decodes.
CUDA_VISIBLE_DEVICES=1 UCX_NET_DEVICES=all VLLM_NIXL_SIDE_CHANNEL_PORT=5601 \
vllm serve "$MODEL" --port 8200 --enforce-eager \
  --kv-transfer-config '{"kv_connector":"NixlConnector","kv_role":"kv_consumer","kv_load_failure_policy":"fail"}' &

# The proxy: clients talk to port 8192; it routes each request between the two instances.
python tests/v1/kv_connector/nixl_integration/toy_proxy_server.py \
  --port 8192 \
  --prefiller-hosts localhost --prefiller-ports 8100 \
  --decoder-hosts localhost --decoder-ports 8200
