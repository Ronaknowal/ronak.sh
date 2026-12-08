# Complete RLHF teaching programs

Use Python 3.12 in a virtual environment. Install requirements.txt there:

    python -m venv .venv

Activate that environment using your shell's usual command (.venv\Scripts\Activate.ps1 on PowerShell or source .venv/bin/activate on a POSIX shell), then:

    python -m pip install -r requirements.txt
    python -B preference_records.py
    python -B rlhf_study.py --output my-results --workdir trainer-output

The lesson's results came from CPU Torch 2.14.0+cpu, Python 3.12.14 and the listed library versions. A CPU wheel can be installed from PyTorch's official CPU index when appropriate for your platform. The miniature uses two Torch threads. No pretrained weights or network dataset download is needed after installation. Use a standard virtual environment/site-packages layout: datasets fingerprinting through dill can misclassify modules in arbitrary pip --target folders.

Keep all nine Python files together. Eight are complete teaching programs; causal_backbone.py contains the model classes from the Causal Language Modeling lesson, byte for byte, and backbone-provenance.json identifies their source. records.json contains the exact released comparison text, source row IDs, split groups and source hashes; HH-LICENSE.txt is the dataset license. study-protocol.md lists every setting the programs use.

rlhf_study.py runs each selected stage once and writes its output plus a small JSON file with the code and data hashes and package versions. The --stage argument accepts pairwise, categorical, credit, token_ppo, transformers or reward_trainer. If an output already exists, the driver checks it against those hashes and keeps it instead of running again. If you change a program, its dependencies or the records, start a new output folder: that is a new experiment. A failed run writes a failure file; it is never reported as a successful measurement.

- preference_records.py: reproduce or audit source extraction and prompt-family splits.
- pairwise_reward.py: analytic/Torch reward-head checks and a real-data linear/length baseline.
- policy_gradient.py: exact and sampled categorical gradients, baselines and a shared-parameter clipping example.
- token_credit.py: shifted targets, role-based masks, terminal rewards, GAE and normalization.
- token_ppo.py: actual autoregressive SFT, reward fitting and twenty token-PPO rounds.
- transformers_bridge.py: native GPT2 objective/interface parity and one actor/value update.
- reward_trainer.py: current TRL reward training on the fixed real comparison subset.
- rlhf_study.py: runs the stages and checks saved results against their code and data hashes.

The constructed token experiment and the real human-comparison study answer different questions. Their complete generated strings, including malformed or incorrect outputs, are meaningful results. Changing seeds or budgets makes a new experiment; keep its numbers separate from the lesson's results.
