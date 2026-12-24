# Audio sampling: programs

Run every program from this folder with Python 3.12 and keep the files together: they import one another.

| File | What it does | Time |
| --- | --- | --- |
| `make_clip.py` | writes the lesson's clip `see-two.wav` and its `labels.csv` | seconds |
| `bits.py` | rounding error at 4, 8, 12 and 16 bits; a quiet clip; two channels | seconds |
| `change_rate.py` | wrong and right ways to change a sample rate; writes the three other `see-two` files | seconds |
| `spectrogram_from_scratch.py` | one column by hand, the whole table, and the way back; also draws your own recording | seconds |
| `window_length.py` | what windows of 5 to 64 ms can separate | seconds |
| `mel_features.py` | mel bands from scratch, matched with librosa and torchaudio one setting at a time | seconds |
| `label_frames.py` | labels in seconds to frames; three wrong clocks | seconds |
| `speech_pipeline.py` | manifest, checks, speaker split, features, mask, statistics | seconds |
| `mismatch.py` | what a mismatch between training and use costs, five seeds | about a minute |
| `make_practice.py` | writes `practice.wav` and `practice-labels.csv` for practice task 6 | seconds |

`python spectrogram_from_scratch.py my-recording.wav` draws the spectrogram of a file of yours. The file stays on your computer.

Run with NumPy 2.4.4 (2.3.5 for the three programs that import librosa), SciPy 1.16.2, soundfile 0.13.1, PyTorch and torchaudio
2.6.0, librosa 0.11.0 and scikit-learn 1.7.2. The installed numba 0.62.1, which librosa 0.11.0 uses, refuses NumPy above 2.3. That
is a limit of this numba version: librosa 1.1.0 itself asks for NumPy 2.3 or higher and Python 3.13 or newer. It was not run here.

Each `*.stdout.txt` file holds the complete output of one run. The sounds are described in `data-provenance.md`.
