# Disaggregated prefill and decode programmes

Python 3.10 or later; only the standard library. Keep all files in one folder and run each programme from that folder:

```
python phase_costs.py
python disagg_sim.py
python prefix_placement.py
python kv_lease.py
```

| File | What it shows |
| --- | --- |
| `dg_common.py` | The cost model: Llama 3 70B's shape, a replica of four H100 GPUs, FLOPs and bytes of a prefill or a decode step, iteration time as a roofline bound, KV cache size and layer-by-layer transfer. Also a seeded random generator (Mulberry32) and a nearest-rank percentile. The lesson's drawings and labs run the same functions in JavaScript, so they show the same numbers as these programmes. |
| `phase_costs.py` | Parameters and cache size, the matrix-product and attention shares of prefill, arithmetic intensity against the ridge point, decode step time against batch size, and transfer times over four links. |
| `disagg_sim.py` | Eight replicas serving one seeded trace three ways: co-located, co-located with chunked prefill, and disaggregated with a chosen number of prefill replicas and link speed. |
| `prefix_placement.py` | Choosing a decode replica that already holds a prompt's first blocks, and the cache bytes that saves. |
| `kv_lease.py` | A lease on a request's cache blocks while they wait to be read, renewed by heartbeats from the decode replica that has queued the request: normal hand-off, a long queue, a crash, and a late read. |
| `vllm_nixl_launch.sh` | Starting a vLLM prefill instance, a decode instance and the routing proxy with the NIXL connector. Written from vLLM's documentation and not run: it needs GPUs, vLLM with NIXL, and a clone of the vLLM repository. |

Each `*.py.stdout.txt` file is the output of one run with Python 3.12.8 on Windows. Everything is seeded or deterministic, so a rerun prints the same numbers. `disagg_sim.py` takes about 20 seconds; the others finish in a few seconds.
