# DAPO program bundle

| File | Purpose |
|---|---|
| dapo_math.py | Sample-SD advantages, soft length reward, masks, asymmetric/dual clipping and token/response reductions. |
| dapo_collect.py | Bounded whole-group collection with stable IDs and explicit filled/exhausted outcomes. |
| dapo_checks.py | Constructed tensor/gradient/parser/collector/library-helper checks. |
| train_dapo.py | Complete planned scratch objective/collector study around the reused causal language model. |
| trl_dapo.py | Actual ordinary TRL DAPO-style objective, constructed parity and two native updates, without dynamic refill. |
| report_dapo.py | All six scratch observations and separate native route; no winner selection or training. |
| online_preferences.py | Exact GRPO prerequisite model loading, full-support generation and parameter comparison. |
| group_losses.py | Exact GRPO prerequisite causal token scoring and shared mechanisms. |
| sft_data.py | Exact SFT prerequisite Poem Sentiment selection and prompt/target encoding. |
| sft_evaluate.py | Exact SFT prerequisite conditional NLL and separate greedy/constrained classification. |
| scientific_journal.py | Exact RLVR helper for durable events, fresh output guards and coherent private state. |
| data/*.tsv | Unmodified Poem Sentiment records; source revision and licence are in provenance.json and README.md. |
| provenance.json | Sources of the copied helper programs, the dataset and the initial adapted model. |
| requirements.txt | Pinned local Python dependencies. |
| README.md | Setup, checkpoint acquisition/reuse, commands, budgets and interpretation limits. |

Observed outputs are separate from these complete programs. Private training
weights, optimizer states, package caches and temporary files do not belong in
the downloadable public archive. Scientific commands require fresh destinations;
do not run them again merely to improve a displayed result.
