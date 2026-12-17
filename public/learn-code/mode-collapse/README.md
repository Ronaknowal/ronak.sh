# Mode Collapse & Training Stability: runnable files

Everything runs on a laptop CPU and downloads nothing. The saved outputs were made with Python
3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2. Put all the files in one folder and run
the programmes from that folder.

| File | What it does |
| --- | --- |
| `ring_common.py` | The ring of eight modes, the coverage counts, the generator and discriminator, one training step, and every remedy written with tensor operations and autograd. Imported by the others. |
| `count_coverage.py` | Good share, modes covered and k-NN fidelity and coverage for four made-up generators. Seconds. |
| `train_ring.py` | Trains one GAN on the ring and prints its coverage and losses every 250 steps. `--method` is `plain`, `unrolled`, `minibatch`, `r1`, `spectral` or `two-rates`; `--seed`, `--gamma`, `--unroll`, `--lr`, `--d-lr` and `--steps` change the settings; `--save run.json` keeps the run and `--grid` also saves the discriminator on a grid. One to six minutes per run. |
| `compare_remedies.py` | Summarises a folder of saved runs, one row per method. `--export results.json` writes the compact file the lesson's comparison lab uses. |
| `dirac_remedies.py` | The two-number Dirac game with R1, two learning rates or unrolling, and the R1 eigenvalues. Seconds. |
| `spectral_norm_check.py` | One-step power iteration against an exact SVD and PyTorch's `spectral_norm`. Seconds. |
| `time_methods.py` | Milliseconds per training step for each method. Under a minute; timings vary between machines and runs. |
| `make_replay.py` | Makes `replay.json` from two runs saved with `--grid --save` (rounds samples to two decimals, stores D as a whole percentage). Seconds. |
| `iris_petals.py` | Plain, R1 and unrolled GANs on the petal measurements of Fisher's iris data, with coverage per species. A few minutes. |

To repeat the comparison of section 6, save the 30 evaluation runs into one folder and summarise it:

```sh
mkdir runs
python train_ring.py --method plain --seed 0 --grid --save runs/plain_0.json
python train_ring.py --method unrolled --seed 0 --grid --save runs/unrolled_0.json
python train_ring.py --method minibatch --seed 0 --save runs/minibatch_0.json
python train_ring.py --method r1 --gamma 10 --seed 0 --grid --save runs/r1_0.json
python train_ring.py --method spectral --seed 0 --save runs/spectral_0.json
python train_ring.py --method two-rates --d-lr 4e-3 --seed 0 --save runs/two-rates_0.json
# ... the same six lines for seeds 1, 2, 3 and 4
python compare_remedies.py runs/
```

The validation runs used seeds 100 and 101 with `--gamma 0.1`, `1` and `10` for R1 and with
(`--lr 1e-4 --d-lr 1e-3`), (`--lr 2.5e-4 --d-lr 1e-3`) and (`--lr 1e-3 --d-lr 4e-3`) for two
learning rates; `compare_remedies_validation.stdout.txt` is their summary. Several runs shared the
machine at once, so the seconds they report vary; `time_methods.py` measures each method alone.

Saved outputs: each `*.stdout.txt` is what the programme of the same name printed;
`train_ring_plain_seed0.stdout.txt` and `train_ring_r1_seed1.stdout.txt` are the two runs the
replay lab shows. `results.json` and `replay.json` are described in `data-provenance.md`.
