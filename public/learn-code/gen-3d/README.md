# Programs of the 3D generation lesson

Python 3.12 with NumPy, scikit-learn 1.7, PyTorch 2.6 and, for one program, diffusers 0.35, on a CPU.
Nothing is downloaded. Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does | Writes |
| --- | --- | --- |
| `one_ray.py` | one pixel as a sum along a ray, and its derivatives | |
| `sds_step.py` | one score distillation step on a one-number scene, checked against a KL divergence | |
| `lamp_landscape.py` | where score distillation stops, for several noise ranges and guidance scales | |
| `digit_distillation.py` | sampling, SDS and VSD on 8 x 8 digits with a trained network | `digits.json` |
| `judge_checks.py` | the two judges on held-out pictures that were made too contrasty or too soft | |
| `plane_particles.py` | sampling, SDS and VSD groups in the plane with an exact critic | `plane.json` |
| `head_scene.py` | voxel scenes and the differentiable renderer (imported, not run) | |
| `head_critic.py` | the exact critic of 2D pictures, and the distillation loop (imported, not run) | |
| `head_distillation.py` | a 3D head from a 2D critic: camera knowledge, guidance, noise steps | `heads.json` |
| `front_share.py` | the critic without directions, with different shares of front pictures | |
| `painted_board.py` | a head and a flat board with the same front view | `board.json` |
| `library_loss.py` | the update written as a loss, with the diffusers noise scheduler | |
| `annealed_lamp.py` | solution of practice 4 | |

`ddpm_core.py`, `ddim_core.py`, `cfg_core.py` and `mixture_2d.py` come unchanged from the lessons on
DDPM, DDIM and classifier-free guidance and are imported by the programs above.

`head_distillation.py` and `digit_distillation.py` are the long ones: allow 15 to 40 minutes each.
Times depend on the machine, and the last printed digit can depend on the library versions.
