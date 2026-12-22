# Programmes of the image and video editing lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder.
`base_model.py` comes first: it trains the base model and writes `base.pt`, which all the others
except `two_pixels.py` and `diffusers_bridge.py` read. `instruct.py` must run before `video.py`.

| File | What it does | Needs |
| --- | --- | --- |
| `ddpm_core.py` | The DDPM lesson's file, byte for byte: noise schedule and step features. | NumPy, PyTorch |
| `edit_core.py` | Scenes of two digits, prompts, the noise predictor with cross-attention, DDIM steps in both directions, the digit reader and the edit scores. | NumPy, SciPy, PyTorch, scikit-learn |
| `base_model.py` | Trains the prompt-to-scene base model and measures the baselines. Writes `base.pt`, `base.json`. | as above |
| `two_pixels.py` | Filling one of two correlated pixels by replacement, with and without resampling, exactly and by simulation. | NumPy |
| `sdedit.py` | Partial noising at 11 strengths, from the source and from a rough paste. Repeated at guidance scale 1. Writes `sdedit.json`. | as `edit_core.py` |
| `inpaint.py` | Filling half a digit: cut and paste, replacement, resampling, and a model trained with a mask. Writes `inpaint.json`, `inpaint.pt`. | as above |
| `invert.py` | DDIM inversion, rebuilding with guidance, null-text tuning, the old prompt in place of the empty one, editing from inverted noise. Writes `invert.json`. | as above |
| `prompt_to_prompt.py` | Two runs that share attention maps, on generated and on inverted real scenes, and a mask read from the maps. Writes `p2p.json`. | as above |
| `instruct.py` | Makes before-and-after pairs, filters them, trains an instruction editor, sweeps its two scales. Writes `instruct.json`, `pairs.pt`, `instruct.pt`, `instruct_clean.pt`. | as above |
| `video.py` | Edits clips of five frames in five ways, measures flicker, and tests why moved digits are misread. Writes `video.json`. | as above |
| `diffusers_bridge.py` | The same rules in diffusers' schedulers and pipelines, without model weights. | PyTorch, diffusers |

The `*.py.stdout.txt` files are the outputs of the runs behind the lesson. Those runs used
Python 3.12, PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and diffusers 0.35.2, with one to four PyTorch
threads per programme. Initial weights, batches and noise are seeded; other versions or machines
can differ in the last digits. The `.pt` files are not included here: the programmes write them.
If `inpaint.pt`, `pairs.pt`, `instruct.pt` or `instruct_clean.pt` already exists, the programme
loads it instead of making it again; delete the file to start afresh.

`data-provenance.md` describes the data and what these results cannot show.
