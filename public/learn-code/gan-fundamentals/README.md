# Generative adversarial networks: fundamentals — runnable programmes

Python 3.12 with NumPy; `gan_torch.py` also needs PyTorch (the CPU build is enough). Put all
files in one folder and run each programme from that folder, for example
`python optimal_discriminator.py`. Nothing is downloaded. Each `*.stdout.txt` file is the output
of a run with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on Windows, on a laptop CPU. Every
programme finishes in a few seconds except `gan_torch.py`, which takes about half a minute
because it trains the same network twice.

| File | What it shows | Needs |
| --- | --- | --- |
| `visits.json` | The data: 128 training and 128 held-out museum visit durations, in hours | – |
| `museum_common.py` | The visit process and its density, a one-hidden-layer tanh network with its backward pass, logistic helpers, Adam, and the evaluation measures; imported by the others | NumPy |
| `make_visits.py` | How `visits.json` was made (rerunning it rewrites the file with the same values) | NumPy |
| `optimal_discriminator.py` | The best discriminator for a fixed normal generator, the value it reaches, the Jensen–Shannon divergence, and a discriminator network trained on samples | NumPy |
| `generator_losses.py` | The minimax and non-saturating generator losses: their slopes, the divergences their steps descend, and their first steps against a confident discriminator | NumPy |
| `gan_numpy.py` | Algorithm 1 written in NumPy: alternating discriminator and generator steps on mini-batches | NumPy |
| `gan_torch.py` | The same GAN in PyTorch, checked step for step against the NumPy route | NumPy, PyTorch |
| `dirac_game.py` | The two-number Dirac game: alternating and simultaneous updates | NumPy |
| `evaluate_gan.py` | Parzen-window scores, fidelity, coverage and a Fréchet distance for two GAN runs, a single normal and the visit process | NumPy |

`gan_numpy.py` run with no option writes `training.json`; run with `--optimizer momentum` it
writes `training_momentum.json` (its output is saved as `gan_numpy_momentum.stdout.txt`). Both
files hold the generator's samples and the discriminator's curve every 50 steps; the lesson's
training figure draws from them and `evaluate_gan.py` reads their last step, so run those two
first. The options `--k 3` and `--saturating` print a run without writing any file.
