# Request routing programmes

Python 3.10 or later; only the standard library. Keep all files in one folder and run each programme from that folder:

```
python routing_basics.py
python choices_sim.py
python hash_ring.py
python ketama_bridge.py
python routing_sim.py
```

| File | What it shows |
| --- | --- |
| `routing_common.py` | A seeded random generator (Mulberry32), a 32-bit hash (FNV-1a with a mixing step) and a nearest-rank percentile. The lesson's interactive drawings use the same recipes in JavaScript, so they show the same numbers as these programmes. |
| `routing_basics.py` | The waiting cost of a long/short request mix, counting requests versus adding up work, and the attempts that retries add. |
| `choices_sim.py` | The supermarket model: random assignment, two random choices and join-the-shortest-queue, compared with the large-system formula. |
| `hash_ring.py` | Modulo hashing versus a consistent-hash ring with virtual nodes, and bounded loads. |
| `ketama_bridge.py` | The same kind of ring built with `hashlib` and `bisect`: MD5 digests, 160 points per instance. |
| `routing_sim.py` | Four model instances with prefix caches under five routing policies. |
| `configs/` | NGINX, HAProxy and Envoy configuration fragments for prefix-key hashing. They were written from each product's documentation and not run; validate them with `nginx -t`, `haproxy -c -f` or `envoy --mode validate` before use. |

Each `*.py.stdout.txt` file is the output of one run with Python 3.12.8 on Windows. The simulations are seeded, so a rerun prints the same numbers.

`choices_sim.py` takes about 3 seconds; the others finish in about a second.
