# Programs of the normalizing flows lesson

Python 3.12 with NumPy, SciPy, scikit-learn and PyTorch 2.6, on a CPU. Nothing is downloaded.
Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.
Times are from a busy machine and will differ on yours.

| Program | What it does | Writes |
| --- | --- | --- |
| `change_of_variables.py` | the density formula on an interval, a matrix and a chain of maps | |
| `coupling_layer.py` | a coupling layer in NumPy: forward, inverse, Jacobian | |
| `flow_common.py` | shared layers, the digits and dequantisation (imported, not run) | |
| `train_plane.py` | RealNVP on two crescents, with three numerical checks | `plane_flow.json` |
| `two_pieces.py` | why one connected cloud cannot become two pieces | `two_pieces.json` |
| `train_digits.py FOLDER` | six models of the digits, in bits per pixel (exact densities, and bounds for the VAEs); weights go to FOLDER |  |
| `use_digits.py FOLDER` | checks, samples and scores of images that are not digits | `digit_pictures.json` |
| `unseen_digit.py` | does a flow notice a digit it was never shown? (33 flows, three at a time) |  |
| `glow_step.py` | actnorm, 1 × 1 convolution, squeeze and split | |
| `autoregressive_direction.py` | one pass one way, 64 passes the other | |
| `continuous_crescents.py` | a continuous flow trained by exact likelihood | |
| `continuous_flow.py` | the trace integral against a determinant, and random probes | |
| `library_flow.py` | the same with `torch.distributions` (needs `plane_flow.json`) | |
| `additive_flow.py` | solution of practice 4 | |

`train_digits.py` and `unseen_digit.py` are the long ones: allow tens of minutes each.
