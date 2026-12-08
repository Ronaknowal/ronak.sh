# Decoding programs

These programs separate a model's conditional probabilities, the decoder's decisions and the evaluation of the resulting text. The small count model is built completely from public-domain text. The native path uses the Pythia-14M weights as downloaded, through ordinary Transformers generation. No neural training is performed.

Use Python 3.12 in an isolated environment. From this directory:

```sh
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python sampling.py
python filters.py
python history_and_stops.py
python beam_search.py
python native_generation.py --stage operators --output finite-native
```

`sampling.py` allocates probability intervals and implements the feedback loop. `filters.py` keeps score rows in token-ID order while changing their support. `history_and_stops.py` shows history-dependent operations and stop-string overhang. `beam_search.py` exposes alive/finished/capped paths and an exhaustive finite oracle. Their default numbers are constructed examples.

The real data are in `data/`; `alice-provenance.json` gives their source and hashes. `corpus_model.py` shows the count fit explicitly; the study driver fits once and reloads its saved counts without a second fit. Run the bounded count study:

```sh
python scratch_study.py --output study-count
```

Download the model checkpoint once, using the exact revision:

```sh
hf download EleutherAI/pythia-14m --revision cf967c0a9a04383db6f7b1108d86b2962634b4ac --local-dir pythia-14m
python native_generation.py --model pythia-14m --output study-native --stage probes
python native_generation.py --model pythia-14m --output study-native --stage study
python analyze_outputs.py --count study-count --native study-native --output observations.json
```

The native code loads local files only after that download. The small pretrained model may generate poor text. Inspect its exact outputs and the saved output files; do not treat low likelihood, high diversity or fewer repeats as proof of usefulness. The fixed Alice prefixes may have appeared in pretraining.

Each model has 84 predetermined outputs: four prompts, three deterministic configurations, and six sampling configurations at three seeds. The maximum continuation is 32 tokens; EOS can finish earlier. Sampled NumPy and Torch streams need not choose the same token. The finite native probes compare actual probability contracts and source-specific beam ancestry, and separately check same-stack seed repeatability and model reload. Greedy has a deterministic local decision distribution; beam is sequence search and has no local categorical q.

The two beam implementations have explicitly different EOS admission conventions. The scratch program admits every EOS child into a finished pool. Native beam admits leading-ranked completed candidates and exposes its own ancestry. Both show generated-length and stopping rules. Do not interpret their different outputs as automatic bugs or as a benchmark ranking.

Each run checks that its source, data and configuration match the output directory, and writes a SHA-256 file as soon as each output completes. A `.started` marker without a completed output stops the run instead of silently repeating a failed operation. Changing source under an existing output directory is an error; for a different experiment, choose another output directory and state the changed protocol. Keep the partial results of an interrupted run before continuing it. To re-tabulate or redraw the saved results, run `analyze_outputs.py` on `evidence/` rather than generating text again.

The source programs are the complete instructional route. `analyze_outputs.py` performs no generation. Empty and one-token continuations have no defined bigram diversity; the report keeps these as null rather than assigning a convenient score.
