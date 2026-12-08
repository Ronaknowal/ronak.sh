# Saved decoding outputs

count/ and native/ contain the fixed runs, their configurations and a SHA-256 file for each output. counts.json is the count model, fitted once; probes.json contains the separately declared native checks. No pretrained weights are included. observations.json is the complete 168-row analysis. score-precision.json qualifies native FP32 log-score versus float64 display rounding using saved values only.

From the archive root, run `python analyze_outputs.py --count evidence/count --native evidence/native --output observations.json`. This performs no fitting or generation. To run a different experiment, follow the main README.
