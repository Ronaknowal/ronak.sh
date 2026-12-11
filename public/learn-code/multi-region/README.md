# Multi-region programmes

Python 3.10 or later; every programme uses only the standard library. Keep all files in one folder and run each programme from that folder:

```
python latency_floor.py
python route53_records.py
python failover_sim.py
python capacity.py
python residency_router.py
python egress.py
```

| File | What it shows |
| --- | --- |
| `mr_common.py` | The four serving regions and one extra user site, measured round trips between them, the great-circle distance and the fibre floor, and a seeded random generator (Mulberry32). Imported by the other programmes. The lesson's interactive drawings use the same data and generator in JavaScript. |
| `latency_floor.py` | The fibre floor against measured round trips for seven pairs of places, then time to first token on a fresh direct connection, through a nearby edge and on an open connection. |
| `route53_records.py` | Four latency records with health checks written as an Amazon Route 53 change batch. It prints the request body; sending it needs an AWS account, a hosted zone, real health check IDs and `pip install boto3`. |
| `failover_sim.py` | Clients whose cached DNS answers point at a failed region, recovering behind GeoDNS and behind an anycast front door; the simulated mean compared with D + TTL/2. |
| `capacity.py` | Downtime per year with independent and correlated regional failures; load on surviving regions; failover between unequal regions when EU traffic may only use EU regions. |
| `residency_router.py` | A router that applies a tenant's allowed jurisdictions first, then health, capacity and distance, and refuses with a reason when no allowed region can serve. |
| `egress.py` | The size of one streamed event, the transfer cost of streamed answers, a KV cache moved between regions against recomputing it, and copying model weights to every region. |

Each `*.py.stdout.txt` file is the output of one run with Python 3.12.8 on Windows. Every programme is deterministic, so a rerun prints the same numbers. All of them finish in under a second.
