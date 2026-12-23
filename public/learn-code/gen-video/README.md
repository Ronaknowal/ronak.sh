# Programmes of the video generation lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder.
`train_clips.py` comes before `compare.py` and `rollout.py`, which read the networks it saves.

| File | What it does | Needs |
| --- | --- | --- |
| `token_count.py` | Latent shapes, tokens and the cost of one transformer block, for one clip by hand and for published compression factors. | Python |
| `causal_conv.py` | Three causal convolutions along time: which frame reaches which latent frame, encoding in pieces, and the same layer in PyTorch. | PyTorch |
| `attention_types.py` | Four rules for who reads whom in a clip, and how far a token reaches after several blocks. | PyTorch |
| `clip_core.py` | The clips, the flow-matching transformer with its attention plans, training, sampling and the motion measures. | NumPy, PyTorch, scikit-learn |
| `judges.py` | Two small readers, one for the digit in a frame and one for the motion of a clip, and the Fréchet distance in their features. Writes `judges.pt` when asked for the readers the first time. | as above |
| `clip_metrics.py` | Scores damaged copies of real clips. Writes `clip-metrics.json`. | as above |
| `train_clips.py` | Trains six kinds of network with three seeds each and the same number of multiply-adds. Writes `runs/`. | as above |
| `compare.py` | Clips from the networks next to real held-out clips. Writes `compare.json`. | as above, `runs/` |
| `rollout.py` | Makes clips of 204 frames, four frames at a time. Writes `rollout.json`. | as above, `runs/` |
| `diffusers_bridge.py` | The published Wan autoencoder and transformer as diffusers builds them, without weights. | PyTorch, diffusers |

The `*.py.stdout.txt` files are the outputs of the runs behind the lesson. Those runs used
Python 3.12, PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and diffusers 0.35.2. The networks were trained
with one PyTorch thread each. Initial weights, batches and noise are seeded; other versions, machines
or thread counts can differ in the last digits. The `.pt` files are not included here: the programmes write
them. If one already exists, it is loaded instead of made again; delete it to start afresh.

`data-provenance.md` describes the data and what these results cannot show.
