# Programmes of the controllable generation lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder.
`base_model.py` comes first: it trains the base model and writes `base.pt`, which all the others
except `diffusers_bridge.py` read. The rest run in any order.

| File | What it does | Needs |
| --- | --- | --- |
| `ddpm_core.py`, `ldm_core.py` | The DDPM and latent diffusion lessons' files, byte for byte: schedule, digits split, cross-attention layer, digit readers and Fréchet distance. | NumPy, SciPy, PyTorch, scikit-learn |
| `control_core.py` | Stroke maps and their overlap, the base U-Net, the ControlNet branch, the adapter, training and guided sampling. | as above |
| `base_model.py` | Trains the text-to-digit base model and measures what a prompt alone gives. Writes `base.pt`. | as above |
| `condition.py` | Five held-out fours, their maps and prompt-only samples. Writes `condition.json`. | as above |
| `zero_conv.py` | The one-number branch with automatic differentiation, then the gradients in the real branch. | as above |
| `compare.py` | Five ways to add the map from 200 pairs of five digits, three seeds each. Writes `compare.json`. | as above |
| `strength.py` | Strength against guidance, agreeing and contradicting prompts, one-sided guidance, control timing. Writes `strength.json`, `control.pt` and `adapter.pt`. | as above |
| `image_prompt.py` | A small IP-Adapter, and image tokens in the text softmax for comparison. Writes `image_prompt.json`. | as above |
| `combine.py` | Two ControlNets for half maps, trained apart and added. Writes `combine.json`. | as above |
| `diffusers_bridge.py` | diffusers' ControlNet, multi-ControlNet and T2I-Adapter classes with random weights, and the parameter counts of the Stable Diffusion v1.5 shapes. | PyTorch, diffusers |

The `*.py.stdout.txt` files are the outputs of the runs behind the lesson. Those runs used
Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and
diffusers 0.35.2, with one PyTorch thread per programme. Initial weights, batches and noise are
seeded; other versions or machines can differ in the last digits. The `.pt` files are not included
here: the programmes write them. On a busy laptop the training programmes took between about
15 minutes and 100 minutes (`compare.py`).

`data-provenance.md` describes the data and what these results cannot show.
