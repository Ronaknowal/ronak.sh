# GAN variants: runnable programmes

Python 3.12 with NumPy, SciPy, scikit-learn and PyTorch (the CPU build is enough). Put all files
in one folder and run each programme from that folder, for example `python earth_mover.py`.
Nothing is downloaded: the visits are in `visits.json` and the digits ship with scikit-learn.
Each `*.stdout.txt` file is the output of a run with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2,
scikit-learn 1.7.2 and PyTorch 2.6.0 on Windows, on a laptop CPU. The training programmes fix
their seeds and use one CPU thread; on other machines or library versions their numbers can
differ slightly.

| File | What it shows | Run time |
| --- | --- | --- |
| `visits.json` | 128 training and 128 held-out museum visit durations, in hours (the same file as in the GAN fundamentals lesson) | – |
| `variants_common.py` | The visit process, the digits and their split, the digit reader, fidelity and coverage; imported by the others | – |
| `earth_mover.py` | W1 against the Jensen–Shannon divergence as a generator moves; the best critic; W1 from samples three ways | seconds |
| `wgan_critics.py` | Critics trained to optimality on a ring of eight spots with weight clipping and with a gradient penalty; a critic on the visits. Writes `critics.json` | under a minute |
| `building_blocks.py` | A transposed convolution as a scatter, AdaIN, a PatchGAN receptive field and what a per-pixel loss picks, in NumPy, checked against PyTorch | seconds |
| `dcgan_digits.py` | A DCGAN for 8×8 digits, three seeds, and the same networks without batch normalization. Writes `dcgan.json` | about 15 minutes |
| `style_digits.py` | A small style-based generator (mapping network, AdaIN, style mixing) trained with a WGAN-GP critic, and a style-mixing test. Writes `style.json` | about 15 minutes |
| `pix2pix_digits.py` | Finishing a digit from its top three rows with five objectives (L1, cGAN, both, unconditional GAN, L1 + GAN). Writes `pix2pix.json` | about 15 minutes |
| `cyclegan_digits.py` | Unpaired translation (a quarter turn, thicker strokes) with and without the cycle loss. Writes `cyclegan.json` | about 20 minutes |

The JSON files hold what the lesson's figures and labs draw: critic surfaces and weight
histograms, generated digits at several training steps, the trained DCGAN and style-based
generators' weights (batch normalization folded into fixed scales and shifts), and held-out
completions and translations. Running a programme again rewrites its JSON file.
