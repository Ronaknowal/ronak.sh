# Files and their roles

| File | Use |
|---|---|
| [verifier_contracts.py](/learn/examples/rlvr/verifier_contracts.py) | Numeric spans, restricted arithmetic AST and small formal proof checker. |
| [math_verify_bridge.py](/learn/examples/rlvr/math_verify_bridge.py) | Math-Verify and TRL accuracy-reward contracts on the same raw cases. |
| [group_gradients.py](/learn/examples/rlvr/group_gradients.py) | Finite objective, enumerated group gradients, signed clipping, KL routes and finite task scheduler. |
| [reward_noise.py](/learn/examples/rlvr/reward_noise.py) | Class-conditional error channel, known-rate correction and correlated-test masks. |
| [tiny_causal_rlvr.py](/learn/examples/rlvr/tiny_causal_rlvr.py) | Complete custom causal warm-up, sampling, scoring, updates and evaluations. |
| [hf_eval_math.py](/learn/examples/rlvr/hf_eval_math.py) | Greedy Flan-T5-small predictions from the local cache on the 12 untouched tasks. |
| [trl_bridge.py](/learn/examples/rlvr/trl_bridge.py) | One native GRPO step, explicit loss and gradient comparisons, the update-equality check, each step's own AdamW arithmetic and the constructed ±1 coefficient comparison. |
| [adamw_step_audit.py](/learn/examples/rlvr/adamw_step_audit.py) | First-step AdamW arithmetic from saved moments, with any inferred gradient labelled as inferred, and exact token/mask row matching. |
| [evaluate_rollouts.py](/learn/examples/rlvr/evaluate_rollouts.py) | Run histories, metrics, work counts and pass@k edge cases. |
| [run_all.py](/learn/examples/rlvr/run_all.py) | Staged workflow that reuses a stage only when its sources and inputs still match. |
| [rlvr_data.py](/learn/examples/rlvr/rlvr_data.py) | Fixed byte vocabulary, offline inputs, causal mask packing, hashing and the usual fast-tokenizer bridge. |
| [causal_backbone.py](/learn/examples/rlvr/causal_backbone.py) | TinyLM attention, block and model classes from the Causal Language Modeling lesson. |
| [scientific_journal.py](/learn/examples/rlvr/scientific_journal.py) | Append-only event log, fresh-destination guard and coherent private state checkpoints. |
| [backbone-provenance.json](/learn/examples/rlvr/backbone-provenance.json) | Source hash of the causal classes and their class-by-class equality. |
| [records.json](/learn/examples/rlvr/records.json) | All 24 train and 12 test questions with reference solutions and numeric labels. |
| [provenance.json](/learn/examples/rlvr/provenance.json) | Official dataset revision, selection rule and source bytes. |
| [GSM8K-LICENSE.txt](/learn/examples/rlvr/GSM8K-LICENSE.txt) | The dataset's complete MIT notice. |
| [protocol.json](/learn/examples/rlvr/protocol.json) | Architecture, seeds, fixed budgets and exact native settings, fixed before the run. |
| [study-protocol.md](/learn/examples/rlvr/study-protocol.md) | The protocol in prose: denominators and failure handling. |
| [requirements.txt](/learn/examples/rlvr/requirements.txt) | Pinned package versions. |
| [README.md](/learn/examples/rlvr/README.md) | Setup and commands. |

The `observations` directory, when produced, holds complete JSON results with
each stage's source, status, stdout and stderr. Private weight checkpoints
belong in the separately chosen work directory.

[Download all programs and offline inputs](/learn/examples/rlvr/rlvr-programs.zip).

[Download the complete saved outputs](/learn/examples/rlvr/rlvr-observations.zip).
They include every unsuccessful sampled response and the native stage's failed
status; the native ±1 coefficient comparison is a separate result and does not
change that status. Its `report.json` covers only the metrics stage. Private
weight checkpoints are not part of either download.
