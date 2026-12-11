# Saved decoding outputs

count/ and native/ contain the fixed runs, their configurations and a SHA-256 file for each output. counts.json is the count model, fitted once; probes.json contains the separately declared native checks. No pretrained weights are included. observations.json is the complete 168-row analysis. score-precision.json qualifies native FP32 log-score versus float64 display rounding using saved values only.

From the archive root, run `python analyze_outputs.py --count evidence/count --native evidence/native --output observations.json`. This performs no fitting or generation. To run a different experiment, follow the main README.

`count/inputs.json` and `native/inputs.json` are the input lists each run wrote when it started: the programs and data files with the hashes they had at that time. Some files here have changed since then. `sampling.py` has a later code change; `analyze_outputs.py`, `scratch_study.py` and `data/alice-provenance.json` have wording changes only; and `practice_answers.py`, which both lists name, is not part of this download. Their hashes in the two lists therefore do not match the files here. Running the current `scratch_study.py` reproduces every saved count output except the wall-clock times (`wall_seconds`, and the per-file hashes in `complete.json` that include them). The native run has not been repeated with the current files.
