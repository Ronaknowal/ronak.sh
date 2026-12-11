# Autoscaling & GPU Resource Management: programs

Python 3.12 programs for the lesson. Each `.stdout.txt` file is the exact output of the
program in the same folder. They were run with Python 3.12.8; `holt_winters_bridge.py`
also used NumPy 2.4.4 and statsmodels 0.14.6. The other programs need only the standard
library. Run each from this folder, for example `python fleet_simulation.py`.

| File | What it does |
| --- | --- |
| `capacity_rule.py` | Replica count with headroom, how long headroom lasts on a ramp, weight-loading time, start-up overhead and a spot fleet's hourly price. |
| `hpa_rule.py` | The Kubernetes HPA rule step by step: proportional recommendation, tolerance, stabilization windows and rate limits. |
| `fleet_model.py` | The three-day demand trace, an additive Holt–Winters forecaster and a minute-by-minute fleet simulation. Imported by the next three programs. |
| `fleet_simulation.py` | Reactive and forecast-led policies on the same demand and load time; writes `fleet-results.json`, every lab setting's day-3 summary. |
| `holt_winters_bridge.py` | Checks the hand-written Holt–Winters against statsmodels `ExponentialSmoothing` with the same start state and constants. |
| `trace_replay.py` | Per-minute token demand of a real hour of Azure LLM traffic and a reactive replay of it. |
| `spot_drain.py` | Which in-flight requests finish within a spot notice and which must move. |
| `vllm-hpa.yaml`, `keda-scaledobject.yaml` | The same rule as Kubernetes HPA and KEDA configuration. They need a cluster with a GPU node pool, vLLM pods and Prometheus; they were not applied to a cluster here. |

Data: `azure-llm-conversation-2023.csv` is Microsoft's Azure LLM inference trace
(conversation service); see `data-provenance.md` and `AZURE-DATA-LICENSE.txt`.

All capacities, prices, load times and the three-day demand are stated assumptions for
teaching, not measurements of a particular GPU, model or cloud price list.
