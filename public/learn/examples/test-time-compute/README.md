# Test-time compute programs

Python 3.12 or later is enough for the standard-library mechanisms. The saved model experiment used Python 3.12 with the pinned requirements, CPU float32 and two Torch threads. No model weights are included. No hosted API call was made.

Create an environment and run the finite mechanisms:

```sh
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python selection.py
python probability.py
python decision_risk.py
python budgeting.py
python allocation.py
python budget_controller.py
python revision.py
python search_budget.py --prm-dir prerequisite
python verify_finite.py --output my-finite-checks.json
python provider_contracts.py
```

The two files under `prerequisite/` are copies of the PRM lesson's complete finite search implementation and its score contracts. `search_budget.py` runs their finite beam and UCT routines without fitting or neural generation. Its independently rooted scoring policies are not a DVTS model replication. The other default examples are constructed for teaching; their arithmetic is not a model benchmark.

`selection.py` keeps gold out of its input, parses exact finite numeric answers and implements stable ties and abstention. `probability.py` derives opportunity and exact small categorical plurality, and provides the pass@k estimator. `decision_risk.py` works on an explicit action-by-reference loss matrix. `allocation.py` solves a constructed validation-budget table with exact fractions and also provides an independent exhaustive check. `budgeting.py` separates total work, ideal waiting time and amortization. `revision.py` and `budget_controller.py` step through constructed traces and controller states, not a trained neural reasoner.

`data/selected.json` contains the first 12 GSM8K test records from the pinned upstream revision named in `data/source.json`. The GSM8K MIT licence is included. `prepare_data.py` can download and verify the same data into a fresh directory; it refuses to overwrite an existing one. The study has 300 outputs: 12 greedy and 288 sampled, with no training or outcome-guided tuning. The saved journal, its completion hash and `summary.json` can be analysed without a model:

```sh
python evaluate.py --data data --observations observations --output my-reanalysis.json
```

`observations/` holds the generation journal (`generations.jsonl`), the run settings (`protocol.json`) and the journal's hash and output count (`complete.json`). `summary.json` is the evaluation output for that journal. To run the experiment yourself, download the exact checkpoint and choose a fresh output directory:

```sh
hf download google/flan-t5-small --revision 0fc9ddf78a1e988dac52e2dac162b0ede4fd74ab --cache-dir flan-t5-cache
python sample_hf.py --cache flan-t5-cache --data data --output my-observations
python evaluate.py --data data --observations my-observations --output my-summary.json
```

The source length cap is checked before any truncation. Generated work excludes the decoder-start position and post-EOS padding, and includes EOS plus any PAD actually emitted before termination. Every output is kept, including wrong and malformed strings. Sampling uses temperature 0.8, top-p 0.95 and top-k 0 (disabled); N1, N4 and N8 select from prefixes of the same eight candidates per question and seed. Sampled accuracy did not improve with more candidates in this small study. CPU timings are local observations; this is not a full benchmark, a chain-of-thought self-consistency reproduction, or a parallel serving test.

`provider_budget.py` builds provider-specific request JSON and sends it over ordinary HTTPS. By default it prints the request without sending it. A supported model that you choose and an explicit `--send` issue a billable call using the named environment key. `provider_contracts.py` intercepts HTTP and checks the client against constructed responses, so it needs no key and sends no requests. No secret or model weights belong in this bundle.
