# Super-resolution and restoration: programs

Run every program from this folder with Python 3.12 and keep the files together: they import one another.

| File | What it does | Time |
| --- | --- | --- |
| `damage.py` | one row through blur, shrinking and noise; two pictures behind one pixel | seconds |
| `digit_world.py` | exact chances for 90 digit pictures; average, fair draw and likeliest picture | seconds |
| `fair_baseline.py` | SSIM by hand; five faults with equal squared error; cubic enlargement under eight conditions; writes `faults.png` | under a minute |
| `learned_layer.py` | an upscaler fitted by least squares, tested on photographs it has not seen; tiles; writes `enlarged.png` | under a minute |
| `small_network.py` | adds hidden layers to the learned layer. `--table` compares the saved scores; `--rescore` computes them again from the saved weights; `--watch` shows hidden maps switching off; `--seed 0` trains again | these three about a minute each; training about 5 minutes per seed on a graphics card |
| `wrong_blur.py` | undoes a blur with the wrong width; writes `wrong-blur.png` and `clock.png` | seconds |
| `one_denoiser.py` | an exact denoiser, forced to match the input under three step rules; writes `draws.png` | about a minute |

`digit_world.py` is used by `damage.py` and `one_denoiser.py`; `fair_baseline.py` by `learned_layer.py`, `small_network.py` and `wrong_blur.py`; `learned_layer.py` by `small_network.py`.

Scores of every photograph from three trainings each: `network-clean-*.json` with ReLU, where some hidden layers switched off;
`network-leaky-*.json` with a slope of 0.1 below zero; `network-linear-*.json` for the linear part trained alone, on a processor.
`network-leaky-*.npz` holds the weights of the 15 trained networks with that slope. No weights were kept from the ReLU networks.

Packages used: NumPy 2.4, Pillow 10.2, OpenCV 5.0 (`opencv-python`), scikit-image 0.25, scikit-learn, SciPy and PyTorch 2.6.
Only training `small_network.py` in reasonable time needs a graphics card. Each `*.stdout.txt` file holds the complete output of one run; for `small_network.py`, of the four commands named in it.
