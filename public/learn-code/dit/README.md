# Programs of the DiT lesson

Every program runs on a laptop CPU and needs no download. Run them from this folder. The first
three need nothing else. `dit_vs_conv.py` and `conditioning.py` read the trained networks that
`train_runs.py` leaves in a folder `runs/`, which it creates.

| File | What it does | Needs |
| --- | --- | --- |
| `dit_core.py` | Patchify and unpatchify, position codes, the four conditioning blocks, the whole DiT, its multiply-add count, and the list of networks the experiments compare. | PyTorch, `ldm_core.py` |
| `ldm_core.py`, `ddpm_core.py` | The files of the latent diffusion and DDPM lessons, byte for byte: digits split, convolutional network, training, sampling, Fréchet distance. | NumPy, SciPy, PyTorch, scikit-learn |
| `patch_count.py` | A 4 × 4 grid cut into tokens and put back, and the cost of the lesson's and the paper's networks. | as above |
| `identity_block.py` | The hand example of a gated block, and the gradients of the first four training steps. | as above |
| `diffusers_bridge.py` | The same parts in PyTorch and Hugging Face diffusers, without published weights. | as above, and diffusers |
| `pick_rate.py` | Chooses a learning rate for each kind of network on the validation images. | as above |
| `train_runs.py` | Trains eight networks with three seeds each into `runs/` (about 75 MB). | as above |
| `measure.py` | Loads a trained network, samples from it and scores it. | `runs/` |
| `dit_vs_conv.py` | Compares transformers at three patch sizes with the convolutional network. Writes `dit-vs-conv.json`. | `runs/` |
| `conditioning.py` | Compares the four blocks, and a network without position codes. Writes `conditioning.json`. | `runs/` |

`dit_p2.pt` (1.3 MB) is a ready-trained network, so that you can sample from one without running
`train_runs.py`. No program in this folder reads it. It holds the adaLN-Zero transformer with patch side 2 after 4,000
steps with the first seed (averaged weights). Load it with
`net = dit_core.build("adaln_zero"); net.load_state_dict(torch.load("dit_p2.pt"))`.

The `*.py.stdout.txt` files are the outputs shown in the lesson, from Python 3.12.8, NumPy 2.4.4,
SciPy 1.16.2, PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and diffusers 0.35.2. Every program
sets its seeds before it builds a network. Other versions, thread counts or machines can change
the last digits of a trained result.

`data-provenance.md` describes the data and what these results cannot show.
