# Rate limiting programmes

Python 3.10 or later; the simulations use only the standard library. Keep all files in one folder and run each programme from that folder:

```
python token_bucket.py
python windows.py
python reserve_refund.py
python fair_queue.py
python race.py
python quota_ledger.py
```

| File | What it shows |
| --- | --- |
| `rl_common.py` | A seeded random generator (Mulberry32) and a nearest-rank percentile, imported by the simulations. The lesson's interactive drawings use the same generator in JavaScript, so they show the same numbers as these programmes. |
| `token_bucket.py` | A token bucket on a simulated clock: admitted, refused (with Retry-After) and too-large requests; GCRA making the same decisions with one stored number; a leaky bucket used as a queue. |
| `windows.py` | Fixed window, sliding log and sliding counter on three deliberate traffic patterns, and the counter's decisions checked against the exact rule on random traffic at three loads. |
| `reserve_refund.py` | An output-token bucket charged by reserving `max_tokens` and refunding, or by charging generated tokens, at two traffic levels. |
| `fair_queue.py` | Deficit round robin traced visit by visit, long-run shares, and three admission orders (first come, round robin over tenants, virtual token counter) on a batching server shared by three tenants. |
| `race.py` | Gateways sharing one bucket: read-then-write against one atomic step. |
| `quota_ledger.py` | A quota ledger settled only on success or on every exit path; reset dates under three rules; an organisation limit with and without a floor for one key. |
| `token_bucket.lua`, `redis_bucket.py` | The token bucket as an atomic Redis script and a redis-py client for it. These need a running Redis server (version 5 or later) and `pip install redis`; they have no saved output. |

Each `*.py.stdout.txt` file is the output of one run with Python 3.12.8 on Windows. The simulations are seeded or fully determined, so a rerun prints the same numbers.

`race.py` and `fair_queue.py` take a few seconds; the others finish in under a second.
