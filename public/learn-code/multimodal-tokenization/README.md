# Multimodal tokenization programs

Save these files in one folder. Each program prints JSON with its actual
intermediate values and measurements; the lesson explains what those values
mean.

```sh
python -m venv .venv
# Activate the environment using your platform's normal command.
python -m pip install numpy scipy torch transformers
python patch_projection.py
python residual_codec.py
python vector_quantization.py --epochs 30
python vector_quantization.py --epochs 30 --save-reconstructions digits_reconstructions.json
python sequence_geometry.py
python encodec_library.py path/to/input.wav --output decoded.wav
```

## What each program needs

- `patch_projection.py` and `vector_quantization.py` read `digits_subset.csv`
  from the same folder. Keep `digits_subset_provenance.md` with it: that file
  credits the dataset and explains how the subset was chosen.
- The patch, residual, digit and sequence programs never use the network.
- `encodec_library.py` downloads the pretrained `facebook/encodec_24khz`
  checkpoint into Hugging Face's usual model cache the first time you run it.
  It reads a local uncompressed PCM WAV, averages its channels to mono and
  resamples it to the checkpoint's 24 kHz sample clock.
- `--output decoded.wav` saves the trimmed reconstruction as mono 16-bit PCM:
  values are clipped to [-1, 1] and multiplied by 32767 before rounding. The
  printed mean squared error is measured on the decoded floating-point values,
  before that conversion. Choose the output path yourself.
- `python encodec_library.py path/to/input.wav --offline-shape` builds a small
  model with random weights and runs the same processor, encode and decode
  steps without downloading anything. Use it to check tensor shapes; its
  reconstruction numbers come from random parameters, not a trained codec.

## What the outputs contain

`digits_reconstructions.json` holds two held-out digits from one 30-epoch run:
each original 8×8 grid, its 4×4 code IDs and the decoded 8×8 grid, plus the
aggregate error before and after training and hashes of the program and data
files. The second `vector_quantization.py` command above regenerates it. This
file came from that command run on a CPU with Python 3.12.8, NumPy
2.4.4 and PyTorch 2.6.0+cu124 (about 30 seconds). Other PyTorch builds can
change the decoded pixels in the seventh decimal place.

`sequence_geometry.py` cuts a small video into frame patches and tubelets,
checks that a matched `Conv3d` gives the same projection, maps local IDs into
separate namespace ranges and aligns next-token targets.

## Versions used for the other programs

The other programs and the EnCodec bridge were run with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu, SciPy 1.18.1 and
Transformers 5.17.0. The dataset subset was extracted with scikit-learn 1.9.1;
the programs themselves do not need scikit-learn. Other versions usually work,
but processor and model APIs change between releases. When you use another
Transformers version, keep the EnCodec scale tensors and padding fields paired
with their codes.

## Limits of these examples

- Patchify only rearranges pixels, so it can be undone exactly. The linear
  projection after it can discard information; the matched `Conv2d` comparison
  checks orientation and values before any training.
- The fast distance calculation uses a matrix product and processes features in
  bounded chunks, so it never stores every coordinate difference. Exact ties
  select the first codebook row. Very large shared coordinate offsets can lose
  precision in the norm expansion.
- The small VQ-VAE trains its encoder, codebook and decoder only on the train
  rows. Its errors and code-usage counts describe this subset and this run.
  Even code usage says nothing about semantic correctness or perceived quality.
- The residual example quantizes two-dimensional latent vectors, and its errors
  are squared coordinate **sums**. Real waveform quality also depends on the
  learned encoder and decoder. To decode a residual payload you need the stage
  of each ID, the frame count, the stage count and the serialization order.
- The bitrate calculation counts fixed-width IDs. Container headers, scales,
  padding and entropy coding change an actual file's size. Running EnCodec on a
  constructed tone checks the library route; it does not measure speech or
  music quality.
