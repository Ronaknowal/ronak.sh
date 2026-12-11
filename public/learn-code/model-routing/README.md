# Model routing programmes

Python 3.10 or later. Keep all files in one folder and run each programme from that folder. Run `make_workload.py` first only if `workload.csv` is missing; it writes the same table every time.

```
python make_workload.py
python features.py
python learned_router.py
python router_sklearn.py
python cascade.py
python champion_challenger.py
python adapter_memory.py
```

| File | What it shows |
| --- | --- |
| `make_workload.py` | Builds `workload.csv`, a synthetic evaluation table: 1,200 requests, each answered by a small and a large model and graded right or wrong. |
| `workload.csv` | The table. The first 600 rows are for fitting routers, the last 600 for measuring them. |
| `routing_data.py` | Loads the table and scores a routing decision or a cascade on it (quality, cost, latency). The other programmes import it. |
| `features.py` | Turns a prompt into four router features and applies three routing rules. |
| `learned_router.py` | Logistic regression written from scratch, used as a router; compared with the rules and with always using one model. |
| `router_sklearn.py` | The same router with scikit-learn, checked against the from-scratch one. Needs NumPy and scikit-learn. |
| `cascade.py` | Prices one request on two models, finds the cascade's break-even, and sweeps its threshold. |
| `champion_challenger.py` | Assigning experiment traffic per turn versus per conversation, then a UCB1 bandit between two models. |
| `adapter_memory.py` | Memory of full model copies versus LoRA adapters on one base model. |
| `configs/litellm-router.yaml` | A LiteLLM proxy configuration with a rule-based tier router and a fallback. Written from LiteLLM's documentation and not run; check it with your LiteLLM version. |
| `configs/vllm-multi-lora.sh` | Serving several LoRA adapters on one vLLM server. Written from vLLM's documentation and not run. |

Each `*.py.stdout.txt` file is the output of one run with Python 3.12.8 on Windows; `router_sklearn.py` used NumPy 2.4.4 and scikit-learn 1.7.2. Every programme is deterministic, so a rerun prints the same numbers (the last digits of `router_sklearn.py`'s library coefficients may differ with other library versions).

`learned_router.py` and `router_sklearn.py` take about ten seconds, because the from-scratch fit is plain Python; the others finish in about a second.
