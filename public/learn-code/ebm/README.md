# Programs of the energy-based models lesson

Python 3.12 with NumPy, scikit-learn 1.7 and PyTorch 2.6, on a CPU. Nothing is downloaded.
Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does | Writes |
| --- | --- | --- |
| `strip_energy.py` | eight strips of three pixels: probabilities, the two gradient terms, learning J | |
| `bars_rbm.py` | an RBM on bars and stripes: exact loss under seven training rules, five seeds | `bars_rbm.json` |
| `nce_by_regression.py` | noise-contrastive estimation as a logistic regression, and the choice of noise | |
| `ebm_common.py` | the crescents, the energy network, the sampler and the grid (imported, not run) | |
| `train_plane.py` | the same energy network trained by eight rules, five seeds each | `plane_energies.json` |
| `narrow_gap.py` | score matching and denoising again, with the crescents closer together | |
| `digits_joint_energy.py` | a digit classifier with and without an energy loss, three seeds | `digit_chains.json` |
| `compose_energies.py` | adding, mixing and subtracting energies; blurring a product | |
| `far_start.py` | solution of practice 3(d) | |
| `missing_noise.py` | solution of practice 4 | |

`train_plane.py` and `digits_joint_energy.py` are the long ones: allow tens of minutes each. `narrow_gap.py` takes several minutes.
Times depend on the machine.
